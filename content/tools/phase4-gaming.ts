import type { CompatibilityTargetId } from "@/types/compatibility";
import type { GamingCategoryId } from "@/lib/generators/gaming";

export type Phase4GamingSlug =
  | "free-fire-stylish-name"
  | "pubg-stylish-name"
  | "roblox-username-generator"
  | "gaming-name-generator"
  | "clan-name-generator";

export interface GamingPageConfig {
  slug: Phase4GamingSlug;
  url: `/${Phase4GamingSlug}`;
  shortTitle: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  intro: string;
  inputPlaceholder: string;
  defaultCategory: GamingCategoryId | "all";
  defaultCompatTarget: CompatibilityTargetId;
  ogImage: `/og/${Phase4GamingSlug}.png`;
  sampleNames: readonly string[];
  relatedToolUrls: readonly string[];
}

/**
 * PRD Section 7, 10.5 & 10.8 (Phase 4) — Gaming Name Generator landing pages (PUBG & BGMI merged).
 */
export const PHASE4_GAMING_PAGES: Readonly<
  Record<Phase4GamingSlug, GamingPageConfig>
> = {
  "free-fire-stylish-name": {
    slug: "free-fire-stylish-name",
    url: "/free-fire-stylish-name",
    shortTitle: "Free Fire Stylish Name Generator",
    seoTitle: "Free Fire Stylish Name Generator – 132 Styles That Fit 12 Characters + 24 PNG Image Fonts",
    seoDescription:
      "132 copy-and-paste Free Fire stylish names with a 12-character budget badge on every card and fits-only filter — plus 24 PNG/SVG gaming image fonts.",
    h1: "Free Fire Stylish Name Generator",
    intro:
      "Style your Free Fire nickname, guild name and bio with 132 pro, gothic, bold, cute, aesthetic and framed Unicode fonts — every card shows whether it fits the 12-character budget.",
    inputPlaceholder: "Type your Free Fire nickname (keep it short!)...",
    defaultCategory: "stylish",
    defaultCompatTarget: "free-fire",
    ogImage: "/og/free-fire-stylish-name.png",
    sampleNames: ["Shadow", "Sniper", "Legend"],
    relatedToolUrls: [
      "/pubg-stylish-name",
      "/clan-name-generator",
      "/gaming-name-generator",
      "/discord-fonts",
      "/fancy-text-generator",
    ],
  },

  "pubg-stylish-name": {
    slug: "pubg-stylish-name",
    url: "/pubg-stylish-name",
    shortTitle: "PUBG & BGMI Stylish Name Generator",
    seoTitle: "PUBG & BGMI Stylish Name Generator – 132 Styles That Fit 14 Characters + 24 PNG Image Fonts",
    seoDescription:
      "132 copy-and-paste PUBG Mobile and BGMI stylish names with a 14-character budget badge on every card (some sources say 16 — unverified in-game) and fits-only filter — plus 24 PNG/SVG gaming image fonts.",
    h1: "PUBG & BGMI Stylish Name Generator",
    intro:
      "Style your PUBG Mobile and BGMI nickname, clan name and bio with 132 pro, gothic, bold, cute, aesthetic and framed Unicode fonts — every card shows whether it fits the 14-character budget.",
    inputPlaceholder: "Type your PUBG/BGMI nickname (keep it short!)...",
    defaultCategory: "pro-player",
    defaultCompatTarget: "pubg-bgmi",
    ogImage: "/og/pubg-stylish-name.png",
    sampleNames: ["Shadow OP", "Viper", "Clutch"],
    relatedToolUrls: [
      "/fancy-symbols",
      "/free-fire-stylish-name",
      "/clan-name-generator",
      "/gaming-name-generator",
      "/gothic-font-generator",
    ],
  },

  "roblox-username-generator": {
    slug: "roblox-username-generator",
    url: "/roblox-username-generator",
    shortTitle: "Roblox Username Generator",
    seoTitle: "Roblox Username Generator – 132 Display Styles That Fit 20 + 24 PNG Image Fonts",
    seoDescription:
      "132 copy-and-paste Roblox display name styles with a fits-20 badge and filter — plus 24 PNG/SVG blocky image fonts.",
    h1: "Roblox Username Generator",
    intro:
      "Style your Roblox Display Name, bio and group text with 132 pro, gothic, bold, cute, aesthetic and framed Unicode fonts — every card shows whether it fits 20 characters.",
    inputPlaceholder: "Type your Roblox display name (e.g. Shadow Blox)...",
    defaultCategory: "cool",
    defaultCompatTarget: "android",
    ogImage: "/og/roblox-username-generator.png",
    sampleNames: ["Shadow Blox", "Pixel Queen", "Obby Master"],
    relatedToolUrls: [
      "/gaming-name-generator",
      "/clan-name-generator",
      "/discord-fonts",
      "/bubble-text-generator",
      "/",
    ],
  },

  "gaming-name-generator": {
    slug: "gaming-name-generator",
    url: "/gaming-name-generator",
    shortTitle: "Gaming Nickname Generator",
    seoTitle: "Gaming Nickname Generator – 132 Styles With Per-Game Fit Badges + 24 PNG Image Fonts",
    seoDescription:
      "132 copy-and-paste gaming nicknames with per-game fit badges (Free Fire 12, PUBG/BGMI 14, Roblox 20, Discord 32, Xbox 12, Steam 32) and fits-only filter — plus 24 PNG/SVG gaming image fonts.",
    h1: "Gaming Nickname Generator",
    intro:
      "Style your gamer tag with 132 pro, gothic, bold, cute, aesthetic and framed Unicode fonts — pick your game and every card shows whether the nickname fits its character budget.",
    inputPlaceholder: "Type your gamer tag (e.g. Shadow Wolf)...",
    defaultCategory: "all",
    defaultCompatTarget: "discord",
    ogImage: "/og/gaming-name-generator.png",
    sampleNames: ["Shadow Wolf", "Vortex", "Kuro"],
    relatedToolUrls: [
      "/free-fire-stylish-name",
      "/pubg-stylish-name",
      "/roblox-username-generator",
      "/clan-name-generator",
      "/discord-fonts",
      "/fancy-text-generator",
    ],
  },

  "clan-name-generator": {
    slug: "clan-name-generator",
    url: "/clan-name-generator",
    shortTitle: "Clan Name Generator",
    seoTitle: "Clan Name Generator – 132 Styled Clan Names + 24 PNG Logo Fonts",
    seoDescription:
      "132 copy-and-paste styled clan names with per-game fit badges (Free Fire Guild 12, PUBG Clan 20, Discord Server 100) — plus 24 PNG/SVG logo image fonts.",
    h1: "Clan Name Generator – Guild Tags & Squad Names",
    intro:
      "Style your clan name with 132 elite, gothic, bold, cute, aesthetic and framed Unicode fonts — every card shows whether it fits your game's clan budget.",
    inputPlaceholder: "Enter your clan name (e.g. Shadow Wolves)...",
    defaultCategory: "clan",
    defaultCompatTarget: "discord",
    ogImage: "/og/clan-name-generator.png",
    sampleNames: ["Titans", "Nova", "Wolves"],
    relatedToolUrls: [
      "/gaming-name-generator",
      "/free-fire-stylish-name",
      "/pubg-stylish-name",
      "/roblox-username-generator",
      "/discord-fonts",
      "/fancy-text-generator",
    ],
  },
};

export const PHASE4_GAMING_SLUGS = Object.keys(
  PHASE4_GAMING_PAGES,
) as Phase4GamingSlug[];

export function getGamingPageConfig(slug: Phase4GamingSlug): GamingPageConfig {
  return PHASE4_GAMING_PAGES[slug];
}

