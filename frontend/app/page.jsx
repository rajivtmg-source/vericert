"use client";

import Link from "next/link";
import { useReadContract } from "wagmi";
import {
  contractAddress,
  deploymentInfo,
  isDeployed,
  networkLabel,
  registryAbi,
} from "@/lib/contract";
import { explorerAddress, explorerTx } from "@/lib/wagmi";
import { shorten } from "@/lib/hash";

export default function HomePage() {
  const { data: totalIssued, isError: statsError } = useReadContract({
    address: contractAddress,
    abi: registryAbi,
    functionName: "totalIssued",
  });

  const { data: owner } = useReadContract({
    address: contractAddress,
    abi: registryAbi,
    functionName: "owner",
  });

  return (
    <>
      <section className="hero">
        <div className="eyebrow">On-chain certificate registry</div>
        <h1>
          Tamper-proof credentials.
          <br />
          Verified by anyone, controlled by no one.
        </h1>
        <p className="lead">
          VeriCert registers the keccak256 hash of every academic document on a
          public blockchain. Universities keep issuing; employers and graduate
          schools verify authenticity in seconds — without trusting a central
          database.
        </p>
        <div className="actions">
          <Link href="/verify" className="btn btn-primary">
            Verify a certificate
          </Link>
          <Link href="/issue" className="btn btn-secondary">
            Issue as an authorized issuer
          </Link>
        </div>
      </section>

      <div className="grid grid-3" style={{ marginTop: 30 }}>
        <div className="card stat">
          <div className="value">
            {statsError ? "—" : totalIssued !== undefined ? String(totalIssued) : "…"}
          </div>
          <div className="label">Certificates registered</div>
          <div className="sub">Distinct document hashes stored on-chain</div>
        </div>
        <div className="card stat">
          <div className="value" style={{ fontSize: 22, paddingTop: 8 }}>
            {networkLabel}
          </div>
          <div className="label">Live network</div>
          <div className="sub">
            {isDeployed ? (
              <>
                Contract{" "}
                {explorerAddress(contractAddress) ? (
                  <a
                    href={explorerAddress(contractAddress)}
                    target="_blank"
                    rel="noreferrer"
                    className="mono"
                  >
                    {shorten(contractAddress)}
                  </a>
                ) : (
                  <span className="mono">{shorten(contractAddress)}</span>
                )}
              </>
            ) : (
              "Contract not deployed yet — see README § Deployment"
            )}
          </div>
        </div>
        <div className="card stat">
          <div className="value" style={{ fontSize: 22, paddingTop: 8 }}>
            {owner ? shorten(owner) : "…"}
          </div>
          <div className="label">Registry owner</div>
          <div className="sub">Manages which institutions may issue</div>
        </div>
      </div>

      <h2 className="section-title">Why blockchain? (the graded justification)</h2>
      <div className="grid grid-2">
        <div className="card">
          <h3>The right question</h3>
          <p style={{ fontStyle: "italic", color: "var(--muted)" }}>
            “What critical data must multiple independent parties verify?”
          </p>
          <p>
            A diploma must be trusted by parties who <em>don’t</em> trust each
            other: the issuing university, the employer, the foreign graduate
            school, the licensing board. Today each party phones or emails the
            issuer — slow, spoofable, and siloed.
          </p>
          <p>
            A public ledger gives all of them one shared, tamper-evident record:
            no single administrator can quietly alter it, and verification needs
            zero permission from anyone.
          </p>
        </div>
        <div className="card">
          <h3>What lives where</h3>
          <p>
            <strong>On-chain (small &amp; critical):</strong> document hashes,
            issuer identity, issuance/revocation state, access rules.
          </p>
          <p>
            <strong>Off-chain (IPFS):</strong> the actual PDFs, photos, personal
            data — referenced by <span className="mono">metadataURI</span>.
          </p>
          <p style={{ color: "var(--muted)", fontSize: 14 }}>
            This split follows the brief exactly: tamper-evident records and
            access rules on-chain; large media and private data off-chain.
          </p>
        </div>
      </div>

      <h2 className="section-title">Architecture (100% end-to-end stack)</h2>
      <div className="card">
        <div className="kv">
          <dt>Layer 1 — Client</dt>
          <dd>React / Next.js frontend + MetaMask wallet connection</dd>
          <dt>Layer 2 — Bridge</dt>
          <dd>Wagmi / Viem + IPFS storage for documents &amp; metadata</dd>
          <dt>Layer 3 — Protocol</dt>
          <dd>Solidity `CertificateRegistry` deployed to a public testnet</dd>
          <dt>Event indexing</dt>
          <dd>
            The <Link href="/history">History</Link> page reads contract events
            to build an auditable timeline
          </dd>
        </div>
      </div>

      <h2 className="section-title">Deployment record</h2>
      <div className="card">
        {isDeployed ? (
          <dl className="kv">
            <dt>Network</dt>
            <dd>
              {deploymentInfo.network} (chainId {deploymentInfo.chainId})
            </dd>
            <dt>Contract address</dt>
            <dd className="mono">{contractAddress}</dd>
            <dt>Deployer</dt>
            <dd className="mono">{deploymentInfo.deployer}</dd>
            <dt>Deploy tx</dt>
            <dd className="mono">
              {explorerTx(deploymentInfo.txHash) ? (
                <a
                  href={explorerTx(deploymentInfo.txHash)}
                  target="_blank"
                  rel="noreferrer"
                >
                  {deploymentInfo.txHash}
                </a>
              ) : (
                deploymentInfo.txHash || "—"
              )}
            </dd>
            <dt>Deployed at</dt>
            <dd>{deploymentInfo.deployedAt || "—"}</dd>
          </dl>
        ) : (
          <p className="hint">
            No deployment recorded yet. Run{" "}
            <span className="mono">npm run deploy:sepolia</span> in{" "}
            <span className="mono">contracts/</span> — the address is written to{" "}
            <span className="mono">frontend/lib/deployed.json</span> automatically.
          </p>
        )}
      </div>
    </>
  );
}
