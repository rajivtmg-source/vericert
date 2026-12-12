# STEP-BY-STEP: From This Project to Final Submission

Follow phases 0→7 in order. Total time: about 2 hours (plus faucet waiting).
One teammate (the "submitter") should screen-share this with the team.

---

## Phase 0 — Accounts & tools (30 min, one-time)

Install / sign up:
- [ ] **Node.js ≥ 18** — https://nodejs.org (LTS) — check `node -v` in a terminal
- [ ] **Git** — https://git-scm.com (macOS: already installed)
- [ ] **GitHub account** — https://github.com
- [ ] **MetaMask** browser extension — https://metamask.io
- [ ] **Vercel account** — https://vercel.com → sign up WITH your GitHub account
- [ ] **Alchemy** (free) — https://alchemy.com → sign up
- [ ] **Etherscan account** (free) — https://etherscan.io → for an API key

## Phase 1 — Get the project onto your computer (10 min)

- [ ] Download **vericert.zip** from this workspace (file viewer → download)
- [ ] Unzip it (right-click → Extract All / double-click on Mac)
- [ ] Open a terminal in the `vericert` folder and sanity-check:
      `cd contracts && npm install && npx hardhat test`
      → must print **26 passing**. (First `npm install` takes a few minutes.)

## Phase 2 — GitHub repo (20 min)

- [ ] github.com → **New repository** → name `vericert` → **Public** → do NOT add README → Create
- [ ] In the terminal (inside `vericert/`):
      ```
      git init
      git add -A
      git commit -m "VeriCert: contracts, tests, frontend, docs"
      git branch -M main
      git remote add origin https://github.com/<YOUR-ORG>/vericert.git
      git push -u origin main
      ```
      (GitHub shows the exact push commands after you create the repo.)
- [ ] Open the repo page: README renders with the diagram → ✅
- [ ] **Teammates (all 6 must commit!):** each clones the repo,
      `git config user.name "<name>"` + `git config user.email "<github-email>"`,
      then each makes ONE small branch + Pull Request (example tasks:
      add a test, improve a hint text, add a README section, fix a typo in docs,
      add a UI loading state). Merge each other's PRs.
      Check before submission: `git shortlog -sn --all` shows **6 names**.

## Phase 3 — Deploy the contract to Sepolia (30 min)

- [ ] MetaMask → create a **new burner wallet** (this is the deployer; never reuse a personal wallet)
- [ ] Alchemy → Create App → Network: **Ethereum Sepolia** → copy the **HTTPS RPC URL**
- [ ] Get free Sepolia ETH into the burner (search "Sepolia faucet"; try Google Cloud,
      Alchemy, QuickNode faucets). ~0.05 ETH is plenty.
- [ ] In `contracts/` create a file named `.env` (never commit this!):
      ```
      PRIVATE_KEY=0x<burner wallet private key>
      SEPOLIA_RPC_URL=<alchemy https url>
      ETHERSCAN_API_KEY=<from etherscan.io/myapikey>
      ```
- [ ] Deploy + verify:
      ```
      npm run deploy:sepolia
      npx hardhat verify --network sepolia <CONTRACT_ADDRESS-from-output>
      ```
- [ ] Copy the address + Etherscan link into the README table (top of README).
      (`frontend/lib/deployed.json` is written automatically — commit the change.)

## Phase 4 — Local end-to-end test (15 min)

- [ ] `cd ../frontend && npm install`
- [ ] `.env.local`:
      ```
      NEXT_PUBLIC_CHAIN_ID=11155111
      NEXT_PUBLIC_CONTRACT_ADDRESS=<your sepolia address>
      NEXT_PUBLIC_START_BLOCK=<block from deployments/sepolia.json>
      ```
- [ ] `npm run dev` → http://localhost:3000
- [ ] MetaMask: switch network to Sepolia → Connect Wallet on the site
- [ ] Practice the demo flow 3 times: **Issue → Verify → Revoke → History**

## Phase 5 — Live demo on Vercel (15 min)

- [ ] vercel.com → **Add New… → Project** → Import `vericert` repo
- [ ] **Root Directory = `frontend/`** (click "Edit" next to it)
- [ ] Settings → Environment Variables → add the three `NEXT_PUBLIC_*` values from Phase 4
- [ ] **Deploy** → open the URL → repeat the Issue/Verify/Revoke test on the LIVE site
- [ ] Paste the live URL into the README table → `git add README.md && git commit -m "add live demo link" && git push`

## Phase 6 — PowerPoint (10 min + rehearsal)

- [ ] Open `docs/VeriCert-Pitch-Deck.pptx` (from the zip)
- [ ] Fill the placeholder links on the title and closing slides (repo, live demo, Etherscan)
- [ ] Rehearse the 10-minute pitch using `docs/PITCH_SCRIPT.md` (timer on!)
- [ ] Optional safety net: paste 4 screenshots (verify-VALID, tamper-NOT FOUND,
      revoke-REVOKED, History) into the appendix — saves you if venue wifi dies

## Phase 7 — Submit in the LMS app (10 min)

Submit **once, as one member** — but put ALL team members' names in the text.

- [ ] Open the app → 알림 → the assignment → tap **과제 제출** (bottom green button)
- [ ] **텍스트 입력** → paste (fill blanks):
      ```
      Final Project — VeriCert: On-Chain Certificate Registry
      Team: [team name] — [6 member names]

      1. GitHub Repo:  https://github.com/<org>/vericert
      2. Live Demo:    https://<app>.vercel.app
      3. PowerPoint:   attached (VeriCert-Pitch-Deck.pptx)

      Deployed contract (Sepolia): 0x<address>
      Etherscan: https://sepolia.etherscan.io/address/0x<address>
      ```
- [ ] **파일 업로드** → attach `VeriCert-Pitch-Deck.pptx`
      (if the form allows only ONE type: text with links, and put the pptx on
      Google Drive → "Anyone with the link" → paste that link too)
- [ ] Tap submit → the status changes from **미제출** to submitted — screenshot it
- [ ] Tell the team: done, do NOT resubmit from another account

## Final 60-second check before Phase 7

- [ ] GitHub repo is **Public** (Settings → Danger Zone shows "Make private" = it's public)
- [ ] `git shortlog -sn --all` shows 6 names
- [ ] Live link opens with no login and shows real data
- [ ] README shows the Sepolia address + Etherscan link
- [ ] PowerPoint opens (try it on another computer)
- [ ] Only ONE person submits
