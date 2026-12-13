"use client";

import { memo, useEffect, useRef, useState } from "react";
import { Identicon } from "@/components/wallet/ui";
import { TokenIcon } from "@/components/TokenIcon";
import { useCount, type CardProps, type Design } from "./kit";
import { Heat, rise } from "./parts";
import { base, dateLabel, money, MONTHS, pct, shortAddress, storyFor, days as dayCount, type TraderTypeKey, type Wrapped } from "./model";

/**
 * Pop: every card a loud colour field with one big graphic idea. Numbers set
 * in IBM Plex Sans Condensed so they can fill the card; words in Plex Sans;
 * labels in Plex Mono.
 */

const INK = "#0B0B0F";
const PAPER = "#F4F2EC";
const VOLT = "#C8FF5A";
const MINT = "#35C77F";
const FOREST = "#06301C";
const CORAL = "#FF6A4D";
const VIOLET = "#7B61FF";
const NIGHT = "#17113A";
const CYAN = "#5CE1E6";
const PINK = "#FF7AC6";
const PEACH = "#FFB27A";
/** SoDEX's own orange, from its mark. */
const ORANGE = "#FF4F20";
const SUN = "#FFD23F";
const SANS = "var(--font-space-grotesk)";
const MONO = "var(--font-space-mono)";
const COND = "var(--font-plex-cond), var(--font-space-grotesk)";
/** The stage is 360 wide; 24 a side leaves this for type. */
const LINE = 312;
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/* ── Type ───────────────────────────────────────────────────────────────── */

/** Rough advance widths of Plex Sans Condensed Bold, in em, to size a number to the line. */
const ADV: Record<string, number> = { ".": 0.26, ",": 0.26, " ": 0.24, $: 0.56, "+": 0.58, "−": 0.58, "-": 0.4, "#": 0.62, "%": 0.86, M: 0.76, K: 0.62, B: 0.62 };
function fit(text: string, max: number, width = LINE): number {
  const em = [...text].reduce((a, c) => a + (ADV[c] ?? (/\d/.test(c) ? 0.56 : /[A-Z]/.test(c) ? 0.62 : 0.5)), 0);
  return Math.min(max, Math.floor(width / Math.max(em, 0.1)));
}

/** The big number. */
const Num = ({ children, size, style }: { children: React.ReactNode; size: number; style?: React.CSSProperties }) => (
  <div style={{ fontFamily: COND, fontSize: size, fontWeight: 700, letterSpacing: "-0.01em", lineHeight: 0.84, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", ...style }}>{children}</div>
);

/** A headline in words: condensed capitals, like the numbers. */
const Head = ({ children, size, style }: { children: React.ReactNode; size: number; style?: React.CSSProperties }) => (
  <div style={{ fontFamily: COND, fontSize: size, fontWeight: 700, textTransform: "uppercase", lineHeight: 0.9, letterSpacing: "0.002em", ...style }}>{children}</div>
);

/** A headline's size: its longest word has to fit the line. */
function headFit(text: string, max: number, width = LINE): number {
  return Math.min(max, ...text.toUpperCase().split(/\s+/).map((word) => fit(word, max, width)));
}

const Body = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => (
  <p style={{ margin: 0, fontSize: 16, fontWeight: 500, lineHeight: 1.38, letterSpacing: "-0.005em", maxWidth: 300, ...style }}>{children}</p>
);

const Kicker = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => (
  <div style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "0.16em", textTransform: "uppercase", fontWeight: 600, ...style }}>{children}</div>
);

/** The same spacing on every card: label, then figure, then a line of text. */
const GAP_HERO = 18;
const GAP_BODY = 14;

/** The cover's year digits. */
const YEAR: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontSize: 172, fontWeight: 700, color: VOLT, letterSpacing: "-0.055em", lineHeight: 0.84, textShadow: "0 10px 30px rgba(11,11,15,.55)" };

/** A thin line between sections, in the card's own ink. */
const Rule = ({ style }: { style?: React.CSSProperties }) => <div style={{ height: 1, background: "currentColor", opacity: 0.2, ...style }} />;

/** A coloured dot before a word, in place of a pill. */
const Dot = ({ color, children }: { color: string; children: React.ReactNode }) => (
  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
    <span style={{ width: 8, height: 8, borderRadius: 99, background: color }} />
    {children}
  </span>
);

/** Figures side by side under a rule, split by thin lines, all at one size so they line up. */
function Stats({ items, still, at, color }: { items: { k: string; v: string; after?: React.ReactNode }[]; still: boolean; at: number; color?: string }) {
  const cell = (LINE - (items.length - 1) * 32) / items.length;
  const size = Math.min(34, ...items.map((it) => fit(it.v, 34, cell - (it.after ? 46 : 0))));
  return (
    <div className="grid" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`, marginTop: 16, ...rise(at, still) }}>
      {items.map((it, i) => (
        <div key={it.k} style={{ paddingLeft: i ? 16 : 0, paddingRight: 16, borderLeft: i ? "1px solid color-mix(in srgb, currentColor 20%, transparent)" : undefined }}>
          <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 600, opacity: 0.6, whiteSpace: "nowrap" }}>{it.k}</div>
          <div className="flex items-center" style={{ marginTop: 10, height: size * 0.9 }}>
            <Num size={size} style={{ color }}>
              {it.v}
            </Num>
            {it.after}
          </div>
        </div>
      ))}
    </div>
  );
}

/** A button on a card. */
const Pill = ({ children, bg, fg, border, small, style }: { children: React.ReactNode; bg?: string; fg?: string; border?: string; small?: boolean; style?: React.CSSProperties }) => (
  <span className="inline-flex items-center justify-center whitespace-nowrap" style={{ height: small ? 34 : 44, padding: small ? "0 16px" : "0 20px", borderRadius: 99, background: bg, color: fg, border: border ? `1.5px solid ${border}` : undefined, fontSize: small ? 12.5 : 14, fontWeight: 700, ...style }}>
    {children}
  </span>
);

function Field({ bg, fg, children, pad = true, fluid, still = false, soft, calm }: { bg: string; fg: string; children: React.ReactNode; pad?: boolean; fluid?: string[]; still?: boolean; soft?: boolean; calm?: Calm }) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: bg, color: fg, fontFamily: SANS }}>
      {fluid && <RetroFluid base={bg} colors={fluid} still={still} soft={soft} calm={calm} />}
      <div className="relative h-full flex flex-col" style={{ padding: pad ? "42px 24px 26px" : 0 }}>
        {children}
      </div>
    </div>
  );
}

/* ── Pieces ─────────────────────────────────────────────────────────────── */

/** A spinning badge, the sticker on the corner of a poster; `center` stays upright while the ring of text turns. */
function Sticker({ text, bg, fg, size = 92, style, still, center }: { text: string; bg: string; fg: string; size?: number; style?: React.CSSProperties; still?: boolean; center?: React.ReactNode }) {
  const r = size / 2 - 11;
  const id = `pop-c-${size}-${text.length}`;
  return (
    <div style={{ position: "absolute", width: size, height: size, ...style }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} style={{ position: "absolute", inset: 0, animation: still ? undefined : "wp-spin 14s linear infinite" }}>
        <defs>
          <path id={id} d={`M ${size / 2},${size / 2} m -${r},0 a ${r},${r} 0 1,1 ${r * 2},0 a ${r},${r} 0 1,1 -${r * 2},0`} />
        </defs>
        <circle cx={size / 2} cy={size / 2} r={size / 2} fill={bg} />
        <text fill={fg} style={{ fontFamily: MONO, fontSize: 9, fontWeight: 700 }}>
          <textPath href={`#${id}`} textLength={2 * Math.PI * r - 2} lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      {center && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{center}</div>}
    </div>
  );
}

// eslint-disable-next-line @next/next/no-img-element
const SodexMark = ({ size = 30 }: { size?: number }) => <img src="/sodex-mark.svg" alt="" width={size} height={size * (24 / 21)} style={{ display: "block" }} />;

/** A date on a round tag, slapped on at an angle. */
function DateTag({ t, bg, fg, rotate, still, at }: { t: number; bg: string; fg: string; rotate: number; still: boolean; at: number }) {
  const [d, m] = dateLabel(t).split(" ");
  return (
    <div style={{ width: 92, height: 92, borderRadius: "50%", background: bg, color: fg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `rotate(${rotate}deg)`, ...rise(at, still, "wp-pop", 600) }}>
      <Num size={40}>{d}</Num>
      <div style={{ fontFamily: MONO, fontSize: 11, fontWeight: 700, letterSpacing: "0.16em", marginTop: 4 }}>{m.toUpperCase()}</div>
    </div>
  );
}

/** Tokens for the cover's ticker tape. */
const TAPE_A = ["BTC", "ETH", "SOL", "SOSO", "HYPE", "XRP", "DOGE", "BNB", "LINK", "SUI"];
const TAPE_B = ["XAUT", "NVDA", "TSLA", "US500", "AAPL", "AVAX", "PENGU", "WIF", "TON", "ENA"];

/** A band of token logos that scrolls sideways forever, like an exchange's ticker. */
function Tape({ tokens, bg, fg, rotate, top, reverse, still, at }: { tokens: string[]; bg: string; fg: string; rotate: number; top: number; reverse?: boolean; still: boolean; at: number }) {
  const row = (k: string) => (
    <div className="flex items-center shrink-0" key={k}>
      {tokens.map((t) => (
        <span key={t} className="inline-flex items-center gap-2 shrink-0" style={{ padding: "0 14px", fontFamily: COND, fontWeight: 700, fontSize: 21, letterSpacing: "0.01em" }}>
          <TokenIcon symbol={t} size={26} />
          {t}
          <span style={{ width: 5, height: 5, borderRadius: 99, background: fg, opacity: 0.4, marginLeft: 12 }} />
        </span>
      ))}
    </div>
  );
  return (
    <div style={{ position: "absolute", left: -120, right: -120, top, height: 48, background: bg, color: fg, transform: `rotate(${rotate}deg)`, display: "flex", alignItems: "center", overflow: "hidden", boxShadow: "0 12px 30px rgba(0,0,0,.35)", ...rise(at, still, "wp-fade", 600) }}>
      <div className="flex" style={{ animation: still ? undefined : `pop-tape 26s linear infinite${reverse ? " reverse" : ""}` }}>
        {row("a")}
        {row("b")}
      </div>
    </div>
  );
}

/* ── Cover: a slow lava lamp seen through a halftone screen ─────────────── */

/** Film grain, as a tiny SVG noise tile. */
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='120' height='120' filter='url(%23n)' opacity='.55'/></svg>")`;

