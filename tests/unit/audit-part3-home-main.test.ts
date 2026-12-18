import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  getLiveTools,
  getToolByUrl,
  getToolSections,
} from "@/lib/constants/tools";
import {
  buildBreadcrumbSchema,
  buildCollectionPageSchema,
} from "@/lib/seo/schema";
import { TEXT_STYLES } from "@/lib/unicode/registry";

const read = (file: string) => readFileSync(file, "utf8");

describe("Audit Part 3 — homepage", () => {
  it("exact title, meta, H1 and intro; renamed benefits; no free of limits", () => {
    const home = read("app/page.tsx");
    expect(home).toContain(
      "LingoJam Online: Free Font Generator to Copy and Paste",
    );
    expect(home).toContain(
      "Type once and copy bold, cursive, gothic, bubble and tiny text for bios, names and chats. Free Unicode font generator, no sign-up or download.",
    );
    expect(home).toContain("title: { absolute: HOMEPAGE_TITLE }");
    // Max 18 Dec: short animated H1 "Free Font Generator".
    expect(home).toContain("Free Font");
    expect(home).toContain("HomeHeroTypewriter");
    expect(home).toContain(
      "Type any name or sentence and see it in bold, cursive, gothic,",
    );
    expect(home).toContain("there is nothing to install. It is free and needs no sign-up.");
    expect(home).toContain('"Works in Most Apps"');
    expect(home).toContain('"Free to Use"');
    expect(home).not.toContain("Works Everywhere");
    expect(home).not.toContain("100% Free Forever");

    const content = read("components/HomeContent.tsx");
    expect(content).not.toContain("free of limits");
    expect(content).toContain(
      "Letters A to Z change in every style. Numbers change only in styles that have their own digits, such as bold, monospace, double-struck and bubble. In script, gothic and italic they stay plain, and emojis and most punctuation do not change.",
    );
    expect(content).toContain(
      "Accented letters such as é or ñ, and scripts such as Urdu, Hindi or Arabic, stay unchanged in these tools. Unicode does include some styled Greek and Arabic letters, but they were made for mathematics, so this generator styles the basic Latin alphabet.",
    );
    expect(content).not.toContain("numbers, emojis and punctuation usually stay");
    expect(content).not.toContain("styled versions of the basic Latin alphabet only");
  });

  it("tools table links Urdu Stylish Text and Bio Builder", () => {
    const content = read("components/HomeContent.tsx");
    expect(content).toContain('href="/urdu-stylish-text"');
    expect(content).toContain("Urdu Stylish Text");
    expect(content).toContain('href="/bio-builder"');
    expect(content).toContain("Bio Builder");
  });

  it("preview labels are #75606B, at least 12px, dark readable", () => {
    const mini = read("components/HomeHeroMiniGenerator.tsx");
    expect(mini).toContain("text-xs");
    expect(mini).toContain("text-[#75606B]");
    expect(mini).toContain("dark:text-[#d8bcc9]");
    expect(mini).not.toContain("text-[10px] font-semibold tracking-[0.04em] text-[#9a8791]");
  });
});

