import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { WatchlistPage } from "@/components/WatchlistPage";

export const metadata: Metadata = seo({
  title: "Watchlist — SoDEX Tracker",
  description:
    "Save and organize wallet addresses to track on SoDEX.",
  path: "/watchlist",
});

export default function Watchlist() {
  return (
    <>
      <Navbar />
      <WatchlistPage />
    </>
  );
}
