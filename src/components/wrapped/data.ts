"use client";

/**
 * One wallet's Wrapped, read live from SoDEX in the browser (the user's own
 * IP, like the Tracker). The plan behind it is in WRAPPED_DATA_PLAN.md:
 *
 *  1. A few cheap calls give the exact year: account, the daily PnL chart,
 *     the 12-month overview and the leaderboard rank.
 *  2. Trade history is read by tier, decided by the first page of each list.
 *     Light wallets are read in full; medium ones are paged back to 1 Jan;
 *     heavy ones (a top trader makes ~1,000 trades a day) are sampled at
 *     evenly spaced points through the year, and their counts are estimates.
 *
 * At most six requests run at once, every answer goes through the shared
 * fetch cache, and the finished Wrapped is kept in localStorage for a day,
 * so opening it again costs nothing.
 */

import { useEffect, useState } from "react";
import { cachedApiFetch } from "@/lib/fetchCache";
import { DATA, GW, fetchAccount, fetchChart, fetchOverview, type ChartPoint } from "@/lib/wallet/api";
import { fetchPage, fetchRank } from "@/components/leaderboard/data";
import { SQUADS_LIVE } from "@/lib/features";
import type { Squad } from "@/lib/squadStore";
import { DAY, summarise, TRADER_TYPES, YEAR_START, type Day, type TraderType, type Wrapped } from "./model";

const n = (v: string | number | null | undefined) => {
  const x = typeof v === "number" ? v : parseFloat(v ?? "");
  return Number.isFinite(x) ? x : 0;
};

/** Requests to SoDEX at once, for one wallet (from the visitor's own browser and IP). */
const PARALLEL = 6;
const PAGE = 1000;
/** Up to this many rows in 2026 we read every page; past it we sample. */
const READ_ALL_UP_TO = 5_000;
/** Pages sampled across the year for a heavy list, besides the latest. */
const SAMPLES = 6;

function limiter(max: number) {
  let active = 0;
  const queue: (() => void)[] = [];
  return async <T>(fn: () => Promise<T>): Promise<T> => {
    if (active >= max) await new Promise<void>((r) => queue.push(r));
    active += 1;
    try {
      return await fn();
    } finally {
      active -= 1;
      queue.shift()?.();
    }
  };
}