describe("Audit Part 3 — fancy text generator", () => {
  it("exact title/meta, app dropdown, Discord Username, no forums/late-2023", () => {
    const page = read("app/(tools)/fancy-text-generator/page.tsx");
    expect(page).toContain(
      "Fancy Text Generator: Cool & Cute Fonts to Copy and Paste",
    );
    expect(page).toContain(
      "Turn plain text into cool and cute Unicode fonts. Preview every style as you type, then copy one for Instagram, Discord, TikTok or your game name.",
    );
    const content = read("components/FancyContent.tsx");
    expect(content).toContain(
      '["Discord", "Display names, server and channel names", "Username"',
    );
    expect(content).not.toContain("Some older phones");
    expect(content).not.toContain("users on forums mostly ask");
    expect(content).not.toContain("started in late 2023");
    // Part 2 count stays; alphabet panel removed on Max's order.
    expect(TEXT_STYLES.length).toBe(1759);
    expect(content).toContain("1,759 copy-paste styles");
    expect(content).not.toContain("Alphabet Panel");
    expect(read("components/FancyGeneratorWithPreview.tsx")).not.toContain(
      "AlphabetPanel",
    );
    expect(read("components/CursiveTool.tsx")).not.toContain(
      "AlphabetPanel",
    );
  });

  it("no platform chip wording on any dropdown page", () => {
    for (const file of [
      "components/FancyContent.tsx",
      "components/CursiveContent.tsx",
      "components/BoldContent.tsx",
      "components/ItalicContent.tsx",
      "components/SmallTextContent.tsx",
    ]) {
      const src = read(file);
      expect(src, file).not.toContain("platform chip");
      expect(src, file).toContain("app dropdown");
    }
  });

  it("card style names are normal text, not H3", () => {
    const card = read("components/StyleCard.tsx");
    expect(card).not.toMatch(/<h3[^>]*>\s*\{styleItem\.name\}/);
    expect(card).toContain("title={styleItem.name}");
    for (const file of [
      "components/CompactStyleCard.tsx",
      "components/StyleRow.tsx",
    ]) {
      expect(read(file), file).not.toMatch(/<h3[^>]*>\s*\{styleItem\.name\}/);
    }
  });
});

describe("Audit Part 3 — /tools and tool names", () => {
  it("exact /tools title with BreadcrumbList + CollectionPage ItemList of all tools", () => {
    const page = read("app/tools/page.tsx");
    expect(page).toContain(
      "All Free Text Tools: Fonts, Names and Converters",
    );
    expect(page).toContain("title: { absolute: PAGE_TITLE }");
    expect(page).toContain("<Breadcrumbs");
    expect(page).toContain("buildCollectionPageSchema");

    const sections = getToolSections();
    const listed = sections.flatMap((s) => s.tools);
    const live = getLiveTools().filter((t) => t.url !== "/");
    expect(listed.map((t) => t.url).sort()).toEqual(
      live.map((t) => t.url).sort(),
    );

    const schema = buildCollectionPageSchema({
      name: "All Free Text Tools: Fonts, Names and Converters",
      description: "d",
      path: "/tools",
      items: listed.map((t) => ({ name: t.name, href: t.url })),
    });
    expect(schema["@type"]).toBe("CollectionPage");
    expect(schema.mainEntity["@type"]).toBe("ItemList");
    expect(schema.mainEntity.numberOfItems).toBe(live.length);
    expect(schema.mainEntity.itemListElement[0]?.position).toBe(1);
    expect(
      schema.mainEntity.itemListElement.some(
        (i) => i.name === "Urdu Stylish Text Generator",
      ),
    ).toBe(true);
    expect(
      schema.mainEntity.itemListElement.some((i) => i.name === "Bio Builder"),
    ).toBe(true);

    const crumbs = buildBreadcrumbSchema([
      { label: "Home", href: "/" },
      { label: "All Text Tools", href: "/tools" },
    ]);
    expect(crumbs["@type"]).toBe("BreadcrumbList");
    expect(crumbs.itemListElement).toHaveLength(2);
  });

  it("Custom Style Builder and Text Repeater names in registry/nav/tools/related source", () => {
    expect(getToolByUrl("/custom-style-builder")?.name).toBe(
      "Custom Style Builder",
    );
    expect(getToolByUrl("/text-repeater")?.name).toBe("Text Repeater");
    const phase3 = read("content/tools/phase3-tools.ts");
    expect(phase3).toContain('shortTitle: "Custom Style Builder"');
    expect(phase3).toContain('h1: "Custom Style Builder"');
    for (const file of [
      "lib/constants/tools.ts",
      "content/tools/phase3-tools.ts",
      "components/HomeContent.tsx",
      "components/Header.tsx",
    ]) {
      const src = read(file);
      expect(src, file).not.toContain("Custom Style Generator");
      expect(src, file).not.toContain("Text Repeater Generator");
    }
    expect(read("components/HomeContent.tsx")).toContain(
      "Custom Style Builder",
    );
    expect(read("components/HomeContent.tsx")).toContain("Text Repeater");
    expect(read("components/ToolLandingPage.tsx")).toContain(
      'slug === "custom-style-builder" ? " Builder"',
    );
  });
});
