# LingoJam — Fancy Text Generator & Unicode Tools Platform

> **Brand & Domain:** Approved brand **LingoJam** (`https://lingojam.online`, `hello@lingojam.online`) configured centrally in [`lib/config/brand.ts`](./lib/config/brand.ts) per `PRD.md` (v1.7).

A modern, fast, browser-side Fancy Text Generator built with **Next.js 16 (App Router)**, **TypeScript (strict mode)**, **Tailwind CSS v4**, and **Cloudflare Workers (`vinext`)**.

---

## Architecture Overview

Every Unicode transformation runs 100% in the browser — user text is never sent to a server or stored in a database.

```text
├── app/                      # Next.js App Router routes & self-hosted fonts
│   ├── (tools)/              # 8 Phase 2 dedicated font & text style tool pages (root-level URLs)
│   ├── (platforms)/          # 2 Phase 2 social media tool pages (/instagram-fonts, /discord-fonts)
│   ├── (static)/             # 7 legal & trust pages (/about, /contact, /privacy-policy, etc.)
│   ├── blog/                 # Phase 3-ready blog scaffold (noindex while empty in Phase 2)
│   ├── fonts/                # Self-hosted Inter & Plus Jakarta Sans (.woff2)
│   ├── layout.tsx            # Root layout, next/font/local, verification tags, Organization/WebSite JSON-LD
│   ├── page.tsx              # Homepage Fancy Text Generator (/)
│   ├── not-found.tsx         # Branded HTTP 404 page
│   ├── error.tsx             # Client error boundary
│   ├── sitemap.ts            # Dynamic XML sitemap (live indexable routes only)
│   └── robots.ts             # Dynamic robots.txt
├── components/               # Reusable UI components (Header, HeaderSearchModal, Footer, StickyInputBar, TopNicknamesBox, CategoryNavigation, ResultsToolbar, StyleCard, StyleRow, StyleList, BackToTopButton, ToolLandingPage, etc.)
├── content/
│   ├── tools/mvp-tools.ts    # Original copy, curated styleIds, examples, and FAQs for all 10 MVP tool pages
│   └── blog/posts.ts         # Blog article registry (empty in Phase 2)
├── lib/
│   ├── analytics/events.ts   # Privacy-safe GA4 event dispatcher (tool_opened, style_copied, favorite_added — never sends user text)
│   ├── config/brand.ts       # Single source of truth for LingoJam brand name, URL, logo, metadata
│   ├── constants/
│   │   ├── tools.ts          # Authoritative Master Tool Registry (PRD Section 10.8) & LIVE_STATIC_PAGES
│   │   └── categories.ts     # 20 registry-backed style categories (PRD v1.7 Section 3.5)
│   ├── search/index.ts       # Zero-network client-side search across all live tools & styles
│   ├── unicode/
│   │   ├── limits.ts         # 1,000-char grapheme limit & <= 10 combining-mark cap
│   │   ├── maps.ts           # Verified Unicode character maps (with Letterlike fixes)
│   │   ├── nicknames.ts      # 25 curated Top Nickname combinations (5-item shuffle batches)
│   │   ├── transforms.ts     # Pure transformation functions
│   │   └── registry.ts       # Single central TextStyle registry (45 styles)
│   ├── seo/                  # Canonical URL builder, Metadata API helpers, Breadcrumb/Article/WebApp/FAQ JSON-LD
│   └── utils/                # Resilient clipboard, localStorage, and SSR-safe preferences/history store
├── public/                   # Favicon, PNG/SVG icons, manifest.webmanifest, 11 Open Graph PNGs (/og/)
├── scripts/                  # Brand icon/OG PNG generator + Windows Lighthouse runner (zero extra dependencies)
├── tests/
│   ├── unit/                 # Vitest unit tests (exact output for every style, MVP configs, sitemap, edge cases)
│   └── e2e/                  # Playwright desktop, tablet & mobile E2E tests (homepage + all MVP & legal routes)
└── types/                    # Strict TypeScript interfaces
```

---

## Prerequisites (Windows)

- **Windows 10 / 11** with PowerShell 5.1+ (or Windows Terminal)
- **Node.js 22+** (tested on Node `v24.14.1`) and **npm 10+**
- **Git**

---

## Local Setup (Windows PowerShell)

1. **Install dependencies:**
   ```powershell
   npm install
   ```

2. **Create a local environment file (optional for local development):**
   ```powershell
   Copy-Item .env.example .env.local
   ```
   Edit `.env.local` if you want to override `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_BRAND_NAME`, or `NEXT_PUBLIC_CONTACT_EMAIL`. Never commit `.env.local` or secrets.

