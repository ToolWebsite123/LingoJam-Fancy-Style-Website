import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import { proxy } from "../../proxy";
import sitemap from "@/app/sitemap";
import manifest from "@/app/manifest";
import { ALL_STYLE_TOOL_PAGES } from "@/content/tools";
import { PHASE4_GAMING_PAGES } from "@/content/tools/phase4-gaming";
import { PHASE5_TRANSLATOR_PAGES } from "@/content/tools/phase5-translators";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildOrganizationSchema,
  buildWebApplicationSchema,
  buildWebSiteSchema,
} from "@/lib/seo/schema";
import { isWorkersDevHost, robotsTagForHost } from "@/lib/seo/host-robots";
import { BRAND_DISPLAY_NAME } from "@/lib/site-config";

const read = (file: string) => readFileSync(file, "utf8");

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.(ts|tsx)$/.test(entry) ? [full] : [];
  });
}

describe("Audit Part 5 — technical", () => {
  it("1 brand is LingoJam Online: logo/footer/copyright/app/og/schema", () => {
    expect(BRAND_DISPLAY_NAME).toBe("LingoJam Online");
    expect(BRAND_CONFIG.name).toBe("LingoJam Online");
    expect(read("components/BrandLogo.tsx")).toContain("BRAND_DISPLAY_NAME");
    const footer = read("components/Footer.tsx");
    expect(footer).toContain(
      "&copy; {currentYear} {BRAND_DISPLAY_NAME}. All rights reserved.",
    );
    expect(footer).toContain("aria-label={`${BRAND_DISPLAY_NAME} — Home`}");
    // applicationName in layout + og:site_name via metadata builder
    expect(read("app/layout.tsx")).toContain(
      "applicationName: BRAND_CONFIG.name",
    );
    const meta = buildPageMetadata({
      title: "T",
      description: "D",
      path: "/",
    });
    expect(meta.openGraph?.siteName).toBe("LingoJam Online");
    const app = manifest();
    expect(app.name).toContain("LingoJam Online");
    expect(app.short_name).toBe("LingoJam Online");
    expect(buildOrganizationSchema().name).toBe("LingoJam Online");
    expect(buildWebSiteSchema().name).toBe("LingoJam Online");
    expect(
      buildWebApplicationSchema({ name: "Tool", description: "D", path: "/" })
        .publisher.name,
    ).toBe("LingoJam Online");
    // not-affiliated notes kept
    expect(read("content/legal/disclaimer.ts")).toContain(
      "not affiliated with lingojam.com",
    );
    expect(read("content/legal/terms.ts")).toContain(
      "not affiliated with lingojam.com",
    );
  });

  it("2 sitemap omits lastModified (no request/build time)", () => {
    const entries = sitemap();
    expect(entries.length).toBeGreaterThan(30);
    for (const entry of entries) {
      expect(entry).not.toHaveProperty("lastModified");
    }
    expect(read("app/sitemap.ts")).not.toContain("new Date");
  });

  it("3 X-Robots-Tag noindex only on workers.dev, never lingojam.online", () => {
    expect(isWorkersDevHost("lingojam-online.morecodetranslator.workers.dev")).toBe(true);
    expect(isWorkersDevHost("workers.dev")).toBe(true);
    expect(isWorkersDevHost("lingojam.online")).toBe(false);
    expect(isWorkersDevHost("www.lingojam.online")).toBe(false);
    expect(isWorkersDevHost("notworkers.dev")).toBe(false);
    expect(isWorkersDevHost("workers.dev.evil.example")).toBe(false);
    expect(robotsTagForHost("lingojam.online")).toBeNull();

    const preview = proxy({
      headers: new Headers({ host: "lingojam-online.example.workers.dev" }),
      nextUrl: new URL("https://lingojam-online.example.workers.dev/"),
    } as never);
    expect(preview.headers.get("x-robots-tag")).toBe("noindex");
    for (const host of ["lingojam.online", "www.lingojam.online", "localhost"]) {
      const res = proxy({
        headers: new Headers({ host }),
        nextUrl: new URL(`https://${host}/`),
      } as never);
      expect(res.headers.get("x-robots-tag"), host).toBeNull();
    }
  });

  it("4 no workers.dev -> domain redirect; legacy page 301s kept; apex/http -> www 301 in proxy", async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];
    // Existing 9 legacy/merged page 301s stay. Host redirect (apex/http ->
    // https://www, 19 Dec 2026) lives in proxy.ts, never for workers.dev.
    expect(redirects).toHaveLength(9);
    for (const rule of redirects) {
      expect(rule.source).not.toContain("workers.dev");
      expect(rule.destination).not.toContain("workers.dev");
      expect(rule.destination).not.toContain("lingojam.online");
      expect(rule && "statusCode" in rule ? rule.statusCode : undefined).toBe(
        301,
      );
    }
    const apex = proxy({
      headers: new Headers({ host: "lingojam.online" }),
      nextUrl: new URL("https://lingojam.online/tools?x=1"),
    } as never);
    expect(apex.status).toBe(301);
    expect(apex.headers.get("location")).toBe(
      "https://www.lingojam.online/tools?x=1",
    );
    const preview = proxy({
      headers: new Headers({ host: "lingojam-online.quotescade.workers.dev" }),
      nextUrl: new URL("https://lingojam-online.quotescade.workers.dev/"),
    } as never);
    expect(preview.headers.get("location")).toBeNull();
  });

  it("5 absolute www.lingojam.online content links kept (not converted/removed)", () => {
    const files = ["app", "components", "lib", "content"].flatMap(sourceFiles);
    let links = 0;
    for (const file of files) {
      const src = read(file);
      links += (src.match(/(?:href="|\]\()https:\/\/www\.lingojam\.online/g) ?? [])
        .length;
    }
    // 67 at Part 5 start (16 href + 51 markdown), host updated apex -> www
    // canonical 19 Dec 2026; count must never drop.
    expect(links).toBeGreaterThanOrEqual(67);
    for (const renderer of [
      "components/ArticleContent.tsx",
      "components/GamingContent.tsx",
    ]) {
      const src = read(renderer);
      expect(src, renderer).not.toContain(
        'href.replace("https://www.lingojam.online"',
      );
      expect(src, renderer).toContain("<Link key={i} href={href}");
    }
  });

  it("6 Urdu and Bio pages emit exactly one BreadcrumbList each", () => {
    for (const page of [
      "app/(tools)/urdu-stylish-text/page.tsx",
      "app/(tools)/bio-builder/page.tsx",
    ]) {
      const src = read(page);
      // Page-level duplicate removed; <Breadcrumbs> emits the single schema.
      expect(src, page).not.toContain("buildBreadcrumbSchema");
      expect(src.match(/<Breadcrumbs/g), page).toHaveLength(1);
    }
    expect(read("components/Breadcrumbs.tsx")).toContain(
      "buildBreadcrumbSchema(items)",
    );
  });

  it("7 custom/roblox/urdu linked from >=5 related pages each", () => {
    const hosts = new Map<string, string[]>();
    const add = (slug: string, urls: readonly string[]) => {
      for (const url of urls) {
        hosts.set(url, [...(hosts.get(url) ?? []), slug]);
      }
    };
    for (const [slug, config] of Object.entries(ALL_STYLE_TOOL_PAGES)) {
      add(slug, config.relatedToolUrls);
    }
    for (const [slug, config] of Object.entries(PHASE4_GAMING_PAGES)) {
      add(slug, config.relatedToolUrls);
    }
    for (const [slug, config] of Object.entries(PHASE5_TRANSLATOR_PAGES)) {
      add(slug, config.relatedToolUrls);
    }
    // Explicit RelatedTools lists on bespoke pages.
    for (const [slug, file] of [
      ["fancy-text-generator", "app/(tools)/fancy-text-generator/page.tsx"],
      ["bio-builder", "app/(tools)/bio-builder/page.tsx"],
      ["urdu-stylish-text", "app/(tools)/urdu-stylish-text/page.tsx"],
    ] as const) {
      const match = read(file).match(/<RelatedTools\s+urls=\{\[([\s\S]*?)\]\}/);
      expect(match, file).not.toBeNull();
      add(slug, [...match![1]!.matchAll(/"(\/[^"]+)"/g)].map((m) => m[1]!));
    }
    for (const target of [
      "/custom-style-builder",
      "/roblox-username-generator",
      "/urdu-stylish-text",
    ]) {
      const pages = hosts.get(target) ?? [];
      expect(pages.length, `${target} from ${pages.join(",")}`).toBeGreaterThanOrEqual(5);
      expect(pages).not.toContain(target.slice(1));
    }
  });

  it("8 clear anchor text for Pig Latin / binary links", () => {
    const articles = read("content/remaining-articles.ts");
    expect(articles).not.toContain("[secret language translator]");
    expect(articles).not.toContain("[bits and bytes tool]");
    expect(
      articles.match(
        /\[Pig Latin translator\]\(https:\/\/www\.lingojam\.online\/pig-latin-translator\)/g,
      ),
    ).toHaveLength(2);
    expect(
      articles.match(
        /\[binary text converter\]\(https:\/\/www\.lingojam\.online\/binary-text-converter\)/g,
      ),
    ).toHaveLength(2);
  });
});
