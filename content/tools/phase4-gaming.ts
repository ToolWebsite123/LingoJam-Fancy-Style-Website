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
    seoTitle: "Free Fire Stylish Name Generator for Free Fire Nickname Style",
    seoDescription:
      "Free Fire stylish name generator for free fire nickname style and ff name style, free fire name change.",
    h1: "Free Fire Stylish Name Generator",
    intro:
      "Style your Free Fire nickname, guild name and bio with 144 pro, gothic, bold, cute, aesthetic and framed Unicode fonts — every card shows whether it fits the 12-character budget.",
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
    seoTitle: "PUBG Name Generator: Nickname Style, Symbols, BGMI Name",
    seoDescription:
      "PUBG name generator for pubg nickname style, pubg symbols, bgmi name and pubg font for boys girls.",
    h1: "PUBG & BGMI Stylish Name Generator",
    intro:
      "Style your PUBG Mobile and BGMI nickname, clan name and bio with 144 pro, gothic, bold, cute, aesthetic and framed Unicode fonts — every card shows whether it fits the 14-character budget.",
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
    seoTitle: "Roblox Username Generator: Rare Roblox Font Generator Text",
    seoDescription:
      "Roblox username generator with rare ideas, font text styles and display names copy and paste rules.",
    h1: "Roblox Username Generator",
    intro:
      "Style your Roblox Display Name, bio and group text with 144 pro, gothic, bold, cute, aesthetic and framed Unicode fonts — every card shows whether it fits 20 characters.",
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
      "/fancy-text-generator",
    ],
  },

  "gaming-name-generator": {
    slug: "gaming-name-generator",
    url: "/gaming-name-generator",
    shortTitle: "Gaming Nickname Generator",
    seoTitle: "Gaming Name Generator: Cool Gamertag and Fancy Names",
    seoDescription:
      "Gaming name generator for a stylish name, fancy names, cool name and nickname style for gaming.",
    h1: "Gaming Nickname Generator",
    intro:
      "Style your gamer tag with 144 pro, gothic, bold, cute, aesthetic and framed Unicode fonts — pick your game and every card shows whether the nickname fits its character budget.",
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
    ],
  },

  "clan-name-generator": {
    slug: "clan-name-generator",
    url: "/clan-name-generator",
    shortTitle: "Clan Name Generator",
    seoTitle: "Clan Name Generator: Cool Gaming and Fantasy Clan Names",
    seoDescription:
      "Clan name generator for good cool gaming names, fantasy and viking clan names, letter tags and mottos.",
    h1: "Clan Name Generator – Guild Tags & Squad Names",
    intro:
      "Style your clan name with 144 elite, gothic, bold, cute, aesthetic and framed Unicode fonts — every card shows whether it fits your game's clan budget.",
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
    ],
  },
};

export const PHASE4_GAMING_SLUGS = Object.keys(
  PHASE4_GAMING_PAGES,
) as Phase4GamingSlug[];

export function getGamingPageConfig(slug: Phase4GamingSlug): GamingPageConfig {
  return PHASE4_GAMING_PAGES[slug];
}

