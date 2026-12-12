"use client";

import { useState } from "react";
import { usePublicClient } from "wagmi";
import { contractAddress, registryAbi, STATUS, networkLabel } from "@/lib/contract";
import { targetChain, isLocal } from "@/lib/wagmi";
import { hashFile, hashLabel, isBytes32Hex, shorten } from "@/lib/hash";

const DEMO_DOCS = [
  "diploma-alice-bsc-2026.pdf",
  "diploma-bob-msc-2026.pdf",
  "certificate-carol-ml-course.pdf",
];

export default function VerifyPage() {
  const publicClient = usePublicClient({ chainId: targetChain.id });
  const [hex, setHex] = useState("");
  const [fileName, setFileName] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  async function runVerify(docHash) {
    if (!isBytes32Hex(docHash)) {
      setError("Expected a 32-byte hex hash (0x + 64 hex chars).");
      setResult(null);
      return;
    }
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const [status, cert] = await publicClient.readContract({
        address: contractAddress,
        abi: registryAbi,
        functionName: "verify",
        args: [docHash],
      });
      setResult({
        docHash,
        status: STATUS[Number(status)],
        issuer: cert.issuer,
        issuedAt: Number(cert.issuedAt),
        revoked: cert.revoked,
        metadataURI: cert.metadataURI,
      });
    } catch (err) {
      setError(
        err?.shortMessage ||
          "Could not reach the contract. Check the network connection and deployment address."
      );
    } finally {
      setBusy(false);
    }
  }

  async function onFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setBusy(true);
    setError(null);
    try {
      const h = await hashFile(file);
      setHex(h);
      await runVerify(h);
    } catch (err) {
      setError("Could not hash that file: " + (err?.message || err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="hero" style={{ paddingBottom: 0 }}>
        <div className="eyebrow">Public verification</div>
        <h1>Verify a certificate</h1>
        <p className="lead">
          Upload the document — we hash it locally in your browser and look the
          hash up on-chain. Nothing is uploaded to any server. The document is
          authentic if and only if its exact hash was registered by an authorized
          issuer.
        </p>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Option A — upload the document</h3>
        <input type="file" onChange={onFileChange} />
        {fileName && (
          <div className="hint">
            Hashed locally: <span className="mono">{fileName}</span>
          </div>
        )}

        <h3 style={{ marginTop: 26 }}>Option B — paste a document hash</h3>
        <input
          type="text"
          placeholder="0x…  (32-byte keccak256 hash)"
          value={hex}
          onChange={(e) => setHex(e.target.value)}
          className="mono"
        />
        <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            className="btn btn-primary"
            disabled={busy || !hex}
            onClick={() => runVerify(hex)}
          >
            {busy ? "Checking…" : "Check on-chain"}
          </button>
        </div>

        {isLocal && (
          <div style={{ marginTop: 18 }}>
            <div className="hint">
              Demo documents seeded on the local chain (click to fill):
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
              {DEMO_DOCS.map((label) => (
                <button
                  key={label}
                  className="btn btn-secondary btn-small demo-hash-btn"
                  onClick={() => {
                    const h = hashLabel(label);
                    setHex(h);
                    setFileName("");
                    runVerify(h);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {error && <div className="banner bad">{error}</div>}

      {result && (
        <>
          <div
            className={`result ${
              result.status === "VALID"
                ? "valid"
                : result.status === "REVOKED"
                ? "revoked"
                : "unknown"
            }`}
          >
            <span className="icon">
              {result.status === "VALID" ? "✓" : result.status === "REVOKED" ? "✕" : "?"}
            </span>
            <div>
              {result.status === "VALID"
                ? "AUTHENTIC — this document is registered and valid"
                : result.status === "REVOKED"
                ? "REVOKED — this document was withdrawn by its issuer"
                : "NOT FOUND — this document was never registered"}
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>Record on {networkLabel}</h3>
            <dl className="kv">
              <dt>Document hash</dt>
              <dd className="mono">{result.docHash}</dd>
              <dt>Status</dt>
              <dd>
                <span
                  className={`chip ${
                    result.status === "VALID"
                      ? "ok"
                      : result.status === "REVOKED"
                      ? "bad"
                      : "neutral"
                  }`}
                >
                  {result.status}
                </span>
              </dd>
              {result.issuedAt > 0 && (
                <>
                  <dt>Issued by</dt>
                  <dd className="mono">{result.issuer}</dd>
                  <dt>Issued at</dt>
                  <dd>
                    {new Date(result.issuedAt * 1000).toLocaleString()} (block time)
                  </dd>
                  <dt>Metadata (off-chain)</dt>
                  <dd className="mono">
                    {result.metadataURI ? result.metadataURI : "—"}
                  </dd>
                </>
              )}
            </dl>
            {result.status === "NOT FOUND" && (
              <p className="hint" style={{ marginTop: 14 }}>
                A not-found result means no issuer ever registered this exact
                document — i.e. it was not issued through this registry, or the
                file was altered after issuance (any byte change produces a
                different hash).
              </p>
            )}
          </div>
        </>
      )}
    </>
  );
}
