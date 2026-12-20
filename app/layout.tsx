import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ChunkErrorReloader } from "@/components/ChunkErrorReloader";
import { ConsentManager } from "@/components/ConsentManager";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { PwaManager } from "@/components/PwaManager";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildOrganizationSchema, buildWebSiteSchema } from "@/lib/seo/schema";
import { THEME_INIT_INLINE_SCRIPT } from "@/lib/utils/theme";
import { INSTALL_PROMPT_CAPTURE_SCRIPT } from "@/lib/utils/pwaInstall";
import "./globals.css";

/**
 * PRD v1.7 Section 2.3 — Strictly 2 self-hosted variable font files via next/font/local:
 * 1. Inter (100–900 variable) for crisp UI & body copy
 * 2. Plus Jakarta Sans (200–800 variable) for expressive geometric SaaS headings
 * 2 files total (~75 KB) — zero external font requests, minimal CLS & TBT,
 * 100% Cloudflare/vinext compatible.
 */
const inter = localFont({
  src: "./fonts/inter-latin-wght-normal.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-inter",
  display: "swap",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
});

const plusJakartaSans = localFont({
  src: "./fonts/plus-jakarta-sans-latin-wght-normal.woff2",
  weight: "200 800",
  style: "normal",
  variable: "--font-plus-jakarta",
  display: "swap",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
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
      { url: BRAND_CONFIG.assets.faviconIco, sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/icons/favicon-16.png?v=20261219", sizes: "16x16", type: "image/png" },
      { url: "/icons/favicon-32.png?v=20261219", sizes: "32x32", type: "image/png" },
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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#800F3A" },
    { media: "(prefers-color-scheme: dark)", color: "#140B10" },
  ],
  colorScheme: "light dark",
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
      suppressHydrationWarning
      className={`${inter.variable} ${plusJakartaSans.variable}`}
    >
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8063949053055363"
          crossOrigin="anonymous"
        />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4775184607566297"
          crossOrigin="anonymous"
        />
        <script
          dangerouslySetInnerHTML={{ __html: THEME_INIT_INLINE_SCRIPT }}
        />
        <script
          dangerouslySetInnerHTML={{ __html: INSTALL_PROMPT_CAPTURE_SCRIPT }}
        />
      </head>
      <body className="flex min-h-screen flex-col bg-bg-main text-text-main antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-brand-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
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
        <ConsentManager />
        <PwaManager />
        <ChunkErrorReloader />
      </body>
    </html>
  );
}
