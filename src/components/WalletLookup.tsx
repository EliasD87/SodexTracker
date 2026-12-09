"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

/** A full-width "look up a wallet" box that opens the address in the Tracker. */
export function WalletLookup({ autoFocus = false }: { autoFocus?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) router.push(`/tracker?address=${encodeURIComponent(q.trim())}`);
      }}
      className="flex items-center gap-2.5 h-11 pl-3.5 pr-1.5 rounded-[11px] w-full focus-within:shadow-[0_0_0_3px_var(--accent-dim)] transition-shadow"
      style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
    >
      <Search size={15} style={{ color: "var(--text-muted)" }} aria-hidden />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Look up a wallet address"
        aria-label="Wallet address"
        autoFocus={autoFocus}
        className="flex-1 min-w-0 bg-transparent outline-none text-[13.5px]"
        style={{ color: "var(--text)" }}
      />
      <button
        type="submit"
        className="tag h-8 px-3 rounded-[8px] font-semibold"
        style={{ background: "var(--accent)", color: "var(--accent-fg)" }}
      >
        Track
      </button>
    </form>
  );
}
