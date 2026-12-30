import type { Metadata, Viewport } from "next";
import { seo, SITE_NAME, SITE_URL } from "@/lib/seo";
import { IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { PortfolioProvider } from "@/components/PortfolioProvider";
import { WalletProvider } from "@/components/WalletProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SodextraStrip } from "@/components/sodextra/SodextraStrip";
import { Analytics } from "@vercel/analytics/next";

const plexSans = IBM_Plex_Sans({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  // Turns relative URLs in metadata (canonical, og:url, the preview image)
  // into absolute ones, which link previews require.
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  ...seo({
    title: "SoDEX Tracker — Real-Time DEX Analytics",
    description:
      "Track address performance, market volume, leaderboards, pairs, and trading activity on SoDEX in real time.",
    // No path here: a canonical set in the root layout is inherited by every
    // page that doesn't set its own, which would point them all at the home page.
  }),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0E0E0E" },
    { media: "(prefers-color-scheme: light)", color: "#F5F5F4" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plexSans.variable} ${plexMono.variable}`}
    >
      <body className="min-h-screen">
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){var t=localStorage.getItem('theme')||'dark';document.documentElement.classList.toggle('dark',t==='dark')})()`,
          }}
        />
        <ThemeProvider>
          <WalletProvider>
            <PortfolioProvider>
              <SodextraStrip />
              {/* Holds the footer below the fold while a page is still drawing, so it never flashes up under the navbar. */}
              <div className="min-h-[100svh]">{children}</div>
              <SiteFooter />
            </PortfolioProvider>
          </WalletProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
