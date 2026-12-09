import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import { TradersView } from "@/components/analytics/TradersView";

export const metadata: Metadata = seo({
  title: "Traders — SoDEX Analytics",
  description:
    "How many people use SoDEX, how fast it is growing, and who trades there.",
  path: "/analytics/traders",
});

export default function Page() {
  return <TradersView />;
}
