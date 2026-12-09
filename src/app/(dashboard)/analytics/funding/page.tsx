import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import { FundingView } from "@/components/analytics/FundingView";

export const metadata: Metadata = seo({
  title: "Funding & risk — SoDEX Analytics",
  description:
    "SoDEX funding by market, open interest against TVL, turnover, and who is paying to hold their positions.",
  path: "/analytics/funding",
});

export default function Page() {
  return <FundingView />;
}
