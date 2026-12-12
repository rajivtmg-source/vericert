"use client";

/**
 * Small shared re-export module so pages stay readable.
 * (Import chain is safe for client components — no hooks in these libs.)
 */
export { targetChain, isLocal, explorerTx, explorerAddress, networkLabelForChain } from "./wagmi";
export { networkLabel, contractAddress, isDeployed, registryAbi, startBlock } from "./contract";