/** Each card's lava colours: the card's own hue, a lighter and a deeper one, and an accent. */
const WASH = {
  ink: [ORANGE, "#7B61FF", "#12B39A", "#FF7AC6"],
  volt: ["#F6FFC2", "#7ED63A", "#3FBF7A", "#EFFF9A"],
  pace: ["#12B39A", "#7B61FF", "#3A2C8C", "#C8FF5A"],
  orange: ["#FF9A5C", "#C92404", "#FFC08A", "#FF6A3A"],
  forest: ["#13764A", "#35C77F", "#0A4A2E", "#1E9E5A"],
  ember: ["#7A3510", "#FF9A5C", "#4A1E08", "#B8501E"],
  mint: ["#8BEAB4", "#1E9E5A", "#C2F7D8", "#4FD48C"],
  coral: ["#FF9F86", "#D93A1F", "#FFC9B6", "#FF4F20"],
  violet: ["#A592FF", "#4326C9", "#FF7AC6", "#7B61FF"],
  night: ["#4A36B8", "#241A66", "#FF4F20", "#7B61FF"],
  longshort: ["#1E9E5A", "#D93A1F", "#4326C9", "#12B39A"],
  clock: ["#2A4BD6", "#7B61FF", "#12B39A", "#1B2A6B"],
  sun: ["#FFE88F", "#FFAE00", "#FF8A3D", "#FFF2B8"],
  dark: ["#1E9E5A", "#4326C9", "#12B39A", "#3A2C8C"],
  pink: ["#FFB8E2", "#D9479A", "#FFDDF0", "#FF4F9A"],
  cyan: ["#AEF5F7", "#1FB0B8", "#7B61FF", "#D2FBFC"],
};

/** Where a card's words sit: the lava and dots fade to the card's flat colour there, so text always reads. */
type Calm = "top" | "bottom" | "center" | "none";
const CALM: Record<Exclude<Calm, "none">, (base: string) => string> = {
  top: (b) => `linear-gradient(180deg, color-mix(in srgb, ${b} 94%, transparent) 0%, color-mix(in srgb, ${b} 80%, transparent) 34%, transparent 60%)`,
  bottom: (b) => `linear-gradient(0deg, color-mix(in srgb, ${b} 94%, transparent) 0%, color-mix(in srgb, ${b} 80%, transparent) 38%, transparent 64%)`,
  center: (b) => `radial-gradient(ellipse 90% 45% at 50% 50%, color-mix(in srgb, ${b} 90%, transparent) 30%, transparent 100%)`,
};

/**
 * A slow lava lamp in the card's colours, seen through a halftone screen.
 * The blobs are soft gradients that only move (no live blur, no blending), so
 * the compositor can slide them without repainting. `soft` drops the dot
 * screen and dims the colour, for cards whose text has to read cleanly.
 */
const RetroFluid = memo(function RetroFluid({ base, colors, still, soft, calm = "top" }: { base: string; colors: string[]; still: boolean; soft?: boolean; calm?: Calm }) {
  const [c1, c2, c3, c4 = c1] = colors;
  const blob = (bg: string, s: React.CSSProperties, anim: string): React.CSSProperties => ({
    position: "absolute",
    borderRadius: "50%",
    background: `radial-gradient(circle, ${bg} 0%, color-mix(in srgb, ${bg} 60%, transparent) 36%, transparent 68%)`,
    willChange: still ? undefined : "transform",
    animation: still ? undefined : anim,
    ...s,
  });
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", background: base }}>
      <div style={blob(c1, { width: 400, height: 400, left: -130, top: 10 }, "pop-lava-a 26s ease-in-out infinite alternate")} />
      <div style={blob(c2, { width: 380, height: 380, right: -160, top: 210 }, "pop-lava-b 31s ease-in-out infinite alternate")} />
      <div style={blob(c3, { width: 340, height: 340, left: -10, bottom: -150 }, "pop-lava-c 23s ease-in-out infinite alternate")} />
      <div style={blob(c4, { width: 250, height: 250, right: -30, top: 0, opacity: 0.8 }, "pop-lava-d 28s ease-in-out infinite alternate")} />
      {/* Everything above the blobs holds still: one layer, painted once, so moving lava costs nothing to redraw. */}
      <div style={{ position: "absolute", inset: 0, transform: "translateZ(0)" }}>
      {soft ? (
        <div style={{ position: "absolute", inset: 0, background: `color-mix(in srgb, ${base} 55%, transparent)` }} />
      ) : (
        /* The halftone screen: the colour shows through round holes, like old print. */
        <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(circle, transparent 1.15px, color-mix(in srgb, ${base} 80%, transparent) 1.75px)`, backgroundSize: "5px 5px" }} />
      )}
      <div style={{ position: "absolute", inset: 0, backgroundImage: GRAIN, opacity: 0.07 }} />
      {calm !== "none" && <div style={{ position: "absolute", inset: 0, background: CALM[calm](base) }} />}
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 45%, transparent 40%, color-mix(in srgb, ${base} 85%, transparent) 100%)` }} />
      </div>
    </div>
  );
});

/* ── Volume: a split-flap board ─────────────────────────────────────────── */

const FLAP_DIGITS = "0123456789";
const FLAP_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** One split-flap tile: it clatters through characters, then settles on its own. */
function FlapTile({ ch, still, delay, flips, w, h, size, bg, fg }: { ch: string; still: boolean; delay: number; flips: number; w: number; h: number; size: number; bg: string; fg: string }) {
  const [shown, setShown] = useState<{ c: string; n: number }>({ c: still ? ch : " ", n: 0 });
  useEffect(() => {
    if (still) return;
    const pool = /\d/.test(ch) ? FLAP_DIGITS : /[A-Z]/i.test(ch) ? FLAP_LETTERS : FLAP_DIGITS + "$";
    let n = 0;
    let id: ReturnType<typeof setTimeout>;
    const tick = () => {
      n += 1;
      if (n > flips) return setShown({ c: ch, n });
      setShown({ c: pool[Math.floor(Math.random() * pool.length)], n });
      id = setTimeout(tick, 52 + n * 3);
    };
    id = setTimeout(tick, delay);
    return () => clearTimeout(id);
  }, [ch, still, delay, flips]);
  const c = still ? ch : shown.c;
  return (
    <span style={{ position: "relative", width: w, height: h, borderRadius: Math.max(4, w * 0.14), background: `linear-gradient(180deg, ${bg} 0 50%, color-mix(in srgb, ${bg} 82%, #000) 50% 100%)`, color: fg, display: "inline-flex", alignItems: "center", justifyContent: "center", overflow: "hidden", perspective: 300, boxShadow: "0 3px 0 rgba(0,0,0,.35)" }}>
      <span key={still ? "s" : shown.n} style={{ fontFamily: COND, fontWeight: 700, fontSize: size, lineHeight: 1, display: "inline-block", transformOrigin: "50% 50%", animation: still ? undefined : "pop-flap .1s ease-out both" }}>
        {c}
      </span>
      {/* The hinge. */}
      <span style={{ position: "absolute", left: 0, right: 0, top: "50%", height: Math.max(1, h * 0.018), marginTop: -0.5, background: "rgba(0,0,0,.55)" }} />
    </span>
  );
}

/** A word on the board: tiles for letters and digits, plain glyphs for punctuation. */
function FlapWord({ text, still, at, tile, gap = 4, bg, fg, punct }: { text: string; still: boolean; at: number; tile: number; gap?: number; bg: string; fg: string; punct: string }) {
  const h = Math.round(tile * 1.5);
  let k = 0;
  return (
    <span style={{ display: "inline-flex", alignItems: "flex-end", gap }}>
      {[...text].map((c, i) => {
        if (/[.,]/.test(c))
          return (
            <span key={i} style={{ fontFamily: COND, fontWeight: 700, fontSize: tile * 1.2, lineHeight: 0.8, color: punct, width: tile * 0.3, textAlign: "center" }}>
              {c}
            </span>
          );
        const idx = k++;
        return <FlapTile key={i} ch={c} still={still} delay={at + idx * 70} flips={7 + idx * 2} w={tile} h={h} size={tile * 1.22} bg={bg} fg={fg} />;
      })}
    </span>
  );
}

/** Tile width so a word fills `width`. */
function flapSize(text: string, width: number, max: number, gap = 4): number {
  const tiles = [...text].filter((c) => !/[.,]/.test(c)).length;
  const punct = text.length - tiles;
  return Math.min(max, Math.floor((width - gap * (text.length - 1)) / (tiles + punct * 0.3)));
}

/* ── Rank: the climb up the board ───────────────────────────────────────── */

const RUNG = 50;

/**
 * The board as a column, best rank on top: two rows above you, you, two
 * below, then ranks spaced out to last place. The climb runs the column down
 * past your row, from last place to your real rank.
 */
function climbColumn(w: Wrapped) {
  const r = w.volumeRank!;
  const T = w.traders;
  const above = [r - 2, r - 1].filter((x) => x >= 1);
  const near = [r + 1, r + 2].filter((x) => x <= T);
  const far: number[] = [];
  const s0 = r + 3;
  if (s0 < T) for (let i = 0; i < 26; i++) far.push(Math.round(s0 * Math.pow(T / s0, i / 25)));
  const column = [...above, r, ...near, ...[...new Set(far)].filter((x) => x > (near[near.length - 1] ?? r))];
  return { column, slot: above.length, start: column.length - 1 };
}

/** The rank at a fractional place in the column, so the counter matches the row you're passing. */
function rankAt(column: number[], pos: number): number {
  const i = Math.max(0, Math.min(column.length - 1, Math.floor(pos)));
  const j = Math.min(column.length - 1, i + 1);
  const f = pos - i;
  return Math.exp(Math.log(column[i]) + (Math.log(column[j]) - Math.log(column[i])) * f);
}

/**
 * Your row holds the middle rung while the board streams down past it, fast
 * and then slowing. SoDEX lists only its top 1,000, so beyond that no one
 * else's volume is shown; the neighbours' volumes here are made up for the preview.
 */
