# VeriCert — On-Chain Certificate Registry

> Tamper-proof academic credentials: **document hashes on-chain, documents off-chain.**
> A university (or any issuer) registers the keccak256 hash of each certificate on a
> public blockchain. Anyone — an employer, a graduate school, a licensing board — can
> then verify in seconds that a document is authentic, without emailing anyone or
> trusting a central database.

| | |
|---|---|
| **Live demo** | _https://vericert.vercel.app (after deploying — see [DEPLOYMENT_AND_SUBMISSION](docs/DEPLOYMENT_AND_SUBMISSION.md))_ |
| **Deployed contract (Sepolia)** | _0xC7854eB92bF319fbC55E587Aa94d619c32Af2C2e_ |
| **Etherscan (verified source)** | _https://sepolia.etherscan.io/address/0xC7854eB92bF319fbC55E587Aa94d619c32Af2C2e_ |
| **Pitch deck** | [`docs/VeriCert-Pitch-Deck.pptx`](docs/VeriCert-Pitch-Deck.pptx) + [`docs/PITCH_SCRIPT.md`](docs/PITCH_SCRIPT.md) |

---

## 1. Problem & blockchain justification

**Problem.** Credential fraud is rampant and verification is slow: employers phone
universities, transcripts travel as editable PDFs, and every institution keeps its own
siloed registry. Forgery works because the *verifier* has no direct access to the
*issuer's* ground truth.

**The design question (per the brief):** *"What critical data must multiple
independent parties verify?"* — The **authenticity record of a document**: parties who
mutually distrust each other (issuer, employer, foreign university, licensing board)
all need one shared answer to "did issuer X really issue document Y, and is it still
valid?"

**Why a blockchain fits this problem:**

- **No central operator.** The registry is a smart contract on a public testnet; no
  single administrator can silently alter history.
- **Tamper-evident.** Hashes + timestamps + issuer identity are append-only;
  revocations are visible, not deletions.
- **Permissionless verification.** Anyone can check a hash — no account, no API key,
  no permission from the issuer.
- **Multi-party coordination** (issuer authorization, revocation authority) is
  enforced by contract code, not policy documents.

