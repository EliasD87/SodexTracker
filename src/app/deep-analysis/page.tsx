import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { DeepAnalysisView } from "@/components/deep/DeepAnalysisView";

export const metadata: Metadata = seo({
  title: "Deep analysis — SoDEX Tracker",
  description:
    "SoDEX as pictures: a market heatmap, a buy and sell pressure clock, whale positioning, liquidation zones and the money river.",
  path: "/deep-analysis",
});

export default function Page() {
  return (
    <>
      <Navbar />
      <DeepAnalysisView />
    </>
  );
}
