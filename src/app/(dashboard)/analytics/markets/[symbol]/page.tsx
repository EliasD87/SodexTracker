import type { Metadata } from "next";
import { MarketView } from "@/components/analytics/MarketView";
import { marketFromSlug } from "@/lib/analyticsFormat";
import { seo } from "@/lib/seo";

type Props = { params: Promise<{ symbol: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).symbol;
  const symbol = marketFromSlug(slug);
  return seo({
    title: `${symbol} — SoDEX Analytics`,
    description: `${symbol} on SoDEX: live liquidity, slippage and depth, open interest, funding, traders and volume history.`,
    path: `/analytics/markets/${slug}`,
  });
}

export default async function Page({ params }: Props) {
  return <MarketView slug={(await params).symbol} />;
}
