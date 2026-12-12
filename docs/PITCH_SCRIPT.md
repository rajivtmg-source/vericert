# VeriCert — 10-Minute Pitch Script (word-for-word)

Slide numbers refer to `VeriCert-Pitch-Deck.pptx`. Timings sum to 10:00 with ~30s
buffer. Rehearse at least twice with a timer.

---

## Slide 1 — Title (0:00–0:30)

> "Good morning — we are team [name], and our project is **VeriCert**, an on-chain
> certificate registry. In one sentence: we put the *hash* of every academic document
> on a public blockchain, keep the documents themselves off-chain, and let anyone
> verify authenticity in seconds — no phone calls, no trust required."

## Slide 2 — Problem (0:30–1:30)

> "Credential verification is broken in two ways. First, it's slow: an employer who
> wants to check a diploma has to email the university and wait days. Second, it's
> insecure: PDFs are trivially edited and forged, and every institution keeps its own
> siloed database. The verifier has no direct access to the issuer's ground truth —
> so they have to *trust* intermediaries."

## Slide 3 — Why blockchain (1:30–2:30)  ← graded (20%)

> "The brief asks the right question: *what critical data must multiple independent
> parties verify?* For credentials, it's exactly three things: who issued the
> document, what the document is — we represent that as its hash — and whether it's
> still valid. These parties — the university, the employer, the foreign graduate
> school — don't trust each other. A public ledger gives them one shared,
> tamper-evident record, and verification needs zero permission from anyone.
>
> Equally important is what we keep **off** the chain: the actual PDFs and personal
> data. Those live on IPFS. Only the small, critical data is on-chain. That's not a
> compromise — it's the correct architecture."

## Slide 4 — Solution walkthrough (2:30–3:30)

> "Three user roles. **Issuers** — the registrar — register a document hash with one
> transaction. **Verifiers** upload the document; we hash it locally in the browser
> and check it against the chain. **The owner** manages which institutions may issue.
> Revocation is an auditable state change — never a silent deletion."

## Slide 5 — LIVE DEMO (3:30–7:30) ← graded (25% UX + demo)

Run the demo in this exact order (practice it until it's muscle memory):

1. **Verify** — "I'll upload Alice's diploma. The browser hashes it locally — the
   file never leaves the machine — and the contract says: VALID, issued by the
   registrar on this date." *(point at issuer + timestamp)*
2. **Tamper** — "Now I edit one byte of the document and verify again. Different
   hash — NOT FOUND. That's tamper-evidence in action."
3. **Revoke** — "As the issuer, I revoke a certificate with one transaction… *(show
   the wallet popup and the tx-state stepper)* …and re-verify: REVOKED."
4. **History** — "Every action appears in the History timeline — built purely from
   contract events. This is the audit trail — immutable, reconstructed from logs, no
   database."
5. **Explorer** *(if time)* — "And here's the same transaction on Etherscan — the
> record is public and independently verifiable."

> Speaker tip: keep the MetaMask popup visible when it appears and narrate the
> transaction states ("wallet signature → pending → confirmed") — the rubric
> explicitly rewards transaction UX.

## Slide 6 — Architecture (7:30–8:30)

> "The stack is end-to-end. Layer one: a Next.js React frontend with MetaMask wallet
> connection. Layer two: Wagmi and Viem for typed contract interaction, plus IPFS for
> off-chain documents. Layer three: our Solidity contract, `CertificateRegistry`,
> deployed to the Sepolia testnet. The History page is an event indexer reading
> `CertificateIssued` and `CertificateRevoked` logs. The whole monorepo — contracts,
> tests, frontend — is on GitHub with a reproducible setup guide."

## Slide 7 — Smart contract & security (8:30–9:15) ← graded (35%)

> "The contract is deliberately small: one struct, two roles, four operations.
> Owner authorizes issuers; issuers register and revoke; anyone verifies. Security
> choices: custom errors instead of strings, zero-hash and zero-address guards,
> duplicate-issuance prevention, re-issue only after revocation, and no external
> calls — so no reentrancy surface. It's covered by **26 automated tests** —
> access control, edge cases, the full verify-status matrix."

## Slide 8 — Roadmap (9:15–9:45)

> "If we continued: decentralized identity standards (W3C Verifiable Credentials),
> multi-sig governance for the owner role, batch issuance for graduation season, and
> an indexer service for search. None of these change the core trust model — they
> extend it."

## Slide 9 — Closing (9:45–10:00)

> "VeriCert answers one question perfectly instead of ten questions poorly: *is this
> document real?* Repo, live demo, and contract address are on the slide. Thank you —
> happy to take questions."

---

## Anticipated Q&A

| Question | Answer |
|---|---|
| "Why not store the PDF on-chain?" | Cost and privacy: ~$100s per MB on-chain, and grades are personal data. The hash is sufficient for integrity — any byte change breaks verification. |
| "What if the issuer's key is stolen?" | Owner can remove the issuer and revoke affected certificates; revocations are permanent and visible. Multi-sig owner is on the roadmap. |
| "Why a blockchain instead of a signed database?" | A signed database still has one operator who can rewrite or censor history. Here the verifier trusts *math and consensus*, not an admin. |
| "Gas costs?" | On testnet, zero real cost. On mainnet, issuing is a single storage write (~50k gas) — cheap relative to the fraud it prevents. Batch issuance is on the roadmap. |
| "What happens when a student loses the PDF?" | The issuer can re-issue: same document content, or a new one with a new hash. The registry records both; revocation keeps history honest. |
