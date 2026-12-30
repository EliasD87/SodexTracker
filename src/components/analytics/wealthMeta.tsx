"use client";

import { Banknote, Bot, BrainCircuit, Building2, CircleDollarSign, Coins, Cpu, HandCoins, Laptop, MemoryStick, Monitor, TrendingUp, type LucideIcon } from "lucide-react";
import type { WealthProduct } from "@/lib/wealthTvl";
import { TokenIcon } from "@/components/TokenIcon";

/**
 * SoDEX Wealth as SoDEX itself presents it: each product's own name and the
 * group it sits in on the Wealth page, plus a picture of what it holds and,
 * where SoDEX has one, its logo.
 */

export type WealthGroup = "specialty" | "etf" | "stable";

// Shades of the text colour, not hues: the groups read apart without colouring the page.
export const GROUPS: { key: WealthGroup; label: string; color: string }[] = [
  { key: "specialty", label: "Specialty", color: "var(--text)" },
  { key: "etf", label: "Curated ETF", color: "var(--text-muted)" },
  { key: "stable", label: "Stable Earn", color: "var(--text-faint)" },
];
export const GROUP = Object.fromEntries(GROUPS.map((g) => [g.key, g])) as Record<WealthGroup, (typeof GROUPS)[number]>;

/**
 * Browsers keep these for a year (see next.config.ts), so raise ART_VERSION whenever a
 * picture changes. Drawn at up to ~280px; 560px files cover sharp screens.
 */
const ART_VERSION = 2;
const art = (name: string) => `/wealth/${name}.webp?v=${ART_VERSION}`;

/**
 * `image` is a cut-out object in public/wealth: transparent around it, trimmed to its edges,
 * one file for both themes.
 */
type Meta = { name: string; group: WealthGroup; ticker?: string; Icon: LucideIcon; logo?: string; image?: string };

/** By fund id, as SoDEX's Wealth page names and groups them. */
const META: Record<string, Meta> = {
  CXMT: { image: art("cxmt"), name: "CXMT Vault", group: "specialty", Icon: MemoryStick, logo: "CXMT" },
  // The picture is Claude's symbol, the starburst (Wikimedia Commons, Claude_AI_symbol.svg).
  antb: { image: art("ant-believers"), name: "ANT Believers", group: "specialty", Icon: BrainCircuit },
  UNITREE: { image: art("unitree"), name: "Unitree Vault", group: "specialty", Icon: Bot },
  vSMH: { image: art("us-semis-25"), name: "US Semis 25", group: "specialty", ticker: "SMH", Icon: Cpu },
  vSTRC: {
    image: art("strategy-preferred-yield"),
    name: "Strategy Preferred Yield",
    group: "specialty",
    ticker: "STRC",
    Icon: Building2,
    logo: "MSTR",
  },
  vQQQ: { image: art("us-tech-100"), name: "US Tech 100", group: "etf", ticker: "QQQ", Icon: Laptop, logo: "USTECH100" },
  vVOO: { image: art("us-500"), name: "US 500", group: "etf", ticker: "VOO", Icon: TrendingUp, logo: "US500" },
  vSCHD: { image: art("us-selected-dividend"), name: "US Selected Dividend", group: "etf", ticker: "SCHD", Icon: HandCoins },
  vVYM: { image: art("us-broad-dividend"), name: "US Broad Dividend", group: "etf", ticker: "VYM", Icon: Coins },
  vVGT: { image: art("us-broad-tech"), name: "US Broad Tech", group: "etf", ticker: "VGT", Icon: Monitor },
  vBOXX: { image: art("us-cash-yield"), name: "US Cash Yield", group: "stable", ticker: "BOXX", Icon: Banknote },
  "Morpho-Earn": { image: art("usdc-earn"), name: "USDC Earn", group: "stable", Icon: CircleDollarSign, logo: "USDC" },
};

/** Every picture, for the Wealth page to start loading before its figures arrive. */
export const WEALTH_ART = Object.values(META).flatMap((m) => m.image ?? []);

/** A product SoDEX adds later still shows: its API name, grouped by its kind. */
function fallback(p: WealthProduct): Meta {
  const name = p.name.replace(/\s+fund$/i, "").replace(/^v(?=[A-Z]{2})/, "");
  return p.kind === "earn"
    ? { name, group: "stable", Icon: CircleDollarSign }
    : p.kind === "vault"
      ? { name, group: "specialty", Icon: Building2 }
      : { name, group: "etf", Icon: TrendingUp };
}

export const metaOf = (p: WealthProduct): Meta => META[p.fundId] ?? fallback(p);
export const productName = (p: WealthProduct) => metaOf(p).name;
export const groupOf = (p: WealthProduct) => metaOf(p).group;

/** The group, as a small plain outlined tag. */
export function GroupTag({ p }: { p: WealthProduct }) {
  const g = GROUP[groupOf(p)];
  return (
    <span
      className="shrink-0 px-1.5 py-[2px] text-[10px] font-semibold leading-none whitespace-nowrap"
      style={{ color: "var(--text-muted)", border: "1px solid var(--border)", borderRadius: 4 }}
    >
      {g.label}
    </span>
  );
}

/** The product's logo where SoDEX has one (in greyscale, to keep the page neutral), else its picture in a small square. */
export function ProductMark({ p, size = 18 }: { p: WealthProduct; size?: number }) {
  const m = metaOf(p);
  if (m.logo) {
    return (
      <span className="shrink-0 inline-flex" style={{ filter: "grayscale(1)", opacity: 0.9 }}>
        <TokenIcon symbol={m.logo} size={size} />
      </span>
    );
  }
  return (
    <span
      className="shrink-0 inline-flex items-center justify-center"
      style={{ width: size, height: size, borderRadius: size * 0.3, background: "var(--bg-elevated)", border: "1px solid var(--border)", color: "var(--text-muted)" }}
      aria-hidden
    >
      <m.Icon size={Math.round(size * 0.62)} strokeWidth={2.2} />
    </span>
  );
}
