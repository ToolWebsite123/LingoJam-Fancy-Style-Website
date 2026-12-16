import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Content Security Policy designed for Phase 1 self-hosted assets while
 * pre-permitting approved Phase 2+ analytics (GA4), Google AdSense,
 * Google CMP (Funding Choices), and Cloudflare Turnstile without weakening XSS defenses.
 * Note: 'unsafe-eval' is permitted ONLY in local development (React dev tooling) and
 * is strictly omitted from production builds.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://www.google-analytics.com https://pagead2.googlesyndication.com https://fundingchoicesmessages.google.com https://ep2.adtrafficquality.google https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.google-analytics.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://ep1.adtrafficquality.google",
  "font-src 'self' data:",
  "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://analytics.google.com https://pagead2.googlesyndication.com https://fundingchoicesmessages.google.com https://ep1.adtrafficquality.google",
  "frame-src 'self' https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://fundingchoicesmessages.google.com https://ep2.adtrafficquality.google https://challenges.cloudflare.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        // Service worker script must never be HTTP-cached, or browsers can
        // be trapped on an old caching strategy (Part B item 3).
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Permanent 301 redirects for legacy alias URLs to canonical Fancy Text Generator
      {
        source: "/font-generator",
        destination: "/fancy-text-generator",
        statusCode: 301,
      },
      {
        source: "/stylish-text-generator",
        destination: "/fancy-text-generator",
        statusCode: 301,
      },
      // Permanent 301 redirects for merged duplicate tool pages (v6 dedupe)
      { source: "/old-english-text-generator", destination: "/gothic-font-generator", statusCode: 301 },
      { source: "/glitch-text-generator", destination: "/zalgo-text-generator", statusCode: 301 },
      { source: "/text-reverser", destination: "/mirror-text-generator", statusCode: 301 },
      { source: "/instagram-bio-fonts", destination: "/instagram-fonts", statusCode: 301 },
      { source: "/bgmi-stylish-name", destination: "/pubg-stylish-name", statusCode: 301 },
      { source: "/social-bio-previewer", destination: "/fancy-text-generator", statusCode: 301 },
      { source: "/unicode-text-converter", destination: "/fancy-text-generator", statusCode: 301 },
    ];
  },
};

export default nextConfig;