function RankClimb({ w, still, column, pos, e, rank }: { w: Wrapped; still: boolean; column: number[]; pos: number; e: number; rank: number }) {
  const r = w.volumeRank!;
  const vol = (x: number) => w.neighbours?.find((n) => n.rank === x)?.volume ?? null;
  const fade = "linear-gradient(180deg, transparent 0, #000 18%, #000 82%, transparent 100%)";
  return (
    <div style={{ position: "relative", height: RUNG * 5, overflow: "hidden", margin: "0 -24px", WebkitMaskImage: fade, maskImage: fade }}>
      <div style={{ transform: `translate3d(0, ${(2 - pos) * RUNG}px, 0)`, willChange: still ? undefined : "transform" }}>
        {column.map((x, i) => (
          <div
            key={x}
            className="flex items-center gap-3"
            style={{ height: RUNG, padding: "0 24px", borderBottom: "1px solid rgba(11,11,15,.16)", visibility: x === r ? "hidden" : undefined, transform: still ? undefined : `translateX(${(i % 2 ? 8 : -8) * (1 - e)}px)` }}
          >
            <span style={{ fontFamily: COND, fontWeight: 700, fontSize: 18, minWidth: 82 }}>#{x.toLocaleString("en-US")}</span>
            <span style={{ fontWeight: 600, fontSize: 14, opacity: 0.55 }}>{x === 1 ? "Top trader" : "Trader"}</span>
            {vol(x) != null ? (
              <span className="ml-auto" style={{ fontFamily: COND, fontWeight: 700, fontSize: 17, opacity: 0.6 }}>
                {money(vol(x)!)}
              </span>
            ) : (
              <span className="ml-auto" style={{ width: 36 + ((x * 7) % 30), height: 5, borderRadius: 99, background: "rgba(11,11,15,.22)" }} />
            )}
          </div>
        ))}
      </div>
      {/* You: a full-width band on the middle rung. */}
      <div
        className="flex items-center gap-3"
        style={{ position: "absolute", left: 0, right: 0, top: RUNG * 2 - 5, height: RUNG + 10, padding: "0 24px", background: INK, color: PAPER, animation: still ? undefined : "pop-you 3.2s cubic-bezier(.2,.8,.2,1) .2s both" }}
      >
        <span style={{ fontFamily: COND, fontWeight: 700, fontSize: 24, minWidth: 96, color: VOLT, fontVariantNumeric: "tabular-nums" }}>#{rank.toLocaleString("en-US")}</span>
        <Identicon address={w.address} size={28} />
        <span style={{ fontWeight: 700, fontSize: 16 }}>You</span>
        <span className="ml-auto" style={{ fontFamily: COND, fontWeight: 700, fontSize: 22, color: VOLT }}>
          {money(w.volume)}
        </span>
      </div>
    </div>
  );
}

/* ── PnL: weekly candles from the daily record ──────────────────────────── */

function weeklyCandles(w: Wrapped) {
  const out: { o: number; c: number; h: number; l: number }[] = [];
  for (let s = 0; s < w.curve.length; s += 7) {
    const slice = w.curve.slice(s, s + 7);
    const o = s === 0 ? 0 : w.curve[s - 1];
    const c = slice[slice.length - 1];
    out.push({ o, c, h: Math.max(o, ...slice), l: Math.min(o, ...slice) });
  }
  return out;
}

const CandleChart = memo(function CandleChart({ w, still, up }: { w: Wrapped; still: boolean; up: boolean }) {
  const cs = weeklyCandles(w);
  const W = 268;
  const H = 210;
  const lo = Math.min(0, ...cs.map((c) => c.l));
  const hi = Math.max(0, ...cs.map((c) => c.h));
  const span = hi - lo || 1;
  const y = (v: number) => 8 + (1 - (v - lo) / span) * (H - 16);
  const step = W / Math.max(cs.length, 1);
  const bw = Math.max(2, step * 0.62);
  const last = cs[cs.length - 1]?.c ?? 0;
  const ticks = [hi, (hi + lo) / 2, lo].filter((v, i, a) => a.indexOf(v) === i);
  const green = up ? MINT : "#7BE0A8";
  const red = "#FF7B6B";
  return (
    <div style={{ position: "relative" }}>
      <svg width={W + 44} height={H} viewBox={`0 0 ${W + 44} ${H}`} style={{ display: "block", overflow: "visible", animation: still ? undefined : "pop-reveal 1.8s cubic-bezier(.5,0,.2,1) .5s both" }}>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={0} x2={W} y1={y(v)} y2={y(v)} stroke="rgba(255,255,255,.08)" strokeDasharray="3 4" />
            <text x={W + 8} y={y(v) + 3.5} fill="rgba(255,255,255,.45)" style={{ fontFamily: MONO, fontSize: 9.5 }}>
              {money(v)}
            </text>
          </g>
        ))}
        {lo < 0 && hi > 0 && <line x1={0} x2={W} y1={y(0)} y2={y(0)} stroke="rgba(255,255,255,.25)" />}
        {cs.map((c, i) => {
          const x = i * step + step / 2;
          const rise_ = c.c >= c.o;
          const col = rise_ ? green : red;
          const top = y(Math.max(c.o, c.c));
          const bh = Math.max(1.5, Math.abs(y(c.o) - y(c.c)));
          return (
            <g key={i}>
              <line x1={x} x2={x} y1={y(c.h)} y2={y(c.l)} stroke={col} strokeWidth={1.2} />
              <rect x={x - bw / 2} y={top} width={bw} height={bh} rx={1} fill={col} />
            </g>
          );
        })}
        {/* The last value, the way an exchange tags the price. */}
        <line x1={0} x2={W} y1={y(last)} y2={y(last)} stroke={up ? green : PEACH} strokeDasharray="2 3" />
      </svg>
      <div style={{ position: "absolute", left: W - 6, top: y(last) - 12, ...rise(2200, still, "wp-pop", 500) }}>
        <span style={{ display: "inline-flex", alignItems: "center", height: 24, padding: "0 8px", borderRadius: 6, background: up ? green : PEACH, color: INK, fontFamily: COND, fontWeight: 700, fontSize: 14, whiteSpace: "nowrap" }}>
          {money(last, { sign: true })}
        </span>
      </div>
    </div>
  );
});

