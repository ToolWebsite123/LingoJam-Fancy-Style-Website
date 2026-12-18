import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { privacyIntro, privacySections } from "@/content/legal/privacy";
import { cookieSections } from "@/content/legal/cookie";
import { termsSections } from "@/content/legal/terms";
import { disclaimerSections } from "@/content/legal/disclaimer";
import { aboutSections } from "@/content/legal/about";
import { accessibilitySections } from "@/content/legal/accessibility";
import { contactSections } from "@/content/legal/contact";
import { CONTACT_EMAIL } from "@/lib/site-config";

const read = (path: string) => readFileSync(path, "utf8");
const textOf = (value: unknown) => JSON.stringify(value);

describe("Audit Part 6 legal/trust", () => {
  it("privacy names the operator placeholder, email, and message retention placeholder", () => {
    const text = textOf([privacyIntro, privacySections]);
    expect(text).toContain("[OPERATOR NAME]");
    expect(text).toContain("[COUNTRY]");
    expect(text).toContain("[MESSAGE STORAGE/RETENTION]");
    expect(text).toContain(CONTACT_EMAIL);
    expect(text).toContain("your email address is required");
    expect(text).toContain("your name is optional");
    expect(text).toContain("recorded in a structured server log");
    expect(text).toContain("Children (draft)");
    expect(text).toContain("does not claim compliance");
    expect(text).toContain("lingojam-recently-copied");
    expect(text).toContain("not the copied text itself");
  });

  it("cookie table lists real storage names, types, purposes, and lifetimes", () => {
    const text = textOf(cookieSections);
    for (const name of [
      "lingojam_consent_v1",
      "lingojam_theme_v1",
      "lingojam-last-text",
      "lingojam-recent-history",
      "lingojam-recently-copied",
      "lingojam-favorites",
      "lingojam-font-size",
      "lingojam-view-mode",
      "lingojam-symbols-favorites",
      "lingojam-symbols-recent",
      "lingojam:gaming-favorites:v1",
      "lingojam-custom-styles-v1",
      "__nt_storage_probe__",
      "lingojam-chunk-reload-at",
      "lingojam-pages-v2",
      "lingojam-static-v2",
    ]) {
      expect(text).toContain(name);
    }
    expect(text).toContain("sets no cookies");
    expect(text).toContain("Current control:");
    expect(text).toContain("Cookie Preferences button in the footer");
  });

  it("cookie page has one Your choices heading and FAQ says Yes, open preferences", () => {
    const page = read("app/(static)/cookie-policy/page.tsx");
    const article = read("components/LegalArticle.tsx");
    expect(page).not.toContain("Your Cookie Choices");
    expect(article).toContain('slug === "cookie" ? "Your choices"');
    // Visible FAQ and FAQPage schema are rendered from the same FAQ array.
    expect(article).toContain(
      "Yes. Open Cookie Preferences using the button under Your choices on this page",
    );
    expect(article).toContain("mainEntity: FAQ[slug].map");
    expect(article).toContain("<HomeFaqAccordion items={FAQ[slug]} />");
  });

  it("terms cover operator, governing-law placeholder, exact commercial use, Latin limits", () => {
    const text = textOf(termsSections);
    expect(text).toContain("[OPERATOR NAME]");
    expect(text).toContain("[COUNTRY]");
    expect(text).toContain("[GOVERNING LAW]");
    expect(text).toContain(CONTACT_EMAIL);
    expect(text).toContain("Commercial use, exactly");
    expect(text).toContain("no fee or credit to this site is required");
    expect(text).toContain("basic Latin letters A to Z and a to z");
    expect(text).toContain("é, ñ, and ü");
    expect(text).toContain("SIL Open Font License (OFL)");
    expect(text).toContain("Apache License 2.0");
    expect(text).toContain("do not supply icons, stock artwork, or characters");
  });

  it("disclaimer covers Latin limits and real image-font licences without icons", () => {
    const text = textOf(disclaimerSections);
    expect(text).toContain("basic Latin letters A to Z and a to z");
    expect(text).toContain("é, ñ, and ü");
    expect(text).toContain("SIL Open Font License (OFL)");
    expect(text).toContain("Apache License 2.0");
    expect(text).toContain("do not supply icons, stock artwork, or licensed characters");
  });

  it("contact page puts an accurate privacy sentence and link under the form", () => {
    const page = read("app/(static)/contact/page.tsx");
    const formIndex = page.indexOf("<FeedbackForm");
    const privacyIndex = page.indexOf("Privacy: your email address is required");
    expect(formIndex).toBeGreaterThan(-1);
    expect(privacyIndex).toBeGreaterThan(formIndex);
    expect(page).toContain('href="/privacy-policy"');
    expect(page).toContain("recorded in server");
    const text = textOf(contactSections);
    expect(text).not.toContain("both routes are read");
    expect(text).toContain("not a guarantee that a message has been read");
  });

  it("about has who/why placeholders and is not lingojam.com", () => {
    const text = textOf(aboutSections);
    expect(text).toContain("[OPERATOR NAME]");
    expect(text).toContain("[COUNTRY]");
    expect(text).toContain("[WHY THE SITE WAS BUILT]");
    expect(text).toContain("not lingojam.com");
  });

  it("accessibility states measured contrast, copy plain, and testing limits", () => {
    const text = textOf(accessibilitySections);
    expect(text).toContain("at least 4.5 to 1");
    expect(text).toContain("18 December 2026");
    expect(text).toContain("Many generator pages include a Copy plain text option");
    expect(text).toContain("does not claim WCAG conformance");
    expect(text).toContain("Screen readers, voice control, braille displays");
    expect(text).toContain("were not tested");
    // Copy plain text really exists in generator UI code.
    expect(read("components/StyleCard.tsx")).toContain("Copy plain text");
  });

  it("main colour pairs measure at least 4.5:1 in light and dark themes", () => {
    const css = read("app/globals.css");
    const token = (block: string, name: string) => {
      const match = block.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
      if (!match) throw new Error(`missing ${name}`);
      return match[1]!;
    };
    const light = css.slice(css.indexOf(":root {"), css.indexOf(":root[data-theme"));
    const dark = css.slice(css.indexOf(':root[data-theme="dark"]'));
    const luminance = (hex: string) => {
      const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
      const linear = channels.map((c) =>
        c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
      );
      return 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!;
    };
    const ratio = (a: string, b: string) => {
      const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (hi! + 0.05) / (lo! + 0.05);
    };
    for (const block of [light, dark]) {
      expect(ratio(token(block, "--text-main"), token(block, "--bg-main"))).toBeGreaterThanOrEqual(4.5);
      expect(ratio(token(block, "--text-secondary"), token(block, "--bg-main"))).toBeGreaterThanOrEqual(4.5);
      expect(ratio(token(block, "--text-secondary"), token(block, "--bg-subtle"))).toBeGreaterThanOrEqual(4.5);
      expect(ratio("#ffffff", token(block, "--brand-primary"))).toBeGreaterThanOrEqual(4.5);
      expect(ratio("#ffffff", token(block, "--brand-primary-strong"))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("every legal page links contact, privacy, and cookie, with last updated on changed pages", () => {
    const article = read("components/LegalArticle.tsx");
    expect(article).toContain('href="/contact"');
    expect(article).toContain('href="/privacy-policy"');
    expect(article).toContain('href="/cookie-policy"');
    for (const slug of [
      "about",
      "accessibility",
      "contact",
      "cookie-policy",
      "disclaimer",
      "privacy-policy",
      "terms",
    ]) {
      const page = read(`app/(static)/${slug}/page.tsx`);
      expect(page, slug).toContain('lastUpdated="December 18, 2026"');
      // Plain centered hero, no diagrams: shared layout only.
      expect(page, slug).toContain("LegalPageLayout");
    }
    const layout = read("components/LegalPageLayout.tsx");
    expect(layout).not.toContain("Clear information");
    expect(layout).not.toContain("Free Text Tools");
    expect(layout).toContain("text-center");
  });
});
