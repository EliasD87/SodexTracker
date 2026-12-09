import type { Metadata } from "next";
import { seo } from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { ReverseSearchPage } from "@/components/ReverseSearchPage";

export const metadata: Metadata = seo({
  title: "Reverse Search — SoDEX Tracker",
  description:
    "Find wallet addresses by their first or last characters.",
  path: "/reverse-search",
});

export default function ReverseSearch() {
  return (
    <main>
      <Navbar />
      <ReverseSearchPage />
    </main>
  );
}
