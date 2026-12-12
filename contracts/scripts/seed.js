/**
 * Seeds a local/dev chain with demo data so the frontend has something
 * to show immediately (event history, stats, verifiable certificates).
 *
 * Usage: npx hardhat run scripts/seed.js --network localhost
 */
const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  const deployedPath = path.join(
    __dirname,
    "..",
    "deployments",
    `${hre.network.name}.json`
  );
  if (!fs.existsSync(deployedPath)) {
    throw new Error(`No deployment found for ${hre.network.name}. Run deploy first.`);
  }
  const { address } = JSON.parse(fs.readFileSync(deployedPath, "utf8"));
  const registry = await hre.ethers.getContractAt("CertificateRegistry", address);
  const [owner, demoIssuer] = await hre.ethers.getSigners();

  console.log(`Seeding ${address} on ${hre.network.name}...`);

  if (!(await registry.isIssuer(demoIssuer.address))) {
    await (await registry.addIssuer(demoIssuer.address)).wait();
    console.log(`  + issuer ${demoIssuer.address}`);
  }

  const samples = [
    { label: "diploma-alice-bsc-2026.pdf", uri: "ipfs://QmDemoAliceDiploma" },
    { label: "diploma-bob-msc-2026.pdf", uri: "ipfs://QmDemoBobDiploma" },
    { label: "certificate-carol-ml-course.pdf", uri: "ipfs://QmDemoCarolCert" },
  ];

  for (const s of samples) {
    const docHash = hre.ethers.keccak256(hre.ethers.toUtf8Bytes(s.label));
    const current = await registry.getCertificate(docHash);
    if (current.issuedAt === 0n) {
      await (await registry.connect(demoIssuer).issueCertificate(docHash, s.uri)).wait();
      console.log(`  + certificate ${s.label} -> ${docHash}`);
    }
  }

  // Revoke one sample so the UI shows all three states (valid / revoked / not found).
  const revokedHash = hre.ethers.keccak256(
    hre.ethers.toUtf8Bytes("certificate-carol-ml-course.pdf")
  );
  const cert = await registry.getCertificate(revokedHash);
  if (cert.issuedAt !== 0n && !cert.revoked) {
    await (await registry.connect(demoIssuer).revokeCertificate(revokedHash)).wait();
    console.log(`  + revoked certificate-carol-ml-course.pdf`);
  }

  console.log(`\nDemo document hashes (keccak256 of the label text):`);
  for (const s of samples) {
    console.log(`  ${s.label}: ${hre.ethers.keccak256(hre.ethers.toUtf8Bytes(s.label))}`);
  }
  console.log("\nDone.");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
