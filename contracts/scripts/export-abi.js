/**
 * Writes the compiled ABI to frontend/lib/abi.json so the Next.js app
 * never has to reach into contracts/artifacts.
 */
const fs = require("fs");
const path = require("path");

function exportAbi() {
  const artifactPath = path.join(
    __dirname,
    "..",
    "artifacts",
    "contracts",
    "CertificateRegistry.sol",
    "CertificateRegistry.json"
  );
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  const frontendLib = path.join(__dirname, "..", "..", "frontend", "lib");
  fs.mkdirSync(frontendLib, { recursive: true });

  const out = {
    contractName: artifact.contractName,
    abi: artifact.abi,
  };
  fs.writeFileSync(
    path.join(frontendLib, "abi.json"),
    JSON.stringify(out, null, 2)
  );
  console.log("Exported ABI -> frontend/lib/abi.json");
}

exportAbi();
module.exports = exportAbi;
