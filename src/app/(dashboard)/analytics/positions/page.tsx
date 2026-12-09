import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import { PositionsView } from "@/components/analytics/PositionsView";

export const metadata: Metadata = seo({
  title: "Positions — SoDEX Analytics",
  description:
    "Open positions on SoDEX: long and short positioning by market, a liquidation map and the positions closest to liquidation.",
  path: "/analytics/positions",
});

export default function Page() {
  return <PositionsView />;
}
