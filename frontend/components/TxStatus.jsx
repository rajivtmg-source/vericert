"use client";

import { explorerTx } from "@/lib/wagmi";

/**
 * Transaction state machine display:
 * idle -> awaiting signature -> pending on-chain -> success / error.
 */
export function TxStatus({ state, hash, error }) {
  if (state === "idle") return null;

  const steps = [
    { key: "wallet", label: "Confirm in your wallet (MetaMask signature)" },
    { key: "pending", label: "Transaction submitted — waiting for confirmation" },
    { key: "success", label: "Confirmed on-chain" },
  ];

  const activeIndex =
    state === "wallet" ? 0 : state === "pending" ? 1 : state === "success" ? 2 : -1;

  return (
    <div>
      <div className="tx-steps">
        {steps.map((step, i) => {
          let cls = "tx-step";
          if (state === "error" && i === 0) cls += " failed";
          else if (state === "success") cls += " done";
          else if (i === activeIndex) cls += " active";
          else if (i < activeIndex) cls += " done";
          return (
            <div key={step.key} className={cls}>
              {i === activeIndex && state !== "success" ? (
                <span className="spinner" />
              ) : (
                <span>{i < activeIndex || state === "success" ? "✓" : "○"}</span>
              )}
              {step.label}
            </div>
          );
        })}
      </div>

      {hash && (
        <div className="hint">
          Tx hash:{" "}
          {explorerTx(hash) ? (
            <a href={explorerTx(hash)} target="_blank" rel="noreferrer" className="mono">
              {hash}
            </a>
          ) : (
            <span className="mono">{hash}</span>
          )}
        </div>
      )}

      {state === "error" && (
        <div className="banner bad" style={{ marginTop: 12 }}>
          {error?.shortMessage || error?.message || "Transaction failed"}
        </div>
      )}
    </div>
  );
}
