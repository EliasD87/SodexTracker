"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CardKind, Wrapped } from "./model";

/** Every card is laid out on a 360px-wide stage and scaled to fit, so it looks the same on a phone and in the desktop frame. */
export const STAGE_W = 360;
export const CARD_MS = 6500;

export interface CardProps {
  kind: CardKind;
  w: Wrapped;
  /** A thumbnail: show the end state, no motion. */
  still: boolean;
  index: number;
  total: number;
}

export interface Design {
  id: string;
  name: string;
  vibe: string;
  /** Colour of the progress bar over the cards. */
  chrome: string;
  /** Draw the progress bar in difference mode, so white reads on light and dark cards alike. */
  blend?: boolean;
  /** Behind the stage, outside the card. */
  backdrop: string;
  css: string;
  Card: (p: CardProps) => React.ReactNode;
}

/** A number that counts up from zero. */
export function useCount(target: number, still: boolean, ms = 1400, delay = 150): number {
  const [v, setV] = useState(still ? target : 0);
  useEffect(() => {
    if (still) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setV(target));
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    const start = performance.now() + delay;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / ms));
      const e = 1 - Math.pow(1 - p, 4);
      setV(target * e);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, still, ms, delay]);
  return still ? target : v;
}

const GLYPHS = "0123456789$#%&@+-=*<>/\\";

/** Text that scrambles, then settles left to right. */
export function useScramble(text: string, still: boolean, ms = 900, delay = 100): string {
  const [out, setOut] = useState(still ? text : text.replace(/\S/g, " "));
  useEffect(() => {
    if (still) return;
    let raf = 0;
    const start = performance.now() + delay;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / ms));
      const fixed = Math.floor(p * text.length);
      let s = "";
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        s += i < fixed || c === " " ? c : p === 0 ? " " : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      setOut(s);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, still, ms, delay]);
  return still ? text : out;
}

/** Measures a box and scales a 360px-wide stage into it. */
function useStage() {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: STAGE_W, h: 640 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scale = box.w / STAGE_W || 1;
  return { ref, scale, height: box.h / scale };
}

export function Stage({ children, className = "", style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  const { ref, scale, height } = useStage();
  return (
    <div ref={ref} className={`overflow-hidden ${className.includes("absolute") ? "" : "relative"} ${className}`} style={style}>
      <div style={{ position: "absolute", left: 0, top: 0, width: STAGE_W, height, transform: `scale(${scale})`, transformOrigin: "0 0" }}>{children}</div>
    </div>
  );
}

/** How one card hands over to the next; consecutive cards never use the same one. */
const TRANSITIONS = ["circle", "up", "diag", "zoom"] as const;
type Trans = { fromKey: string; fromIndex: number; kind: (typeof TRANSITIONS)[number] | "back"; x: number; y: number };

/**
 * The story itself: tap the right side for the next card, the left for the one
 * before, hold to pause. The card you leave stays on screen and sinks back
 * while the next one is revealed over it, from where you tapped.
 */
export function StoryPlayer({ design, w, cards, index, setIndex, controlsRight = 0 }: { design: Design; w: Wrapped; cards: CardKind[]; index: number; setIndex: (i: number) => void; controlsRight?: number }) {
  const [paused, setPaused] = useState(false);
  const [round, setRound] = useState(0);
  const down = useRef<{ t: number; x: number; held: boolean } | null>(null);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [origin, setOrigin] = useState({ x: 0.85, y: 0.5 });
  const keyOf = (i: number, r: number) => `${design.id}-${w.id}-${i}-${r}`;
  const curKey = keyOf(index, round);
  const [shown, setShown] = useState({ index, round, key: curKey });
  const [trans, setTrans] = useState<Trans | null>(null);
  // A new card (from a tap, a key, the timer or a thumbnail): start the handover in this same render,
  // so the card being left keeps its place on screen instead of being rebuilt.
  if (shown.key !== curKey) {
    const back = round === shown.round && index < shown.index;
    setTrans({ fromKey: shown.key, fromIndex: shown.index, kind: back ? "back" : TRANSITIONS[index % TRANSITIONS.length], x: origin.x, y: origin.y });
    setShown({ index, round, key: curKey });
  }

  const go = (d: number) => {
    const n = index + d;
    if (n < 0) return setIndex(0);
    if (n >= cards.length) {
      setRound((r) => r + 1);
      return setIndex(0);
    }
    setIndex(n);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const Card = design.Card;
  return (
    <div
      className="absolute inset-0 select-none touch-none"
      style={{ cursor: "pointer" }}
      onPointerDown={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        down.current = { t: Date.now(), x: (e.clientX - rect.left) / rect.width, held: false };
        setOrigin({ x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height });
        holdTimer.current = setTimeout(() => {
          if (down.current) down.current.held = true;
          setPaused(true);
        }, 220);
      }}
      onPointerUp={() => {
        if (holdTimer.current) clearTimeout(holdTimer.current);
        const d = down.current;
        down.current = null;
        if (!d) return;
        if (d.held) return setPaused(false);
        go(d.x < 0.3 ? -1 : 1);
      }}
      onPointerLeave={() => {
        if (holdTimer.current) clearTimeout(holdTimer.current);
        if (down.current?.held) setPaused(false);
        down.current = null;
      }}
    >
      <Stage className="absolute inset-0" style={{ background: design.backdrop }}>
        {trans && cards[trans.fromIndex] && (
          <div key={trans.fromKey} className="absolute inset-0 wp-card" style={{ animation: "wp-leave .75s cubic-bezier(.6,0,.3,1) both" }}>
            <Card kind={cards[trans.fromIndex]} w={w} still={false} index={trans.fromIndex} total={cards.length} />
          </div>
        )}
        <div
          key={curKey}
          className="absolute inset-0 wp-card"
          style={trans ? ({ animation: `wp-enter-${trans.kind} .75s cubic-bezier(.65,0,.25,1) both`, "--x": `${trans.x * 100}%`, "--y": `${trans.y * 100}%` } as React.CSSProperties) : undefined}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget) setTrans(null);
          }}
        >
          <Card kind={cards[index]} w={w} still={false} index={index} total={cards.length} />
        </div>
        {/* Progress, over every card. */}
        {/* On a phone the close and mute buttons share this row: the bar stops short of them and sits a little lower. */}
        <div className="absolute left-3 flex gap-[3px] z-20 pointer-events-none" style={{ right: 12 + controlsRight, top: controlsRight ? 16 : 10 }} aria-hidden>
          {cards.map((c, i) => (
            // Light bars with a hairline edge read on dark and bright cards alike, without a blend mode to slow the frame.
            <div key={c} className="flex-1 h-[2.5px] rounded-full overflow-hidden" style={{ background: design.blend ? "rgba(255,255,255,.4)" : `color-mix(in srgb, ${design.chrome} 28%, transparent)`, boxShadow: design.blend ? "0 0 0 .5px rgba(0,0,0,.22)" : undefined }}>
              <div
                key={i === index ? `${index}-${round}` : undefined}
                className="h-full rounded-full"
                style={{
                  background: design.chrome,
                  width: i < index ? "100%" : i > index ? "0%" : undefined,
                  animation: i === index && cards.length > 1 ? `wp-fill ${CARD_MS}ms linear forwards` : undefined,
                  animationPlayState: paused ? "paused" : "running",
                }}
                onAnimationEnd={() => {
                  if (i === index && index < cards.length - 1) go(1);
                }}
              />
            </div>
          ))}
        </div>
      </Stage>
    </div>
  );
}

