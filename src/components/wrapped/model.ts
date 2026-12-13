/**
 * What a wallet's Wrapped is made of, whichever way it was read (live from
 * SoDEX or made up for the design preview), plus the story order and the
 * formatting every card shares.
 */

export type TraderTypeKey = "maker" | "machine" | "sprinter" | "diamond" | "sniper" | "explorer" | "comeback" | "steady" | "newcomer";

export interface TraderType {
  key: TraderTypeKey;
  name: string;
  blurb: string;
}

export const TRADER_TYPES: Record<TraderTypeKey, TraderType> = {
  maker: { key: "maker", name: "The Market Maker", blurb: "Most of your fills rested on the book. Patient, precise, paid to wait." },
  machine: { key: "machine", name: "The Machine", blurb: "Thousands of positions. You don't sleep, you rebalance." },
  sprinter: { key: "sprinter", name: "The Sprinter", blurb: "In and out before the candle closes. Speed is your edge." },
  diamond: { key: "diamond", name: "Diamond Hands", blurb: "You held through the noise. Days, not minutes." },
  sniper: { key: "sniper", name: "The Sniper", blurb: "Few shots, most of them on target." },
  explorer: { key: "explorer", name: "The Explorer", blurb: "Eight markets and counting. You go where the action is." },
  comeback: { key: "comeback", name: "The Comeback Kid", blurb: "Your toughest month came right before your best one." },
  steady: { key: "steady", name: "Steady Hand", blurb: "No drama, just a plan you kept to." },
  newcomer: { key: "newcomer", name: "The Newcomer", blurb: "You dipped a toe in this year. The water's warm." },
};

export interface Day {
  /** Midnight UTC. */
  t: number;
  /** That day's PnL change. */
  pnl: number;
  traded: boolean;
}

export interface Wrapped {
  /** "live" for a real wallet; the preview's made-up wallets have their own ids. */
  id: "live" | "active" | "quiet" | "new" | "whale";
  address: string;
  traded: boolean;
  volume: number;
  volumeRank: number | null;
  traders: number;
  pnl: number;
  /** Running PnL through 2026, one point a day. */
  curve: number[];
  days: Day[];
  months: number[];
  best: { t: number; pnl: number } | null;
  worst: { t: number; pnl: number } | null;
  activeDays: number;
  streak: number;
  fav: { symbol: string; share: number } | null;
  others: { symbol: string; share: number }[];
  markets: number;
  positions: number;
  positionsCapped: boolean;
  winRate: number;
  biggestWin: { symbol: string; long: boolean; pnl: number; t: number } | null;
  makerShare: number;
  /** Share of closed positions that were longs. */
  longShare: number;
  /** Trades by hour of day, UTC, from the recent sample. */
  hours: number[];
  /** Closed positions by leverage. */
  leverage: { x: number; n: number }[];
  type: TraderType;
  squad: { name: string; role: "joined" | "built"; boost: string; members: number } | null;
  /** Counts estimated from samples, for wallets with too much history to read in full. */
  approx: boolean;
  /** The day the wallet started on SoDEX, when that was during 2026. */
  since: number | null;
  /** Where "days traded" came from: real trades, or (for huge histories) days the PnL moved. */
  daysSource: "trades" | "chart";
  /** The leaderboard rows around this wallet (top 1,000 only; SoDEX lists no more). */
  neighbours: { rank: number; volume: number }[] | null;
  /** For huge histories: about how many trades, one every how many seconds, and the busiest 1,000. */
  tempo: { trades: number; everySec: number; busiestHours: number } | null;
}

export const YEAR_START = Date.UTC(2026, 0, 1);
export const DAY = 86_400_000;

export function summarise(days: Day[]) {
  const curve: number[] = [];
  const months = new Array(12).fill(0);
  let run = 0;
  let best: Day | null = null;
  let worst: Day | null = null;
  let streak = 0;
  let cur = 0;
  for (const d of days) {
    run += d.pnl;
    curve.push(run);
    months[new Date(d.t).getUTCMonth()] += d.pnl;
    if (d.pnl !== 0) {
      if (!best || d.pnl > best.pnl) best = d;
      if (!worst || d.pnl < worst.pnl) worst = d;
    }
    if (d.traded) {
      cur += 1;
      streak = Math.max(streak, cur);
    } else cur = 0;
  }
  return {
    curve,
    months,
    best: best && best.pnl > 0 ? { t: best.t, pnl: best.pnl } : null,
    worst: worst && worst.pnl < 0 ? { t: worst.t, pnl: worst.pnl } : null,
    activeDays: days.filter((d) => d.traded).length,
    streak,
  };
}

