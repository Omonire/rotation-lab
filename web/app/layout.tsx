import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import "./redesign.css";

export const metadata: Metadata = {
  title: "Rotation Lab — Basketball intelligence, built around the five",
  description:
    "Explore NBA lineups, player impact and rotation signals through interactive court visualizations and transparent historical data.",
};

const navigation = [
  { href: "/dashboard", label: "Workspace" },
  { href: "/teams", label: "Teams" },
  { href: "/lineups", label: "Lineups" },
  { href: "/players", label: "Players" },
  { href: "/rotation", label: "Rotation" },
  { href: "/method", label: "Method" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="top" aria-label="Main navigation">
          <div className="inner">
            <Link href="/" className="brand" aria-label="Rotation Lab home">
              <span className="brand-mark" aria-hidden="true">R</span>
              <span className="brand-word">Rotation<span>Lab</span></span>
            </Link>
            <div className="nav-links">
              {navigation.map((item) => (
                <Link href={item.href} className="link" key={item.href}>
                  {item.label}
                </Link>
              ))}
            </div>
            <Link href="/onboarding" className="nav-cta">
              Explore the lab <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </nav>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="site-footer-inner">
            <Link href="/" className="brand" aria-label="Rotation Lab home">
              <span className="brand-mark" aria-hidden="true">R</span>
              <span className="brand-word">Rotation<span>Lab</span></span>
            </Link>
            <p>
              Basketball rotation intelligence, built from a historical NBA sample.
              Research prototype only — not a live team-management system or an official NBA product.
            </p>
            <div className="site-footer-links">
              {navigation.map((item) => (
                <Link href={item.href} key={item.href}>{item.label}</Link>
              ))}
              <Link href="/onboarding">Get started</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
