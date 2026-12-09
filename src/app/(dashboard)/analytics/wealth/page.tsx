import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import { WealthView } from "@/components/analytics/WealthView";

export const metadata: Metadata = seo({
  title: "Wealth — SoDEX Analytics",
  description:
    "Every SoDEX Wealth vault and ETF token in one view: total value locked and where the money sits.",
  path: "/analytics/wealth",
});

export default function Page() {
  return <WealthView />;
}