/** One card at rest, small, for the contact sheet. */
export function Thumb({ design, w, kind, index, total, active, onClick, label }: { design: Design; w: Wrapped; kind: CardKind; index: number; total: number; active: boolean; onClick: () => void; label: string }) {
  const Card = design.Card;
  return (
    <button type="button" onClick={onClick} className="group text-left" aria-label={`Show ${label}`}>
      <div
        className="relative overflow-hidden rounded-[14px] transition-transform group-hover:-translate-y-0.5"
        style={{ aspectRatio: "9 / 16", outline: active ? "2px solid var(--text)" : "1px solid var(--border)", outlineOffset: active ? 2 : 0 }}
      >
        <Stage className="absolute inset-0 wp-still pointer-events-none" style={{ background: design.backdrop }}>
          <Card kind={kind} w={w} still index={index} total={total} />
        </Stage>
      </div>
      <div className="mt-1.5 text-[11px] truncate" style={{ color: active ? "var(--text)" : "var(--text-muted)" }}>
        {index + 1}. {label}
      </div>
    </button>
  );
}

export const KIT_CSS = `
@keyframes wp-fill { from { width: 0% } to { width: 100% } }
@keyframes wp-leave { to { transform: scale(.9); opacity: .35; } }
@keyframes wp-enter-circle { from { clip-path: circle(0% at var(--x) var(--y)); } to { clip-path: circle(150% at var(--x) var(--y)); } }
@keyframes wp-enter-up { from { clip-path: inset(100% 0 0 0 round 40px); transform: translateY(60px); } to { clip-path: inset(0 0 0 0 round 0); transform: none; } }
@keyframes wp-enter-diag { from { clip-path: polygon(0 0, 0 0, -40% 100%, -40% 100%); } to { clip-path: polygon(0 0, 140% 0, 100% 100%, -40% 100%); } }
@keyframes wp-enter-zoom { from { transform: scale(1.35); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes wp-enter-back { from { transform: translateX(-35%); opacity: 0; } to { transform: none; opacity: 1; } }
.wp-still *, .wp-still *::before, .wp-still *::after { animation: none !important; transition: none !important; }
@media (prefers-reduced-motion: reduce) { .wp-card *, .wp-card *::before, .wp-card *::after { animation-duration: 1ms !important; animation-delay: 0ms !important; } }
`;
