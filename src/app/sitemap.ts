import type { MetadataRoute } from "next";
import { SQUADS_LIVE } from "@/lib/features";
import { SITE_URL } from "@/lib/seo";

/**
 * Every public page, for search engines. A new page goes here too.
 * Per-market and per-trader pages are left out: they're reached from the
 * pages listed, and their set changes with SoDEX's listings.
 */
const PAGES: { path: string; changeFrequency: "hourly" | "daily" | "weekly" | "yearly"; priority: number }[] = [
  { path: "/", changeFrequency: "hourly", priority: 1 },
  { path: "/tracker", changeFrequency: "daily", priority: 0.9 },
  { path: "/wrapped", changeFrequency: "weekly", priority: 0.8 },
  { path: "/leaderboard", changeFrequency: "hourly", priority: 0.9 },
  { path: "/portfolio", changeFrequency: "weekly", priority: 0.7 },
  { path: "/analytics/markets", changeFrequency: "hourly", priority: 0.8 },
  { path: "/analytics/traders", changeFrequency: "daily", priority: 0.7 },
  { path: "/analytics/positions", changeFrequency: "hourly", priority: 0.7 },
  { path: "/analytics/funding", changeFrequency: "hourly", priority: 0.7 },
  { path: "/analytics/flow", changeFrequency: "daily", priority: 0.6 },
  { path: "/analytics/rankings", changeFrequency: "hourly", priority: 0.6 },
  { path: "/analytics/wealth", changeFrequency: "daily", priority: 0.6 },
  { path: "/deep-analysis", changeFrequency: "hourly", priority: 0.6 },
  { path: "/trade/BTC-USD", changeFrequency: "hourly", priority: 0.6 },
  { path: "/accrued-funding", changeFrequency: "weekly", priority: 0.5 },
  { path: "/trade-history", changeFrequency: "weekly", priority: 0.5 },
  { path: "/watchlist", changeFrequency: "weekly", priority: 0.5 },
  { path: "/reverse-search", changeFrequency: "weekly", priority: 0.5 },
  { path: "/sopoints", changeFrequency: "weekly", priority: 0.5 },
  ...(SQUADS_LIVE ? [{ path: "/squads", changeFrequency: "daily" as const, priority: 0.6 }] : []),
  { path: "/journal", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.2 },
  { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.2 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    changeFrequency,
    priority,
  }));
}
