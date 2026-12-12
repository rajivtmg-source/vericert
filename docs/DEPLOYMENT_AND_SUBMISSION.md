# Deployment & Submission Runbook

The code in this repo is complete and tested. This runbook covers the **remaining
real-world steps** that require your accounts: GitHub, Sepolia, Vercel, team
commits, and demo day. Do them roughly in this order.

---

## 1. GitHub repository (do this first — everything else references it)

```bash
cd /home/user/vericert        # or wherever you cloned the project
git init
git add -A
git commit -m "VeriCert: contracts, tests, frontend, docs"
# Option A: GitHub CLI
gh repo create vericert --public --source=. --push
# Option B: create an empty repo on github.com, then
git remote add origin https://github.com/<your-org>/vericert.git
git branch -M main
git push -u origin main
```

Checklist after pushing:
- [ ] Repo is **public** (grading requirement)
- [ ] README renders with the architecture diagram (Mermaid)
- [ ] `contracts/deployments/sepolia.json` present after testnet deploy
- [ ] No secrets committed (`.env`, `.env.local` are git-ignored — verify!)

## 2. Team commit strategy (all 6 members MUST have commits)

The brief: *"All 6 team members must have verifiable Git commit history."*

**Workflow:**
1. Every member clones the repo and sets their own git identity:
   `git config user.name "<Name>"` / `git config user.email "<university email>"`
   (use the email linked to their GitHub account so commits are attributed).
2. Work in branches: `feat/contract-roles`, `feat/verify-page`, `fix/test-edge-cases`…
3. Open a Pull Request per change, get one teammate's review, merge to `main`.
4. **Each member merges at least one real PR** — docs count, but code is better.

**Suggested split by role:**

| Role | First-week tasks (each = own PRs) |
|---|---|
| Contract Lead A | extend `CertificateRegistry` (e.g. batch issuance), update tests |
| Contract Lead B | `npx hardhat coverage`, gas snapshot, NatSpec review |
| Frontend Engineer A | improve Verify page UX (drag-and-drop, pasted-hash QR) |
| Frontend Engineer B | History page filters, Etherscan deep links, loading states |
| Testing & Security Lead | edge-case tests (reorg note, bad metadataURI), deploy runbook check |
| Architecture & Docs Lead | README polish, problem statement, pitch deck, IPFS setup |

> Verify attribution before submission: `git shortlog -sn --all` must show **6 names**.

## 3. Sepolia testnet deployment (the graded artifact)

**3.1 Prepare accounts (5 min)**
1. Create a **fresh burner wallet** in MetaMask (never reuse a personal wallet).
2. Get a free RPC URL: [Alchemy](https://alchemy.com) or [Infura](https://infura.io)
   → create an "Ethereum Sepolia" app → copy the HTTPS URL.
3. Get testnet ETH from a faucet (search "Sepolia faucet"; try the Alchemy,
   QuickNode, or Google Cloud faucets). You need ~0.05 ETH.

**3.2 Deploy (2 min)**

```bash
cd contracts
cat > .env <<'EOF'
PRIVATE_KEY=<burner wallet private key, 0x...>
SEPOLIA_RPC_URL=<your Alchemy/Infura Sepolia URL>
ETHERSCAN_API_KEY=<free key from etherscan.io/myapikey>
EOF

npm run deploy:sepolia
# -> writes contracts/deployments/sepolia.json
# -> writes frontend/lib/deployed.json (address + start block)
```

**3.3 Verify the source code (2 min)**

```bash
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

Paste the Etherscan link into the README table.

**3.4 Point the frontend at Sepolia** — `frontend/.env.local` (or Vercel env vars):

```
NEXT_PUBLIC_CHAIN_ID=11155111
NEXT_PUBLIC_RPC_URL=<same Alchemy/Infura URL, or leave empty for the public RPC>
NEXT_PUBLIC_CONTRACT_ADDRESS=<from deployments/sepolia.json>
NEXT_PUBLIC_START_BLOCK=<blockNumber from deployments/sepolia.json>
```

**3.5 Smoke-test locally:** `npm run dev`, connect MetaMask (switch to Sepolia),
issue one certificate, verify it, revoke it. Watch all three states.

## 4. Live demo hosting (Vercel)

1. [vercel.com](https://vercel.com) → **Add New → Project** → import the GitHub repo.
2. Set **Root Directory** = `frontend/` (framework preset: Next.js — auto-detected).
3. Add the `NEXT_PUBLIC_*` environment variables from §3.4 in Project → Settings →
   Environment Variables.
4. Deploy. Put the URL in the README's *Live demo* row.
5. (Netlify works too: root `frontend/`, build `npm run build`, publish `frontend/.next`
   — Vercel is simpler for Next.js.)

## 5. Week-by-week milestone mapping

| Week | Milestone (from the brief) | How this repo delivers it |
|---|---|---|
| 1 | Problem Statement | `docs/PROBLEM_STATEMENT.md` |
| 2 | Smart Contracts | `CertificateRegistry.sol` + 26 tests green |
| 3 | Frontend & Testnet | Next.js dApp + `npm run deploy:sepolia` |
| 4 | GitHub & Demo Day | this runbook + `docs/PITCH_SCRIPT.md` + deck |

## 6. Demo-day checklist

- [ ] MetaMask installed, burner wallet funded with Sepolia ETH, **connected to Sepolia**
- [ ] Live demo URL open in one tab; Etherscan contract page in another
- [ ] One certificate pre-issued as "VALID", one as "REVOKED" (so all states show)
- [ ] A test PDF on the desktop (and a deliberately edited copy for the tamper demo)
- [ ] Presenter view with `docs/PITCH_SCRIPT.md`; deck full-screen
- [ ] Practice the demo sequence on the **live site** (not localhost) at least once
- [ ] Backup plan: screenshots of every demo step in the deck appendix if wifi dies

## 7. Submission checklist (mirror of the brief)

- [ ] Public GitHub repo: monorepo with contracts + tests + frontend
- [ ] README: architecture diagram, deployed contract addresses, local setup guide
- [ ] Live demo link (Vercel/Netlify) connected to verified testnet contracts
- [ ] 10-minute pitch: problem justification, live demo walkthrough, architecture review
- [ ] All 6 members with verifiable git commit history (`git shortlog -sn --all`)
