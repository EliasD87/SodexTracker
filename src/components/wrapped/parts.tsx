"use client";

import { memo } from "react";
import { curvePath, MONTHS, type Day } from "./model";

/**
 * 2026 as a grid: one row per month, one cell per day. Days traded light up,
 * brighter for bigger moves; dates that don't exist (or haven't come yet) stay empty.
 */
export const Heat = memo(function Heat({
  days,
  on,
  off,
  cell = 8.6,
  gap = 1.4,
  radius = 2,
  labels,
  still,
  shape = "square",
}: {
  days: Day[];
  on: string;
  off: string;
  cell?: number;
  gap?: number;
  radius?: number;
  labels?: string;
  still?: boolean;
  shape?: "square" | "dot" | "char";
}) {
  const max = Math.max(1e-9, ...days.map((d) => Math.abs(d.pnl)));
  const byDate = new Map(days.map((d) => [d.t, d]));
  return (
    <div style={{ display: "grid", gap: gap }}>
      {MONTHS.map((m, mi) => {
        const len = new Date(Date.UTC(2026, mi + 1, 0)).getUTCDate();
        return (
          <div key={m} style={{ display: "flex", alignItems: "center", gap, animation: still ? undefined : `wp-rise .5s cubic-bezier(.2,.8,.2,1) ${mi * 60}ms both` }}>
            {labels && (
              <span style={{ width: 22, fontSize: 8.5, color: labels, fontFamily: "var(--font-space-mono)", letterSpacing: "0.04em" }}>{m.toUpperCase()}</span>
            )}
            {Array.from({ length: 31 }, (_, di) => {
              const t = Date.UTC(2026, mi, di + 1);
              const d = di < len ? byDate.get(t) : undefined;
              const lvl = d?.traded ? 0.35 + 0.65 * Math.sqrt(Math.abs(d.pnl) / max) : 0;
              const exists = di < len && d;
              if (shape === "char")
                return (
                  <span key={di} style={{ width: cell, height: cell, fontSize: cell * 1.15, lineHeight: `${cell}px`, textAlign: "center", color: lvl ? on : off, opacity: exists ? (lvl ? lvl : 1) : 0, }}>
                    {lvl > 0.75 ? "█" : lvl > 0.5 ? "▓" : lvl ? "▒" : "·"}
                  </span>
                );
              return (
                <span
                  key={di}
                  style={{
                    width: cell,
                    height: cell,
                    borderRadius: shape === "dot" ? "50%" : radius,
                    background: lvl ? on : off,
                    opacity: exists ? (lvl ? lvl : 1) : 0,
                  }}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
});

/** The year's running PnL, drawing itself left to right. */
export function Curve({ curve, w, h, stroke, fill, width = 3, still, delay = 200, dur = 1600 }: { curve: number[]; w: number; h: number; stroke: string; fill?: string; width?: number; still?: boolean; delay?: number; dur?: number }) {
  const { line, area } = curvePath(curve, w, h);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible", display: "block" }}>
      {fill && <path d={area} fill={fill} style={{ animation: still ? undefined : `wp-fade .8s ease ${delay + dur * 0.7}ms both` }} />}
      <path
        d={line}
        fill="none"
        stroke={stroke}
        strokeWidth={width}
        strokeLinejoin="round"
        strokeLinecap="round"
        pathLength={1}
        style={{ strokeDasharray: 1, strokeDashoffset: 0, animation: still ? undefined : `wp-draw ${dur}ms cubic-bezier(.6,.1,.2,1) ${delay}ms both` }}
      />
    </svg>
  );
}

/** Twelve bars, one a month, growing from the middle line. */
export function MonthBars({ months, h, up, down, still, label, barRadius = 3, gap = 5 }: { months: number[]; h: number; up: string; down: string; still?: boolean; label?: string; barRadius?: number; gap?: number }) {
  const max = Math.max(1e-9, ...months.map(Math.abs));
  const half = h / 2;
  return (
    <div>
      <div style={{ position: "relative", height: h, display: "flex", gap, alignItems: "stretch" }}>
        {months.map((v, i) => {
          const bh = Math.max(2, (Math.abs(v) / max) * (half - 2));
          return (
            <div key={i} style={{ flex: 1, position: "relative" }}>
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  height: bh,
                  top: v >= 0 ? half - bh : half,
                  background: v >= 0 ? up : down,
                  borderRadius: barRadius,
                  transformOrigin: v >= 0 ? "bottom" : "top",
                  animation: still ? undefined : `wp-grow .7s cubic-bezier(.2,.9,.3,1.2) ${200 + i * 70}ms both`,
                }}
              />
            </div>
          );
        })}
      </div>
      {label && (
        <div style={{ display: "flex", gap, marginTop: 6 }}>
          {MONTHS.map((m) => (
            <span key={m} style={{ flex: 1, textAlign: "center", fontSize: 9, color: label, fontFamily: "var(--font-space-mono)" }}>
              {m[0]}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** Entrance: rise and fade in, after `ms`. */
export const rise = (ms: number, still?: boolean, name = "wp-rise", dur = 700): React.CSSProperties =>
  still ? {} : { animation: `${name} ${dur}ms cubic-bezier(.2,.8,.2,1) ${ms}ms both` };

export const PARTS_CSS = `
@keyframes wp-cell { from { transform: scale(0); opacity: 0 } }
@keyframes wp-draw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
@keyframes wp-fade { from { opacity: 0 } }
@keyframes wp-grow { from { transform: scaleY(0) } }
@keyframes wp-rise { from { transform: translateY(26px); opacity: 0 } }
@keyframes wp-pop { 0% { transform: scale(.6); opacity: 0 } 70% { transform: scale(1.06) } 100% { transform: scale(1) } }
@keyframes wp-slide-l { from { transform: translateX(-60px); opacity: 0 } }
@keyframes wp-slide-r { from { transform: translateX(60px); opacity: 0 } }
@keyframes wp-spin { to { transform: rotate(360deg) } }
`;
