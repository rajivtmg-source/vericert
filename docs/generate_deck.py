#!/usr/bin/env python3
"""Generate VeriCert-Pitch-Deck.pptx — the 10-minute class pitch deck.

Regenerate after edits:  python3 docs/generate_deck.py
"""
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

NAVY = RGBColor(0x10, 0x26, 0x3C)
TEAL = RGBColor(0x0E, 0x74, 0x90)
INK = RGBColor(0x14, 0x20, 0x2C)
MUTED = RGBColor(0x5B, 0x6B, 0x7B)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
LIGHT = RGBColor(0xF2, 0xF6, 0xF9)
GREEN = RGBColor(0x15, 0x7F, 0x3D)
RED = RGBColor(0xB3, 0x26, 0x1E)

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
BLANK = prs.slide_layouts[6]


def _box(slide, x, y, w, h):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tb.text_frame.word_wrap = True
    return tb.text_frame


def _para(tf, text, size, color, bold=False, space_after=8, first=False, align=None):
    p = tf.paragraphs[0] if first else tf.add_paragraph()
    p.text = text
    p.space_after = Pt(space_after)
    if align is not None:
        p.alignment = align
    for run in p.runs:
        run.font.size = Pt(size)
        run.font.color.rgb = color
        run.font.bold = bold
        run.font.name = "Calibri"
    return p


def slide_base(kicker, title, footer_no):
    s = prs.slides.add_slide(BLANK)
    bar = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(0.18), prs.slide_height)
    bar.fill.solid()
    bar.fill.fore_color.rgb = TEAL
    bar.line.fill.background()
    tf = _box(s, 0.7, 0.45, 12.2, 1.5)
    _para(tf, kicker.upper(), 13, TEAL, bold=True, space_after=4, first=True)
    _para(tf, title, 34, NAVY, bold=True, space_after=0)
    ft = _box(s, 0.7, 6.95, 12.2, 0.4)
    _para(ft, f"VeriCert — On-Chain Certificate Registry   ·   {footer_no}", 10, MUTED, first=True)
    return s


# ---------------------------------------------------------------- slide 1
s = prs.slides.add_slide(BLANK)
band = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), prs.slide_width, prs.slide_height)
band.fill.solid()
band.fill.fore_color.rgb = NAVY
band.line.fill.background()
tf = _box(s, 1.0, 2.1, 11.3, 3.4)
_para(tf, "BLOCKCHAIN CAPSTONE PROJECT", 15, RGBColor(0x7F, 0xC4, 0xD4), bold=True, space_after=14, first=True)
_para(tf, "VeriCert", 60, WHITE, bold=True, space_after=6)
_para(tf, "On-Chain Certificate Registry", 30, RGBColor(0xCF, 0xE8, 0xEF), space_after=18)
_para(tf, "Document hashes on-chain. Documents off-chain.\nVerified by anyone, controlled by no one.", 17, RGBColor(0xAF, 0xC9, 0xD4), space_after=0)

# ---------------------------------------------------------------- slide 2
s = slide_base("The problem", "Credential verification is slow and spoofable", 2)
tf = _box(s, 0.7, 2.1, 6.0, 4.6)
_para(tf, "Today's reality", 18, TEAL, bold=True, first=True)
_para(tf, "•  Verifiers must phone or email the issuer — days of latency", 16, INK)
_para(tf, "•  PDFs are trivially edited and forged", 16, INK)
_para(tf, "•  Every institution keeps a siloed database", 16, INK)
_para(tf, "•  The verifier has no direct access to the issuer's ground truth", 16, INK)
box = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(7.1), Inches(2.2), Inches(5.5), Inches(3.8))
box.fill.solid()
box.fill.fore_color.rgb = LIGHT
box.line.fill.background()
tf = _box(s, 7.45, 2.55, 4.9, 3.2)
_para(tf, "The cost", 18, RED, bold=True, first=True)
_para(tf, "Diploma fraud is a global problem: forged degrees get people hired,\nlicensed, and admitted — until someone checks.", 16, INK, space_after=12)
_para(tf, "And checking is exactly what's hard.", 16, MUTED, bold=True)