/** One emblem per trader type, drawn from plain shapes. */
function Emblem({ type, color, size = 168 }: { type: TraderTypeKey; color: string; size?: number }) {
  const c = color;
  const g = (children: React.ReactNode) => (
    <svg viewBox="0 0 160 160" width={size} height={size} aria-hidden>
      {children}
    </svg>
  );
  switch (type) {
    case "maker": {
      // An order book: bids on the left, asks on the right, the spread in the middle.
      const w = [34, 52, 44, 66, 58];
      return g(
        <>
          {w.map((x, i) => (
            <rect key={`b${i}`} x={76 - x} y={22 + i * 24} width={x} height={16} rx={8} fill={c} opacity={1 - i * 0.12} />
          ))}
          {[48, 40, 62, 54, 70].map((x, i) => (
            <rect key={`a${i}`} x={84} y={22 + i * 24} width={x} height={16} rx={8} fill={c} opacity={0.35 + i * 0.1} />
          ))}
        </>,
      );
    }
    case "machine":
      return g(
        <>
          {Array.from({ length: 25 }, (_, i) => (
            <circle key={i} cx={24 + (i % 5) * 28} cy={24 + Math.floor(i / 5) * 28} r={i % 6 === 0 ? 12 : 7} fill={c} opacity={i % 6 === 0 ? 1 : 0.55} />
          ))}
        </>,
      );
    case "sprinter":
      return g(
        <>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={10 + i * 8} y={36 + i * 24} width={70 - i * 10} height={12} rx={6} fill={c} opacity={0.4 + i * 0.15} />
          ))}
          <circle cx={112} cy={80} r={34} fill={c} />
        </>,
      );
    case "diamond":
      return g(
        <>
          <polygon points="80,8 148,80 80,152 12,80" fill="none" stroke={c} strokeWidth={10} strokeLinejoin="round" />
          <polygon points="80,44 114,80 80,116 46,80" fill={c} />
        </>,
      );
    case "sniper":
      return g(
        <>
          <circle cx={80} cy={80} r={64} fill="none" stroke={c} strokeWidth={9} />
          <circle cx={80} cy={80} r={34} fill="none" stroke={c} strokeWidth={9} opacity={0.6} />
          <circle cx={80} cy={80} r={10} fill={c} />
          <rect x={76} y={0} width={8} height={30} rx={4} fill={c} />
          <rect x={76} y={130} width={8} height={30} rx={4} fill={c} />
          <rect x={0} y={76} width={30} height={8} rx={4} fill={c} />
          <rect x={130} y={76} width={30} height={8} rx={4} fill={c} />
        </>,
      );
    case "explorer":
      return g(
        <>
          <ellipse cx={80} cy={80} rx={70} ry={26} fill="none" stroke={c} strokeWidth={7} />
          <ellipse cx={80} cy={80} rx={70} ry={26} fill="none" stroke={c} strokeWidth={7} transform="rotate(60 80 80)" opacity={0.6} />
          <ellipse cx={80} cy={80} rx={70} ry={26} fill="none" stroke={c} strokeWidth={7} transform="rotate(120 80 80)" opacity={0.35} />
          <circle cx={80} cy={80} r={14} fill={c} />
        </>,
      );
    case "comeback":
      return g(
        <>
          <path d="M14 30 C 50 30, 56 130, 80 130 S 118 40, 146 24" fill="none" stroke={c} strokeWidth={14} strokeLinecap="round" />
          <circle cx={146} cy={24} r={12} fill={c} />
        </>,
      );
    case "steady":
      return g(
        <>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M8 ${50 + i * 32} Q 44 ${36 + i * 32} 80 ${50 + i * 32} T 152 ${50 + i * 32}`} fill="none" stroke={c} strokeWidth={11} strokeLinecap="round" opacity={1 - i * 0.28} />
          ))}
        </>,
      );
    case "newcomer":
      return g(
        <>
          <path d="M28 112 A 52 52 0 0 1 132 112 Z" fill={c} />
          {[-60, -30, 0, 30, 60].map((a) => (
            <rect key={a} x={76} y={18} width={8} height={24} rx={4} fill={c} transform={`rotate(${a} 80 112)`} opacity={0.75} />
          ))}
          <rect x={10} y={124} width={140} height={10} rx={5} fill={c} />
        </>,
      );
  }
}

/** A hundred squares, one per percent closed in profit. Rows fade in one by one. */
const WinGrid = memo(function WinGrid({ won, still }: { won: number; still: boolean }) {
  return (
    <div className="shrink-0" style={{ display: "grid", gap: 3 }}>
      {Array.from({ length: 10 }, (_, row) => (
        <div key={row} style={{ display: "flex", gap: 3, animation: still ? undefined : `wp-rise .5s cubic-bezier(.2,.8,.2,1) ${400 + row * 70}ms both` }}>
          {Array.from({ length: 10 }, (_, c) => {
            const i = row * 10 + c;
            return <span key={c} style={{ width: 10, height: 10, borderRadius: 3, background: i < won ? "#1C0700" : "rgba(28,7,0,.18)" }} />;
          })}
        </div>
      ))}
    </div>
  );
});

/* ── Facts the cards need, from the daily record ────────────────────────── */

function rhythm(w: Wrapped) {
  const byDay = new Array(7).fill(0);
  const byMonth = new Array(12).fill(0);
  for (const d of w.days) {
    if (!d.traded) continue;
    const dt = new Date(d.t);
    byDay[dt.getUTCDay()] += 1;
    byMonth[dt.getUTCMonth()] += 1;
  }
  return { weekday: WEEKDAYS[byDay.indexOf(Math.max(...byDay))], month: MONTHS[byMonth.indexOf(Math.max(...byMonth))] };
}

/** Made-up squadmates for the preview, seeded by the address. */
const mates = (a: string) => Array.from({ length: 5 }, (_, i) => `0x${a.slice(2 + i * 3)}${a.slice(2, 2 + i * 3)}`.slice(0, 42));

/* ── Cards ──────────────────────────────────────────────────────────────── */

/**
 * Every card keeps the same grid: the label at the top left, the big figure
 * or headline under it, one line of text, and the picture anchored to the
 * bottom. No boxes inside the card; sections are split by thin rules.
 */
export function PopCard({ kind, w, still }: CardProps) {
  const pnl = useCount(w.pnl, still || kind !== "pnl");
  const daysN = useCount(w.activeDays, still || kind !== "active", 1100);
  const posN = useCount(w.positions, still || kind !== "trades");
  // One eased value, 0 to 1, drives both the climbing board and the rank counter.
  const climbE = useCount(1, still || kind !== "rank", 2600, 450);
  const up = w.pnl >= 0;

  switch (kind) {
    case "intro":
      return (
        <Field bg={INK} fg={PAPER} fluid={WASH.ink} still={still}>
          <Kicker style={{ color: VOLT, ...rise(100, still) }}>{w.since ? `Your year on SoDEX · since ${dateLabel(w.since)}` : "Your year on SoDEX"}</Kicker>
          <div style={{ flex: 1, minHeight: 120, position: "relative", marginLeft: -24, marginRight: -24 }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: "50%", marginTop: -10 }}>
              <Tape tokens={TAPE_A} bg={ORANGE} fg={INK} rotate={-9} top={-52} still={still} at={500} />
              <Tape tokens={TAPE_B} bg={PAPER} fg={INK} rotate={5} top={4} reverse still={still} at={650} />
            </div>
          </div>
          <div style={{ position: "relative", height: 286 }}>
            <div style={{ ...YEAR, left: -4, top: 0, ...rise(150, still, "wp-rise", 900) }}>2</div>
            {/* The "0" is the SoDEX sticker: its ring of text turns, the mark stays upright. */}
            <Sticker
              text="SODEX WRAPPED · 2026 · SODEX WRAPPED · 2026 · "
              bg={VOLT}
              fg={INK}
              size={128}
              style={{ left: 108, top: 12, boxShadow: "0 18px 40px rgba(0,0,0,.45)", borderRadius: "50%", ...rise(220, still, "wp-rise", 900) }}
              still={still}
              center={<SodexMark size={40} />}
            />
            <div style={{ ...YEAR, left: 46, top: 146, ...rise(300, still, "wp-rise", 900) }}>26</div>
          </div>
          <div className="flex items-end justify-between" style={{ marginTop: 18, ...rise(900, still) }}>
            <span style={{ fontSize: 14, fontWeight: 600, opacity: 0.75 }}>Tap to start</span>
            <span style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: "0.08em", opacity: 0.45 }}>UNOFFICIAL · NOT BY SODEX</span>
          </div>
        </Field>
      );

    case "volume": {
      const big = money(w.volume);
      const exact = money(w.volume, { exact: true });
      return (
        <Field bg={VOLT} fg={INK} fluid={WASH.volt} still={still} calm="center">
          <Kicker style={rise(80, still)}>You traded</Kicker>
          <div className="flex-1 flex flex-col justify-center" style={{ paddingBottom: 40 }}>
            <FlapWord text={big} still={still} at={250} tile={flapSize(big, LINE, 54)} bg={INK} fg={VOLT} punct={INK} />
            <div style={{ marginTop: 14, display: exact === big ? "none" : undefined }}>
              <FlapWord text={exact} still={still} at={900} tile={flapSize(exact, LINE, 22, 3)} gap={3} bg="rgba(11,11,15,.82)" fg={PAPER} punct={INK} />
            </div>
            <Kicker style={{ marginTop: 20, opacity: 0.6, ...rise(500, still) }}>Volume · past 12 months</Kicker>
          </div>
        </Field>
      );
    }

    case "pace": {
      const perDay = w.volume / Math.max(1, w.activeDays);
      // A speedometer on a log scale, $100 to $10M a day.
      const lo = 2;
      const hi = 7;
      const at = Math.min(1, Math.max(0, (Math.log10(Math.max(perDay, 100)) - lo) / (hi - lo)));
      const angle = -90 + at * 180;
      const R = 132;
      const cx = 156;
      const cy = 146;
      const pt = (a: number, r: number) => [cx + r * Math.sin((a * Math.PI) / 180), cy - r * Math.cos((a * Math.PI) / 180)];
      const logos = [w.fav?.symbol, ...w.others.map((o) => o.symbol)].filter(Boolean) as string[];
      return (
        <Field bg={INK} fg={PAPER} fluid={WASH.pace} still={still} calm="bottom">
          <div className="flex justify-center" style={{ marginTop: 26, ...rise(150, still) }}>
            <svg width={312} height={160} viewBox="0 0 312 160" style={{ overflow: "visible" }}>
              <defs>
                <linearGradient id="pop-gauge" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0" stopColor="#12B39A" />
                  <stop offset=".55" stopColor={VOLT} />
                  <stop offset="1" stopColor={ORANGE} />
                </linearGradient>
              </defs>
              <path d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth={20} strokeLinecap="round" />
              <path d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`} fill="none" stroke="url(#pop-gauge)" strokeWidth={20} strokeLinecap="round" pathLength={1} style={{ strokeDasharray: `${at} 1`, animation: still ? undefined : "pop-gauge 1.6s cubic-bezier(.3,1.25,.5,1) .6s both" }} />
              {[2, 3, 4, 5, 6, 7].map((d) => {
                const a = -90 + ((d - lo) / (hi - lo)) * 180;
                const [x1, y1] = pt(a, R - 18);
                const [x2, y2] = pt(a, R - 27);
                const [tx, ty] = pt(a, R - 44);
                return (
                  <g key={d}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,.45)" strokeWidth={2} strokeLinecap="round" />
                    <text x={tx} y={ty + 4} textAnchor="middle" fill="rgba(255,255,255,.5)" style={{ fontFamily: MONO, fontSize: 10 }}>
                      {["$100", "$1K", "$10K", "$100K", "$1M", "$10M"][d - 2]}
                    </text>
                  </g>
                );
              })}
              <g style={{ transformOrigin: `${cx}px ${cy}px`, transform: `rotate(${angle}deg)`, animation: still ? undefined : "pop-needle 1.6s cubic-bezier(.3,1.35,.5,1) .6s both", ["--a" as string]: `${angle}deg` }}>
                <path d={`M ${cx - 5} ${cy} L ${cx} ${cy - R + 16} L ${cx + 5} ${cy} Z`} fill={PAPER} />
              </g>
              <circle cx={cx} cy={cy} r={10} fill={PAPER} />
              <circle cx={cx} cy={cy} r={4} fill={INK} />
            </svg>
          </div>
          <div style={{ marginTop: "auto" }}>
            <Kicker style={{ color: VOLT, ...rise(300, still) }}>Your pace</Kicker>
            <Num size={fit(money(perDay), 132)} style={{ marginTop: GAP_HERO, color: VOLT, ...rise(380, still) }}>
              {money(perDay)}
            </Num>
            <Body style={{ marginTop: GAP_BODY, opacity: 0.85, ...rise(480, still) }}>moved on an average day you traded.</Body>
          <Rule style={{ marginTop: 22 }} />
          <Stats
            still={still}
            at={700}
            items={[
              { k: "Days traded", v: String(w.activeDays) },
              {
                k: "Markets traded",
                v: String(w.markets),
                after: (
                  <span className="flex" style={{ marginLeft: 10 }}>
                    {logos.slice(0, 3).map((s, i) => (
                      <span key={s} style={{ marginLeft: i ? -8 : 0, borderRadius: 99, boxShadow: `0 0 0 2px ${INK}`, display: "inline-flex" }}>
                        <TokenIcon symbol={s} size={22} />
                      </span>
                    ))}
                  </span>
                ),
              },
            ]}
          />
          </div>
        </Field>
      );
    }

    case "rank": {
      const beat = 1 - (w.volumeRank! - 1) / w.traders;
      const col = climbColumn(w);
      const pos = col.start + (col.slot - col.start) * climbE;
      const now = Math.round(rankAt(col.column, pos));
      const label = `#${now.toLocaleString("en-US")}`;
      return (
        <Field bg={ORANGE} fg={INK} fluid={WASH.orange} still={still}>
          <Kicker style={rise(80, still)}>All-time volume rank</Kicker>
          {/* A fixed-height line, so the text below doesn't jump while the number shrinks. */}
          <div style={{ height: 150, marginTop: GAP_HERO, display: "flex", alignItems: "flex-end", ...rise(150, still) }}>
            <Num size={fit(label, 168)} style={{ marginLeft: -3 }}>
              {label}
            </Num>
          </div>
          <Body style={{ marginTop: GAP_BODY, ...rise(350, still) }}>
            {w.volumeRank === 1
              ? `First of all ${w.traders.toLocaleString("en-US")} traders on SoDEX. Nobody traded more.`
              : `Ahead of ${(Math.min(beat, 0.9999) * 100).toFixed(beat > 0.99 ? 2 : beat > 0.9 ? 1 : 0)}% of the ${w.traders.toLocaleString("en-US")} traders on SoDEX.`}
          </Body>
          <div style={{ marginTop: "auto" }}>
            <RankClimb w={w} still={still} column={col.column} pos={pos} e={climbE} rank={now} />
          </div>
        </Field>
      );
    }

    case "pnl": {
      const green = w.days.filter((d) => d.traded && d.pnl > 0).length;
      const red = w.days.filter((d) => d.traded && d.pnl < 0).length;
      const accent = up ? MINT : PEACH;
      return (
        <Field bg={up ? FOREST : "#2B1406"} fg={up ? "#E8FFF2" : "#FFF1E6"} fluid={up ? WASH.forest : WASH.ember} still={still} calm="bottom">
          <div style={{ marginTop: 16, ...rise(150, still, "wp-fade", 600) }}>
            <CandleChart w={w} still={still} up={up} />
            <div className="flex justify-between" style={{ width: 268, fontFamily: MONO, fontSize: 9.5, opacity: 0.45, marginTop: 10, letterSpacing: "0.08em" }}>
              {MONTHS.map((m) => (
                <span key={m}>{m[0]}</span>
              ))}
            </div>
          </div>
          <div style={{ marginTop: "auto" }}>
          <Kicker style={{ color: accent, ...rise(80, still) }}>Net PnL · 2026</Kicker>
          <Num size={fit(money(w.pnl, { sign: true }), 140)} style={{ marginTop: GAP_HERO, marginLeft: -3, color: accent, ...rise(150, still) }}>
            {money(pnl, { sign: true })}
          </Num>
          <Body style={{ marginTop: GAP_BODY, opacity: 0.85, ...rise(300, still) }}>{up ? "Up on the year. Not everyone gets to say that." : "Down on the year. Every trader worth following has had one."}</Body>
          <div className="flex items-center gap-4" style={{ marginTop: 14, fontSize: 13, fontWeight: 600, ...rise(420, still) }}>
            {green > 0 && red > 0 ? (
              <>
                <Dot color={MINT}>{green.toLocaleString("en-US")} green days</Dot>
                <Dot color="#FF7B6B">{red.toLocaleString("en-US")} red days</Dot>
              </>
            ) : (
              <Dot color={accent}>{dayCount(w.activeDays)} traded</Dot>
            )}
          </div>
          </div>
        </Field>
      );
    }

    case "tempo": {
      const t = w.tempo!;
      const span = (h: number) => (h < 1 ? `${Math.max(1, Math.round(h * 60))} min` : h < 48 ? `${Math.round(h)} ${Math.round(h) === 1 ? "hour" : "hours"}` : `${Math.round(h / 24)} days`);
      const every = t.everySec < 60 ? `${Math.max(1, Math.round(t.everySec))}s` : t.everySec < 3600 ? `${Math.floor(t.everySec / 60)}m ${Math.round(t.everySec % 60)}s` : `${(t.everySec / 3600).toFixed(1)}h`;
      return (
        <Field bg={INK} fg={PAPER} fluid={WASH.pace} still={still}>
          <Kicker style={{ color: VOLT, ...rise(80, still) }}>Your tempo</Kicker>
          <Head size={46} style={{ marginTop: GAP_HERO, ...rise(150, still) }}>
            A trade every
          </Head>
          <Num size={fit(every, 150)} style={{ marginTop: 6, marginLeft: -3, color: VOLT, ...rise(250, still) }}>
            {every}
          </Num>
          <Body style={{ marginTop: GAP_BODY, opacity: 0.85, ...rise(400, still) }}>
            About {t.trades >= 10_000 ? `${Math.round(t.trades / 1000).toLocaleString("en-US")},000` : t.trades.toLocaleString("en-US")} trades {w.since ? `since you started on ${dateLabel(w.since)}` : "this year"}.
          </Body>
          {/* A metronome: one tick per trade, too fast to count. */}
          <div className="flex items-end justify-between" style={{ marginTop: "auto", height: 90, ...rise(500, still) }}>
            {Array.from({ length: 28 }, (_, i) => (
              <span key={i} style={{ width: 4, height: 30 + ((i * 37) % 60), borderRadius: 4, background: VOLT, opacity: 0.25, animation: still ? undefined : `pop-tick 1.1s ease-in-out ${i * 0.04}s infinite` }} />
            ))}
          </div>
          <Rule style={{ marginTop: 22 }} />
          <Stats
            still={still}
            at={700}
            color={VOLT}
            items={[
              { k: "Busiest 1,000", v: span(t.busiestHours) },
              { k: "Trades", v: `≈${money(t.trades).replace("$", "")}` },
            ]}
          />
        </Field>
      );
    }

    case "days":
      return (
        // Painted mint over coral underneath, so nothing dark shows while the halves slide in.
        <Field bg={`linear-gradient(180deg, ${MINT} 50%, ${CORAL} 50%)`} fg={INK} pad={false}>
          <div className="relative flex-1 overflow-hidden" style={{ background: MINT }}>
            <RetroFluid base={MINT} colors={WASH.mint} still={still} calm="bottom" />
            <div className="relative h-full flex flex-col justify-end" style={{ padding: "46px 24px 24px" }}>
              <div style={{ position: "absolute", right: 22, top: 46 }}>
                <DateTag t={w.best!.t} bg={INK} fg={MINT} rotate={-10} still={still} at={500} />
              </div>
              <Kicker style={rise(150, still)}>Best day</Kicker>
              <Num size={fit(money(w.best!.pnl, { sign: true }), 108)} style={{ marginTop: 12, marginLeft: -2, ...rise(220, still) }}>
                {money(w.best!.pnl, { sign: true })}
              </Num>
              <Body style={{ marginTop: 10, ...rise(320, still) }}>The screenshot day.</Body>
            </div>
          </div>
          <div className="relative flex-1 overflow-hidden" style={{ background: CORAL }}>
            <RetroFluid base={CORAL} colors={WASH.coral} still={still} calm="top" />
            <div className="relative h-full flex flex-col justify-start" style={{ padding: "24px 24px 30px" }}>
              <div style={{ position: "absolute", right: 22, bottom: 28 }}>
                <DateTag t={w.worst!.t} bg={INK} fg={CORAL} rotate={8} still={still} at={700} />
              </div>
              <Kicker style={rise(450, still)}>Toughest day</Kicker>
              <Num size={fit(money(w.worst!.pnl, { sign: true }), 108)} style={{ marginTop: 12, marginLeft: -2, ...rise(520, still) }}>
                {money(w.worst!.pnl, { sign: true })}
              </Num>
              <Body style={{ marginTop: 10, maxWidth: 180, ...rise(620, still) }}>You were back at it the next week.</Body>
            </div>
          </div>
        </Field>
      );

    case "months": {
      const best = w.months.indexOf(Math.max(...w.months));
      const max = Math.max(1e-9, ...w.months.map(Math.abs));
      const H = 220;
      const zero = w.months.some((v) => v < 0) ? H * 0.78 : H;
      const head = `${MONTH_NAMES[best]} was yours.`;
      return (
        <Field bg={VIOLET} fg="#F5F2FF" fluid={WASH.violet} still={still} calm="bottom">
          <div style={{ marginTop: 34, position: "relative", height: H }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: zero, height: 1.5, background: "rgba(255,255,255,.35)" }} />
            <div className="flex" style={{ position: "absolute", inset: 0, gap: 6 }}>
              {w.months.map((v, i) => {
                const room = v >= 0 ? zero - 28 : H - zero;
                const h = Math.max(4, (Math.abs(v) / max) * room);
                const isBest = i === best;
                return (
                  <div key={i} style={{ flex: 1, position: "relative" }}>
                    {isBest && (
                      <div style={{ position: "absolute", left: "50%", top: zero - h - 24, transform: "translateX(-50%)", fontFamily: COND, fontWeight: 700, fontSize: 16, color: VOLT, whiteSpace: "nowrap", ...rise(1300, still) }}>
                        {money(v, { sign: true })}
                      </div>
                    )}
                    <div
                      style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        top: v >= 0 ? zero - h : zero,
                        height: h,
                        borderRadius: 7,
                        background: isBest ? VOLT : v >= 0 ? "rgba(255,255,255,.88)" : PEACH,
                        transformOrigin: v >= 0 ? "bottom" : "top",
                        animation: still ? undefined : `wp-grow .7s cubic-bezier(.2,.9,.3,1.2) ${300 + i * 70}ms both`,
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
          <div className="flex" style={{ gap: 6, marginTop: 10 }}>
            {MONTHS.map((m, i) => (
              <span key={m} style={{ flex: 1, textAlign: "center", fontFamily: MONO, fontSize: 10, fontWeight: i === best ? 700 : 500, opacity: i === best ? 1 : 0.6 }}>
                {m[0]}
              </span>
            ))}
          </div>
          <div style={{ marginTop: "auto" }}>
          <Kicker style={rise(80, still)}>Month by month</Kicker>
          <Head size={headFit(head, 74)} style={{ marginTop: GAP_HERO, ...rise(150, still) }}>
            {head}
          </Head>
          <Body style={{ marginTop: GAP_BODY, opacity: 0.9, ...rise(300, still) }}>{money(w.months[best], { sign: true })} in your strongest month.</Body>
          </div>
        </Field>
      );
    }

    case "market": {
      const segs = [{ symbol: w.fav!.symbol, share: w.fav!.share }, ...w.others];
      const rest = Math.max(0, 1 - segs.reduce((acc, x) => acc + x.share, 0));
      const tones = [VOLT, "#A99BFF", "#6F5CE0", "#4B3BB0"];
      const name = base(w.fav!.symbol);
      const ring = [...segs.map((x, i) => ({ share: x.share, color: tones[i] ?? tones[3] })), ...(rest > 0.01 ? [{ share: rest, color: "rgba(255,255,255,.16)" }] : [])];
      const R = 92;
      const C = 2 * Math.PI * R;
      let acc = 0;
      return (
        <Field bg={NIGHT} fg="#EDEBFF" fluid={WASH.night} still={still}>
          <Kicker style={{ color: "#A99BFF", ...rise(80, still) }}>Your market</Kicker>
          <Num size={fit(name, 150)} style={{ marginTop: GAP_HERO, marginLeft: -3, ...rise(150, still) }}>
            {name}
          </Num>
          <Body style={{ marginTop: GAP_BODY, ...rise(300, still) }}>Your most-traded market this year.</Body>
          <div className="relative flex-1 flex items-center justify-center" style={{ minHeight: 230 }}>
            <svg width={230} height={230} viewBox="0 0 230 230" style={{ transform: "rotate(-90deg)", animation: still ? undefined : "pop-spin-in 1.4s cubic-bezier(.2,.9,.3,1) .35s both" }}>
              {ring.map((seg, i) => {
                const len = Math.max(0, seg.share * C - 6);
                const off = acc;
                acc += seg.share * C;
                return <circle key={i} cx={115} cy={115} r={R} fill="none" stroke={seg.color} strokeWidth={30} strokeDasharray={`${len} ${C}`} strokeDashoffset={-off} strokeLinecap="butt" />;
              })}
            </svg>
            <div className="absolute flex flex-col items-center" style={rise(700, still, "wp-pop", 600)}>
              <Num size={60} style={{ color: VOLT }}>
                {pct(w.fav!.share)}
              </Num>
              <Kicker style={{ marginTop: 8, opacity: 0.7, fontSize: 10 }}>of your volume</Kicker>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2.5" style={{ fontSize: 13, fontWeight: 600, ...rise(600, still) }}>
            {segs.map((x, i) => (
              <span key={x.symbol} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span style={{ width: 8, height: 8, borderRadius: 99, background: tones[i] ?? tones[3] }} />
                <TokenIcon symbol={x.symbol} size={16} />
                {base(x.symbol)} <span style={{ opacity: 0.6, fontWeight: 500 }}>{pct(x.share)}</span>
              </span>
            ))}
            {rest > 0.01 && (
              <Dot color="rgba(255,255,255,.3)">
                Other <span style={{ opacity: 0.6, fontWeight: 500 }}>{pct(rest)}</span>
              </Dot>
            )}
          </div>
        </Field>
      );
    }

    case "longshort": {
      const L = w.longShare;
      const verdict = L >= 0.55 ? "You lean long." : L <= 0.45 ? "You lean short." : "Both ways.";
      const pctL = Math.round(L * 100);
      return (
        <Field bg={INK} fg={PAPER} fluid={WASH.longshort} still={still} calm="bottom">
          <div style={{ marginTop: 30 }}>
            <div className="flex items-end justify-between" style={rise(500, still)}>
              <div>
                <Num size={fit(`${pctL}%`, 80, 140)} style={{ color: MINT }}>
                  {pctL}%
                </Num>
                <Kicker style={{ marginTop: 10, color: MINT }}>Long</Kicker>
              </div>
              <div style={{ textAlign: "right" }}>
                <Num size={fit(`${100 - pctL}%`, 80, 140)} style={{ color: CORAL }}>
                  {100 - pctL}%
                </Num>
                <Kicker style={{ marginTop: 10, color: CORAL }}>Short</Kicker>
              </div>
            </div>
            {/* The rope: it tugs back and forth, then settles. */}
            <div style={{ position: "relative", height: 26, marginTop: 24, marginBottom: 12, borderRadius: 99, background: CORAL, ...rise(600, still) }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: 99, background: MINT, width: `${pctL}%`, animation: still ? undefined : "pop-tug-w 2.2s cubic-bezier(.3,.9,.3,1) .8s both", ["--to" as string]: `${pctL}%` }} />
              <div style={{ position: "absolute", top: -10, width: 46, height: 46, marginLeft: -23, borderRadius: 99, background: INK, border: `4px solid ${PAPER}`, left: `${pctL}%`, animation: still ? undefined : "pop-tug-l 2.2s cubic-bezier(.3,.9,.3,1) .8s both", ["--to" as string]: `${pctL}%` }} />
            </div>
          </div>
          <div style={{ marginTop: "auto" }}>
          <Kicker style={{ color: VOLT, ...rise(80, still) }}>Long or short</Kicker>
          <Head size={headFit(verdict, 84)} style={{ marginTop: GAP_HERO, ...rise(150, still) }}>
            {verdict}
          </Head>
          <Body style={{ marginTop: GAP_BODY, opacity: 0.85, ...rise(300, still) }}>
            Across {w.approx ? "about " : ""}
            {w.positions.toLocaleString("en-US")} closed positions.
          </Body>
          </div>
        </Field>
      );
    }

    case "clock": {
      const max = Math.max(1, ...w.hours);
      const peak = w.hours.indexOf(max);
      const name = peak < 5 ? "Night owl." : peak < 11 ? "Early riser." : peak < 17 ? "Daytime trader." : "Evening trader.";
      const C = 140;
      return (
        <Field bg="#0D1530" fg="#EAF0FF" fluid={WASH.clock} still={still}>
          <Kicker style={{ color: "#9DB2FF", ...rise(80, still) }}>When you trade</Kicker>
          <Head size={headFit(name, 84)} style={{ marginTop: GAP_HERO, ...rise(150, still) }}>
            {name}
          </Head>
          <Body style={{ marginTop: GAP_BODY, opacity: 0.85, ...rise(300, still) }}>Your busiest hour is {String(peak).padStart(2, "0")}:00 UTC.</Body>
          <div className="flex justify-center" style={{ marginTop: "auto", ...rise(400, still) }}>
            <svg width={280} height={280} viewBox="0 0 280 280">
              {w.hours.map((n, h) => {
                const a = (h / 24) * Math.PI * 2;
                const len = 8 + (n / max) * 70;
                return (
                  <line
                    key={h}
                    x1={C + Math.sin(a) * 58}
                    y1={C - Math.cos(a) * 58}
                    x2={C + Math.sin(a) * (58 + len)}
                    y2={C - Math.cos(a) * (58 + len)}
                    stroke={h === peak ? VOLT : "#7F9BFF"}
                    strokeOpacity={h === peak ? 1 : 0.35 + 0.65 * (n / max)}
                    strokeWidth={10}
                    strokeLinecap="round"
                    pathLength={1}
                    style={{ strokeDasharray: 1, animation: still ? undefined : `wp-draw .7s cubic-bezier(.2,.9,.3,1) ${500 + h * 45}ms both` }}
                  />
                );
              })}
              {[0, 6, 12, 18].map((h) => {
                const a = (h / 24) * Math.PI * 2;
                return (
                  <text key={h} x={C + Math.sin(a) * 38} y={C - Math.cos(a) * 38 + 4} textAnchor="middle" fill="rgba(234,240,255,.5)" style={{ fontFamily: MONO, fontSize: 10 }}>
                    {String(h).padStart(2, "0")}
                  </text>
                );
              })}
            </svg>
          </div>
        </Field>
      );
    }

    case "leverage": {
      const total = w.leverage.reduce((a, l) => a + l.n, 0) || 1;
      const fav = w.leverage.reduce((a, l) => (l.n > a.n ? l : a), w.leverage[0]);
      const n = w.leverage.length;
      // Evenly spaced, in order, so close leverages don't pile up.
      const xPos = (i: number) => (n === 1 ? 50 : 5 + (i / (n - 1)) * 90);
      const big = `${fav.x}×`;
      return (
        <Field bg={SUN} fg={INK} fluid={WASH.sun} still={still} calm="bottom">
          <div style={{ position: "relative", height: 92, marginTop: 30, ...rise(150, still) }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 30, height: 2, background: "rgba(11,11,15,.3)" }} />
            {w.leverage.map((l, i) => {
              const s = 10 + Math.sqrt(l.n / total) * (n > 7 ? 30 : 42);
              const isFav = l === fav;
              return (
                <div key={l.x} style={{ position: "absolute", left: `${xPos(i)}%`, top: 31, width: 0, height: 0 }}>
                  <div style={{ position: "absolute", left: -s / 2, top: -s / 2, width: s, height: s, borderRadius: 99, background: isFav ? INK : "transparent", border: `2.5px solid ${INK}`, animation: still ? undefined : `wp-pop .5s cubic-bezier(.3,1.4,.5,1) ${700 + i * 80}ms both` }} />
                  <div style={{ position: "absolute", left: 0, top: 34, transform: "translateX(-50%)", fontFamily: COND, fontWeight: 700, fontSize: isFav ? 17 : 13, opacity: isFav ? 1 : 0.6, whiteSpace: "nowrap" }}>{l.x}×</div>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: "auto" }}>
          <Kicker style={rise(80, still)}>Go-to leverage</Kicker>
          <Num size={fit(big, 200)} style={{ marginTop: GAP_HERO, marginLeft: -5, ...rise(150, still, "wp-pop", 700) }}>
            {big}
          </Num>
          <Body style={{ marginTop: GAP_BODY, ...rise(350, still) }}>Your most-used leverage, on {pct(fav.n / total)} of positions.</Body>
          </div>
        </Field>
      );
    }

    case "active": {
      const r = rhythm(w);
      return (
        <Field bg={INK} fg={PAPER} fluid={WASH.dark} still={still}>
          <Kicker style={{ color: VOLT, ...rise(80, still) }}>{w.daysSource === "chart" ? "You were in the market" : "You showed up"}</Kicker>
          <div className="flex items-end gap-3" style={{ marginTop: GAP_HERO, ...rise(150, still) }}>
            <Num size={fit(String(w.activeDays), 150, 210)} style={{ color: VOLT, marginLeft: -3 }}>
              {Math.round(daysN)}
            </Num>
            <div style={{ paddingBottom: 8 }}>
              <Head size={34}>{w.activeDays === 1 ? "Day" : "Days"}</Head>
              <Kicker style={{ marginTop: 6, opacity: 0.55 }}>{w.since ? `since ${dateLabel(w.since)}` : "of 2026"}</Kicker>
            </div>
          </div>
          <div style={{ marginTop: "auto" }}>
            <Heat days={w.days} on={VOLT} off="rgba(255,255,255,.08)" cell={8.4} gap={1.6} radius={2.5} labels="rgba(255,255,255,.45)" still={still} />
          </div>
          <Rule style={{ marginTop: 22 }} />
          <Stats
            still={still}
            at={900}
            color={VOLT}
            items={[
              { k: "Best run", v: dayCount(w.streak) },
              { k: "Top day", v: r.weekday.slice(0, 3) },
              { k: "Top month", v: r.month },
            ]}
          />
        </Field>
      );
    }

    case "trades": {
      const won = Math.round(w.winRate * 100);
      const pre = w.positionsCapped ? "" : w.approx ? "≈" : "";
      const post = w.positionsCapped ? "+" : "";
      const count = `${pre}${w.positions.toLocaleString("en-US")}${post}`;
      return (
        <Field bg={CORAL} fg="#1C0700" fluid={WASH.coral} still={still} calm="bottom">
          <div className="flex items-center gap-5" style={{ marginTop: 14 }}>
            <WinGrid won={won} still={still} />
            <div style={rise(500, still)}>
              <Num size={64}>{won}%</Num>
              <Kicker style={{ marginTop: 8, opacity: 0.7 }}>Closed in profit</Kicker>
            </div>
          </div>
          {w.biggestWin && (
            <div style={{ marginTop: 22, ...rise(700, still) }}>
              <Rule />
              <Kicker style={{ marginTop: 16, opacity: 0.7 }}>Biggest single win</Kicker>
              <div className="flex items-center gap-3" style={{ marginTop: 12 }}>
                <TokenIcon symbol={w.biggestWin.symbol} size={32} />
                <Num size={fit(money(w.biggestWin.pnl, { sign: true }), 76, 250)}>{money(w.biggestWin.pnl, { sign: true })}</Num>
              </div>
              <Body style={{ marginTop: 10, opacity: 0.8 }}>
                {base(w.biggestWin.symbol)} {w.biggestWin.long ? "long" : "short"}, {dateLabel(w.biggestWin.t)}
              </Body>
            </div>
          )}
          <div style={{ marginTop: "auto" }}>
          <Kicker style={rise(80, still)}>Positions closed</Kicker>
          <Num size={fit(count, 150)} style={{ marginTop: GAP_HERO, marginLeft: -3, ...rise(150, still) }}>
            {pre}
            {Math.round(posN).toLocaleString("en-US")}
            {post}
          </Num>
          {(w.approx || w.positionsCapped) && (
            <Body style={{ marginTop: GAP_BODY, opacity: 0.8, ...rise(250, still) }}>
              {w.positionsCapped ? "At least this many. Too many to count one by one." : "Estimated from samples across your year. Too many to count one by one."}
            </Body>
          )}
          </div>
        </Field>
      );
    }

    case "squad": {
      const s = w.squad!;
      return (
        <Field bg={PINK} fg="#2A0619" fluid={WASH.pink} still={still}>
          <Kicker style={rise(80, still)}>Your squad</Kicker>
          <Head size={headFit(s.name, 92)} style={{ marginTop: GAP_HERO, ...rise(150, still) }}>
            {s.name}
          </Head>
          <Body style={{ marginTop: GAP_BODY, ...rise(300, still) }}>
            You {s.role} it. {s.members.toLocaleString("en-US")} traders strong.
          </Body>
          <div className="flex items-center" style={{ marginTop: 22, ...rise(450, still) }}>
            {[w.address, ...mates(w.address)].map((a, i) => (
              <span key={a + i} style={{ marginLeft: i ? -10 : 0, borderRadius: 14, boxShadow: `0 0 0 3px ${PINK}`, background: PINK, display: "inline-flex" }}>
                <Identicon address={a} size={42} />
              </span>
            ))}
            <span style={{ marginLeft: 12, fontFamily: COND, fontWeight: 700, fontSize: 20 }}>+{Math.max(0, s.members - 6).toLocaleString("en-US")}</span>
          </div>
          <div style={{ marginTop: "auto", ...rise(650, still) }}>
            <Rule />
            <Kicker style={{ marginTop: 16, opacity: 0.7 }}>Squad boost</Kicker>
            <Num size={fit(s.boost, 140)} style={{ marginTop: 10, marginLeft: -3 }}>
              {s.boost}
            </Num>
          </div>
        </Field>
      );
    }

    case "type":
      return (
        <Field bg={CYAN} fg="#032227" fluid={WASH.cyan} still={still} calm="bottom">
          <div className="flex-1 flex items-center" style={{ minHeight: 150, ...rise(150, still, "wp-pop", 800) }}>
            <Emblem type={w.type.key} color="#032227" size={170} />
          </div>
          <Kicker style={rise(350, still)}>Your trader type</Kicker>
          <Head size={headFit(w.type.name, 88)} style={{ marginTop: GAP_HERO, ...rise(420, still) }}>
            {w.type.name}
          </Head>
          <Body style={{ marginTop: GAP_BODY, ...rise(520, still) }}>{w.type.blurb}</Body>
          <Rule style={{ marginTop: 22 }} />
          <Stats
            still={still}
            at={700}
            items={[
              { k: "Maker fills", v: pct(w.makerShare) },
              { k: "Markets", v: String(w.markets) },
            ]}
          />
        </Field>
      );

    case "summary":
      return <PopSummary w={w} still={still} />;

    case "empty":
      return (
        <Field bg={VOLT} fg={INK} fluid={WASH.volt} still={still}>
          <Sticker text="CHAPTER ONE · CHAPTER ONE · CHAPTER ONE · " bg={PAPER} fg={INK} size={98} style={{ right: 16, top: 30 }} still={still} center={<SodexMark size={30} />} />
          <Kicker style={rise(80, still)}>Wrapped 2026</Kicker>
          <Head size={86} style={{ marginTop: "auto", ...rise(150, still) }}>
            Your story starts now.
          </Head>
          <Body style={{ marginTop: GAP_BODY, ...rise(300, still) }}>No trades from this wallet in 2026 yet. Make your first, and next year&apos;s Wrapped is yours.</Body>
          <div className="flex gap-2" style={{ marginTop: 24, ...rise(450, still) }}>
            <Pill bg={INK} fg={VOLT}>Trade on SoDEX</Pill>
            <Pill border={INK}>Try another wallet</Pill>
          </div>
          <div style={{ marginTop: 16, fontFamily: MONO, fontSize: 9.5, letterSpacing: "0.08em", opacity: 0.55 }}>UNOFFICIAL · NOT BY SODEX</div>
        </Field>
      );
  }
}

/* ── The last card: the image people keep ───────────────────────────────── */

/** Made-up wallets for the crowd behind the poster, seeded so it never changes. */
const CROWD = Array.from({ length: 260 }, (_, i) => {
  let h = (i + 1) * 2654435761;
  let s = "0x";
  for (let k = 0; k < 40; k++) {
    h = (h ^ (h >>> 13)) * 1274126177;
    s += ((h >>> 7) & 15).toString(16);
  }
  return s;
});

/** Every SoDEX trader, as a wall of faces drifting slowly behind you. */
const Crowd = memo(function Crowd({ still }: { still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const COLS = 10;
  const ROWS = 26;
  const TILE = 38;
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = COLS * TILE * dpr;
    c.height = ROWS * TILE * dpr;
    ctx.scale(dpr, dpr);
    // The same faces as the site's identicons: a 5×5 mirrored pattern in one hue per wallet.
    CROWD.forEach((a, i) => {
      const hex = a.slice(2);
      const hue = parseInt(hex.slice(0, 4), 16) % 360;
      const x0 = (i % COLS) * TILE;
      const y0 = Math.floor(i / COLS) * TILE;
      ctx.fillStyle = `hsla(${hue}, 30%, 50%, .14)`;
      ctx.beginPath();
      // roundRect arrived in Safari 16; older phones get square tiles.
      if (ctx.roundRect) ctx.roundRect(x0, y0, 32, 32, 9);
      else ctx.rect(x0, y0, 32, 32);
      ctx.fill();
      ctx.fillStyle = `hsl(${hue}, 45%, 55%)`;
      const cell = 32 / 5;
      for (let r = 0; r < 5; r++)
        for (let col = 0; col < 5; col++) {
          const k = r * 3 + (col < 3 ? col : 4 - col);
          if (parseInt(hex[k + 4], 16) % 2 === 0) ctx.fillRect(x0 + col * cell + cell * 0.12, y0 + r * cell + cell * 0.12, cell * 0.76, cell * 0.76);
        }
    });
  }, []);
  return (
    <canvas
      ref={ref}
      aria-hidden
      style={{ position: "absolute", left: -10, top: -40, width: COLS * TILE, height: ROWS * TILE, opacity: 0.22, animation: still ? undefined : "pop-crowd 40s linear infinite alternate", willChange: still ? undefined : "transform" }}
    />
  );
});

