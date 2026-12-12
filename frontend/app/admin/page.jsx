"use client";

import { useState } from "react";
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
import { shorten } from "@/lib/hash";
import { TxStatus } from "@/components/TxStatus";

export default function AdminPage() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient({ chainId: targetChain.id });
  const { writeContractAsync } = useWriteContract();

  const [candidate, setCandidate] = useState("");
  const [txState, setTxState] = useState("idle");
  const [txHash, setTxHash] = useState(null);
  const [txError, setTxError] = useState(null);

  const { data: owner } = useReadContract({
    address: contractAddress,
    abi: registryAbi,
    functionName: "owner",
  });

  const { data: candidateIsIssuer, refetch: refetchCandidate } = useReadContract({
    address: contractAddress,
    abi: registryAbi,
    functionName: "isIssuer",
    args: candidate && candidate.startsWith("0x") && candidate.length === 42 ? [candidate] : undefined,
    query: {
      enabled: Boolean(candidate && candidate.startsWith("0x") && candidate.length === 42),
    },
  });

  const isOwner = isConnected && owner && address?.toLowerCase() === owner.toLowerCase();

  async function run(fnName) {
    setTxError(null);
    setTxState("wallet");
    try {
      const hash = await writeContractAsync({
        address: contractAddress,
        abi: registryAbi,
        functionName: fnName,
        args: [candidate],
      });
      setTxHash(hash);
      setTxState("pending");
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      setTxState(receipt.status === "success" ? "success" : "error");
      if (receipt.status !== "success") {
        setTxError(new Error("Transaction reverted on-chain"));
      }
      refetchCandidate();
    } catch (err) {
      setTxState("error");
      setTxError(err);
    }
  }

  return (
    <>
      <div className="hero" style={{ paddingBottom: 0 }}>
        <div className="eyebrow">Registry administration</div>
        <h1>Manage issuers</h1>
        <p className="lead">
          The registry owner decides which addresses may issue certificates —
          e.g. the registrar, partner departments, or partner universities.
          This is the on-chain “access rule” the design brief calls for.
        </p>
      </div>

      {!isDeployed && (
        <div className="banner warn">
          Contract not deployed/configured yet — see README § Deployment.
        </div>
      )}

      {isConnected && !isOwner && (
        <div className="banner warn">
          Connected account {shorten(address)} is not the registry owner.
          Owner functions below are read-only for you.
        </div>
      )}

      {isOwner && (
        <div className="banner info">
          ✓ Connected as the registry owner ({shorten(address)}) on {networkLabel}.
        </div>
      )}

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Issuer lookup</h3>
        <label className="field">Candidate address</label>
        <input
          type="text"
          className="mono"
          placeholder="0x…"
          value={candidate}
          onChange={(e) => setCandidate(e.target.value.trim())}
        />
        {candidate.length === 42 && (
          <div style={{ marginTop: 10 }}>
            {candidateIsIssuer === undefined ? (
              <span className="chip neutral">checking…</span>
            ) : candidateIsIssuer ? (
              <span className="chip ok dot">is an authorized issuer</span>
            ) : (
              <span className="chip warn dot">not an issuer</span>
            )}
          </div>
        )}

        <div style={{ marginTop: 18, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            className="btn btn-primary"
            disabled={!isOwner || candidate.length !== 42}
            onClick={() => run("addIssuer")}
          >
            Add issuer
          </button>
          <button
            className="btn btn-danger"
            disabled={!isOwner || candidate.length !== 42}
            onClick={() => run("removeIssuer")}
          >
            Remove issuer
          </button>
        </div>

        <TxStatus state={txState} hash={txHash} error={txError} />
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>How access control works</h3>
        <ul style={{ margin: 0, paddingLeft: 20, color: "var(--muted)" }}>
          <li>
            <strong>Owner</strong> (deployer): adds/removes issuers; may revoke
            any certificate as an oversight power.
          </li>
          <li>
            <strong>Issuers</strong>: register document hashes; may revoke the
            certificates they issued.
          </li>
          <li>
            <strong>Everyone else</strong>: read-only verification — no
            permission needed from anyone.
          </li>
        </ul>
      </div>
    </>
  );
}