# ---------------------------------------------------------------- slide 3
s = slide_base("Blockchain justification", "The right question: what must multiple parties verify?", 3)
tf = _box(s, 0.7, 2.05, 12.0, 1.2)
_para(tf, "“What critical data must multiple independent parties verify?”", 22, TEAL, bold=True, first=True)
tf = _box(s, 0.7, 3.15, 6.0, 3.4)
_para(tf, "The answer for credentials", 17, NAVY, bold=True, first=True)
_para(tf, "1.  Who issued the document", 16, INK)
_para(tf, "2.  What the document is (its hash)", 16, INK)
_para(tf, "3.  Whether it is still valid", 16, INK, space_after=10)
_para(tf, "Universities, employers, and licensing boards don't trust each other — yet all need one shared answer.", 15, MUTED)
tf = _box(s, 7.1, 3.15, 5.6, 3.4)
_para(tf, "Why a ledger fits", 17, NAVY, bold=True, first=True)
_para(tf, "✓  No central operator can alter history", 16, GREEN, bold=True)
_para(tf, "✓  Tamper-evident: revocation is visible, not deletion", 16, GREEN, bold=True)
_para(tf, "✓  Permissionless verification for everyone", 16, GREEN, bold=True)
_para(tf, "✗  Files & personal data stay OFF-chain (IPFS)", 16, MUTED)

# ---------------------------------------------------------------- slide 4
s = slide_base("Solution", "Three roles, one shared record", 4)
cols = [
    ("Issuers", "Registrar / department\nregisters a document hash\nwith one transaction.", TEAL),
    ("Verifiers", "Upload the document.\nWe hash it in the browser\nand check it on-chain.", NAVY),
    ("Owner", "Authorizes which\ninstitutions may issue.\nOversight revocation.", MUTED),
]
for i, (t, body, color) in enumerate(cols):
    x = 0.7 + i * 4.15
    card = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(2.3), Inches(3.8), Inches(3.3))
    card.fill.solid()
    card.fill.fore_color.rgb = LIGHT
    card.line.fill.background()
    tf = _box(s, x + 0.3, 2.6, 3.2, 2.8)
    _para(tf, t, 20, color, bold=True, first=True)
    _para(tf, body, 15, INK)
tf = _box(s, 0.7, 5.9, 12.0, 0.8)
_para(tf, "Revoke ≠ delete: validity state flips on-chain, the audit trail remains.", 16, TEAL, bold=True, first=True)

# ---------------------------------------------------------------- slide 5
s = slide_base("Live demo", "Demo walkthrough (4 minutes)", 5)
tf = _box(s, 0.7, 2.1, 12.0, 4.6)
steps = [
    ("1.  Verify", "upload Alice's diploma → hash computed locally → VALID, issuer + timestamp shown"),
    ("2.  Tamper", "edit one byte of the file → different hash → NOT FOUND"),
    ("3.  Revoke", "issuer revokes with one transaction (wallet popup + tx-state stepper) → REVOKED"),
    ("4.  History", "timeline rebuilt purely from contract events — immutable audit trail"),
    ("5.  Explorer", "the same transaction on Etherscan — publicly, independently verifiable"),
]
first = True
for t, body in steps:
    p = _para(tf, f"{t}   —   {body}", 17, INK, first=first, space_after=14)
    first = False
tf2 = _box(s, 0.7, 6.15, 12.0, 0.6)
_para(tf2, "Demo URL + contract address on the closing slide.", 13, MUTED, first=True)