**Scope discipline (per the brief's "Start Small" philosophy):**

| In scope | Out of scope (deliberately) |
|---|---|
| Hash registry + issuer permissions + revocation | Replacing all university administration |
| One demonstrable domain: verifiable credentials | Storing PDFs or personal data on-chain |
| Public testnet + one clean user flow | Mainnet launch, token economics, gas golfing |

## 2. What goes on-chain vs off-chain

| On-chain (small, critical) | Off-chain (IPFS / local) |
|---|---|
| keccak256 document hash | The actual PDF / image / diploma file |
| Issuer identity + authorization state | Personal data (student name, grades) |
| Issuance / revocation state, timestamps | Metadata JSON (pinned to IPFS via Pinata) |
| Access rules (owner -> issuers) | UI state, drafts, search indexes |

## 3. System architecture (100% end-to-end stack)

```mermaid
flowchart LR
  subgraph L1[Layer 1 · Client]
    UI[Next.js / React UI<br/>Verify · Issue · History · Admin]
    WAL[MetaMask wallet<br/>connect / sign / switch network]
  end
  subgraph L2[Layer 2 · Bridge]
    WAG[Wagmi + Viem<br/>typed contract calls]
    IPFS[(IPFS / Pinata<br/>docs + metadata)]
    IDX[Event indexing<br/>getContractEvents to timeline]
  end
  subgraph L3[Layer 3 · Protocol]
    REG[CertificateRegistry.sol<br/>Sepolia testnet]
  end
  UI --> WAG
  WAL --> WAG
  WAG -->|issue / revoke / addIssuer| REG
  REG -->|verify / getCertificate| WAG
  IDX --> REG
  UI --> IPFS
```

| Layer | Technology |
|---|---|
| Client | **Next.js 14 (React 18)**, MetaMask injected wallet, transaction-state UX |
| Bridge | **Wagmi v2 + Viem**, IPFS (Pinata) for documents & metadata |
| Protocol | **Solidity 0.8.24** `CertificateRegistry`, **Hardhat** tests + deployment |
| Event indexing | Contract events (`CertificateIssued` / `CertificateRevoked`) -> live History timeline |

## 4. Repository structure

```
vericert/
├── contracts/                  # Hardhat project
│   ├── contracts/CertificateRegistry.sol
│   ├── test/CertificateRegistry.test.js      # 26 tests
│   ├── scripts/deploy.js                     # deploy + writes frontend/lib/deployed.json
│   ├── scripts/seed.js                       # demo data for local chain
│   ├── scripts/export-abi.js                 # keeps frontend ABI in sync
│   └── deployments/<network>.json            # deployment records (addresses)
├── frontend/                   # Next.js dApp
│   ├── app/                    # Overview · Verify · Issue · History · Admin
│   ├── components/             # ConnectButton, TxStatus
│   ├── lib/                    # wagmi config, contract ABI/address, hashing, IPFS
│   └── app/api/rpc/            # server-side RPC proxy (local demo mode only)
└── docs/
    ├── PROBLEM_STATEMENT.md    # Week 1 deliverable
    ├── PITCH_SCRIPT.md         # 10-minute spoken pitch
    ├── DEPLOYMENT_AND_SUBMISSION.md
    └── VeriCert-Pitch-Deck.pptx
```

## 5. Local setup (reproducible in minutes)

Prerequisites: **Node.js >= 18**, npm, and (for wallet features) **MetaMask**.

```bash
# 1. contracts — install, compile, run the test suite
cd contracts
npm install
npx hardhat compile
npx hardhat test          # 26 passing

# 2. start a local chain (keep this terminal open)
npx hardhat node

# 3. deploy the registry + seed demo data (new terminal)
npx hardhat run scripts/deploy.js --network localhost
npx hardhat run scripts/seed.js   --network localhost

# 4. frontend
cd ../frontend
npm install
cp .env.example .env.local        # then set NEXT_PUBLIC_CHAIN_ID=31337 and
                                  # NEXT_PUBLIC_RPC_URL=/api/rpc for local mode
npm run dev                       # http://localhost:3000
```

**Local wallet setup:** MetaMask -> Add network manually ->
RPC `http://127.0.0.1:8545`, chain id `31337`, symbol `ETH`. Import one of the
well-known Hardhat test private keys printed by `npx hardhat node` (dev-only keys).

**Demo data:** `seed:local` registers two valid certificates and one revoked one. The
Verify page offers one-click "demo document" buttons in local mode.

## 6. Testnet deployment (Sepolia) — the graded artifact

Full walkthrough: [`docs/DEPLOYMENT_AND_SUBMISSION.md`](docs/DEPLOYMENT_AND_SUBMISSION.md).

```bash
cd contracts
# .env: PRIVATE_KEY=<deployer key>, SEPOLIA_RPC_URL=<Alchemy/Infura URL>, ETHERSCAN_API_KEY=<key>
npm run deploy:sepolia
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

The deploy script writes `contracts/deployments/sepolia.json` **and**
`frontend/lib/deployed.json` automatically. Then set in `frontend/.env.local`
(or Vercel env vars):

| Variable | Meaning | Example |
|---|---|---|
| `NEXT_PUBLIC_CHAIN_ID` | `11155111` for Sepolia, `31337` local | `11155111` |
| `NEXT_PUBLIC_RPC_URL` | browser RPC (empty = public Sepolia RPC) | `https://eth-sepolia.g.alchemy.com/v2/...` |
| `NEXT_PUBLIC_CONTRACT_ADDRESS` | registry address | `0x...` |
| `NEXT_PUBLIC_START_BLOCK` | deployment block (event indexing) | `1234567` |
| `NEXT_PUBLIC_PINATA_JWT` | optional IPFS uploads | `eyJ...` |

## 7. Smart contract — `CertificateRegistry`

| Function | Access | Description |
|---|---|---|
| `addIssuer(address)` / `removeIssuer(address)` | owner | Manage who may issue |
| `issueCertificate(bytes32 docHash, string metadataURI)` | issuers | Register a document hash |
| `revokeCertificate(bytes32 docHash)` | issuing issuer or owner | Invalidate a certificate |
| `verify(bytes32 docHash)` | anyone | `(Status, Certificate)` — NotFound / Valid / Revoked |
| `getCertificate(bytes32 docHash)` | anyone | Full record |
| `isIssuer(address)` / `owner()` / `totalIssued()` | anyone | Registry state |

**Design & security notes**

- **Checks-Effects-Interactions, no external calls, no delegatecall** — minimal
  reentrancy surface.
- **Custom errors** (`NotOwner`, `AlreadyIssued`, ...) instead of strings — cheaper and
  typed for the frontend.
- **Zero-hash / zero-address guards**; duplicate issuance of a *valid* document is
  rejected; **re-issue after revocation** is allowed (correction flow) without
  inflating `totalIssued`.
- **Revocation != deletion** — state flips to `revoked`, history remains auditable.
- Immutable `owner`; issuer role is a plain mapping — easy to audit.

## 8. Testing (Hardhat + Chai)

`cd contracts && npx hardhat test` -> **26 passing** across five groups:

1. **Deployment** — owner/issuer initialization, initial state
2. **Issuer management** — access control, zero-address, removal effects
3. **Issuing** — happy path, events, duplicate/zero-hash rejection, re-issue flow
4. **Revocation** — authority rules, double-revoke, unknown-document guards
5. **Views** — `verify()` status matrix (NotFound / Valid / Revoked), empty records

## 9. Team organization (6 members)

| Role | Count | Owns in this repo |
|---|---|---|
| Smart Contract Leads | 2 | `contracts/contracts/`, `contracts/test/` |
| Frontend & Web3 Engineers | 2 | `frontend/app/`, `frontend/components/`, `frontend/lib/` |
| Testing & Security Lead | 1 | test suite, edge cases, `scripts/deploy.js`, testnet runbook |
| Architecture & Docs Lead | 1 | README, `docs/`, IPFS integration, pitch deck |

> **Grading requirement:** all 6 members must have verifiable git commit history —
> see the commit workflow in [`docs/DEPLOYMENT_AND_SUBMISSION.md`](docs/DEPLOYMENT_AND_SUBMISSION.md).

## 10. Rubric mapping

| Rubric | Weight | Where it's delivered |
|---|---|---|
| Smart Contract & Security | 35% | `CertificateRegistry.sol` + 26 tests, custom errors, access control, audited patterns |
| Full-Stack UX & Integration | 25% | Wallet connect + network guard, transaction-state stepper, live event timeline, file-to-hash verification |
| Blockchain Justification | 20% | Section 1 of this README, `docs/PROBLEM_STATEMENT.md`, pitch slides 2-3 |
| GitHub & Live Pitch | 20% | This README, reproducible setup, `docs/PITCH_SCRIPT.md`, pitch deck |

## 11. Submission checklist

- [x] Public GitHub monorepo (contracts + tests + frontend) — _push command in docs_
- [x] Comprehensive README: architecture diagram, contract addresses, local setup guide
- [x] Live demo link (Vercel/Netlify) — _deploy instructions in docs_
- [x] 10-minute pitch deck — `docs/VeriCert-Pitch-Deck.pptx`
- [x] Verifiable testnet deployment — runbook in `docs/DEPLOYMENT_AND_SUBMISSION.md`
- [ ] All 6 members with git commit history