/** Where the other pages of your Wrapped lie, scattered behind the poster. */
const SCATTER: { x: number; y: number; r: number; from: "top" | "bottom" }[] = [
  { x: -46, y: 70, r: -11, from: "top" },
  { x: 268, y: 40, r: 9, from: "top" },
  { x: -60, y: 330, r: 8, from: "top" },
  { x: 284, y: 300, r: -9, from: "top" },
  { x: -20, y: 150, r: -7, from: "bottom" },
  { x: 250, y: 130, r: 11, from: "bottom" },
];

/** Posters already being made, by address, so a tap reuses the work. */
const POSTERS = new Map<string, Promise<Blob>>();

function PopSummary({ w, still }: { w: Wrapped; still: boolean }) {
  const poster = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (still) return;
    // Once the entrance has played, render the PNG quietly so Copy and Download answer at once.
    const id = setTimeout(() => {
      const node = poster.current;
      if (node && !POSTERS.has(w.address)) {
        const p = posterBlob(node);
        POSTERS.set(w.address, p);
        p.catch(() => POSTERS.delete(w.address));
      }
    }, 2400);
    return () => clearTimeout(id);
  }, [still, w.address]);
  // The rest of this wallet's own story, as small pages behind the poster.
  const pages = storyFor(w)
    .filter((k) => ["volume", "rank", "pnl", "market", "leverage", "months", "trades", "longshort"].includes(k))
    .slice(0, SCATTER.length);
  const facts: { k: string; v: string; c: string }[] = [
    { k: "Traded", v: money(w.volume), c: VOLT },
    { k: "Net PnL", v: money(w.pnl, { sign: true }), c: w.pnl >= 0 ? MINT : PEACH },
    ...(w.volumeRank ? [{ k: "Volume rank", v: `#${w.volumeRank.toLocaleString("en-US")}`, c: "#B6A8FF" }] : []),
    { k: w.daysSource === "chart" ? "Days in market" : "Days traded", v: String(w.activeDays), c: CORAL },
  ].slice(0, 4);
  return (
    <div ref={poster} data-wrapped-poster className="absolute inset-0 overflow-hidden" style={{ background: INK, color: PAPER, fontFamily: SANS }}>
      <Crowd still={still} />
      {pages.map((k, i) => {
        const p = SCATTER[i];
        return (
          <div
            key={k}
            aria-hidden
            style={{
              position: "absolute",
              left: p.x,
              [p.from]: p.y,
              width: 120,
              height: 213,
              borderRadius: 12,
              overflow: "hidden",
              transform: `rotate(${p.r}deg)`,
              boxShadow: "0 18px 40px rgba(0,0,0,.6)",
              opacity: 0.72,
              ...rise(150 + i * 90, still, "wp-pop", 700),
            }}
          >
            <div style={{ position: "absolute", left: 0, top: 0, width: 360, height: 640, transform: "scale(.3334)", transformOrigin: "0 0" }}>
              <PopCard kind={k} w={w} still index={0} total={1} />
            </div>
          </div>
        );
      })}
      {/* A dark pool in the middle, so the words read over everything behind. */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 82% 66% at 50% 54%, rgba(11,11,15,.95) 40%, rgba(11,11,15,.8) 66%, rgba(11,11,15,.42) 100%)" }} />

      <div className="relative h-full flex flex-col items-center text-center" style={{ padding: "36px 24px 20px" }}>
        <Kicker style={{ color: VOLT, ...rise(100, still) }}>SoDEX Wrapped 2026</Kicker>
        <Head size={fit("WHAT A", 78)} style={{ marginTop: 12, ...rise(200, still) }}>
          What a
          <br />
          year.
        </Head>
        <div className="flex-1 flex flex-col items-center justify-center" style={{ minHeight: 0 }}>
          {/* Who: a small plain avatar and the address, first four and last four. */}
          <div className="inline-flex items-center gap-2.5" style={rise(350, still)}>
            <Identicon address={w.address} size={26} />
            <span style={{ fontFamily: MONO, fontSize: 14, fontWeight: 600, letterSpacing: "0.02em" }}>
              {w.address.slice(0, 4)}…{w.address.slice(-4)}
            </span>
          </div>
          <Head size={headFit(w.type.name, 40)} style={{ marginTop: 14, color: CYAN, ...rise(520, still) }}>
            {w.type.name}
          </Head>
          <div className="grid grid-cols-2" style={{ columnGap: 28, rowGap: 14, marginTop: 18, ...rise(650, still) }}>
            {facts.map((f) => (
              <div key={f.k}>
                <Num size={fit(f.v, 34, 130)} style={{ color: f.c }}>
                  {f.v}
                </Num>
                <div style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.6, marginTop: 7 }}>{f.k}</div>
              </div>
            ))}
          </div>
          {w.fav && (
            <div className="inline-flex items-center gap-2" style={{ marginTop: 16, fontSize: 13, fontWeight: 600, ...rise(750, still) }}>
              <span style={{ opacity: 0.6 }}>Mostly</span>
              <TokenIcon symbol={w.fav.symbol} size={18} />
              <span>{base(w.fav.symbol)}</span>
            </div>
          )}
        </div>
        <div style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: "0.12em", opacity: 0.5, ...rise(800, still) }}>SODEXTRACKER.COM/WRAPPED · UNOFFICIAL</div>
        <div data-no-capture className="flex justify-center gap-2" style={{ marginTop: 14, ...rise(900, still) }}>
          <PosterButton mode="copy" address={w.address} still={still} />
          <PosterButton mode="download" address={w.address} still={still} />
        </div>
      </div>
    </div>
  );
}

