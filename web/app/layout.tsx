import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rotation Lab — Basketball intelligence for smarter rotations",
  description: "Explore lineup combinations, player impact and workload signals to make better basketball rotation decisions.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="top">
          <div className="inner">
            <Link href="/" className="brand"><span className="brand-mark">R</span> Rotation<span>Lab</span></Link>
            <div className="nav-links">
              <Link href="/dashboard" className="link">Workspace</Link>
              <Link href="/teams" className="link">Teams</Link>
              <Link href="/lineups" className="link">Lineups</Link>
              <Link href="/players" className="link">Players</Link>
              <Link href="/method" className="link">Methodology</Link>
            </div>
            <Link href="/dashboard" className="nav-cta">Open workspace <span>↗</span></Link>
          </div>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
