import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rotation Lab — Basketball rotation intelligence",
  description:
    "See any five as jerseys on a half court. Rotation Lab turns one NBA season of play-by-play into lineup ratings, player impact and rest signals.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="top">
          <div className="inner">
            <Link href="/" className="brand">
              <span className="brand-mark" aria-hidden="true">R</span>
              <span className="brand-word">Rotation<span>Lab</span></span>
            </Link>
            <div className="nav-links">
              <Link href="/dashboard" className="link">Workspace</Link>
              <Link href="/teams" className="link">Teams</Link>
              <Link href="/lineups" className="link">Lineups</Link>
              <Link href="/players" className="link">Players</Link>
              <Link href="/rotation" className="link">Rotation</Link>
              <Link href="/method" className="link">Method</Link>
            </div>
            <Link href="/onboarding" className="nav-cta">
              Get started <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </nav>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="site-footer-inner">
            <div className="brand">
              <span className="brand-mark" aria-hidden="true">R</span>
              <span className="brand-word">Rotation<span>Lab</span></span>
            </div>
            <p>
              Basketball rotation intelligence. Research prototype on a historical NBA sample.
              Not a live team-management system and not an official NBA product.
            </p>
            <div className="site-footer-links">
              <Link href="/dashboard">Workspace</Link>
              <Link href="/teams">Teams</Link>
              <Link href="/lineups">Lineups</Link>
              <Link href="/method">Method</Link>
              <Link href="/onboarding">Onboarding</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
