# Week 1 Deliverable — Problem Statement

## 1. Narrow scope

**Product:** *VeriCert* — a certificate registry that stores the keccak256 hash of
each academic document on a public blockchain, together with the identity of the
issuing institution and the document's validity state (issued / revoked).

**Users:**
- **Issuers** (university registrar, department, professional body) — register and
  revoke certificates.
- **Verifiers** (employers, graduate schools, licensing boards) — check authenticity
  of a document in seconds, with no account and no permission from anyone.
- **Registry owner** (governance) — authorizes which institutions may issue.

**Explicitly NOT in scope:** replacing campus administration, storing files or
personal data on-chain, mainnet launch, token economics.

## 2. The problem

Credential verification today is slow and spoofable:
- Verifiers must contact issuers directly (phone/email) — days of latency.
- Documents travel as editable PDFs — trivially forged.
- Each institution keeps a siloed database — no shared ground truth between
  mutually distrusting parties.

## 3. Why blockchain (the "Better Question")

> *What critical data must multiple independent parties verify?*

The **authenticity record of a document**: issuer identity + document hash +
validity state. Exactly the data that (a) is small, (b) must not be silently
alterable by any single administrator, and (c) must be checkable by anyone.

That is precisely what a public blockchain provides:
- shared, append-only state across institutions that don't trust each other;
- tamper-evidence (revocation is a visible state change, not a deletion);
- permissionless reads for verifiers;
- contract-enforced access rules for issuance and revocation.

Large media (the PDF itself) and personal data (student name, grades) stay **off-chain**
(IPFS + local storage) — only the hash goes on-chain.

## 4. Success criteria (maps to the grading rubric)

1. A verifier can confirm a document's authenticity with one upload, without any
   account or permission. (Full-Stack UX — 25%)
2. No party — including the registry owner — can alter past issuance records.
   (Smart Contract & Security — 35%)
3. The README and pitch make the trust argument explicit and scoped. (Blockchain
   Justification — 20%)
4. The whole thing is reproducible from the GitHub repo and demoable live.
   (GitHub & Live Pitch — 20%)

## 5. Four-week plan (per the brief's milestone slide)

| Week | Milestone | Output |
|---|---|---|
| 1 | Problem statement | this document + scope sign-off |
| 2 | Smart contracts | `CertificateRegistry.sol` + unit tests passing |
| 3 | Frontend & testnet | dApp integrated with wallet + Sepolia deployment |
| 4 | GitHub & demo day | README, live demo link, pitch deck, class pitch |
