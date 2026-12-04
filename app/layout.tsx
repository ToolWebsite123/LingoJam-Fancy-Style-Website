import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildOrganizationSchema, buildWebSiteSchema } from "@/lib/seo/schema";
import "./globals.css";

/**
 * PRD v1.5 Section 2.3 — Strictly 2 self-hosted font families via next/font/local:
 * 1. Plus Jakarta Sans (400–800) for UI, body, and headings
 * 2. Instrument Serif (400 normal + italic) for distinctive display accents
 * Zero external font requests, minimal CLS, 100% Cloudflare/vinext compatible.
 */
const plusJakartaSans = localFont({
  src: [
    {
      path: "./fonts/plus-jakarta-sans-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/plus-jakarta-sans-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/plus-jakarta-sans-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/plus-jakarta-sans-latin-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/plus-jakarta-sans-latin-800-normal.woff2",
      weight: "800",
      style: "normal",
    },
  ],
  variable: "--font-plus-jakarta",
  display: "swap",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
});

const instrumentSerif = localFont({
  src: [
    {
      path: "./fonts/instrument-serif-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/instrument-serif-latin-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
  fallback: ["Georgia", "Cambria", "Times New Roman", "serif"],
});

const gscVerification = process.env.NEXT_PUBLIC_GSC_VERIFICATION?.trim();
const bingVerification = process.env.NEXT_PUBLIC_BING_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(BRAND_CONFIG.siteUrl),
  title: {
    default: `${BRAND_CONFIG.name} — Fancy Text Generator`,
    template: `%s | ${BRAND_CONFIG.name}`,
  },
  description: BRAND_CONFIG.description,
  applicationName: BRAND_CONFIG.name,
  manifest: BRAND_CONFIG.assets.manifest,
  ...(gscVerification || bingVerification
    ? {
        verification: {
          ...(gscVerification ? { google: gscVerification } : {}),
          ...(bingVerification
            ? { other: { "msvalidate.01": bingVerification } }
            : {}),
        },
      }
    : {}),
  icons: {
    icon: [
      { url: BRAND_CONFIG.assets.faviconIco, sizes: "32x32" },
      { url: BRAND_CONFIG.assets.iconSvg, type: "image/svg+xml" },
      { url: BRAND_CONFIG.assets.icon192, sizes: "192x192", type: "image/png" },
      { url: BRAND_CONFIG.assets.icon512, sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: BRAND_CONFIG.assets.appleTouchIcon,
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#FAFAF7",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${instrumentSerif.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-bg-main text-text-main antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-brand-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>

        <JsonLd data={buildOrganizationSchema()} />
        <JsonLd data={buildWebSiteSchema()} />

        <Header />

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}
