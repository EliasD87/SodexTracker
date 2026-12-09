import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { LeaderboardView } from "@/components/leaderboard/LeaderboardView";

export const metadata: Metadata = seo({
  title: "Leaderboard — SoDEX Tracker",
  description:
    "Top traders on SoDEX ranked by PnL and volume across 24H, 7D, 30D, and all-time windows.",
  path: "/leaderboard",
});

export default function Leaderboard() {
  return (
    <main>
      <Navbar />
      <LeaderboardView />
    </main>
  );
}
