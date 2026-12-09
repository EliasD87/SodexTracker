import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import { MarketsView } from "@/components/analytics/MarketsView";

export const metadata: Metadata = seo({
  title: "Markets — SoDEX Analytics",
  description:
    "Every SoDEX market's activity profile: volume, traders, trades per trader, turnover, open interest, funding and estimated fees.",
  path: "/analytics/markets",
});

export default function Page() {
  return <MarketsView />;
}