/**
 * Turns the poster on screen into a PNG: 1080 px wide, buttons left out.
 * Fonts are embedded when the browser allows (they're served from this site);
 * if that stalls, as some phones do, it falls back to rendering without.
 */
async function posterBlob(node: HTMLElement): Promise<Blob> {
  const { toBlob } = await import("html-to-image");
  const opts = {
    pixelRatio: 3,
    width: node.offsetWidth,
    height: node.offsetHeight,
    filter: (n: HTMLElement) => !(n instanceof HTMLElement && n.dataset && "noCapture" in n.dataset),
  };
  const attempt = (o: Parameters<typeof toBlob>[1], ms: number) =>
    Promise.race([toBlob(node, o), new Promise<null>((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]).then((b) => {
      if (!b) throw new Error("empty");
      return b;
    });
  try {
    return await attempt(opts, 9000);
  } catch {
    return await attempt({ ...opts, skipFonts: true }, 9000);
  }
}

function PosterButton({ mode, address, still }: { mode: "copy" | "download"; address: string; still: boolean }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "failed">("idle");
  const label = { idle: mode === "copy" ? "Copy image" : "Download", busy: "One moment…", done: mode === "copy" ? "Copied" : "Saved", failed: "Try again" }[state];
  const run = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (still || state === "busy") return;
    const node = (e.currentTarget as HTMLElement).closest("[data-wrapped-poster]") as HTMLElement | null;
    if (!node) return;
    setState("busy");
    // Made in the background already, if the poster has been up a couple of seconds.
    let blob = POSTERS.get(address);
    if (!blob) {
      blob = posterBlob(node);
      POSTERS.set(address, blob);
      blob.catch(() => POSTERS.delete(address));
    }
    const done = () => {
      setState("done");
      setTimeout(() => setState("idle"), 1800);
    };
    const fail = () => {
      setState("failed");
      setTimeout(() => setState("idle"), 2200);
    };
    if (mode === "copy") {
      // Safari wants the clipboard item made inside the tap, with the image still on its way.
      try {
        void navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]).then(done, fail);
      } catch {
        fail();
      }
    } else {
      blob
        .then((b: Blob) => {
          const url = URL.createObjectURL(b);
          const a = document.createElement("a");
          a.href = url;
          a.download = `sodex-wrapped-2026-${address.slice(0, 6)}.png`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          done();
        })
        .catch(fail);
    }
  };
  const primary = mode === "copy";
  const look: React.CSSProperties = { height: 34, padding: "0 16px", borderRadius: 99, background: primary ? PAPER : "transparent", color: primary ? INK : PAPER, border: primary ? "none" : "1.5px solid rgba(244,242,236,.35)", fontSize: 12.5, fontWeight: 700 };
  // In a thumbnail the poster sits inside a button already, so its buttons are drawn, not real.
  if (still)
    return (
      <span className="inline-flex items-center justify-center whitespace-nowrap" style={look}>
        {label}
      </span>
    );
  return (
    <button
      type="button"
      onClick={run}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      className="inline-flex items-center justify-center whitespace-nowrap"
      style={{ ...look, cursor: "pointer" }}
    >
      {label}
    </button>
  );
}

