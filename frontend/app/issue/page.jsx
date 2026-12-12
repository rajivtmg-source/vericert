"use client";

import { useState } from "react";
import Link from "next/link";
import {
  useAccount,
  usePublicClient,
  useReadContract,
  useWriteContract,
} from "wagmi";
import {
  contractAddress,
  isDeployed,
  networkLabel,
  registryAbi,
} from "@/lib/contract";
import { targetChain } from "@/lib/wagmi";
import { hashFile, isBytes32Hex, shorten } from "@/lib/hash";
import { uploadJson, PINATA_JWT } from "@/lib/ipfs";
import { TxStatus } from "@/components/TxStatus";

export default function IssuePage() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient({ chainId: targetChain.id });
  const { writeContractAsync } = useWriteContract();

  const [docHash, setDocHash] = useState("");
  const [fileName, setFileName] = useState("");
  const [studentName, setStudentName] = useState("");
  const [note, setNote] = useState("");
  const [txState, setTxState] = useState("idle");
  const [txHash, setTxHash] = useState(null);
  const [txError, setTxError] = useState(null);
  const [issuedHash, setIssuedHash] = useState(null);

  const { data: isIssuer, refetch: refetchIssuer } = useReadContract({
    address: contractAddress,
    abi: registryAbi,
    functionName: "isIssuer",
    args: address ? [address] : undefined,
    query: { enabled: Boolean(address) },
  });

  async function onFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setDocHash(await hashFile(file));
    setIssuedHash(null);
  }

  async function submit() {
    setTxError(null);
    setIssuedHash(null);
    try {
      // 1. Off-chain: pin metadata to IPFS when configured, else keep a note.
      setTxState("wallet");
      let metadataURI = "";
      const pinned = await uploadJson({
        name: studentName || "certificate",
        document: fileName || "document-bytes",
        note,
        docHash,
      });
      if (pinned) {
        metadataURI = pinned;
      } else {
        metadataURI = note
          ? `note:${note}`
          : fileName
          ? `file:${fileName}`
          : "";
      }

      // 2. On-chain: register the hash (this opens the wallet).
      const hash = await writeContractAsync({
        address: contractAddress,
        abi: registryAbi,
        functionName: "issueCertificate",
        args: [docHash, metadataURI],
      });
      setTxHash(hash);
      setTxState("pending");

      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status === "success") {
        setTxState("success");
        setIssuedHash(docHash);
        refetchIssuer();
      } else {
        setTxState("error");
        setTxError(new Error("Transaction reverted on-chain"));
      }
    } catch (err) {
      setTxState("error");
      setTxError(err);
    }
  }

  const canSubmit =
    isConnected &&
    isIssuer === true &&
    isBytes32Hex(docHash) &&
    txState !== "pending" &&
    txState !== "wallet";

  return (
    <>
      <div className="hero" style={{ paddingBottom: 0 }}>
        <div className="eyebrow">Authorized issuers</div>
        <h1>Issue a certificate</h1>
        <p className="lead">
          Registers the document’s keccak256 hash on {networkLabel}. The PDF
          itself never leaves your machine (optionally pinned to IPFS as
          metadata). Only the hash, the issuer and the timestamp go on-chain.
        </p>
      </div>

      {!isDeployed && (
        <div className="banner warn">
          The registry contract is not configured. Deploy it first (see README)
          and set NEXT_PUBLIC_CONTRACT_ADDRESS.
        </div>
      )}

      {!isConnected && (
        <div className="banner info">
          Connect your wallet (top right) to issue certificates.
        </div>
      )}

      {isConnected && isIssuer === false && (
        <div className="banner warn">
          Connected account {shorten(address)} is <strong>not an authorized
          issuer</strong>. Ask the registry owner to authorize you on the{" "}
          <Link href="/admin">Admin page</Link>, then refresh.
        </div>
      )}

      {isConnected && isIssuer === true && (
        <div className="banner info">
          ✓ {shorten(address)} is an authorized issuer on this registry.
        </div>
      )}

      <div className="card">
        <label className="field">Document file</label>
        <input type="file" onChange={onFileChange} />
        <div className="hint">
          The keccak256 hash is computed locally in your browser — the file is
          never uploaded anywhere.
        </div>

        <label className="field">…or paste a precomputed hash</label>
        <input
          type="text"
          className="mono"
          placeholder="0x…  (32-byte keccak256)"
          value={docHash}
          onChange={(e) => {
            setDocHash(e.target.value);
            setIssuedHash(null);
          }}
        />

        <label className="field">Recipient name (stored off-chain only)</label>
        <input
          type="text"
          placeholder="e.g. Alice Kim, B.Sc. Computer Science 2026"
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
        />

        <label className="field">Metadata note / IPFS URI (optional)</label>
        <textarea
          placeholder={
            PINATA_JWT
              ? "Note to pin to IPFS together with the hash (Pinata is configured)"
              : "Free-text note (stored as metadataURI) — or set NEXT_PUBLIC_PINATA_JWT to pin proper JSON to IPFS"
          }
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <div style={{ marginTop: 18, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn btn-primary" disabled={!canSubmit} onClick={submit}>
            {txState === "wallet" || txState === "pending"
              ? "Transaction in flight…"
              : "Sign & issue on-chain"}
          </button>
          <Link href="/verify" className="btn btn-secondary">
            Go to verification
          </Link>
        </div>

        <TxStatus state={txState} hash={txHash} error={txError} />

        {issuedHash && (
          <div className="banner info" style={{ marginTop: 16 }}>
            Certificate registered! Document hash{" "}
            <span className="mono">{shorten(issuedHash, 10, 6)}</span> —{" "}
            <Link href={`/verify?hash=${issuedHash}`}>verify it now →</Link>
          </div>
        )}
      </div>
    </>
  );
}
