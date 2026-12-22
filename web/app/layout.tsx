import "./globals.css";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata = {
  title: "MedAtlas",
  description: "System-wise medical notes, MCQs and drugs in English, Roman Urdu and Urdu.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header style={{ borderBottom: "1px solid var(--line)" }}>
          <div className="mx-auto max-w-2xl px-4 py-3">
            <Link href="/" style={{ fontWeight: 800, textDecoration: "none", color: "var(--accent)" }}>
              MedAtlas
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-2xl px-4 py-5">{children}</main>
      </body>
    </html>
  );
}
