import type { Metadata } from "next";
import { TradingPage } from "@/components/TradingPage";
import { seo } from "@/lib/seo";

type Props = { params: Promise<{ symbol: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const symbol = decodeURIComponent((await params).symbol).toUpperCase();
  return seo({
    title: `${symbol} chart — SoDEX Tracker`,
    description: `Live ${symbol} chart, order book and trades from SoDEX, with a demo terminal to practise trading it using paper money.`,
    path: `/trade/${encodeURIComponent(symbol)}`,
  });
}

export default async function TradePairPage({ params }: Props) {
  const { symbol } = await params;
  return <TradingPage initialSymbol={decodeURIComponent(symbol).toUpperCase()} />;
}
