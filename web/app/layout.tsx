import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rotation Lab — NBA lineup and rotation analysis",
  description:
    "How much of an NBA lineup's net rating is real? Lineup ratings with uncertainty, player impact, and rest effects.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="top">
          <div className="inner">
            <Link href="/" className="brand">
              Rotation<span>Lab</span>
            </Link>
            <Link href="/" className="link">
              Teams
            </Link>
            <Link href="/method" className="link">
              Method
            </Link>
            <span className="muted small" style={{ marginLeft: "auto" }}>
              AQX Data Bowl 5.0
            </span>
          </div>
        </nav>
        <main className="wrap">{children}</main>
      </body>
    </html>
  );
}
