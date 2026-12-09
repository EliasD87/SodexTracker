import type { Metadata } from "next";

/**
 * One place for the site's address and the per-page tags that link previews
 * read. Next.js does not copy a page's <title> into og:title, so without this
 * every shared link would show the home page's title instead of its own.
 *
 * The preview picture is named here too. src/app/opengraph-image.png and
 * twitter-image.png attach themselves only to the root's tags, and a page that
 * sets its own openGraph or twitter block replaces the root's whole block,
 * picture included.
 */

export const SITE_URL = "https://www.sodextracker.com";
export const SITE_NAME = "SoDEX Tracker";

const IMAGE_ALT =
  "SoDEX Tracker — real-time analytics for SoDEX: wallet tracker, leaderboard, markets, funding and wealth";
const OG_IMAGE = { url: "/opengraph-image.png", width: 1200, height: 630, alt: IMAGE_ALT, type: "image/png" };
const TWITTER_IMAGE = { url: "/twitter-image.png", width: 1200, height: 630, alt: IMAGE_ALT };

export function seo({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  /** The page's own path, e.g. "/leaderboard", used as its canonical address. */
  path?: string;
}): Metadata {
  return {
    title,
    description,
    ...(path ? { alternates: { canonical: path } } : {}),
    openGraph: {
      title,
      description,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
      ...(path ? { url: path } : {}),
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [TWITTER_IMAGE] },
  };
}