/* ── While SoDEX answers ────────────────────────────────────────────────── */

const STEPS: { key: string; label: string }[] = [
  { key: "account", label: "Finding your account" },
  { key: "year", label: "Reading your year, day by day" },
  { key: "history", label: "Going through your trades" },
];

/** The card shown while the Wrapped loads, or when SoDEX doesn't answer. */
export function PopLoading({ address, step, error, onRetry }: { address: string; step: string; error: string | null; onRetry: () => void }) {
  const at = Math.max(0, STEPS.findIndex((x) => x.key === step));
  return (
    <Field bg={INK} fg={PAPER} fluid={WASH.ink} still={false}>
      <Kicker style={{ color: VOLT }}>SoDEX Wrapped 2026</Kicker>
      <div style={{ position: "relative", height: 286, marginTop: "auto" }}>
        <div style={{ ...YEAR, left: -4, top: 0 }}>2</div>
        <Sticker text="SODEX WRAPPED · 2026 · SODEX WRAPPED · 2026 · " bg={VOLT} fg={INK} size={128} style={{ left: 108, top: 12, borderRadius: "50%" }} center={<SodexMark size={40} />} />
        <div style={{ ...YEAR, left: 46, top: 146 }}>26</div>
      </div>
      <div style={{ fontFamily: MONO, fontSize: 13, fontWeight: 600, marginTop: 18, opacity: 0.8 }}>{shortAddress(address)}</div>
      {error ? (
        <div style={{ marginTop: 18 }}>
          <Body>SoDEX didn&apos;t answer in time. It happens when it&apos;s busy.</Body>
          <button type="button" onClick={onRetry} onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} style={{ marginTop: 14, height: 38, padding: "0 18px", borderRadius: 99, background: VOLT, color: INK, fontSize: 13.5, fontWeight: 700 }}>
            Try again
          </button>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 10, marginTop: 18 }}>
          {STEPS.map((x, i) => (
            <div key={x.key} className="flex items-center gap-3" style={{ fontSize: 14, fontWeight: 600, opacity: i <= at ? 1 : 0.35 }}>
              <span style={{ width: 10, height: 10, borderRadius: 99, background: i < at ? VOLT : "transparent", border: `2px solid ${VOLT}`, animation: i === at ? "pop-tick 1s ease-in-out infinite" : undefined }} />
              {x.label}
            </div>
          ))}
        </div>
      )}
      <div style={{ marginTop: 22, fontFamily: MONO, fontSize: 9.5, letterSpacing: "0.08em", opacity: 0.45 }}>UNOFFICIAL · NOT BY SODEX</div>
    </Field>
  );
}

