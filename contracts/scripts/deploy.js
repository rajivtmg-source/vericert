const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

/**
 * Deploys CertificateRegistry and records the result in:
 *   contracts/deployments/<network>.json   (for the README / grading)
 *   frontend/lib/deployed.json             (so the UI picks it up automatically)
 *   frontend/lib/abi.json                  (keeps the ABI in sync)
 */
async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const net = await hre.ethers.provider.getNetwork();
  console.log(`\nDeploying CertificateRegistry`);
  console.log(`  network : ${hre.network.name} (chainId ${net.chainId})`);
  console.log(`  deployer: ${deployer.address}`);

  const Registry = await hre.ethers.getContractFactory("CertificateRegistry");
  const registry = await Registry.deploy();
  await registry.waitForDeployment();
  const address = await registry.getAddress();
  const receipt = await registry.deploymentTransaction().wait();
  console.log(`  address : ${address}`);
  console.log(`  txHash  : ${receipt.hash}`);
  console.log(`  block   : ${receipt.blockNumber}`);

  const record = {
    contract: "CertificateRegistry",
    network: hre.network.name,
    chainId: Number(net.chainId),
    address,
    deployer: deployer.address,
    txHash: receipt.hash,
    blockNumber: receipt.blockNumber,
    deployedAt: new Date().toISOString(),
  };

  const deploymentsDir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(deploymentsDir, { recursive: true });
  fs.writeFileSync(
    path.join(deploymentsDir, `${hre.network.name}.json`),
    JSON.stringify(record, null, 2)
  );

  // Keep the frontend config in sync (address + start block for event indexing).
  const frontendLib = path.join(__dirname, "..", "..", "frontend", "lib");
  fs.mkdirSync(frontendLib, { recursive: true });
  fs.writeFileSync(
    path.join(frontendLib, "deployed.json"),
    JSON.stringify({ ...record, startBlock: receipt.blockNumber }, null, 2)
  );

  // Export ABI next to it.
  require("./export-abi");

  console.log(`\nSaved -> contracts/deployments/${hre.network.name}.json`);
  console.log("Saved -> frontend/lib/deployed.json + frontend/lib/abi.json");
  if (hre.network.name === "sepolia") {
    console.log(`\nNext: verify on Etherscan:\n  npx hardhat verify --network sepolia ${address}\n`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
