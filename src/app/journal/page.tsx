import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { JournalPage } from "@/components/JournalPage";

export const metadata: Metadata = seo({
  title: "Journal — SoDEX Tracker",
  description:
    "Log and annotate your daily trades with notes, moods, and tags.",
  path: "/journal",
});

export default function Journal() {
  return (
    <main>
      <Navbar />
      <JournalPage />
    </main>
  );
}