3. **Start the development server:**
   ```powershell
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

   To test locally under the `vinext` / Vite Cloudflare dev server:
   ```powershell
   npm run dev:vinext
   ```

---

## Running Checks & Tests (Windows PowerShell)

1. **TypeScript strict typecheck:**
   ```powershell
   npm run typecheck
   ```

2. **ESLint check:**
   ```powershell
   npm run lint
   ```

3. **Unit tests (Vitest — checks exact expected output of every Unicode style, limits, and fallbacks):**
   ```powershell
   npm run test
   ```

4. **Production build (Next.js + Cloudflare/vinext):**
   ```powershell
   npm run build
   npm run build:vinext
   ```

5. **End-to-End tests (Playwright — Desktop 1440px, Tablet 768px, Mobile 390px):**
   *(First-time browser setup if Chromium is not already installed: `npx playwright install chromium`)*
   ```powershell
   npm run build
   npm run test:e2e
   ```

6. **Lighthouse CI audit (Performance, Accessibility, Best Practices, SEO):**
   ```powershell
   npm run build
   npm run test:lighthouse
   ```

---

## Updating the Brand Name, Logo, and Assets

1. Edit [`lib/config/brand.ts`](./lib/config/brand.ts) to update `name`, `siteUrl`, `contactEmail`, `tagline`, and `logo`.
2. Update the SVG mark in [`components/BrandLogo.tsx`](./components/BrandLogo.tsx) and [`public/icons/logo-mark.svg`](./public/icons/logo-mark.svg).
3. Update [`public/manifest.webmanifest`](./public/manifest.webmanifest) with the final brand name.
4. Re-generate `favicon.ico`, PNG app icons, `/og/default.png`, and all dedicated tool `/og/*.png` images:
   ```powershell
   node scripts/generate-brand-assets.mjs
   ```

---

## How to Add a New Text Style

1. Add the pure transformation function in [`lib/unicode/transforms.ts`](./lib/unicode/transforms.ts) (and any lookup map in [`lib/unicode/maps.ts`](./lib/unicode/maps.ts)). Always use `splitGraphemes` / `applyCharMap` so emoji, surrogate pairs, whitespace, and non-Latin scripts (Urdu/Arabic) are never corrupted.
2. Register the style once in `TEXT_STYLES` inside [`lib/unicode/registry.ts`](./lib/unicode/registry.ts). Category counts and the homepage generator pick it up automatically.
3. Add the style's exact expected output to `EXACT_STYLE_EXPECTATIONS` in [`tests/unit/unicode-styles.test.ts`](./tests/unit/unicode-styles.test.ts) and run `npm run test` (the suite automatically fails if any registered style lacks an exact-output test).

---

## How to Add a New Tool Page (Phase 2+)

1. Verify the tool's canonical URL, primary keyword, and phase in `MASTER_TOOL_REGISTRY` ([`lib/constants/tools.ts`](./lib/constants/tools.ts)) and `PRD.md` Section 10.8. Never duplicate canonical URLs or publish pages ahead of their phase.
2. Add the tool's original copy, curated `styleIds`, examples, and FAQs to [`content/tools/mvp-tools.ts`](./content/tools/mvp-tools.ts) (or a dedicated content module) and create its Next.js App Router route inside the appropriate route group (e.g., `app/(tools)/cursive-font-generator/page.tsx`) using the shared [`ToolLandingPage`](./components/ToolLandingPage.tsx) and `buildMvpToolMetadata(...)` helper so route groups never appear in public URLs.
3. Add a dedicated `1200x630` Open Graph card entry in [`scripts/generate-brand-assets.mjs`](./scripts/generate-brand-assets.mjs) and run `node scripts/generate-brand-assets.mjs`.
4. Set `isLive: true` on that tool's entry in [`lib/constants/tools.ts`](./lib/constants/tools.ts). Navigation links and `sitemap.xml` update automatically.
5. Add unit and Playwright E2E coverage, then run `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`, and `npm run test:e2e`.

---

## Deploying to Cloudflare Workers

> **Do not deploy to a production domain without explicit approval.**

1. Set `NEXT_PUBLIC_SITE_URL` in your production environment to your final HTTPS domain (e.g. `https://yourdomain.com`).
2. Verify Cloudflare compatibility and build locally:
   ```powershell
   npx vinext check
   npm run build:vinext
   ```
3. Authenticate with Cloudflare and deploy via `@vinext/cloudflare`:
   ```powershell
   npm run deploy:vinext
   ```
4. After deployment, verify `/`, `/sitemap.xml`, `/robots.txt`, `/fancy-text-generator` (HTTP `301` → `/`), HTTP `404` handling, security headers, and live client-side transformations in the Cloudflare runtime.