# ---------------------------------------------------------------- slide 6
s = slide_base("Architecture", "100% end-to-end stack", 6)
layers = [
    ("LAYER 1 · CLIENT", "React / Next.js frontend + MetaMask wallet connection", NAVY),
    ("LAYER 2 · BRIDGE", "Wagmi / Viem + IPFS storage for documents & metadata", TEAL),
    ("LAYER 3 · PROTOCOL", "Solidity CertificateRegistry deployed to Sepolia testnet", GREEN),
]
for i, (k, v, color) in enumerate(layers):
    y = 2.25 + i * 1.25
    card = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.7), Inches(y), Inches(7.6), Inches(1.0))
    card.fill.solid()
    card.fill.fore_color.rgb = color
    card.line.fill.background()
    tf = _box(s, 1.0, y + 0.12, 7.1, 0.8)
    _para(tf, k, 11, RGBColor(0xCF, 0xE8, 0xEF), bold=True, first=True, space_after=2)
    _para(tf, v, 15, WHITE, bold=True)
tf = _box(s, 8.8, 2.35, 4.0, 3.6)
_para(tf, "Also delivered", 16, NAVY, bold=True, first=True)
_para(tf, "•  Automated tests (Hardhat)", 14, INK)
_para(tf, "•  Event indexing → live timeline", 14, INK)
_para(tf, "•  Transaction-state UX", 14, INK)
_para(tf, "•  Etherscan-verified source", 14, INK)

# ---------------------------------------------------------------- slide 7
s = slide_base("Smart contract & security", "Small surface, tested behavior", 7)
tf = _box(s, 0.7, 2.1, 6.1, 4.5)
_para(tf, "CertificateRegistry", 18, TEAL, bold=True, first=True)
_para(tf, "•  One struct, two roles, four operations", 16, INK)
_para(tf, "•  addIssuer / removeIssuer (owner)", 16, INK)
_para(tf, "•  issueCertificate(hash, uri) (issuers)", 16, INK)
_para(tf, "•  revokeCertificate (issuer or owner)", 16, INK)
_para(tf, "•  verify(hash) → NotFound / Valid / Revoked", 16, INK)
tf = _box(s, 7.1, 2.1, 5.6, 4.5)
_para(tf, "Security choices", 18, TEAL, bold=True, first=True)
_para(tf, "✓  Custom errors, zero-hash/zero-address guards", 15, GREEN, bold=True)
_para(tf, "✓  Duplicate-issuance prevention", 15, GREEN, bold=True)
_para(tf, "✓  Re-issue only after revocation", 15, GREEN, bold=True)
_para(tf, "✓  No external calls → no reentrancy surface", 15, GREEN, bold=True)
_para(tf, "✓  26 automated tests: access control, edge cases, status matrix", 15, GREEN, bold=True)

# ---------------------------------------------------------------- slide 8
s = slide_base("Roadmap", "What we'd build next", 8)
tf = _box(s, 0.7, 2.2, 12.0, 4.2)
items = [
    ("W3C Verifiable Credentials", "interoperability with digital-wallet standards"),
    ("Multi-sig governance", "owner role behind a threshold signature"),
    ("Batch issuance", "graduation season: hundreds of certificates per tx"),
    ("Indexer service", "full-text search across the public registry"),
]
first = True
for t, body in items:
    _para(tf, f"→   {t}  —  {body}", 18, INK, first=first, space_after=16)
    first = False
_para(tf, "None of these change the core trust model — they extend it.", 15, MUTED)

# ---------------------------------------------------------------- slide 9
s = prs.slides.add_slide(BLANK)
band = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), prs.slide_width, prs.slide_height)
band.fill.solid()
band.fill.fore_color.rgb = NAVY
band.line.fill.background()
tf = _box(s, 1.0, 2.0, 11.3, 3.8)
_para(tf, "THANK YOU", 15, RGBColor(0x7F, 0xC4, 0xD4), bold=True, space_after=12, first=True)
_para(tf, "One question answered perfectly:\nis this document real?", 38, WHITE, bold=True, space_after=20)
_para(tf, "GitHub repo  ·  Live demo  ·  Verified Sepolia contract", 18, RGBColor(0xCF, 0xE8, 0xEF), space_after=6)
_para(tf, "(links filled in on the final version — see README)", 13, RGBColor(0x8F, 0xAF, 0xBD))

out = "docs/VeriCert-Pitch-Deck.pptx"
prs.save(out)
print(f"Wrote {out} ({len(prs.slides.__iter__.__self__._sldIdLst)} slides)")
