import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import { MoneyFlowView } from "@/components/analytics/MoneyFlowView";

export const metadata: Metadata = seo({
  title: "Money flow — SoDEX Analytics",
  description:
    "Money moving in and out of SoDEX: deposits and withdrawals, net flow, and the accounts moving it.",
  path: "/analytics/flow",
});

export default function Page() {
  return <MoneyFlowView />;
}
