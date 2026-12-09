import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import { RankingsView } from "@/components/analytics/RankingsView";

export const metadata: Metadata = seo({
  title: "Rankings — SoDEX Analytics",
  description:
    "SoDEX accounts ranked by open positions, balances, unrealised and all-time PnL, and highest exposure.",
  path: "/analytics/rankings",
});

export default function Page() {
  return <RankingsView />;
}