export const pop: Design = {
  id: "pop",
  name: "Pop",
  vibe: "Loud colour fields, giant numbers, spinning stickers",
  chrome: "#ffffff",
  blend: true,
  backdrop: "#111",
  css: `
@keyframes pop-tape { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@keyframes pop-drop { from { transform: translateY(-60px); opacity: 0; } }
@keyframes pop-candle { from { transform: scaleY(0); opacity: 0; } }
@keyframes pop-lava-a { 0% { transform: translate(0, 0) scale(1); } 50% { transform: translate(140px, 120px) scale(1.25); } 100% { transform: translate(60px, 300px) scale(.9); } }
@keyframes pop-lava-b { 0% { transform: translate(0, 0) scale(1); } 50% { transform: translate(-150px, -90px) scale(.85); } 100% { transform: translate(-60px, 160px) scale(1.2); } }
@keyframes pop-lava-c { 0% { transform: translate(0, 0) scale(1); } 50% { transform: translate(120px, -220px) scale(1.2); } 100% { transform: translate(-30px, -380px) scale(1); } }
@keyframes pop-lava-d { 0% { transform: translate(0, 0) scale(1); } 50% { transform: translate(-200px, 180px) scale(1.3); } 100% { transform: translate(-120px, 420px) scale(.8); } }
@keyframes pop-slide-l { from { transform: translateX(-70px); } }
@keyframes pop-slide-r { from { transform: translateX(70px); } }
@keyframes pop-crowd { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(0, -160px, 0); } }
@keyframes pop-tick { 0%, 100% { opacity: .2; transform: scaleY(.6); } 50% { opacity: 1; transform: scaleY(1); } }
@keyframes pop-reveal { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
@keyframes pop-spin-in { from { transform: rotate(-200deg) scale(.7); opacity: 0; } to { transform: rotate(-90deg) scale(1); opacity: 1; } }
@keyframes pop-gauge { from { stroke-dasharray: 0 1; } }
@keyframes pop-needle { from { transform: rotate(-90deg); } to { transform: rotate(var(--a)); } }
@keyframes pop-tug-w { 0% { width: 50%; } 25% { width: calc(var(--to) + 9%); } 45% { width: calc(var(--to) - 6%); } 65% { width: calc(var(--to) + 3%); } 100% { width: var(--to); } }
@keyframes pop-tug-l { 0% { left: 50%; } 25% { left: calc(var(--to) + 9%); } 45% { left: calc(var(--to) - 6%); } 65% { left: calc(var(--to) + 3%); } 100% { left: var(--to); } }
@keyframes pop-flap { from { transform: rotateX(-85deg); opacity: .35; } }
@keyframes pop-you { 0% { transform: translateX(-6px); } 10% { transform: translateX(5px); } 20% { transform: translateX(-4px); } 30% { transform: translateX(4px); } 42% { transform: translateX(-3px); } 56% { transform: translateX(2px); } 72% { transform: translateX(0); } 86% { transform: scaleY(1.14); } 100% { transform: scaleY(1); } }
@keyframes pop-pulse-k { 0%, 100% { transform: scale(1); opacity: .9; } 50% { transform: scale(1.06); opacity: .4; } }
.pop-pulse { animation: pop-pulse-k 2.4s ease-in-out infinite; }
`,
  Card: PopCard,
};
