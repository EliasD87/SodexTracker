import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { AccruedFundingPage } from "@/components/AccruedFundingPage";

export const metadata: Metadata = seo({
  title: "Accrued Funding — SoDEX Tracker",
  description:
    "Track estimated funding payments on open perpetual positions for any SoDEX wallet.",
  path: "/accrued-funding",
});

export default function AccruedFunding() {
  return (
    <main>
      <Navbar />
      <AccruedFundingPage />
    </main>
  );
}
