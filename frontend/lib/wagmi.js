import { createConfig, http } from "wagmi";
import { sepolia } from "wagmi/chains";
import { defineChain } from "viem";
import { metaMaskConnector } from "./injected-connector";

export const LOCAL_CHAIN_ID = 31337;

/** Local Hardhat / Anvil chain used for development and demos. */
export const localChain = defineChain({
  id: LOCAL_CHAIN_ID,
  name: "Hardhat Local",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: [process.env.NEXT_PUBLIC_RPC_URL || "/api/rpc"] },
  },
});

export const configuredChainId = Number(
  process.env.NEXT_PUBLIC_CHAIN_ID || sepolia.id
);

export const isLocal = configuredChainId === LOCAL_CHAIN_ID;

export const targetChain = isLocal ? localChain : sepolia;

export const rpcUrl =
  process.env.NEXT_PUBLIC_RPC_URL ||
  (isLocal ? "/api/rpc" : "https://ethereum-sepolia-rpc.publicnode.com");

export const wagmiConfig = createConfig({
  chains: [targetChain],
  connectors: [metaMaskConnector()],
  transports: {
    [targetChain.id]: http(rpcUrl),
  },
  ssr: true,
});

export const explorerBase = isLocal ? "" : "https://sepolia.etherscan.io";

export function networkLabelForChain() {
  return isLocal ? `Hardhat Local (${targetChain.id})` : `Sepolia (${targetChain.id})`;
}

export function explorerTx(hash) {
  return explorerBase ? `${explorerBase}/tx/${hash}` : "";
}

export function explorerAddress(addr) {
  return explorerBase ? `${explorerBase}/address/${addr}` : "";
}
