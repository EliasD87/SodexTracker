import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { WalletLookup } from "@/components/WalletLookup";

export const metadata: Metadata = {
  title: "Page not found — SoDEX Tracker",
  description: "This page doesn't exist on SoDEX Tracker.",
  robots: { index: false },
};

const PLACES = [
  { href: "/", label: "Stats", note: "Volume, traders and markets" },
  { href: "/leaderboard", label: "Leaderboard", note: "Top traders by PnL and volume" },
  { href: "/portfolio", label: "Portfolio", note: "Your wallets in one place" },
  { href: "/analytics/markets", label: "Markets", note: "Every SoDEX pair" },
];

/** A broken candle: the brand mark, snapped in two. */
function BrokenCandle() {
  return (
    <svg width="40" height="64" viewBox="0 0 16 24" fill="none" aria-hidden="true">
      <line x1="8" y1="1.5" x2="8" y2="6" stroke="var(--text-muted)" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M4.6 8.7a2.7 2.7 0 0 1 2.7-2.7h1.4a2.7 2.7 0 0 1 2.7 2.7v2.1l-3.4 1.4-3.4-1.4z" fill="var(--text)" />
      <path d="M4.6 13.3l3.4 1.4 3.4-1.4v2.3a2.7 2.7 0 0 1-2.7 2.7H7.3a2.7 2.7 0 0 1-2.7-2.7z" fill="var(--red)" transform="translate(0.6 1.6) rotate(6 8 15)" />
      <line x1="8.6" y1="20" x2="8.6" y2="23" stroke="var(--text-muted)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export default function NotFound() {
  return (
    <main>
      <Navbar />
      <div className="max-w-[560px] mx-auto px-5 pt-32 pb-20">
        <BrokenCandle />
        <p className="tag mt-7" style={{ color: "var(--text-muted)" }}>
          Error 404
        </p>
        <h1
          className="mt-2 text-[30px] sm:text-[38px] font-bold leading-[1.05]"
          style={{ color: "var(--text)", letterSpacing: "-0.02em" }}
        >
          This page isn&apos;t on the chart.
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
          The link may be old, or the address mistyped. If you were after a wallet, look it up here.
        </p>

        <div className="mt-7">
          <WalletLookup />
        </div>

        <nav aria-label="Popular pages" className="mt-9 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {PLACES.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="group block px-4 py-3.5 rounded-[11px] transition-colors hover:bg-[var(--bg-elevated)]"
              style={{ border: "1px solid var(--border)" }}
            >
              <span className="block text-[14px] font-semibold" style={{ color: "var(--text)" }}>
                {p.label} <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
              </span>
              <span className="block mt-0.5 text-[12.5px]" style={{ color: "var(--text-muted)" }}>
                {p.note}
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
