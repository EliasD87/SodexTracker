import type { Metadata } from "next";
import { Suspense } from "react";
import { IBM_Plex_Sans_Condensed } from "next/font/google";
import { seo } from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { WrappedView } from "@/components/wrapped/WrappedView";

/** The story's big numbers and headlines are set in Plex Sans Condensed; only this page loads it. */
const plexCond = IBM_Plex_Sans_Condensed({ variable: "--font-plex-cond", subsets: ["latin"], weight: ["600", "700"] });

export const metadata: Metadata = seo({
  title: "SoDEX Wrapped 2026 — SoDEX Tracker",
  description: "Your 2026 on SoDEX as a story: volume, PnL, best day, rank, favourite market and trader type. Works for any wallet.",
  path: "/wrapped",
});

export default function Wrapped() {
  return (
    <div className={plexCond.variable}>
      <Navbar />
      {/* WrappedView reads ?address=, which needs a Suspense boundary. */}
      <Suspense fallback={null}>
        <WrappedView />
      </Suspense>
    </div>
  );
}