/** Asks again after 1.5 s, 3 s and 6 s when SoDEX is busy (429) or slow, then gives up. */
async function patient<T>(fn: () => Promise<T>): Promise<T> {
  for (const wait of [1500, 3000, 6000]) {
    try {
      return await fn();
    } catch {
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  return fn();
}

/* ── Raw shapes ─────────────────────────────────────────────────────────── */

type RawTrade = { trade_id: number; symbol_id: number; side: number; price: string; quantity: string; ts_ms: number; is_maker: boolean };
type RawPos = {
  position_id: number;
  symbol_id: number;
  position_side: number;
  avg_entry_price: string;
  avg_close_price: string;
  realized_pnl: string;
  cum_trading_fee: string;
  leverage: number;
  created_at: number;
  updated_at: number;
};

interface Trade {
  market: string;
  value: number;
  maker: boolean;
  t: number;
}

interface Position {
  market: string;
  long: boolean;
  pnl: number;
  leverage: number;
  opened: number;
  closed: number;
}

/* ── History, by tier ───────────────────────────────────────────────────── */

interface List<T> {
  /** Rows from 2026: all of them, or a sample. */
  rows: T[];
  /** Every 2026 row was read. */
  exact: boolean;
  /** How many rows 2026 holds: exact, or estimated from the samples. */
  count: number;
  /** The fastest 1,000 rows we saw took this long, in ms; null if no page was full. */
  densest: number | null;
  /** Where the latest page starts: every row since then was read. */
  recentFrom: number;
}

/**
 * One history list (perps trades, spot trades or positions). The latest page
 * says how busy the wallet is; from there it reads everything, pages back, or
 * samples the year.
 */
async function readList<R>(path: string, aid: number, ts: (r: R) => number, id: (r: R) => number, slot: ReturnType<typeof limiter>, now: number, from: number): Promise<List<R>> {
  const get = (end?: number) =>
    slot(() => patient(() => cachedApiFetch<R[]>(`${DATA}/${path}?account_id=${aid}&limit=${PAGE}${end ? `&end_ts=${end}` : ""}`, 1, 10 * 60_000))).then((d) => (Array.isArray(d) ? d : []));
  const in2026 = (r: R) => ts(r) >= YEAR_START;
  const span = (page: R[]) => (page.length > 1 ? ts(page[0]) - ts(page[page.length - 1]) : 0);

  const first = await get();
  const oldest = first.length ? ts(first[first.length - 1]) : now;
  // Light: one page holds the whole year.
  if (first.length < PAGE || oldest < YEAR_START) {
    const rows = first.filter(in2026);
    return { rows, exact: true, count: rows.length, densest: first.length === PAGE ? span(first) : null, recentFrom: YEAR_START };
  }

  const rate = PAGE / Math.max(span(first), 60_000);
  const estimate = rate * (now - from);

  // Medium: page back to 1 January.
  if (estimate <= READ_ALL_UP_TO) {
    const all = [...first];
    let end = oldest - 1;
    for (let i = 0; i < 8; i++) {
      const page = await get(end);
      all.push(...page);
      if (page.length < PAGE || ts(page[page.length - 1]) < YEAR_START) break;
      end = ts(page[page.length - 1]) - 1;
    }
    const rows = all.filter(in2026);
    const reached = all.length > 0 && ts(all[all.length - 1]) < YEAR_START;
    return { rows, exact: reached || all.length % PAGE !== 0, count: rows.length, densest: span(first), recentFrom: oldest };
  }

  // Heavy: split the time before the latest page, from the wallet's first day, into slices and read the
  // latest page of each. These pages are a sample for shares (markets, sides, hours); the counts for heavy
  // wallets come from volume instead (see loadWrapped), because a burst in one slice can't be stretched over it.
  const sliceLen = Math.max(0, oldest - from) / SAMPLES;
  const ends = sliceLen > 0 ? Array.from({ length: SAMPLES }, (_, i) => Math.round(from + (i + 1) * sliceLen)) : [];
  const pages = await Promise.all(ends.map((e) => get(e).catch(() => [] as R[])));
  let count = PAGE;
  let densest = span(first);
  const seen = new Set(first.map(id));
  const rows = first.filter(in2026);
  pages.forEach((page, i) => {
    const start = ends[i] - sliceLen;
    const inSlice = page.filter((r) => ts(r) >= start);
    if (page.length === PAGE && ts(page[page.length - 1]) > start) {
      // The slice holds more than one page: scale up by how much of it the page covered.
      count += PAGE * (sliceLen / Math.max(ends[i] - ts(page[page.length - 1]), 60_000));
      densest = Math.min(densest, span(page));
    } else count += inSlice.length;
    for (const r of inSlice) {
      if (!seen.has(id(r)) && in2026(r)) {
        seen.add(id(r));
        rows.push(r);
      }
    }
  });
  return { rows, exact: false, count: Math.round(count), densest, recentFrom: oldest };
}

/* ── Markets ────────────────────────────────────────────────────────────── */

async function symbols(engine: "perps" | "spot"): Promise<Map<number, string>> {
  const rows = await cachedApiFetch<{ id: number; name: string; displayName?: string }[]>(`${GW}/${engine}/markets/symbols`, 2, 30 * 60_000).catch(() => []);
  return new Map(rows.map((s) => [s.id, s.displayName || s.name]));
}

/** "vBTC_vUSDC" and "BTC/USDC" both read as BTC; perps keep their own names. */
const coin = (market: string) => market.split(/[-_/]/)[0].replace(/^v(?=[A-Z0-9])/, "");

/* ── Squad ──────────────────────────────────────────────────────────────── */

async function squadOf(address: string): Promise<Wrapped["squad"]> {
  if (!SQUADS_LIVE) return null;
  const res = await fetch(`/api/analytics/squads/lookup?address=${address}`).then((r) => r.json()).catch(() => null);
  const d = res?.data as { available?: boolean; joined?: Squad | null; built?: Squad | null; boost?: { squads: number } } | undefined;
  if (!d?.available) return null;
  const built = d.built && d.built.members > 0 ? d.built : null;
  const sq = built ?? d.joined ?? null;
  if (!sq) return null;
  return {
    name: sq.name || "Your squad",
    role: built ? "built" : "joined",
    boost: `+${Math.round((d.boost?.squads ?? sq.boost) * 100)}%`,
    members: sq.members + 1,
  };
}

/* ── Trader type ────────────────────────────────────────────────────────── */

function median(xs: number[]): number {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

/** A kind label from the year's numbers. Never about losing. */
function classify(o: { trades: number; positions: number; makerShare: number; holdMs: number; winRate: number; markets: number; months: number[]; activeDays: number }): TraderType {
  if (o.positions < 10 && o.trades < 30) return TRADER_TYPES.newcomer;
  if (o.trades >= 50_000 || o.positions >= 20_000) return TRADER_TYPES.machine;
  if (o.makerShare >= 0.6) return TRADER_TYPES.maker;
  if (o.positions >= 30 && o.holdMs > 0 && o.holdMs < 15 * 60_000) return TRADER_TYPES.sprinter;
  if (o.holdMs > 2 * DAY) return TRADER_TYPES.diamond;
  if (o.winRate >= 0.6 && o.positions <= 400) return TRADER_TYPES.sniper;
  if (o.markets >= 8) return TRADER_TYPES.explorer;
  const lo = o.months.indexOf(Math.min(...o.months));
  const hi = o.months.indexOf(Math.max(...o.months));
  if (o.months[lo] < 0 && hi === lo + 1 && o.months[hi] > 0) return TRADER_TYPES.comeback;
  return TRADER_TYPES.steady;
}

/* ── The year from the daily chart ──────────────────────────────────────── */

function daysOf(chart: ChartPoint[], tradeDays: Set<number> | null, now: number) {
  const pts = [...chart].sort((a, b) => a.t - b.t);
  const before = pts.filter((p) => p.t < YEAR_START);
  const base = before[before.length - 1] ?? null;
  const delta = new Map<number, number>();
  const value = new Map<number, number>();
  let prev = base?.pnl ?? 0;
  for (const p of pts.filter((q) => q.t >= YEAR_START)) {
    const day = Math.floor(p.t / DAY) * DAY;
    delta.set(day, (delta.get(day) ?? 0) + (p.pnl - prev));
    value.set(day, p.accountValue);
    prev = p.pnl;
  }
  const days: Day[] = [];
  for (let t = YEAR_START; t <= now; t += DAY) {
    const pnl = delta.get(t) ?? 0;
    days.push({ t, pnl, traded: tradeDays ? tradeDays.has(t) : Math.abs(pnl) >= 0.01 });
  }
  // When the wallet started: its first 2026 day with money or a move, unless it was here before.
  const hadMoney = (base?.accountValue ?? 0) > 0 || (base?.pnl ?? 0) !== 0;
  const firstDay = days.find((d) => (value.get(d.t) ?? 0) > 0 || d.pnl !== 0 || d.traded)?.t ?? null;
  const since = !hadMoney && firstDay && firstDay > YEAR_START + 7 * DAY ? firstDay : null;
  return { days, since };
}

/* ── Putting it together ────────────────────────────────────────────────── */

export type Step = "account" | "year" | "history" | "done";

export async function loadWrapped(address: string, onStep: (s: Step) => void): Promise<Wrapped> {
  const now = Date.now();
  const slot = limiter(PARALLEL);
  onStep("account");
  let account;
  try {
    account = await fetchAccount(address);
  } catch {
    return empty(address);
  }
  const aid = account.accountId;
  // For an address it has never seen, SoDEX answers with account 0 rather than an error.
  if (!aid || aid <= 0) return empty(address);

  onStep("year");
  const [chart, overview, rank, perpsNames, spotNames, squad] = await Promise.all([
    slot(() => fetchChart(aid, "1Y")).catch(() => [] as ChartPoint[]),
    slot(() => fetchOverview(aid, "1Y")).catch(() => null),
    slot(() => fetchRank("ALL_TIME", "volume", address)).catch(() => null),
    symbols("perps"),
    symbols("spot"),
    squadOf(address).catch(() => null),
  ]);
  // The board's size, and the rows around this wallet if SoDEX lists them (top 1,000).
  const r = rank?.rank ?? null;
  const pageOf = (rk: number) => Math.ceil(rk / 20);
  const pageNos = r && r <= 1000 ? [...new Set([pageOf(Math.max(1, r - 2)), pageOf(r), pageOf(r + 2)])] : [1];
  const boards = await Promise.all(pageNos.map((p) => slot(() => fetchPage("ALL_TIME", "volume", p)).catch(() => null)));
  const traders = boards.find(Boolean)?.total ?? 0;
  const neighbours = r && r <= 1000 ? boards.flatMap((b) => b?.rows ?? []).filter((row) => Math.abs(row.rank - r) <= 2).map((row) => ({ rank: row.rank, volume: row.volume })) : null;

  onStep("history");
  // Sample from the wallet's first day this year, not from 1 January, if it started later.
  const from = daysOf(chart, null, now).since ?? YEAR_START;
  // A list SoDEX won't give us (busy, rate-limited) only costs the cards that need it: the rest still play.
  let historyFailed = false;
  const safe = <R,>(p: Promise<List<R>>): Promise<List<R>> =>
    p.catch(() => {
      historyFailed = true;
      return { rows: [] as R[], exact: true, count: 0, densest: null, recentFrom: YEAR_START };
    });
  const [perps, spot, closed] = await Promise.all([
    safe(readList<RawTrade>("perps/trades", aid, (x) => x.ts_ms, (x) => x.trade_id, slot, now, from)),
    safe(readList<RawTrade>("spot/trades", aid, (x) => x.ts_ms, (x) => x.trade_id, slot, now, from)),
    safe(readList<RawPos>("perps/positions", aid, (x) => x.updated_at, (x) => x.position_id, slot, now, from)),
  ]);

  const trades: Trade[] = [
    ...perps.rows.map((x) => ({ market: perpsNames.get(x.symbol_id) ?? `#${x.symbol_id}`, value: n(x.price) * n(x.quantity), maker: x.is_maker, t: x.ts_ms })),
    ...spot.rows.map((x) => ({ market: spotNames.get(x.symbol_id) ?? `#${x.symbol_id}`, value: n(x.price) * n(x.quantity), maker: x.is_maker, t: x.ts_ms })),
  ];
  const positions: Position[] = closed.rows.map((p) => {
    const entry = n(p.avg_entry_price);
    const exit = n(p.avg_close_price);
    const pnl = n(p.realized_pnl);
    const gross = pnl + n(p.cum_trading_fee);
    return {
      market: perpsNames.get(p.symbol_id) ?? `#${p.symbol_id}`,
      long: p.position_side === 2 ? true : p.position_side === 3 ? false : (exit - entry) * gross >= 0,
      pnl,
      leverage: p.leverage || 1,
      opened: p.created_at,
      closed: p.updated_at,
    };
  });

  // Trading days from real trades when we read them all; otherwise days the PnL moved.
  const exactHistory = !historyFailed && perps.exact && spot.exact && closed.exact;
  const tradeDays = exactHistory ? new Set([...trades.map((x) => Math.floor(x.t / DAY) * DAY), ...positions.map((p) => Math.floor(p.closed / DAY) * DAY)]) : null;
  const { days, since } = daysOf(chart, tradeDays, now);
  const sum = summarise(days);

  // Markets by value traded, coins merged across perps and spot.
  const byCoin = new Map<string, { value: number; symbol: string }>();
  for (const x of trades) {
    const c = coin(x.market);
    const cur = byCoin.get(c) ?? { value: 0, symbol: x.market };
    cur.value += x.value;
    byCoin.set(c, cur);
  }
  const totalValue = [...byCoin.values()].reduce((a, b) => a + b.value, 0) || 1;
  const ranked = [...byCoin.entries()].sort((a, b) => b[1].value - a[1].value);
  const share = (v: number) => v / totalValue;
  const fav = ranked[0] ? { symbol: ranked[0][1].symbol, share: share(ranked[0][1].value) } : null;
  const others = ranked.slice(1, 4).map(([, v]) => ({ symbol: v.symbol, share: share(v.value) }));

  const hours = new Array(24).fill(0);
  for (const x of trades) hours[new Date(x.t).getUTCHours()] += 1;
  const wins = positions.filter((p) => p.pnl > 0);
  const best = wins.reduce<Position | null>((a, p) => (!a || p.pnl > a.pnl ? p : a), null);
  const levCount = new Map<number, number>();
  for (const p of positions) levCount.set(p.leverage, (levCount.get(p.leverage) ?? 0) + 1);
  const leverage = [...levCount.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([x, c]) => ({ x, n: c }))
    .sort((a, b) => a.x - b.x);

  const volume = overview?.volume ?? 0;
  // Exact counts when we read everything. For heavy wallets: trades are the year's exact volume over the
  // average trade we sampled, and positions follow from how many positions closed per perps trade over the
  // latest stretch we read in full. Both hold up when trading comes in bursts.
  let tradeCount = perps.count + spot.count;
  let positionCount = closed.count;
  // When the count can't be cross-checked, say "at least" what we read rather than stretch a sample.
  let positionsAtLeast = false;
  if ((!perps.exact || !spot.exact) && trades.length && volume > 0) {
    const mean = trades.reduce((a, x) => a + x.value, 0) / trades.length;
    if (mean > 0) tradeCount = Math.max(perps.rows.length + spot.rows.length, Math.round(volume / mean));
  }
  if (!closed.exact) {
    const since = Math.max(perps.recentFrom, closed.recentFrom);
    const perpsIn = perps.rows.filter((x) => x.ts_ms >= since).length;
    const posIn = closed.rows.filter((x) => x.updated_at >= since).length;
    const perpsShare = perps.rows.length / Math.max(1, perps.rows.length + spot.rows.length);
    if (perpsIn > 0) positionCount = Math.max(closed.rows.length, Math.round((posIn / perpsIn) * tradeCount * perpsShare));
    else {
      positionCount = closed.rows.length;
      positionsAtLeast = true;
    }
  }
  const makerShare = trades.length ? trades.filter((x) => x.maker).length / trades.length : 0;
  const winRate = positions.length ? wins.length / positions.length : 0;
  const traded = tradeCount > 0 || positionCount > 0 || volume > 0;
  const heavy = !perps.exact || !spot.exact;
  const activeSec = (now - (since ?? YEAR_START)) / 1000;
  const densest = [perps.densest, spot.densest].filter((x): x is number => x != null);

  return {
    id: "live",
    address,
    traded,
    volume,
    volumeRank: r,
    traders,
    pnl: sum.curve[sum.curve.length - 1] ?? 0,
    curve: sum.curve,
    days,
    months: sum.months,
    best: sum.best,
    worst: sum.worst,
    activeDays: sum.activeDays,
    streak: sum.streak,
    fav,
    others,
    markets: byCoin.size,
    positions: positionCount,
    positionsCapped: positionsAtLeast,
    winRate,
    biggestWin: best ? { symbol: best.market, long: best.long, pnl: best.pnl, t: best.closed } : null,
    makerShare,
    longShare: positions.length ? positions.filter((p) => p.long).length / positions.length : 0,
    hours,
    leverage,
    // Without the trade history there's nothing fair to label; a neutral type beats a wrong one.
    type: historyFailed ? TRADER_TYPES.steady : classify({
      trades: tradeCount,
      positions: positionCount,
      makerShare,
      holdMs: median(positions.map((p) => p.closed - p.opened)),
      winRate,
      markets: byCoin.size,
      months: sum.months,
      activeDays: sum.activeDays,
    }),
    squad,
    approx: !closed.exact || heavy,
    since,
    daysSource: tradeDays ? "trades" : "chart",
    neighbours,
    tempo: heavy && tradeCount > 0 ? { trades: tradeCount, everySec: activeSec / tradeCount, busiestHours: (densest.length ? Math.min(...densest) : 0) / 3_600_000 } : null,
  };
}

/** A wallet SoDEX has never seen. */
function empty(address: string): Wrapped {
  return {
    id: "live",
    address,
    traded: false,
    volume: 0,
    volumeRank: null,
    traders: 0,
    pnl: 0,
    curve: [],
    days: [],
    months: new Array(12).fill(0),
    best: null,
    worst: null,
    activeDays: 0,
    streak: 0,
    fav: null,
    others: [],
    markets: 0,
    positions: 0,
    positionsCapped: false,
    winRate: 0,
    biggestWin: null,
    makerShare: 0,
    longShare: 0,
    hours: new Array(24).fill(0),
    leverage: [],
    type: TRADER_TYPES.newcomer,
    squad: null,
    approx: false,
    since: null,
    daysSource: "trades",
    neighbours: null,
    tempo: null,
  };
}

/** A stand-in wallet for the cover on the start page. */
export const blankWrapped: Wrapped = empty("0x0000000000000000000000000000000000000000");

/* ── Kept for a day ─────────────────────────────────────────────────────── */

const STORE = "sodex-wrapped-2026:";
const KEEP_MS = 24 * 60 * 60_000;

function readStored(address: string): Wrapped | null {
  try {
    const raw = localStorage.getItem(STORE + address.toLowerCase());
    if (!raw) return null;
    const { at, w } = JSON.parse(raw) as { at: number; w: Wrapped };
    return Date.now() - at < KEEP_MS ? w : null;
  } catch {
    return null;
  }
}

function store(address: string, w: Wrapped) {
  try {
    localStorage.setItem(STORE + address.toLowerCase(), JSON.stringify({ at: Date.now(), w }));
  } catch {
    /* private mode or full: it just loads again next time */
  }
}

export interface WrappedState {
  w: Wrapped | null;
  step: Step;
  error: string | null;
}

/** The Wrapped for one address, with the step it's on while loading. `nonce` changes to retry. */
export function useWrapped(address: string | null, nonce = 0): WrappedState {
  const key = address ? `${address.toLowerCase()}|${nonce}` : null;
  const [state, setState] = useState<WrappedState & { key: string | null }>({ key: null, w: null, step: "account", error: null });
  useEffect(() => {
    if (!key || !address) return;
    let live = true;
    const cached = nonce === 0 ? readStored(address) : null;
    const run = cached
      ? Promise.resolve(cached)
      : loadWrapped(address, (step) => {
          if (live) setState({ key, w: null, step, error: null });
        });
    run
      .then((w) => {
        if (!live) return;
        if (!cached) store(address, w);
        setState({ key, w, step: "done", error: null });
      })
      .catch((e: unknown) => live && setState({ key, w: null, step: "done", error: e instanceof Error ? e.message : "SoDEX didn't answer" }));
    return () => {
      live = false;
    };
  }, [key, address, nonce]);
  if (!key) return { w: null, step: "account", error: null };
  return state.key === key ? state : { w: null, step: "account", error: null };
}
