import abiExport from "./abi.json";
import deployed from "./deployed.json";
import { explorerAddress, isLocal, targetChain } from "./wagmi";

export const registryAbi = abiExport.abi;

const ZERO = "0x0000000000000000000000000000000000000000";

const envAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
export const contractAddress =
  envAddress || (deployed.address && deployed.address !== ZERO ? deployed.address : ZERO);

export const isDeployed =
  Boolean(deployed.deployedAt) && contractAddress !== ZERO;

export const startBlock = BigInt(
  process.env.NEXT_PUBLIC_START_BLOCK || deployed.startBlock || 0
);

export const deploymentInfo = deployed;

export const registryContract = {
  address: contractAddress,
  abi: registryAbi,
};

export function explorerContractLink() {
  return explorerAddress(contractAddress);
}

export const networkLabel = isLocal
  ? "Hardhat Local (31337)"
  : `Sepolia (${targetChain.id})`;

/** Human-friendly status from the contract's Status enum. */
export const STATUS = ["NOT FOUND", "VALID", "REVOKED"];