export type CardKind = "intro" | "volume" | "pace" | "rank" | "pnl" | "tempo" | "longshort" | "clock" | "leverage" | "days" | "months" | "market" | "active" | "trades" | "squad" | "type" | "summary" | "empty";

/** Which cards a wallet gets: a card with nothing to say is left out. */
export function storyFor(w: Wrapped): CardKind[] {
  if (!w.traded) return ["empty"];
  const out: CardKind[] = ["intro", "volume"];
  if (w.activeDays > 0) out.push("pace");
  if (w.volumeRank) out.push("rank");
  out.push("pnl");
  if (w.tempo) out.push("tempo");
  if (w.best && w.worst && w.activeDays >= 5) out.push("days");
  if (w.activeDays >= 20) out.push("months");
  if (w.fav) out.push("market");
  if (w.positions >= 5) out.push("longshort");
  if (w.hours.reduce((a, b) => a + b, 0) >= 20) out.push("clock");
  if (w.leverage.length > 0 && w.positions >= 5) out.push("leverage");
  out.push("active");
  if (w.positions > 0) out.push("trades");
  if (w.squad) out.push("squad");
  out.push("type", "summary");
  return out;
}

export const CARD_LABEL: Record<CardKind, string> = {
  intro: "Intro",
  volume: "Volume",
  pace: "Your pace",
  rank: "Volume rank",
  longshort: "Long or short",
  clock: "When you trade",
  leverage: "Go-to leverage",
  pnl: "Net PnL",
  tempo: "Your tempo",
  days: "Best and toughest day",
  months: "Month by month",
  market: "Favourite market",
  active: "Days you traded",
  trades: "Positions and biggest win",
  squad: "Squad",
  type: "Trader type",
  summary: "Summary poster",
  empty: "Never traded",
};

/* ── Formatting ─────────────────────────────────────────────────────────── */

export function money(v: number, opts: { sign?: boolean; exact?: boolean } = {}): string {
  const a = Math.abs(v);
  const s = v < 0 ? "−" : opts.sign && v > 0 ? "+" : "";
  if (opts.exact) return `${s}$${Math.round(a).toLocaleString("en-US")}`;
  if (a >= 1e9) return `${s}$${(a / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `${s}$${(a / 1e6).toFixed(1)}M`;
  if (a >= 1e4) return `${s}$${(a / 1e3).toFixed(1)}K`;
  if (a >= 100) return `${s}$${Math.round(a).toLocaleString("en-US")}`;
  return `${s}$${a.toFixed(2)}`;
}

export const days = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "day" : "days"}`;

export const pct = (v: number, digits = 0) => `${(v * 100).toFixed(digits)}%`;

/** "top 0.15%", with enough digits that the very top doesn't read as 0%. */
export function topPct(rank: number, total: number): string {
  const p = (rank / total) * 100;
  const d = p < 0.1 ? 2 : p < 1 ? 2 : p < 10 ? 1 : 0;
  return `top ${Math.max(p, 0.01).toFixed(d)}%`;
}

export const dateLabel = (t: number) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const shortAddress = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;

export const base = (symbol: string) => symbol.split(/[-_/]/)[0];

/** A line through the curve as an SVG path, in a w×h box. */
export function curvePath(curve: number[], w: number, h: number, pad = 4): { line: string; area: string } {
  if (curve.length < 2) return { line: "", area: "" };
  const lo = Math.min(0, ...curve);
  const hi = Math.max(0, ...curve);
  const span = hi - lo || 1;
  const step = Math.max(1, Math.floor(curve.length / 120));
  const pts: [number, number][] = [];
  for (let i = 0; i < curve.length; i += step) pts.push([(i / (curve.length - 1)) * w, pad + (1 - (curve[i] - lo) / span) * (h - pad * 2)]);
  const last = curve.length - 1;
  pts.push([w, pad + (1 - (curve[last] - lo) / span) * (h - pad * 2)]);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return { line, area: `${line} L${w} ${h} L0 ${h} Z` };
}
