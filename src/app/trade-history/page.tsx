import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { TradeHistoryPage } from "@/components/TradeHistoryPage";

export const metadata: Metadata = seo({
  title: "Trade History — SoDEX Tracker",
  description:
    "View complete perps and spot trade history for any SoDEX wallet — fills, fees, volume, and full CSV export.",
  path: "/trade-history",
});

export default function TradeHistory() {
  return (
    <main>
      <Navbar />
      <TradeHistoryPage />
    </main>
  );
}
