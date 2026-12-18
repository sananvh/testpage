import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), interest-cohort=()" }, // mic: assistant voice mode
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  poweredByHeader: false,
  // Always render <title>, meta and link tags in <head> (not streamed into <body>), so every
  // crawler and AI agent sees them, not only the bots on Next.js' built-in list.
  htmlLimitedBots: /.*/,
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  // SVG sanitizer (DOMPurify on jsdom) runs only on the server; keep jsdom out of the bundle.
  serverExternalPackages: ["jsdom", "dompurify"],
  // Old cyberpoint.az URLs → new pages (keeps existing links and rankings)
  async redirects() {
    return [
      { source: "/whoweare", destination: "/az/about", permanent: true },
      { source: "/employees", destination: "/az/about", permanent: true },
      { source: "/list", destination: "/az/news", permanent: true },
      { source: "/brandings", destination: "/az", permanent: true },
      // old logo, icons and app manifest (search engines and old bookmarks still ask for them)
      { source: "/img/cyberPointLogo.png", destination: "/brand/logo-square.png", permanent: true },
      { source: "/img/favicon/:file*", destination: "/brand/icon-512.png", permanent: true },
      { source: "/manifest.json", destination: "/manifest.webmanifest", permanent: true },
      { source: "/Error/NotFound404", destination: "/az", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
