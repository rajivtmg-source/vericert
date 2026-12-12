import "./globals.css";
import Link from "next/link";
import { Providers } from "./providers";
import { ConnectButton } from "@/components/ConnectButton";

export const metadata = {
  title: "VeriCert — On-Chain Certificate Registry",
  description:
    "Tamper-proof certificate verification: document hashes on-chain, documents off-chain on IPFS.",
};

const NAV = [
  { href: "/", label: "Overview" },
  { href: "/verify", label: "Verify" },
  { href: "/issue", label: "Issue" },
  { href: "/history", label: "History" },
  { href: "/admin", label: "Admin" },
];

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <header className="site-header">
            <div className="inner">
              <Link href="/" className="brand">
                <span className="logo">✓</span>
                VeriCert
              </Link>
              <nav className="nav">
                {NAV.map((item) => (
                  <Link key={item.href} href={item.href}>
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="header-right">
                <ConnectButton />
              </div>
            </div>
          </header>
          <main className="container">{children}</main>
          <footer className="footer">
            VeriCert — blockchain capstone project · Smart contracts on a public
            testnet · Documents on IPFS · Hashes on-chain
          </footer>
        </Providers>
      </body>
    </html>
  );
}
