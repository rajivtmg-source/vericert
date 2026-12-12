const { expect } = require("chai");
const { ethers } = require("hardhat");
const {
  loadFixture,
} = require("@nomicfoundation/hardhat-toolbox/network-helpers");

// keccak256 of arbitrary document bytes — stands in for a real PDF hash.
const hashOf = (label) => ethers.keccak256(ethers.toUtf8Bytes(label));

describe("CertificateRegistry", function () {
  async function deployFixture() {
    const [owner, issuer, verifier, outsider] = await ethers.getSigners();
    const Registry = await ethers.getContractFactory("CertificateRegistry");
    const registry = await Registry.deploy();
    await registry.waitForDeployment();
    // Authorize the second signer as a regular issuer (e.g. a university dept).
    await registry.connect(owner).addIssuer(issuer.address);
    return { registry, owner, issuer, verifier, outsider };
  }

  // ------------------------------------------------------------------ setup
  describe("Deployment", function () {
    it("sets the deployer as owner", async function () {
      const { registry, owner } = await loadFixture(deployFixture);
      expect(await registry.owner()).to.equal(owner.address);
    });

    it("makes the deployer an issuer", async function () {
      const { registry, owner } = await loadFixture(deployFixture);
      expect(await registry.isIssuer(owner.address)).to.equal(true);
    });

    it("emits IssuerAdded for the deployer", async function () {
      const Registry = await ethers.getContractFactory("CertificateRegistry");
      const registry = await Registry.deploy();
      await expect(registry.deploymentTransaction())
        .to.emit(registry, "IssuerAdded")
        .withArgs(await registry.runner.getAddress());
    });

    it("starts with zero certificates", async function () {
      const { registry } = await loadFixture(deployFixture);
      expect(await registry.totalIssued()).to.equal(0);
    });
  });

  // ----------------------------------------------------------- issuer admin
  describe("Issuer management", function () {
    it("owner can add an issuer and emits event", async function () {
      const { registry, owner, issuer } = await loadFixture(deployFixture);
      await expect(registry.connect(owner).addIssuer(issuer.address))
        .to.emit(registry, "IssuerAdded")
        .withArgs(issuer.address);
      expect(await registry.isIssuer(issuer.address)).to.equal(true);
    });

    it("non-owner cannot add an issuer", async function () {
      const { registry, issuer, outsider } = await loadFixture(deployFixture);
      await expect(
        registry.connect(outsider).addIssuer(issuer.address)
      ).to.be.revertedWithCustomError(registry, "NotOwner");
    });

    it("rejects the zero address as issuer", async function () {
      const { registry, owner } = await loadFixture(deployFixture);
      await expect(
        registry.connect(owner).addIssuer(ethers.ZeroAddress)
      ).to.be.revertedWithCustomError(registry, "ZeroAddress");
    });

    it("owner can remove an issuer and emits event", async function () {
      const { registry, owner, issuer } = await loadFixture(deployFixture);
      await registry.connect(owner).addIssuer(issuer.address);
      await expect(registry.connect(owner).removeIssuer(issuer.address))
        .to.emit(registry, "IssuerRemoved")
        .withArgs(issuer.address);
      expect(await registry.isIssuer(issuer.address)).to.equal(false);
    });

    it("cannot remove an address that is not an issuer", async function () {
      const { registry, owner, outsider } = await loadFixture(deployFixture);
      await expect(
        registry.connect(owner).removeIssuer(outsider.address)
      ).to.be.revertedWithCustomError(registry, "NotIssuer");
    });

    it("removed issuer can no longer issue", async function () {
      const { registry, owner, issuer } = await loadFixture(deployFixture);
      await registry.connect(owner).addIssuer(issuer.address);
      await registry.connect(owner).removeIssuer(issuer.address);
      await expect(
        registry.connect(issuer).issueCertificate(hashOf("a"), "ipfs://a")
      ).to.be.revertedWithCustomError(registry, "NotIssuer");
    });
  });

  // -------------------------------------------------------------- issuance
  describe("Issuing certificates", function () {
    it("authorized issuer can issue a certificate", async function () {
      const { registry, owner, issuer } = await loadFixture(deployFixture);
      await registry.connect(owner).addIssuer(issuer.address);
      const docHash = hashOf("diploma-alice.pdf");

      await registry.connect(issuer).issueCertificate(docHash, "ipfs://QmAlice");

      const cert = await registry.getCertificate(docHash);
      expect(cert.docHash).to.equal(docHash);
      expect(cert.issuer).to.equal(issuer.address);
      expect(cert.issuedAt).to.be.gt(0);
      expect(cert.revoked).to.equal(false);
      expect(cert.metadataURI).to.equal("ipfs://QmAlice");
    });

    it("emits CertificateIssued with the right arguments", async function () {
      const { registry, issuer } = await loadFixture(deployFixture);
      const docHash = hashOf("diploma-bob.pdf");
      await expect(registry.connect(issuer).issueCertificate(docHash, "ipfs://QmBob"))
        .to.emit(registry, "CertificateIssued")
        .withArgs(docHash, issuer.address, "ipfs://QmBob");
    });

    it("increments totalIssued per distinct document", async function () {
      const { registry, issuer } = await loadFixture(deployFixture);
      await registry.connect(issuer).issueCertificate(hashOf("one"), "");
      await registry.connect(issuer).issueCertificate(hashOf("two"), "");
      expect(await registry.totalIssued()).to.equal(2);
    });

    it("rejects issuance from a non-issuer", async function () {
      const { registry, outsider } = await loadFixture(deployFixture);
      await expect(
        registry.connect(outsider).issueCertificate(hashOf("x"), "")
      ).to.be.revertedWithCustomError(registry, "NotIssuer");
    });

    it("rejects the zero hash", async function () {
      const { registry, issuer } = await loadFixture(deployFixture);
      await expect(
        registry.connect(issuer).issueCertificate(ethers.ZeroHash, "")
      ).to.be.revertedWithCustomError(registry, "ZeroHash");
    });

    it("rejects a duplicate document that is still valid", async function () {
      const { registry, issuer } = await loadFixture(deployFixture);
      const docHash = hashOf("dup.pdf");
      await registry.connect(issuer).issueCertificate(docHash, "");
      await expect(
        registry.connect(issuer).issueCertificate(docHash, "ipfs://again")
      )
        .to.be.revertedWithCustomError(registry, "AlreadyIssued")
        .withArgs(docHash);
    });

    it("allows re-issuing a previously revoked document (correction flow)", async function () {
      const { registry, issuer } = await loadFixture(deployFixture);
      const docHash = hashOf("fixed.pdf");
      await registry.connect(issuer).issueCertificate(docHash, "ipfs://v1");
      await registry.connect(issuer).revokeCertificate(docHash);
      await registry.connect(issuer).issueCertificate(docHash, "ipfs://v2");

      const cert = await registry.getCertificate(docHash);
      expect(cert.revoked).to.equal(false);
      expect(cert.metadataURI).to.equal("ipfs://v2");
      // distinct-document counter must not double count
      expect(await registry.totalIssued()).to.equal(1);
    });
  });

  // ------------------------------------------------------------- revocation
  describe("Revoking certificates", function () {
    it("the issuing issuer can revoke", async function () {
      const { registry, issuer } = await loadFixture(deployFixture);
      const docHash = hashOf("rev-me.pdf");
      await registry.connect(issuer).issueCertificate(docHash, "");
      await expect(registry.connect(issuer).revokeCertificate(docHash))
        .to.emit(registry, "CertificateRevoked")
        .withArgs(docHash, issuer.address);
      expect((await registry.getCertificate(docHash)).revoked).to.equal(true);
    });

    it("the owner can revoke someone else's certificate (oversight)", async function () {
      const { registry, owner, issuer } = await loadFixture(deployFixture);
      const docHash = hashOf("oversight.pdf");
      await registry.connect(issuer).issueCertificate(docHash, "");
      await registry.connect(owner).revokeCertificate(docHash);
      expect((await registry.getCertificate(docHash)).revoked).to.equal(true);
    });

    it("an unrelated issuer cannot revoke", async function () {
      const { registry, owner, issuer, outsider } = await loadFixture(deployFixture);
      await registry.connect(owner).addIssuer(issuer.address);
      const docHash = hashOf("not-yours.pdf");
      await registry.connect(issuer).issueCertificate(docHash, "");
      await expect(
        registry.connect(outsider).revokeCertificate(docHash)
      ).to.be.revertedWithCustomError(registry, "NotIssuerOfCertificate");
    });

    it("cannot revoke a document that was never issued", async function () {
      const { registry, issuer } = await loadFixture(deployFixture);
      await expect(
        registry.connect(issuer).revokeCertificate(hashOf("ghost.pdf"))
      ).to.be.revertedWithCustomError(registry, "NotIssued");
    });

    it("cannot revoke twice", async function () {
      const { registry, issuer } = await loadFixture(deployFixture);
      const docHash = hashOf("twice.pdf");
      await registry.connect(issuer).issueCertificate(docHash, "");
      await registry.connect(issuer).revokeCertificate(docHash);
      await expect(
        registry.connect(issuer).revokeCertificate(docHash)
      ).to.be.revertedWithCustomError(registry, "AlreadyRevoked");
    });
  });

  // ------------------------------------------------------------------ views
  describe("Verification views", function () {
    it("returns NotFound for an unknown document", async function () {
      const { registry } = await loadFixture(deployFixture);
      const [status] = await registry.verify(hashOf("unknown.pdf"));
      expect(status).to.equal(0); // Status.NotFound
    });

    it("returns Valid for a live certificate", async function () {
      const { registry, issuer } = await loadFixture(deployFixture);
      const docHash = hashOf("good.pdf");
      await registry.connect(issuer).issueCertificate(docHash, "ipfs://good");
      const [status, cert] = await registry.verify(docHash);
      expect(status).to.equal(1); // Status.Valid
      expect(cert.issuer).to.equal(issuer.address);
    });

    it("returns Revoked after revocation", async function () {
      const { registry, issuer } = await loadFixture(deployFixture);
      const docHash = hashOf("bad.pdf");
      await registry.connect(issuer).issueCertificate(docHash, "");
      await registry.connect(issuer).revokeCertificate(docHash);
      const [status] = await registry.verify(docHash);
      expect(status).to.equal(2); // Status.Revoked
    });

    it("getCertificate returns an empty struct for unknown documents", async function () {
      const { registry } = await loadFixture(deployFixture);
      const cert = await registry.getCertificate(hashOf("missing.pdf"));
      expect(cert.issuedAt).to.equal(0);
      expect(cert.issuer).to.equal(ethers.ZeroAddress);
    });
  });
});
