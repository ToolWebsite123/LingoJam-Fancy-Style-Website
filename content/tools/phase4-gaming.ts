import type { CompatibilityTargetId } from "@/types/compatibility";
import type { GamingCategoryId } from "@/lib/generators/gaming";
import type { FaqEntry } from "@/lib/seo/schema";

export type Phase4GamingSlug =
  | "free-fire-stylish-name"
  | "pubg-stylish-name"
  | "bgmi-stylish-name"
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
  howItWorks: readonly string[];
  compatibilityNotes: readonly string[];
  faqs: readonly FaqEntry[];
  relatedToolUrls: readonly string[];
}

/**
 * PRD Section 7, 10.5 & 10.8 (Phase 4) — All 6 Gaming Name Generator landing pages.
 */
export const PHASE4_GAMING_PAGES: Readonly<
  Record<Phase4GamingSlug, GamingPageConfig>
> = {
  "free-fire-stylish-name": {
    slug: "free-fire-stylish-name",
    url: "/free-fire-stylish-name",
    shortTitle: "Free Fire Stylish Name Generator",
    seoTitle: "Free Fire Stylish Name Generator – Symbols, Guild Tags & Nicknames",
    seoDescription:
      "Generate stylish Free Fire nicknames with wings, crowns, clan brackets, prefixes, and suffixes across 9 gaming categories. Instant copy with honest compatibility notes.",
    h1: "Free Fire Stylish Name Generator – Symbols & Nicknames",
    intro:
      "Build standout Free Fire player names and guild tags with wings (꧁ ꧂), crowns (亗, ♔), custom prefixes, suffixes, and 9 gaming categories—processed live in your browser.",
    inputPlaceholder: "Enter your Free Fire name (e.g. Raistar, Shadow)...",
    defaultCategory: "stylish",
    defaultCompatTarget: "free-fire",
    ogImage: "/og/free-fire-stylish-name.png",
    sampleNames: ["Shadow", "Sniper", "Legend"],
    howItWorks: [
      "Enter your gamer tag, choose from 9 gaming categories (Pro Player, Cool, Attitude, Stylish, Short, Clan, Royal, Cute, Minimal), and optionally combine custom prefixes, suffixes, and symbols.",
      "Every nickname is generated locally in your browser—supporting Latin alphabets as well as keeping Urdu and Arabic names intact inside decorative symbol frames.",
    ],
    compatibilityNotes: [
      "Free Fire enforces strict nickname length caps (historically around 12 characters) and uses bundled in-game fonts that may not display every rare Unicode glyph.",
      "Always paste and preview your chosen name inside Free Fire's rename dialog BEFORE confirming a Diamond rename or Name Change Card.",
    ],
    faqs: [
      {
        question: "How do I change my name in Free Fire using a stylish nickname?",
        answer:
          "Copy your chosen nickname here, open Free Fire → tap your Profile banner → tap the edit icon beside your nickname → paste into the New Nickname field, preview how it renders in-game, and confirm.",
      },
      {
        question: "Why does Free Fire say my stylish name is too long?",
        answer:
          "Free Fire limits nickname length strictly, and decorated prefixes/suffixes or mathematical letters use extra character slots. Try the 'Short Names' or 'Minimal Names' category for compact handles.",
      },
      {
        question: "Are every generated symbol and font guaranteed to work in Free Fire?",
        answer:
          "No—Garena updates in-game font tables and character filters periodically. Always check the live preview inside Free Fire before spending Diamonds.",
      },
      {
        question: "Can I use Urdu or Arabic letters in my decorated nickname?",
        answer:
          "Our generator keeps Urdu and Arabic letters untouched inside decorative frames, though in-game font support depends on your regional Free Fire client.",
      },
    ],
    relatedToolUrls: [
      "/pubg-stylish-name",
      "/bgmi-stylish-name",
      "/clan-name-generator",
      "/gaming-name-generator",
      "/fancy-symbols",
    ],
  },

  "pubg-stylish-name": {
    slug: "pubg-stylish-name",
    url: "/pubg-stylish-name",
    shortTitle: "PUBG Stylish Name Generator",
    seoTitle: "PUBG Stylish Name Generator – Pro Player & Squad Nicknames",
    seoDescription:
      "Create bold, pro-style PUBG Mobile nicknames with custom prefixes, suffixes, clan brackets, and symbols across 9 categories. Free, instant, browser-based.",
    h1: "PUBG Stylish Name Generator – Pro Nicknames & Tags",
    intro:
      "Craft sharp PUBG Mobile player names, squad prefixes, and emblem tags using 9 gaming categories and custom prefix/suffix combinators.",
    inputPlaceholder: "Enter your PUBG player name (e.g. Ghost, Viper)...",
    defaultCategory: "pro-player",
    defaultCompatTarget: "pubg-bgmi",
    ogImage: "/og/pubg-stylish-name.png",
    sampleNames: ["Viper", "Phantom", "Clutch"],
    howItWorks: [
      "Enter your player tag, pick a gaming category (such as Pro Player, Attitude, Clan, or Short Names), and customize with squad prefixes, suffixes, or emblem symbols.",
      "Copy with one click or save favorite name ideas locally in your browser while testing in-game availability.",
    ],
    compatibilityNotes: [
      "PUBG Mobile restricts certain combining marks (like Zalgo) and spaces in player handles, and enforces maximum character limits.",
      "Always preview the pasted name inside the Rename Card box before confirming—never assume every Unicode symbol renders identically in-game.",
    ],
    faqs: [
      {
        question: "How do I paste a stylish name in PUBG Mobile?",
        answer:
          "Copy a name above, open PUBG Mobile → Inventory → select your Rename Card → Use → paste into the nickname field and verify every symbol renders cleanly before tapping OK.",
      },
      {
        question: "Why did a symbol turn into a blank box or get rejected in PUBG?",
        answer:
          "PUBG Mobile uses a trimmed in-game font set and blocks disallowed control or combining characters. Switch to classic geometric symbols (★, ✦, 『』, 【】) or Short Names for higher compatibility.",
      },
      {
        question: "Can I add my clan prefix before my PUBG name?",
        answer:
          "Yes—use the Prefix dropdown (e.g., 亗, 『, 【, PRO×) or type your clan tag right in front of your player name.",
      },
      {
        question: "Can I favorite PUBG name ideas to compare later?",
        answer:
          "Yes—click the heart (♡) icon on any generated nickname to save it locally in your browser.",
      },
    ],
    relatedToolUrls: [
      "/bgmi-stylish-name",
      "/free-fire-stylish-name",
      "/clan-name-generator",
      "/gaming-name-generator",
      "/gothic-font-generator",
    ],
  },

  "bgmi-stylish-name": {
    slug: "bgmi-stylish-name",
    url: "/bgmi-stylish-name",
    shortTitle: "BGMI Stylish Name Generator",
    seoTitle: "BGMI Stylish Name Generator – Squad Tags & Pro In-Game Names",
    seoDescription:
      "Generate stylish BGMI in-game names, IND squad prefixes, clan tags, and crown emblems across 9 gaming categories with instant one-click copy.",
    h1: "BGMI Stylish Name Generator – Pro Tags & Nicknames",
    intro:
      "Design clean, memorable Battlegrounds Mobile India (BGMI) nicknames and squad tags with pro prefixes, crowns, heavy brackets, and one-click copy.",
    inputPlaceholder: "Enter your BGMI name (e.g. Jonathan, Scout)...",
    defaultCategory: "pro-player",
    defaultCompatTarget: "pubg-bgmi",
    ogImage: "/og/bgmi-stylish-name.png",
    sampleNames: ["Mortal", "Blaze", "Titan"],
    howItWorks: [
      "Type your BGMI player tag, choose from 9 tailored categories (Pro Player, Cool, Attitude, Stylish, Short, Clan, Royal, Cute, Minimal), and layer prefixes like IND×, PRO×, or 亗 emblems.",
      "Everything runs locally in your browser with zero account credentials ever requested.",
    ],
    compatibilityNotes: [
      "BGMI enforces strict character length limits and blocks restricted symbols or stacked combining marks in player handles.",
      "Preview your pasted name inside BGMI's Rename Card window to verify every glyph displays properly before confirming.",
    ],
    faqs: [
      {
        question: "How can I make a clean BGMI squad name for my whole team?",
        answer:
          "Pick a short 2–4 letter squad tag, select the 'Clan Names' or 'Pro Player Names' category, and share the exact prefix symbol (such as 亗 or 『 』) with your teammates.",
      },
      {
        question: "Which BGMI symbols have the cleanest in-game support?",
        answer:
          "Compact combinations using Small Caps, Bold Sans, ★, ✦, ×, and corner brackets (`『 』`) generally fare better than heavy multi-mark text.",
      },
      {
        question: "Why does BGMI block spaces in some stylish names?",
        answer:
          "BGMI often trims or disallows standard spaces in usernames—use compact separators like `×`, `•`, or `·` instead of spaces.",
      },
      {
        question: "Do I need to link my BGMI ID here?",
        answer:
          "Never. LingoJam is 100% browser-based and never asks for your game login, UID, or password.",
      },
    ],
    relatedToolUrls: [
      "/pubg-stylish-name",
      "/free-fire-stylish-name",
      "/clan-name-generator",
      "/gaming-name-generator",
      "/fancy-symbols",
    ],
  },

  "roblox-username-generator": {
    slug: "roblox-username-generator",
    url: "/roblox-username-generator",
    shortTitle: "Roblox Username Generator",
    seoTitle: "Roblox Username & Display Name Generator – Stylish Ideas",
    seoDescription:
      "Create stylish Roblox Display Name ideas, bio headers, and group names across 9 gaming categories with clear guidance on Roblox @username vs Display Name rules.",
    h1: "Roblox Username & Display Name Generator",
    intro:
      "Generate creative, aesthetic, and pro-style Roblox Display Names, profile bio text, and group titles across 9 gaming categories—with honest Roblox naming rules.",
    inputPlaceholder: "Enter a Roblox name idea (e.g. Pixel, Nova)...",
    defaultCategory: "cool",
    defaultCompatTarget: "android",
    ogImage: "/og/roblox-username-generator.png",
    sampleNames: ["Pixel", "Astro", "Frost"],
    howItWorks: [
      "Enter a base word or handle to generate styled variations across 9 categories—from Minimal and Short names to Cute, Royal, and Pro Player styles.",
      "Combine prefixes, suffixes, and symbols to craft unique profile bios, Roblox Group titles, and Display Name inspiration.",
    ],
    compatibilityNotes: [
      "Important Roblox rule: Official Roblox @usernames allow ONLY plain ASCII letters (A–Z, a–z), digits (0–9), and a single underscore (_), and Roblox Display Names also enforce strict character policies.",
      "Use fancy Unicode styles mainly in your Roblox About/Bio section, Group descriptions, and Discord community tags—and test any stylized Display Name against Roblox's current filter before saving.",
    ],
    faqs: [
      {
        question: "Can I use fancy Unicode fonts in my Roblox @username?",
        answer:
          "No. Roblox @usernames only allow plain English letters, numbers, and one underscore (3–20 characters). Use fancy Unicode text in your Roblox About bio, Group descriptions, or social links instead.",
      },
      {
        question: "Does Roblox allow symbols in Display Names?",
        answer:
          "Roblox restricts Display Names primarily to letters, numbers, and underscores and updates its character filter regularly. Stick to clean plain-text names for official handles and use Unicode styles for bios and group headers.",
      },
      {
        question: "What categories work best for Roblox profiles?",
        answer:
          "Cute Names, Minimal Names, and Cool Names create clean, friendly bio headers and group titles.",
      },
      {
        question: "Is this tool affiliated with Roblox?",
        answer:
          "No—LingoJam is an independent Unicode text utility and is not affiliated with Roblox Corporation.",
      },
    ],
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
    seoTitle: "Gaming Nickname Generator – Stylish Gamer Tags & Symbols",
    seoDescription:
      "Build creative gaming nicknames for esports, Discord, Steam, Free Fire, PUBG, and BGMI with 9 gaming categories, custom prefixes, suffixes, and symbol accents.",
    h1: "Gaming Nickname Generator – Stylish Gamer Tags",
    intro:
      "Generate hundreds of decorated gaming nicknames across 9 categories—complete with custom prefixes, suffixes, emblem symbols, Favorites, and instant one-click copy.",
    inputPlaceholder: "Type your gamer tag or nickname...",
    defaultCategory: "all",
    defaultCompatTarget: "discord",
    ogImage: "/og/gaming-name-generator.png",
    sampleNames: ["Vortex", "Kuro", "Apex"],
    howItWorks: [
      "Enter any gamer tag, filter across all 9 gaming categories (Pro Player, Cool, Attitude, Stylish, Short, Clan, Royal, Cute, Minimal), and layer prefixes, suffixes, or symbols live.",
      "Save top candidates with the heart (♡) button and test compatibility with our Compatibility Checker below.",
    ],
    compatibilityNotes: [
      "Different platforms (Steam, Discord, Valorant, Free Fire, PUBG, Roblox) enforce very different Unicode font sets and character policies.",
      "Always preview your handle inside your target launcher or game client before finalizing a rename.",
    ],
    faqs: [
      {
        question: "Which gaming platforms support Unicode nicknames best?",
        answer:
          "Discord Display Names, Steam Profile Names, and many mobile battle-royale games support common Unicode styles, whereas competitive launchers like Riot ID or Roblox @usernames restrict special symbols.",
      },
      {
        question: "How do I create a custom prefix + suffix combination?",
        answer:
          "Pick any Prefix, Center Symbol, and Suffix from the controls right below the input bar—every generated card updates immediately.",
      },
      {
        question: "Can I shuffle for fresh gaming nickname ideas?",
        answer:
          "Yes—click 'Shuffle order' or switch between the 9 categories to explore different styles instantly.",
      },
      {
        question: "Does it preserve Urdu or Arabic gamer names?",
        answer:
          "Yes—non-Latin characters stay intact while decorative wings, crowns, brackets, and symbols frame your name cleanly.",
      },
    ],
    relatedToolUrls: [
      "/free-fire-stylish-name",
      "/pubg-stylish-name",
      "/bgmi-stylish-name",
      "/clan-name-generator",
      "/discord-fonts",
    ],
  },

  "clan-name-generator": {
    slug: "clan-name-generator",
    url: "/clan-name-generator",
    shortTitle: "Clan Name Generator",
    seoTitle: "Clan Name Generator – Stylish Guild Tags, Brackets & Squad Names",
    seoDescription:
      "Design memorable clan names, esports guild tags, and squad dividers with heavy brackets, crowns, wings, and clean Small Caps. Copy in one click.",
    h1: "Clan Name Generator – Guild Tags & Squad Names",
    intro:
      "Craft unified clan names, esports tags, and Discord guild headings using symmetrical brackets (【 】, 『 』), emblems (亗, ❖), and bold Unicode alphabets.",
    inputPlaceholder: "Enter your clan or squad name (e.g. Titans, Wolves)...",
    defaultCategory: "clan",
    defaultCompatTarget: "discord",
    ogImage: "/og/clan-name-generator.png",
    sampleNames: ["Titans", "Nova", "Wolves"],
    howItWorks: [
      "Type your squad or guild name to preview clean bracketed clan tags, wing emblems, bold titles, and minimal headers across 9 categories.",
      "Use the Prefix and Suffix selectors to standardize one matching clan format for every player on your roster.",
    ],
    compatibilityNotes: [
      "Short bracketed clan tags like `『TAG』` or `【TAG】` stay readable inside crowded kill feeds, leaderboards, and Discord member lists.",
      "Check your game's maximum clan-name length before sharing a stylized template with teammates.",
    ],
    faqs: [
      {
        question: "What makes a good esports or mobile clan tag?",
        answer:
          "Keep clan tags short (2–4 letters) with clean, high-contrast brackets (`『 』`, `【 】`, or `亗`) so every member's individual name still fits inside game character limits.",
      },
      {
        question: "Can I use these clan names for Discord server roles and channels?",
        answer:
          "Yes—Small Caps paired with `『 』` or `【 】` brackets are widely used for tidy Discord server categories, channels, and squad roles.",
      },
      {
        question: "Can teammates copy the exact same symbols easily?",
        answer:
          "Yes—copy any clan name with one click and share it in your squad chat so every member can swap in their own handle.",
      },
      {
        question: "Are clan emblems guaranteed in every game?",
        answer:
          "No—verify ornate script brackets like ꧁ ꧂ inside your specific game first; classic brackets `【 】` and `『 』` have wider coverage.",
      },
    ],
    relatedToolUrls: [
      "/gaming-name-generator",
      "/free-fire-stylish-name",
      "/pubg-stylish-name",
      "/bgmi-stylish-name",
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

