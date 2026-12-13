"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Volume2, VolumeX, X } from "lucide-react";
import { useConnection } from "wagmi";
import { isAddress } from "@/lib/watchlistAddress";
import { ConnectWallet } from "@/components/ConnectWallet";
import { Identicon, shortAddr } from "@/components/wallet/ui";
import { KIT_CSS, Stage, StoryPlayer } from "./kit";
import { PARTS_CSS } from "./parts";
import { pop, PopCard, PopLoading } from "./pop";
import { storyFor } from "./model";
import { blankWrapped, useWrapped } from "./data";

/** The start button's colours run, the same way the Wrapped link does in the menu. */
export const WRAPPED_SHIMMER_CSS = `
@keyframes wr-shimmer { from { background-position: 0% 50%; } to { background-position: 300% 50%; } }
.wr-cta { color: #0B0B0F; background: linear-gradient(90deg, #C8FF5A, #FF4F20, #FF7AC6, #7B61FF, #C8FF5A); background-size: 300% 100%; animation: wr-shimmer 6s linear infinite; }
@media (prefers-reduced-motion: reduce) { .wr-cta { animation: none; } }
`;
const CSS = KIT_CSS + PARTS_CSS + pop.css + WRAPPED_SHIMMER_CSS;
const RECENT = "sodex-wrapped-recent";
const MUTED = "sodex-wrapped-muted";
const TRACK = "/wrapped/wrapped-2026.mp3";
const VOLUME = 0.55;
const noop = () => () => {};
/** Wide enough for the framed story with its buttons outside the frame (Tailwind's sm). */
const WIDE = "(min-width: 640px)";
const watchWide = (cb: () => void) => {
  const m = window.matchMedia(WIDE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

function readRecent(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string" && isAddress(x)).slice(0, 5) : [];
  } catch {
    return [];
  }
}
function remember(a: string) {
  try {
    localStorage.setItem(RECENT, JSON.stringify([a, ...readRecent().filter((x) => x.toLowerCase() !== a.toLowerCase())].slice(0, 5)));
  } catch {
    /* private mode */
  }
}

/** /wrapped: a wallet's 2026 on SoDEX as a story. The address lives in the URL, so every Wrapped is a link. */
export function WrappedView() {
  const params = useSearchParams();
  const router = useRouter();
  const raw = params.get("address")?.trim() ?? "";
  const address = isAddress(raw) ? raw : null;
  if (address) return <StoryScreen key={address} address={address} onClose={() => router.push("/wrapped")} />;
  return <Entry onGo={(a) => router.push(`/wrapped?address=${a}`)} badLink={!!raw} />;
}

/* ── The page before the story ──────────────────────────────────────────── */

function Entry({ onGo, badLink }: { onGo: (a: string) => void; badLink: boolean }) {
  const [q, setQ] = useState("");
  const [bad, setBad] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const { address: connected, status } = useConnection();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  useEffect(() => {
    const id = setTimeout(() => setRecent(readRecent()), 0);
    return () => clearTimeout(id);
  }, []);
  const mine = mounted && status === "connected" && connected ? connected : null;

  return (
    <main className="max-w-[1120px] mx-auto px-5 sm:px-8 pt-[80px] sm:pt-[112px] pb-20">
      <style>{CSS}</style>
      <div className="grid gap-12 lg:gap-16 lg:grid-cols-[minmax(0,1fr)_360px] items-center">
        <section className="max-w-[560px]">
          <div className="flex items-center gap-2.5">
            <span className="wr-cta inline-block w-2 h-2 rounded-full" aria-hidden />
            <span className="mono text-[11px] font-semibold tracking-[0.16em] uppercase" style={{ color: "var(--text-muted)" }}>
              SoDEX Wrapped 2026
            </span>
          </div>
          <h1 className="mt-5 text-[38px] sm:text-[56px] font-semibold leading-[1.02]" style={{ color: "var(--text)", letterSpacing: "-0.04em" }}>
            Your year on SoDEX, wrapped.
          </h1>
          <p className="mt-4 text-[15px] sm:text-[16px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Volume, PnL, best day, rank and your trader type, in one story. Works for any wallet.
          </p>

          <form
            className="mt-8"
            onSubmit={(e) => {
              e.preventDefault();
              const a = q.trim();
              if (!isAddress(a)) return setBad(true);
              (document.activeElement as HTMLElement | null)?.blur();
              onGo(a);
            }}
          >
            <div className="flex items-center gap-2 h-14 pl-4 pr-2 rounded-[16px] transition-shadow focus-within:shadow-[0_0_0_3px_var(--accent-dim)]" style={{ background: "var(--bg-surface)", border: `1px solid ${bad ? "var(--red)" : "var(--border)"}`, boxShadow: "var(--card-shadow)" }}>
              <input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setBad(false);
                }}
                placeholder="Paste a wallet address (0x…)"
                aria-label="Wallet address"
                aria-invalid={bad}
                spellCheck={false}
                autoComplete="off"
                // 16px on phones: iOS Safari zooms into any field set smaller, and stays zoomed when the story opens.
                className="flex-1 min-w-0 bg-transparent outline-none mono text-[16px] sm:text-[14px]"
                style={{ color: "var(--text)" }}
              />
              <button type="submit" className="wr-cta shrink-0 h-10 px-5 rounded-[11px] text-[14px] font-semibold">
                Unwrap
              </button>
            </div>
            {(bad || badLink) && (
              <p role="alert" className="mt-2 text-[12.5px]" style={{ color: "var(--red)" }}>
                {bad ? "That isn't a wallet address. It starts with 0x and has 40 characters after it." : "The link had an address that isn't valid."}
              </p>
            )}
          </form>

          <div className="mt-3">
            {mine ? (
              <button type="button" onClick={() => onGo(mine)} className="w-full sm:w-auto inline-flex items-center gap-2.5 h-12 pl-2 pr-4 rounded-[14px] text-[13.5px] font-semibold transition-colors hover:bg-[var(--bg-elevated)]" style={{ border: "1px solid var(--border)", color: "var(--text)" }}>
                <Identicon address={mine} size={30} />
                Unwrap my wallet
                <span className="mono font-normal ml-auto sm:ml-0" style={{ color: "var(--text-muted)" }}>
                  {shortAddr(mine)}
                </span>
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <span className="text-[13px]" style={{ color: "var(--text-muted)" }}>
                  or
                </span>
                <ConnectWallet />
              </div>
            )}
          </div>

          {recent.length > 0 && (
            <div className="mt-8">
              <div className="text-[12px] font-medium" style={{ color: "var(--text-faint)" }}>
                Recent
              </div>
              <div className="mt-2.5 flex gap-2 overflow-x-auto sm:flex-wrap pb-1 -mx-5 px-5 sm:mx-0 sm:px-0" style={{ scrollbarWidth: "none" }}>
                {recent.map((a) => (
                  <button key={a} type="button" onClick={() => onGo(a)} className="shrink-0 inline-flex items-center gap-2 h-9 pl-1.5 pr-3 rounded-full text-[12.5px] mono transition-colors hover:bg-[var(--bg-elevated)]" style={{ border: "1px solid var(--border)", color: "var(--text)" }}>
                    <Identicon address={a} size={24} />
                    {shortAddr(a)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="mt-8 text-[12px] leading-relaxed" style={{ color: "var(--text-faint)" }}>
            Unofficial, not by SoDEX. Read-only: only the address is used.
          </p>
        </section>

        {/* The cover, playing. */}
        <div className="mx-auto w-full max-w-[260px] sm:max-w-[320px] lg:max-w-none">
          <div className="relative overflow-hidden rounded-[30px]" style={{ aspectRatio: "9 / 16", boxShadow: "0 40px 90px -30px rgba(0,0,0,.55), 0 0 0 1px var(--border)" }}>
            <Stage className="absolute inset-0 pointer-events-none">
              <PopCard kind="intro" w={blankWrapped} still={false} index={0} total={1} />
            </Stage>
          </div>
        </div>
      </div>
    </main>
  );
}

/* ── The story, full screen ─────────────────────────────────────────────── */

/**
 * The story's music: loops quietly, fades in, pauses while the tab is hidden.
 * Browsers only play sound after a tap, so it starts at once when the story
 * was opened with the Unwrap button, and on the first tap when someone opens
 * a shared link. The mute choice is remembered.
 */
function useMusic() {
  const [muted, setMuted] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const mutedRef = useRef(false);

  useEffect(() => {
    let saved = false;
    try {
      saved = localStorage.getItem(MUTED) === "1";
    } catch {
      /* private mode */
    }
    mutedRef.current = saved;
    const id = setTimeout(() => setMuted(saved), 0);
    const a = new Audio(TRACK);
    a.loop = true;
    a.volume = 0;
    a.preload = "auto";
    audio.current = a;
    let fade: ReturnType<typeof setInterval> | null = null;
    const play = () => {
      if (mutedRef.current || !a.paused) return;
      a.play()
        .then(() => {
          if (fade) clearInterval(fade);
          fade = setInterval(() => {
            a.volume = Math.min(VOLUME, a.volume + VOLUME / 30);
            if (a.volume >= VOLUME && fade) clearInterval(fade);
          }, 50);
        })
        .catch(() => {
          /* not allowed yet: the first tap starts it */
        });
    };
    play();
    const onTap = () => play();
    const onVisible = () => (document.hidden ? a.pause() : play());
    window.addEventListener("pointerdown", onTap);
    window.addEventListener("keydown", onTap);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(id);
      if (fade) clearInterval(fade);
      window.removeEventListener("pointerdown", onTap);
      window.removeEventListener("keydown", onTap);
      document.removeEventListener("visibilitychange", onVisible);
      a.pause();
      a.removeAttribute("src");
      a.load();
      audio.current = null;
    };
  }, []);

  const toggle = () => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    try {
      localStorage.setItem(MUTED, next ? "1" : "0");
    } catch {
      /* private mode */
    }
    const a = audio.current;
    if (!a) return;
    if (next) a.pause();
    else {
      a.volume = VOLUME;
      void a.play().catch(() => {});
    }
  };
  return { muted, toggle };
}

function StoryScreen({ address, onClose }: { address: string; onClose: () => void }) {
  const [nonce, setNonce] = useState(0);
  const [index, setIndex] = useState(0);
  const { w, step, error } = useWrapped(address, nonce);
  const music = useMusic();
  const wide = useSyncExternalStore(watchWide, () => window.matchMedia(WIDE).matches, () => true);

  useEffect(() => {
    remember(address);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [address, onClose]);

  return (
    // On a phone the story fills the screen inside the safe areas (notch, home bar); wider screens get a framed 9:16 card.
    <div className="fixed inset-0 z-[200] flex items-center justify-center pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] sm:p-0" style={{ background: "#050507" }} role="dialog" aria-label="Your SoDEX Wrapped">
      <style>{CSS}</style>
      <div className="relative overflow-hidden w-full h-full sm:w-auto sm:h-[min(calc(100dvh-48px),880px)] sm:aspect-[9/16] sm:rounded-[28px]" style={{ background: "#0B0B0F" }}>
        {w ? (
          <StoryPlayer design={pop} w={w} cards={storyFor(w)} index={index} setIndex={setIndex} controlsRight={wide ? 0 : 70} />
        ) : (
          <Stage className="absolute inset-0">
            <PopLoading address={address} step={step} error={error} onRetry={() => setNonce((x) => x + 1)} />
          </Stage>
        )}
      </div>
      {/* Phone: small, in the progress row, never over the card's content. Wider: outside the frame. */}
      <div className="fixed z-[210] top-[calc(env(safe-area-inset-top)+4px)] right-2 sm:top-5 sm:right-5 flex gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={music.toggle}
          aria-label={music.muted ? "Play music" : "Mute music"}
          aria-pressed={music.muted}
          className="w-8 h-8 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-full"
          style={{ background: "rgba(0,0,0,.42)", color: "#fff", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.14)" }}
        >
          {music.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Wrapped"
          className="w-8 h-8 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-full"
          style={{ background: "rgba(0,0,0,.42)", color: "#fff", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.14)" }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
