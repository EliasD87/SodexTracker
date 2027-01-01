import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin Turbopack's project root to this folder. Without this, Turbopack's
  // root auto-detection can walk up to the wrong directory (the path here is
  // nested and contains spaces), fail to resolve node_modules/next, and panic
  // with "Next.js package not found" on every HMR update — which shows up in
  // the browser as the page reloading every split second.
  turbopack: {
    root: __dirname,
  },
  // The Wealth pictures carry a version in their address (wealthMeta.tsx), so
  // browsers can keep them instead of asking again on every visit.
  async headers() {
    return [
      {
        source: "/wealth/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  // Analytics' Overview now lives on the home page (Markets). Query strings
  // such as ?w=7D carry over.
  async redirects() {
    return [
      { source: "/analytics", destination: "/", permanent: false },
      // SoDEX Wrapped 2026 came down with the new year; links people shared still land somewhere.
      { source: "/wrapped", destination: "/", permanent: false },
    ];
  },
};

export default nextConfig;
