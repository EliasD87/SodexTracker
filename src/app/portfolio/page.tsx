import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { PortfolioView } from "@/components/wallet/PortfolioView";

export const metadata: Metadata = seo({
  title: "Portfolio — SoDEX Tracker",
  description:
    "Your SoDEX wallets in one place: what they're worth together across trading, Wealth and staking, and each one in full.",
  path: "/portfolio",
});

export default function Portfolio() {
  return (
    <>
      <Navbar />
      <PortfolioView />
    </>
  );
}
