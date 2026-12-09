import type { Metadata } from "next";

/**
 * One place for the site's address and the per-page tags that link previews
 * read. Next.js does not copy a page's <title> into og:title, so without this
 * every shared link would show the home page's title instead of its own.
 *
 * The preview picture itself is not set here: src/app/opengraph-image.png and
 * twitter-image.png apply to every page automatically.
 */

export const SITE_URL = "https://www.sodextracker.com";
export const SITE_NAME = "SoDEX Tracker";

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
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
