import type { Metadata } from "next";
import { TraderView } from "@/components/analytics/TraderView";
import { nicknameOf, traderName } from "@/lib/traderNames";
import { seo } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ name: string }> }): Promise<Metadata> {
  const { name } = await params;
  const raw = decodeURIComponent(name);
  const shown = traderName(nicknameOf(raw) ?? raw);
  return seo({
    title: `${shown} — SoDEX Analytics`,
    description: `${shown} on SoDEX: equity, open positions, unrealised and all-time PnL, money in and out, and the last 30 days of trading.`,
    path: `/analytics/trader/${encodeURIComponent(shown)}`,
  });
}

export default async function Page({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const raw = decodeURIComponent(name);
  // Links carry the shown name (amber-falcon); older ones the nickname. The data is keyed by nickname.
  return <TraderView name={nicknameOf(raw) ?? raw} />;
}
