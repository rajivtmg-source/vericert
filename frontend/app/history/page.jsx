"use client";

import { useCallback, useEffect, useState } from "react";
import {
  useBlockNumber,
  usePublicClient,
} from "wagmi";
import {
  contractAddress,
  isDeployed,
  networkLabel,
  registryAbi,
  startBlock,
} from "@/lib/contract";
import { targetChain, explorerTx } from "@/lib/wagmi";
import { shorten } from "@/lib/hash";

/**
 * Event-indexing page: reads CertificateIssued / CertificateRevoked logs
 * straight from the chain and renders an auditable timeline. This is the
 * "Event Indexing" requirement from the technical-stack slide.
 */
export default function HistoryPage() {
  const publicClient = usePublicClient({ chainId: targetChain.id });
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all");

  // Re-fetch whenever a new block is mined (lightweight live indexing).
  const { data: blockNumber } = useBlockNumber({ watch: true, chainId: targetChain.id });

  const load = useCallback(async () => {
    if (!isDeployed) return;
    setLoading(true);
    setError(null);
    try {
      const [issued, revoked] = await Promise.all([
        publicClient.getContractEvents({
          address: contractAddress,
          abi: registryAbi,
          eventName: "CertificateIssued",
          fromBlock: startBlock,
          toBlock: "latest",
        }),
        publicClient.getContractEvents({
          address: contractAddress,
          abi: registryAbi,
          eventName: "CertificateRevoked",
          fromBlock: startBlock,
          toBlock: "latest",
        }),
      ]);

      const merged = [
        ...issued.map((ev) => ({
          type: "issued",
          docHash: ev.args.docHash,
          actor: ev.args.issuer,
          meta: ev.args.metadataURI,
          blockNumber: ev.blockNumber,
          logIndex: ev.logIndex,
          txHash: ev.transactionHash,
        })),
        ...revoked.map((ev) => ({
          type: "revoked",
          docHash: ev.args.docHash,
          actor: ev.args.revoker,
          meta: "",
          blockNumber: ev.blockNumber,
          logIndex: ev.logIndex,
          txHash: ev.transactionHash,
        })),
      ].sort((a, b) =>
        a.blockNumber === b.blockNumber
          ? Number(b.logIndex - a.logIndex)
          : b.blockNumber > a.blockNumber
          ? 1
          : -1
      );

      // Fetch block timestamps (cached per block).
      const tsCache = new Map();
      for (const ev of merged) {
        if (!tsCache.has(ev.blockNumber)) {
          const block = await publicClient.getBlock({ blockNumber: ev.blockNumber });
          tsCache.set(ev.blockNumber, Number(block.timestamp));
        }
        ev.timestamp = tsCache.get(ev.blockNumber);
      }

      setEvents(merged);
    } catch (err) {
      setError(
        err?.shortMessage ||
          "Failed to read events. Is the RPC reachable and the contract deployed?"
      );
    } finally {
      setLoading(false);
    }
  }, [publicClient]);

  useEffect(() => {
    load();
  }, [load, blockNumber]);

  const visible = events.filter((ev) =>
    filter === "all" ? true : ev.type === filter
  );

  return (
    <>
      <div className="hero" style={{ paddingBottom: 0 }}>
        <div className="eyebrow">Event indexing</div>
        <h1>Registry history</h1>
        <p className="lead">
          Every issuance and revocation, read directly from contract events on{" "}
          {networkLabel}. This timeline is rebuilt from immutable logs — no
          database involved.
        </p>
      </div>

      {!isDeployed && (
        <div className="banner warn">
          No deployment recorded yet — deploy the contract (see README) to see
          live events here.
        </div>
      )}

      <div style={{ display: "flex", gap: 10, margin: "10px 0 18px", flexWrap: "wrap" }}>
        {["all", "issued", "revoked"].map((f) => (
          <button
            key={f}
            className={`btn btn-small ${filter === f ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "All events" : f === "issued" ? "Issued" : "Revoked"}
          </button>
        ))}
        <button
          className="btn btn-secondary btn-small"
          onClick={load}
          disabled={loading}
          style={{ marginLeft: "auto" }}
        >
          {loading ? "Refreshing…" : "↻ Refresh"}
        </button>
      </div>

      {error && <div className="banner bad">{error}</div>}

      {!loading && !error && visible.length === 0 && isDeployed && (
        <div className="card">
          <p className="hint" style={{ margin: 0 }}>
            No events yet. Issue a certificate from the{" "}
            <a href="/issue">Issue page</a>
            {" "}— or seed demo data locally with{" "}
            <span className="mono">npm run seed:local</span>.
          </p>
        </div>
      )}

      <div className="timeline">
        {visible.map((ev, i) => (
          <div className="tl-item" key={`${ev.txHash}-${ev.logIndex}-${i}`}>
            <div className={`tl-dot ${ev.type === "revoked" ? "revoke" : ""}`} />
            <div className="tl-body">
              <div className="tl-title">
                {ev.type === "issued" ? (
                  <>
                    <span className="chip ok">ISSUED</span> new certificate registered
                  </>
                ) : (
                  <>
                    <span className="chip bad">REVOKED</span> certificate withdrawn
                  </>
                )}
              </div>
              <div className="tl-meta">
                doc hash <span className="mono">{shorten(ev.docHash, 10, 6)}</span>
                {" · "}by <span className="mono">{shorten(ev.actor, 6, 4)}</span>
                {" · "}
                {new Date(ev.timestamp * 1000).toLocaleString()}
                {ev.meta ? (
                  <>
                    {" · "}
                    <span className="mono">{ev.meta}</span>
                  </>
                ) : null}
                {" · "}
                {explorerTx(ev.txHash) ? (
                  <a href={explorerTx(ev.txHash)} target="_blank" rel="noreferrer">
                    tx {shorten(ev.txHash, 6, 4)}
                  </a>
                ) : (
                  <span className="mono">tx {shorten(ev.txHash, 6, 4)}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
