"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

/**
 * Cloudflare Turnstile, the bot check on sign-in, sign-up and password reset.
 *
 * Off until NEXT_PUBLIC_TURNSTILE_SITE_KEY is set: with no key nothing loads
 * and auth works exactly as before. To switch it on:
 *   1. Cloudflare dashboard → Turnstile → add the site (www.sodextracker.com,
 *      plus localhost for development) → copy the site key and secret key.
 *   2. Supabase → Authentication → Attack Protection → enable CAPTCHA,
 *      provider Turnstile, paste the secret key.
 *   3. Vercel → env var NEXT_PUBLIC_TURNSTILE_SITE_KEY = the site key → redeploy.
 * Do 2 and 3 together: once Supabase requires a token, sign-in fails without one.
 */

export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      loading = null;
      reject(new Error("Turnstile failed to load"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

export type TurnstileHandle = { reset: () => void };

/** Renders the check and reports its token; `null` when it expires or fails. */
export const Turnstile = forwardRef<TurnstileHandle, { onToken: (token: string | null) => void }>(
  function Turnstile({ onToken }, ref) {
    const box = useRef<HTMLDivElement>(null);
    const id = useRef<string | null>(null);
    const cb = useRef(onToken);
    useEffect(() => {
      cb.current = onToken;
    });

    useImperativeHandle(ref, () => ({
      reset: () => {
        cb.current(null);
        if (id.current && window.turnstile) window.turnstile.reset(id.current);
      },
    }));

    useEffect(() => {
      if (!TURNSTILE_SITE_KEY) return;
      let gone = false;
      loadScript()
        .then(() => {
          if (gone || !box.current || !window.turnstile) return;
          id.current = window.turnstile.render(box.current, {
            sitekey: TURNSTILE_SITE_KEY,
            theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
            size: "flexible",
            callback: (t: string) => cb.current(t),
            "expired-callback": () => cb.current(null),
            "error-callback": () => cb.current(null),
          });
        })
        .catch(() => cb.current(null));
      return () => {
        gone = true;
        if (id.current && window.turnstile) window.turnstile.remove(id.current);
        id.current = null;
      };
    }, []);

    if (!TURNSTILE_SITE_KEY) return null;
    return <div ref={box} className="min-h-[65px]" />;
  },
);
