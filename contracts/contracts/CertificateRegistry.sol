// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title VeriCert — On-Chain Certificate Registry
/// @notice Stores tamper-evident document hashes with issuer permissions.
/// @dev Design rule from the course brief: keep ONLY hashes, ownership states,
///      and access rules on-chain. The actual PDFs and personal data live
///      off-chain (IPFS), referenced by `metadataURI`.
contract CertificateRegistry {
    // ---------------------------------------------------------------- types
    enum Status {
        NotFound,
        Valid,
        Revoked
    }

    struct Certificate {
        bytes32 docHash; // keccak256 of the exact document bytes
        address issuer; // account that issued the certificate
        uint64 issuedAt; // block timestamp of issuance
        bool revoked; // true once revoked by issuer or owner
        string metadataURI; // off-chain reference (ipfs://CID or https://)
    }

    // ------------------------------------------------------------- storage
    address public immutable owner;

    mapping(address => bool) public isIssuer;
    mapping(bytes32 => Certificate) private certificates;

    /// @notice Number of distinct documents ever registered.
    uint256 public totalIssued;

    // -------------------------------------------------------------- events
    event IssuerAdded(address indexed issuer);
    event IssuerRemoved(address indexed issuer);
    event CertificateIssued(bytes32 indexed docHash, address indexed issuer, string metadataURI);
    event CertificateRevoked(bytes32 indexed docHash, address indexed revoker);

    // --------------------------------------------------------------- errors
    error NotOwner();
    error NotIssuer();
    error NotIssuerOfCertificate();
    error ZeroAddress();
    error ZeroHash();
    error AlreadyIssued(bytes32 docHash);
    error NotIssued(bytes32 docHash);
    error AlreadyRevoked(bytes32 docHash);

    // ------------------------------------------------------------ modifiers
    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier onlyIssuer() {
        if (!isIssuer[msg.sender]) revert NotIssuer();
        _;
    }

    // ---------------------------------------------------------- constructor
    constructor() {
        owner = msg.sender;
        isIssuer[msg.sender] = true;
        emit IssuerAdded(msg.sender);
    }

    // ------------------------------------------------------------ admin API
    /// @notice Authorize a new issuer (e.g. a university department).
    function addIssuer(address issuer) external onlyOwner {
        if (issuer == address(0)) revert ZeroAddress();
        isIssuer[issuer] = true;
        emit IssuerAdded(issuer);
    }

    /// @notice Revoke an issuer's right to issue new certificates.
    ///         Certificates they already issued remain valid on-chain.
    function removeIssuer(address issuer) external onlyOwner {
        if (!isIssuer[issuer]) revert NotIssuer();
        isIssuer[issuer] = false;
        emit IssuerRemoved(issuer);
    }

    // --------------------------------------------------------- issuance API
    /// @notice Register a document hash on-chain.
    /// @param docHash keccak256 hash of the document bytes.
    /// @param metadataURI Off-chain metadata reference (IPFS CID recommended).
    /// @return issuedAt Timestamp of this issuance.
    function issueCertificate(bytes32 docHash, string calldata metadataURI)
        external
        onlyIssuer
        returns (uint64 issuedAt)
    {
        if (docHash == bytes32(0)) revert ZeroHash();

        Certificate storage cert = certificates[docHash];
        bool isNew = cert.issuedAt == 0;
        if (!isNew && !cert.revoked) revert AlreadyIssued(docHash);

        issuedAt = uint64(block.timestamp);
        certificates[docHash] = Certificate(docHash, msg.sender, issuedAt, false, metadataURI);
        if (isNew) {
            totalIssued += 1;
        }
        emit CertificateIssued(docHash, msg.sender, metadataURI);
    }

    /// @notice Revoke a certificate. Allowed for the original issuing
    ///         account or the registry owner (oversight).
    function revokeCertificate(bytes32 docHash) external {
        Certificate storage cert = certificates[docHash];
        if (cert.issuedAt == 0) revert NotIssued(docHash);
        if (msg.sender != cert.issuer && msg.sender != owner) revert NotIssuerOfCertificate();
        if (cert.revoked) revert AlreadyRevoked(docHash);

        cert.revoked = true;
        emit CertificateRevoked(docHash, msg.sender);
    }

    // -------------------------------------------------------------- views
    /// @notice Full record for a document hash (empty struct if unknown).
    function getCertificate(bytes32 docHash) external view returns (Certificate memory) {
        return certificates[docHash];
    }

    /// @notice One-call verification used by the frontend "Verify" page.
    function verify(bytes32 docHash) external view returns (Status status, Certificate memory cert) {
        cert = certificates[docHash];
        if (cert.issuedAt == 0) {
            status = Status.NotFound;
        } else if (cert.revoked) {
            status = Status.Revoked;
        } else {
            status = Status.Valid;
        }
    }
}
