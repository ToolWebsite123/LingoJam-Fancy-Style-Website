"use client";

import {
  useCallback,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  Check,
  ClipboardPaste,
  Clock,
  Copy,
  Dices,
  Eraser,
  EyeOff,
  MoreHorizontal,
  PenLine,
  Share2,
  X,
} from "lucide-react";
import { ControlMenu, controlMenuItemClass } from "@/components/ControlMenu";
import {
  BOLD_IMAGE_FONTS,
  BUBBLE_IMAGE_FONTS,
  CursiveImageFonts,
  GOTHIC_IMAGE_FONTS,
  DISCORD_IMAGE_FONTS,
  INSTAGRAM_IMAGE_FONTS,
  TIKTOK_IMAGE_FONTS,
  WHATSAPP_IMAGE_FONTS,
  FACEBOOK_IMAGE_FONTS,
  X_IMAGE_FONTS,
  FREEFIRE_IMAGE_FONTS,
  PUBG_IMAGE_FONTS,
  ROBLOX_IMAGE_FONTS,
  GAMINGNICK_IMAGE_FONTS,
  CLAN_IMAGE_FONTS,
  UPSIDE_DOWN_IMAGE_FONTS,
  ZALGO_IMAGE_FONTS,
  VAPORWAVE_IMAGE_FONTS,
  MIRROR_IMAGE_FONTS,
  DECORATED_IMAGE_FONTS,
  CUSTOM_IMAGE_FONTS,
  ITALIC_IMAGE_FONTS,
  MONOSPACE_IMAGE_FONTS,
  SMALL_CAPS_IMAGE_FONTS,
  SMALL_IMAGE_FONTS,
} from "@/components/CursiveImageFonts";
import {
  GeneratorModeTabs,
  type GeneratorMode,
} from "@/components/GeneratorModeTabs";
import { FancyTextGenerator } from "@/components/FancyTextGenerator";
import { UpsideDownPanel } from "@/components/UpsideDownPanel";
import { ZalgoPanel } from "@/components/ZalgoPanel";
import { VaporwavePanel } from "@/components/VaporwavePanel";
import { MirrorPanel } from "@/components/MirrorPanel";
import { DecoratedPanel } from "@/components/DecoratedPanel";
import { FacebookPanel } from "@/components/FacebookPanel";
import { XPanel } from "@/components/XPanel";
import { getClanGame, CLAN_GAMES, type ClanGameId } from "@/lib/clan/clan";
import { getGnGame, GN_GAMES, type GnGameId } from "@/lib/gamingnick/gamingnick";
import { NameLimitChecker } from "@/components/NameLimitChecker";
import { PlatformPreview } from "@/components/PlatformPreview";
import { CURSIVE_EXAMPLE_PRESETS } from "@/lib/cursive/cursiveOptions";
import { normalizeFancyUnicodeToPlain } from "@/lib/unicode/utilities";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { shareStyleLink } from "@/lib/utils/share";
import {
  clearRecentInputs,
  getPreferencesSnapshot,
  getServerPreferencesSnapshot,
  recordRecentInput,
  subscribePreferences,
} from "@/lib/utils/preferences";
import { cn } from "@/lib/utils/cn";
import type { TextStyle } from "@/types/style";

interface CursiveToolProps {
  styleIds: readonly string[];
  toolPath: string;
  inputPlaceholder: string;
  curatedTitle: string;
  curatedFilterGroups: readonly {
    id: string;
    label: string;
    styleIds: readonly string[];
  }[];
  /** "bold"/"italic" reuse this shell with own presets/defaults/image fonts */
  variant?: "cursive" | "bold" | "italic" | "gothic" | "bubble" | "small" | "small-caps" | "monospace" | "instagram" | "discord" | "tiktok" | "whatsapp" | "facebook" | "x" | "freefire" | "pubg" | "roblox" | "gamingnick" | "clan" | "upsidedown" | "zalgo" | "vaporwave" | "mirror" | "decorated" | "custom";
}



const RANDOM_EXAMPLES = [
  "Hello Beautiful",
  "Always Dreaming",
  "With Love",
  "Est. 2026",
  "Dream Big",
  "Stay Golden",
] as const;

const INVISIBLE_CHARACTER = "ㅤ"; // Hangul Filler U+3164

/**
 * Cursive page shell — ONE unified tool card:
 * presets → tabs (Copy & Paste | Image Fonts) → one shared input + Copy All
 * → utility row. Both tabs read the same inputText state, so there is never
 * a second text box. Below: controls/filters/decoration/cards (copy tab) or
 * font controls/cards (image tab), then Platform Preview.
 */
const ITALIC_PRESETS = [
  "Quote of the day",
  "Dear Diary",
  "Emphasis",
  "Poetry",
  "Book Title",
  "Est. 2026",
] as const;

const GOTHIC_PRESETS = [
  "Dark Knight",
  "Medieval",
  "Vampire",
  "Old English",
  "Tattoo",
  "Est. 2026",
] as const;

const BUBBLE_PRESETS = [
  "Bubble Tea",
  "Cute Name",
  "Hello",
  "Kawaii",
  "Party",
  "Est. 2026",
] as const;

const SMALL_PRESETS = [
  "Hello Tiny 2026",
  "aesthetic",
  "cute bio",
  "footnote",
  "Est. 2026",
  "mini note",
] as const;

/** Cursive recipes: context presets that set text + decoration + category. */
const CURSIVE_RECIPES = [
  { id: "wedding-invite", label: "Wedding Invite", text: "Emma & Liam", decorationId: "soft-heart", groupId: "classic" },
  { id: "tattoo", label: "Tattoo", text: "Forever Yours", decorationId: "none", groupId: "bold" },
  { id: "signature", label: "Signature", text: "Olivia Rose", decorationId: "signature-line", groupId: "classic" },
  { id: "instagram-bio", label: "Instagram Bio", text: "dreamer & believer", decorationId: "sparkles", groupId: "decorated" },
  { id: "logo", label: "Logo", text: "Bloom Studio", decorationId: "flower", groupId: "bold" },
  { id: "thank-you-note", label: "Thank You Note", text: "Thank You So Much", decorationId: "hearts", groupId: "classic" },
] as const;

const SMALL_CAPS_PRESETS = [
  "Minimal Bio",
  "Design Studio",
  "Royal Name",
  "Est. 2026",
  "Chapter One",
  "Location",
] as const;

/** Small caps recipes: context presets that set text + decoration + category. */
const SMALL_CAPS_RECIPES = [
  { id: "logo", label: "Logo", text: "Bloom Studio", decorationId: "none", groupId: "classic" },
  { id: "instagram-bio", label: "Instagram Bio", text: "location · contact", decorationId: "sparkles", groupId: "classic" },
  { id: "heading", label: "Heading", text: "Chapter One", decorationId: "signature-line", groupId: "classic" },
  { id: "royal-name", label: "Royal Name", text: "King Arthur", decorationId: "crown", groupId: "framed" },
  { id: "discord-channel", label: "Discord Channel", text: "announcements", decorationId: "brackets", groupId: "decorated" },
  { id: "wedding", label: "Wedding", text: "Emma & Liam", decorationId: "soft-heart", groupId: "framed" },
] as const;

const MONOSPACE_PRESETS = [
  "dev.mode 2026",
  "Hello World",
  "Typewriter",
  "v1.0.4",
  "Hacker Name",
  "Est. 2026",
] as const;

/** Monospace recipes: context presets that set text + decoration + category. */
const MONOSPACE_RECIPES = [
  { id: "terminal", label: "Terminal", text: "user@lingojam:~$ hello", decorationId: "none", groupId: "classic" },
  { id: "code-comment", label: "Code Comment", text: "TODO: ship it", decorationId: "none", groupId: "framed" },
  { id: "typewriter", label: "Typewriter", text: "Dear Diary 2026", decorationId: "signature-line", groupId: "classic" },
  { id: "hacker-name", label: "Hacker Name", text: "Shadow Fox 07", decorationId: "brackets", groupId: "decorated" },
  { id: "discord-code", label: "Discord Code", text: "server-info", decorationId: "none", groupId: "framed" },
  { id: "retro", label: "Retro", text: "Retro Wave 84", decorationId: "retro-wave", groupId: "fullwidth" },
] as const;

const INSTAGRAM_PRESETS = [
  "Digital Creator",
  "soft heart, loud dreams",
  "Welcome to my feed",
  "dm for collabs",
  "Est. 2026",
  "new post live",
] as const;

/** Instagram recipes: context presets that set text + decoration + category. */
const INSTAGRAM_RECIPES = [
  { id: "bio-heading", label: "Bio Heading", text: "Digital Creator", decorationId: "sparkles", groupId: "script" },
  { id: "aesthetic-bio", label: "Aesthetic Bio", text: "soft heart, loud dreams", decorationId: "soft-heart", groupId: "aesthetic" },
  { id: "cute-name", label: "Cute Name", text: "hello cuties", decorationId: "flower", groupId: "cute" },
  { id: "attitude", label: "Attitude", text: "born to stand out", decorationId: "crown", groupId: "bold" },
  { id: "caption-hook", label: "Caption Hook", text: "new post live", decorationId: "hearts", groupId: "decorated" },
  { id: "minimal", label: "Minimal", text: "less, but better", decorationId: "none", groupId: "aesthetic" },
] as const;

const DISCORD_PRESETS = [
  "Shadow Fox",
  "Server Admin",
  "general chat",
  "gg only",
  "Est. 2026",
  "Night Owl",
] as const;

/** Discord recipes: context presets that set text + decoration + category. */
const DISCORD_RECIPES = [
  { id: "gaming-name", label: "Gaming Name", text: "Shadow Fox 07", decorationId: "warrior", groupId: "gaming" },
  { id: "server-admin", label: "Server Admin", text: "Server Admin", decorationId: "crown", groupId: "bold" },
  { id: "channel-name", label: "Channel Name", text: "announcements", decorationId: "brackets", groupId: "decorated" },
  { id: "cute-nickname", label: "Cute Nickname", text: "mochi chan", decorationId: "soft-heart", groupId: "cute" },
  { id: "gothic-clan", label: "Gothic Clan", text: "Dark Legion", decorationId: "none", groupId: "gothic" },
  { id: "aesthetic-bio", label: "Aesthetic Bio", text: "soft heart, loud dreams", decorationId: "sparkles", groupId: "aesthetic" },
] as const;

const TIKTOK_PRESETS = [
  "new video live",
  "daily edits",
  "soft heart loud dreams",
  "pov: it worked",
  "gg only",
  "Est. 2026",
] as const;

/** TikTok recipes: context presets that set text + decoration + category. */
const TIKTOK_RECIPES = [
  { id: "bio-heading", label: "Bio Heading", text: "daily videos", decorationId: "sparkles", groupId: "script" },
  { id: "aesthetic-bio", label: "Aesthetic Bio", text: "soft heart loud dreams", decorationId: "soft-heart", groupId: "aesthetic" },
  { id: "cute-name", label: "Cute Name", text: "hello cuties", decorationId: "flower", groupId: "cute" },
  { id: "gaming-name", label: "Gaming Name", text: "Shadow Fox 07", decorationId: "warrior", groupId: "gaming" },
  { id: "caption-hook", label: "Caption Hook", text: "new video live", decorationId: "hearts", groupId: "decorated" },
  { id: "bold-name", label: "Bold Name", text: "born to stand out", decorationId: "crown", groupId: "bold" },
] as const;

const WHATSAPP_PRESETS = [
  "Good Morning",
  "Available",
  "Family Group",
  "Alhamdulillah",
  "Busy Right Now",
  "Est. 2026",
] as const;

/** WhatsApp recipes: context presets that set text + decoration + category. */
const WHATSAPP_RECIPES = [
  { id: "profile-name", label: "Profile Name", text: "Ayesha Khan", decorationId: "soft-heart", groupId: "script" },
  { id: "about-line", label: "About Line", text: "Alhamdulillah for everything", decorationId: "sparkles", groupId: "aesthetic" },
  { id: "status-text", label: "Status Text", text: "Good Morning", decorationId: "flower", groupId: "cute" },
  { id: "group-name", label: "Group Name", text: "Family Group", decorationId: "crown", groupId: "bold" },
  { id: "birthday-wish", label: "Birthday Wish", text: "Happy Birthday", decorationId: "hearts", groupId: "decorated" },
  { id: "gothic-name", label: "Gothic Name", text: "Dark Knight", decorationId: "none", groupId: "gothic" },
] as const;

const FACEBOOK_PRESETS = [
  "Big Announcement",
  "Happy Birthday",
  "Weekend Sale Live",
  "Community Update",
  "Good Morning Friends",
  "Est. 2026",
] as const;

/** Facebook recipes: context presets that set text + decoration + category. */
const FACEBOOK_RECIPES = [
  { id: "announcement", label: "Announcement", text: "Big Announcement", decorationId: "crown", groupId: "bold" },
  { id: "birthday-post", label: "Birthday Post", text: "Happy Birthday", decorationId: "hearts", groupId: "script" },
  { id: "sale-post", label: "Sale Post", text: "Weekend Sale Live", decorationId: "sparkles", groupId: "decorated" },
  { id: "group-name", label: "Group Name", text: "Fancy Text Lovers", decorationId: "brackets", groupId: "bold" },
  { id: "cute-bio", label: "Cute Bio", text: "soft heart, loud dreams", decorationId: "flower", groupId: "cute" },
  { id: "gothic-name", label: "Gothic Name", text: "Dark Knight", decorationId: "none", groupId: "gothic" },
] as const;

const X_PRESETS = [
  "Building in Public",
  "Thread: 5 Lessons",
  "Design & Code",
  "Ship It Daily",
  "Hot Take",
  "Est. 2026",
] as const;

/** X recipes: context presets that set text + decoration + category. */
const X_RECIPES = [
  { id: "thread-hook", label: "Thread Hook", text: "5 lessons from building in public", decorationId: "none", groupId: "bold" },
  { id: "display-name", label: "Display Name", text: "Alex Builds", decorationId: "sparkles", groupId: "aesthetic" },
  { id: "bio-line", label: "Bio Line", text: "designer & developer", decorationId: "none", groupId: "aesthetic" },
  { id: "announcement", label: "Announcement", text: "We just shipped v2", decorationId: "crown", groupId: "bold" },
  { id: "gothic-name", label: "Gothic Name", text: "Dark Knight", decorationId: "none", groupId: "gothic" },
  { id: "cute-name", label: "Cute Name", text: "hello cuties", decorationId: "flower", groupId: "cute" },
] as const;

const FREEFIRE_PRESETS = [
  "Shadow",
  "Headshot King",
  "Raistar",
  "Sniper",
  "Legend",
  "Booyah",
] as const;

/** Free Fire recipes: context presets that set text + decoration + category. */
const FREEFIRE_RECIPES = [
  { id: "pro-name", label: "Pro Name", text: "Shadow", decorationId: "warrior", groupId: "pro" },
  { id: "gothic-clan", label: "Gothic Clan", text: "Dark Legion", decorationId: "none", groupId: "gothic" },
  { id: "cute-name", label: "Cute Name", text: "Mochi", decorationId: "soft-heart", groupId: "cute" },
  { id: "guild-name", label: "Guild Name", text: "Legends", decorationId: "crown", groupId: "framed" },
  { id: "aesthetic-name", label: "Aesthetic Name", text: "soft killer", decorationId: "sparkles", groupId: "aesthetic" },
  { id: "bold-name", label: "Bold Name", text: "HEADSHOT", decorationId: "none", groupId: "bold" },
] as const;

const PUBG_PRESETS = [
  "Shadow OP",
  "Headshot",
  "Sniper OP",
  "Viper",
  "Legend",
  "Chicken Dinner",
] as const;

/** PUBG/BGMI recipes: context presets that set text + decoration + category. */
const PUBG_RECIPES = [
  { id: "pro-name", label: "Pro Name", text: "Shadow OP", decorationId: "warrior", groupId: "pro" },
  { id: "clan-name", label: "Clan Name", text: "Legends", decorationId: "crown", groupId: "framed" },
  { id: "gothic-clan", label: "Gothic Clan", text: "Dark Legion", decorationId: "none", groupId: "gothic" },
  { id: "cute-name", label: "Cute Name", text: "Mochi", decorationId: "soft-heart", groupId: "cute" },
  { id: "aesthetic-name", label: "Aesthetic Name", text: "soft killer", decorationId: "sparkles", groupId: "aesthetic" },
  { id: "bold-name", label: "Bold Name", text: "HEADSHOT", decorationId: "none", groupId: "bold" },
] as const;

const ROBLOX_PRESETS = [
  "Shadow Blox",
  "Pixel Queen",
  "Bloxburg Star",
  "Obby Master",
  "Cute Avatar",
  "Est. 2026",
] as const;

/** Roblox recipes: context presets that set text + decoration + category. */
const ROBLOX_RECIPES = [
  { id: "display-name", label: "Display Name", text: "Shadow Blox", decorationId: "warrior", groupId: "pro" },
  { id: "cute-avatar", label: "Cute Avatar", text: "Mochi", decorationId: "soft-heart", groupId: "cute" },
  { id: "gothic-name", label: "Gothic Name", text: "Dark Raven", decorationId: "none", groupId: "gothic" },
  { id: "group-name", label: "Group Name", text: "Blox Legends", decorationId: "crown", groupId: "framed" },
  { id: "aesthetic-bio", label: "Aesthetic Bio", text: "soft heart loud dreams", decorationId: "sparkles", groupId: "aesthetic" },
  { id: "bold-name", label: "Bold Name", text: "OBBY KING", decorationId: "none", groupId: "bold" },
] as const;

const GAMINGNICK_PRESETS = [
  "Shadow Wolf",
  "Viper OP",
  "Dark Knight",
  "Mochi",
  "Sniper Queen",
  "Legend",
] as const;

/** Gaming nickname recipes: context presets that set text + decoration + category. */
const GAMINGNICK_RECIPES = [
  { id: "pro-name", label: "Pro Name", text: "Shadow Wolf", decorationId: "warrior", groupId: "pro" },
  { id: "clan-name", label: "Clan Name", text: "Dark Legion", decorationId: "crown", groupId: "framed" },
  { id: "gothic-name", label: "Gothic Name", text: "Dark Raven", decorationId: "none", groupId: "gothic" },
  { id: "cute-name", label: "Cute Name", text: "Mochi", decorationId: "soft-heart", groupId: "cute" },
  { id: "aesthetic-name", label: "Aesthetic Name", text: "soft killer", decorationId: "sparkles", groupId: "aesthetic" },
  { id: "bold-name", label: "Bold Name", text: "HEADSHOT", decorationId: "none", groupId: "bold" },
] as const;

const CLAN_PRESETS = [
  "Shadow Wolves",
  "Dark Legion",
  "Royal Empire",
  "Mochi Club",
  "Alpha Squad",
  "Est. 2026",
] as const;

/** Clan recipes: context presets that set text + decoration + category. */
const CLAN_RECIPES = [
  { id: "elite-clan", label: "Elite Clan", text: "Shadow Wolves", decorationId: "warrior", groupId: "pro" },
  { id: "gothic-clan", label: "Gothic Clan", text: "Dark Legion", decorationId: "none", groupId: "gothic" },
  { id: "royal-clan", label: "Royal Clan", text: "Royal Empire", decorationId: "crown", groupId: "framed" },
  { id: "cute-clan", label: "Cute Clan", text: "Mochi Club", decorationId: "soft-heart", groupId: "cute" },
  { id: "aesthetic-clan", label: "Aesthetic Clan", text: "soft killers", decorationId: "sparkles", groupId: "aesthetic" },
  { id: "bold-clan", label: "Bold Clan", text: "HEADSHOT SQUAD", decorationId: "none", groupId: "bold" },
] as const;

const UPSIDE_PRESETS = [
  "Hello World 123",
  "Plot Twist?",
  "Turn Me Over",
  "Good Morning",
  "Secret Message",
  "Est. 2026",
] as const;

/** Upside down recipes: context presets that set text + decoration + category. */
const UPSIDE_RECIPES = [
  { id: "joke-comment", label: "Joke Comment", text: "Plot Twist?", decorationId: "none", groupId: "true-flip" },
  { id: "secret-message", label: "Secret Message", text: "Meet me at 9", decorationId: "none", groupId: "backwards" },
  { id: "mirror-name", label: "Mirror Name", text: "Shadow Fox", decorationId: "brackets", groupId: "mirror" },
  { id: "cute-bio", label: "Cute Bio", text: "hello cuties", decorationId: "soft-heart", groupId: "decorated" },
  { id: "framed-name", label: "Framed Name", text: "Dark Knight", decorationId: "crown", groupId: "framed" },
  { id: "fancy-flip", label: "Fancy Flip", text: "Stay Weird", decorationId: "sparkles", groupId: "fancy-flip" },
] as const;

const ZALGO_PRESETS = [
  "Glitch Text 123",
  "System Error",
  "Beware",
  "He Comes",
  "Dark Mode",
  "Est. 2026",
] as const;

/** Zalgo recipes: context presets that set text + decoration + category. */
const ZALGO_RECIPES = [
  { id: "creepy-name", label: "Creepy Name", text: "Shadow Fox", decorationId: "none", groupId: "light" },
  { id: "horror-post", label: "Horror Post", text: "He Comes", decorationId: "warrior", groupId: "heavy" },
  { id: "creeping-caption", label: "Creeping Caption", text: "it is getting closer", decorationId: "none", groupId: "creeping" },
  { id: "cursed-bio", label: "Cursed Bio", text: "Dark Raven", decorationId: "none", groupId: "cursed" },
  { id: "meme-glitch", label: "Meme Glitch", text: "System Error 404", decorationId: "sparkles", groupId: "decorated" },
  { id: "framed-name", label: "Framed Name", text: "Void King", decorationId: "warrior", groupId: "framed" },
] as const;

const VAPORWAVE_PRESETS = [
  "Aesthetic Dream 123",
  "Midnight Drive",
  "Lo-Fi 1995",
  "Neon Paradise",
  "Sunset City",
  "Est. 1984",
] as const;

/** Vaporwave recipes: context presets that set text + decoration + category. */
const VAPORWAVE_RECIPES = [
  { id: "playlist-title", label: "Playlist Title", text: "Midnight Drive", decorationId: "none", groupId: "fullwidth" },
  { id: "aesthetic-bio", label: "Aesthetic Bio", text: "soft dreams", decorationId: "sparkles", groupId: "spaced" },
  { id: "japanese-name", label: "Japanese Name", text: "Neon Girl", decorationId: "none", groupId: "japanese" },
  { id: "cute-aesthetic", label: "Cute Aesthetic", text: "mochi club", decorationId: "soft-heart", groupId: "aesthetic" },
  { id: "retro-post", label: "Retro Post", text: "Sunset City 84", decorationId: "none", groupId: "decorated" },
  { id: "framed-header", label: "Framed Header", text: "Paradise Hotel", decorationId: "brackets", groupId: "framed" },
] as const;

const MIRROR_PRESETS = [
  "Mirror Text 123",
  "AMBULANCE",
  "Race Car",
  "Never Odd Or Even",
  "Hello World",
  "Est. 2026",
] as const;

/** Mirror recipes: context presets that set text + decoration + category. */
const MIRROR_RECIPES = [
  { id: "ambulance", label: "Ambulance", text: "AMBULANCE", decorationId: "none", groupId: "mirror" },
  { id: "riddle", label: "Riddle Answer", text: "Secret Code", decorationId: "none", groupId: "backwards" },
  { id: "word-game", label: "Word Game", text: "Never Odd Or Even", decorationId: "none", groupId: "word" },
  { id: "poem-lines", label: "Poem Lines", text: "Roses are red", decorationId: "none", groupId: "line" },
  { id: "story-flip", label: "Story Flip", text: "The End. Once upon a time", decorationId: "none", groupId: "sentence" },
  { id: "cute-mirror", label: "Cute Mirror", text: "Mirror Girl", decorationId: "sparkles", groupId: "decorated" },
] as const;

const DECORATED_PRESETS = [
  "Decorated Text",
  "Welcome",
  "VIP Member",
  "Shadow Fox",
  "Good Morning",
  "Est. 2026",
] as const;

/** Decorated recipes: context presets that set text + decoration + category. */
const DECORATED_RECIPES = [
  { id: "royal-name", label: "Royal Name", text: "Shadow King", decorationId: "none", groupId: "royal" },
  { id: "cute-bio", label: "Cute Bio", text: "hello cuties", decorationId: "none", groupId: "cute" },
  { id: "dark-name", label: "Dark Name", text: "Dark Raven", decorationId: "none", groupId: "dark" },
  { id: "gaming-name", label: "Gaming Name", text: "Shadow OP", decorationId: "none", groupId: "gaming" },
  { id: "aesthetic-bio", label: "Aesthetic Bio", text: "soft dreams", decorationId: "none", groupId: "aesthetic" },
  { id: "channel-header", label: "Channel Header", text: "Announcements", decorationId: "none", groupId: "framed" },
] as const;

const CUSTOM_PRESETS = [
  "Player One",
  "Dream Big",
  "Est. 2026",
  "Shadow Fox",
  "Hello Beautiful",
  "Nova",
] as const;

/** Custom recipes: old builder recipes as text + decoration + category. */
const CUSTOM_RECIPES = [
  { id: "royal", label: "Royal", text: "King Arthur", decorationId: "crown", groupId: "framed" },
  { id: "gaming", label: "Gaming", text: "Shadow Fox 07", decorationId: "warrior", groupId: "framed" },
  { id: "aesthetic", label: "Aesthetic", text: "dreamer", decorationId: "soft-heart", groupId: "spaced" },
  { id: "hacker", label: "Hacker", text: "root access", decorationId: "brackets", groupId: "alphabets" },
  { id: "cute", label: "Cute", text: "Bubble Tea", decorationId: "cute-heart", groupId: "symbols" },
  { id: "minimal", label: "Minimal", text: "Design Studio", decorationId: "signature-line", groupId: "spaced" },
] as const;

const BOLD_PRESETS = [
  "Breaking News",
  "Important",
  "Sale 50% Off",
  "New Video",
  "Read This",
  "Est. 2026",
] as const;

export function CursiveTool({
  styleIds,
  toolPath,
  inputPlaceholder,
  curatedTitle,
  curatedFilterGroups,
  variant = "cursive",
}: CursiveToolProps) {
  const isBold = variant === "bold";
  const isItalic = variant === "italic";
  const isGothic = variant === "gothic";
  const isBubble = variant === "bubble";
  const isSmall = variant === "small";
  const isSmallCaps = variant === "small-caps";
  const isMonospace = variant === "monospace";
  const isInstagram = variant === "instagram";
  const isDiscord = variant === "discord";
  const isTikTok = variant === "tiktok";
  const isWhatsApp = variant === "whatsapp";
  const isFacebook = variant === "facebook";
  const isX = variant === "x";
  const isFreeFire = variant === "freefire";
  const isPubg = variant === "pubg";
  const isRoblox = variant === "roblox";
  const isGamingNick = variant === "gamingnick";
  const isClan = variant === "clan";
  const isUpside = variant === "upsidedown";
  const isZalgo = variant === "zalgo";
  const isVaporwave = variant === "vaporwave";
  const isMirror = variant === "mirror";
  const isDecorated = variant === "decorated";
  const isCustom = variant === "custom";
  const [clanGameId, setClanGameId] = useState<ClanGameId>("free-fire-guild");
  const clanGame = getClanGame(clanGameId);
  const [gnGameId, setGnGameId] = useState<GnGameId>("free-fire");
  const gnGame = getGnGame(gnGameId);
  const prefix = variant;
  const presets = isCustom
    ? CUSTOM_PRESETS
    : isDecorated
    ? DECORATED_PRESETS
    : isMirror
    ? MIRROR_PRESETS
    : isVaporwave
    ? VAPORWAVE_PRESETS
    : isZalgo
    ? ZALGO_PRESETS
    : isUpside
    ? UPSIDE_PRESETS
    : isBold
    ? BOLD_PRESETS
    : isItalic
      ? ITALIC_PRESETS
      : isGothic
        ? GOTHIC_PRESETS
        : isBubble
          ? BUBBLE_PRESETS
          : isSmall
            ? SMALL_PRESETS
            : isSmallCaps
              ? SMALL_CAPS_PRESETS
              : isMonospace
                ? MONOSPACE_PRESETS
                : isInstagram
                  ? INSTAGRAM_PRESETS
                  : isDiscord
                    ? DISCORD_PRESETS
                    : isTikTok
                      ? TIKTOK_PRESETS
                      : isWhatsApp
                        ? WHATSAPP_PRESETS
                        : isFacebook
                          ? FACEBOOK_PRESETS
                          : isX
                            ? X_PRESETS
                            : isClan
                              ? CLAN_PRESETS
                            : isGamingNick
                              ? GAMINGNICK_PRESETS
                            : isRoblox
                              ? ROBLOX_PRESETS
                              : isPubg
                                ? PUBG_PRESETS
                              : isFreeFire
                                ? FREEFIRE_PRESETS
                              : CURSIVE_EXAMPLE_PRESETS;
  const [inputText, setInputText] = useState<string>(
    isBold ? "Make It Bold" : isItalic ? "Stay Curious" : isGothic ? "Dark Knight" : isBubble ? "Bubble Tea" : isSmall ? "Hello Tiny 2026" : isSmallCaps ? "Minimal Bio" : isMonospace ? "dev.mode 2026" : isInstagram ? "Digital Creator" : isDiscord ? "Shadow Fox" : isTikTok ? "new video live" : isWhatsApp ? "Good Morning" : isFacebook ? "Big Announcement" : isX ? "Building in Public" : isCustom ? "Player One" : isDecorated ? "Decorated Text" : isMirror ? "Mirror Text 123" : isVaporwave ? "Aesthetic Dream 123" : isZalgo ? "Glitch Text 123" : isUpside ? "Hello World 123" : isClan ? "Shadow Wolves" : isGamingNick ? "Shadow Wolf" : isRoblox ? "Shadow Blox" : isPubg ? "Shadow OP" : isFreeFire ? "Shadow" : "Hello Beautiful",
  );
  const [previewStyleId, setPreviewStyleId] = useState<string>(
    isBold ? "bold" : isItalic ? "italic" : isGothic ? "bold-fraktur" : isBubble ? "bubble" : isSmall ? "superscript" : isSmallCaps ? "small-text" : isMonospace ? "monospace" : isInstagram ? "bold-script" : isDiscord ? "bold-sans" : isTikTok ? "bold-sans" : isWhatsApp ? "bold-script" : isFacebook ? "bold-sans" : isX ? "bold-sans" : isCustom ? "custom-framed-bold-script" : isDecorated ? "decor-royal-wings" : isMirror ? "mirror-text" : isVaporwave ? "vapor-spaced-1" : isZalgo ? "zalgo-light-pair" : isUpside ? "flip-safe" : isPubg || isFreeFire || isRoblox || isGamingNick || isClan ? "bold-sans" : "bold-script",
  );
  const [tab, setTab] = useState<GeneratorMode>("copy");
  const [activeRecipeId, setActiveRecipeId] = useState<string | null>(null);
  const [recipeSignal, setRecipeSignal] = useState<{
    decorationId: string;
    groupId: string;
    nonce: number;
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyAllRef = useRef<{ getter: () => string; disabled: boolean }>({
    getter: () => "",
    disabled: true,
  });
  const [copyAllDisabled, setCopyAllDisabled] = useState<boolean>(
    () => inputText.trim().length === 0,
  );
  const { recentInputs } = useSyncExternalStore(
    subscribePreferences,
    getPreferencesSnapshot,
    getServerPreferencesSnapshot,
  );

  const showFeedback = useCallback((message: string) => {
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    setFeedback(message);
    feedbackTimerRef.current = setTimeout(() => setFeedback(null), 2200);
  }, []);

  const handleStyleCardClick = useCallback((style: TextStyle) => {
    setPreviewStyleId(style.id);
  }, []);

  const handleCopyAllRegister = useCallback(
    (getter: () => string, disabled: boolean) => {
      copyAllRef.current = { getter, disabled };
      setCopyAllDisabled(disabled);
    },
    [],
  );

  const handleCopyAll = useCallback(async () => {
    const payload = copyAllRef.current.getter();
    if (!payload) {
      return;
    }
    const result = await copyTextToClipboard(payload);
    if (result.ok && inputText.trim().length > 0) {
      recordRecentInput(inputText);
    }
    showFeedback(result.ok ? "Copied all ✓" : "Copy blocked in this browser");
  }, [showFeedback, inputText]);

  // Share button next to Copy All (Part B item 2, curated pages): shares
  // <toolPath>?text=...&style=<selected style> via Web Share on mobile,
  // clipboard copy elsewhere.
  const handleShare = useCallback(async () => {
    const result = await shareStyleLink({
      toolPath,
      inputText,
      styleId: previewStyleId,
    });
    if (result === "copied") {
      showFeedback("Share link copied ✓");
    } else if (result === "blocked") {
      showFeedback("Copy blocked — copy URL manually");
    }
  }, [toolPath, inputText, previewStyleId, showFeedback]);

  const handlePaste = useCallback(async () => {
    try {
      const pasted = await navigator.clipboard.readText();
      if (pasted) {
        setInputText(pasted.slice(0, 1000));
        showFeedback("Pasted ✓");
      } else {
        showFeedback("Clipboard is empty");
      }
    } catch {
      showFeedback("Paste blocked — press Ctrl+V in the box");
    }
  }, [showFeedback]);

  const handleRandom = useCallback(() => {
    const pool = isCustom ? CUSTOM_PRESETS : isDecorated ? DECORATED_PRESETS : isMirror ? MIRROR_PRESETS : isVaporwave ? VAPORWAVE_PRESETS : isZalgo ? ZALGO_PRESETS : isUpside ? UPSIDE_PRESETS : isClan ? CLAN_PRESETS : isGamingNick ? GAMINGNICK_PRESETS : isRoblox ? ROBLOX_PRESETS : isBold ? BOLD_PRESETS : isItalic ? ITALIC_PRESETS : isGothic ? GOTHIC_PRESETS : isBubble ? BUBBLE_PRESETS : isSmall ? SMALL_PRESETS : isSmallCaps ? SMALL_CAPS_PRESETS : isMonospace ? MONOSPACE_PRESETS : isInstagram ? INSTAGRAM_PRESETS : isDiscord ? DISCORD_PRESETS : isTikTok ? TIKTOK_PRESETS : isWhatsApp ? WHATSAPP_PRESETS : isFacebook ? FACEBOOK_PRESETS : isX ? X_PRESETS : isPubg ? PUBG_PRESETS : isFreeFire ? FREEFIRE_PRESETS : RANDOM_EXAMPLES;
    const candidates = pool.filter((item) => item !== inputText);
    const picked =
      candidates[Math.floor(Math.random() * candidates.length)] ??
      pool[0];
    setInputText(picked);
  }, [inputText, isBold, isItalic, isGothic, isBubble, isSmall, isSmallCaps, isMonospace, isInstagram, isDiscord, isTikTok, isWhatsApp, isFacebook, isX, isFreeFire, isPubg, isRoblox, isGamingNick, isClan, isUpside, isZalgo, isVaporwave, isMirror, isDecorated, isCustom]);

  const handleCopyInvisible = useCallback(async () => {
    const result = await copyTextToClipboard(INVISIBLE_CHARACTER);
    showFeedback(
      result.ok
        ? "Invisible space copied — paste it between name words ✓"
        : "Copy blocked in this browser",
    );
  }, [showFeedback]);

  const handlePlainText = useCallback(() => {
    // Reverse-map styled letters/digits (incl. enclosed bubble forms
    // and whole numbers like ⑩) back to plain text.
    setInputText((prev) => normalizeFancyUnicodeToPlain(prev));
    showFeedback("Converted to plain text ✓");
  }, [showFeedback]);

  // TRY presets + RECIPES chips. Desktop/tablet: top of the tool card
  // (original order). Mobile: rendered again below the style-search
  // toolbar via belowToolbarSlot, so search comes before the chips.
  // `suffix` keeps data-testids unique between the two copies; the
  // hidden copy is display:none, so it leaves the a11y tree.
  const renderTryRecipes = (suffix: string) => (
    <>
          <div
            className="tabs-scroll-hidden -mx-1 flex items-center gap-1 overflow-x-auto px-1 py-0.5 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:py-0"
            aria-label="Example phrases"
          >
            <span className="shrink-0 text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
              Try:
            </span>
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                data-testid={`${prefix}-preset-${preset.toLowerCase().replace(/[^a-z0-9]+/g, "-")}${suffix}`}
                onClick={() => setInputText(preset)}
                className={cn(
                  "inline-flex h-8 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full border px-2.5 text-[13px] leading-none font-semibold transition-colors duration-150",
                  inputText === preset
                    ? "border-transparent bg-[#800F3A] hover:bg-[#52001F] text-white shadow"
                    : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary",
                )}
              >
                {preset}
              </button>
            ))}
          </div>

          {variant === "cursive" || variant === "small-caps" || variant === "monospace" || variant === "instagram" || variant === "discord" || variant === "tiktok" || variant === "whatsapp" || variant === "facebook" || variant === "x" || variant === "freefire" || variant === "pubg" || variant === "roblox" || variant === "gamingnick" || variant === "clan" || variant === "upsidedown" || variant === "zalgo" || variant === "vaporwave" || variant === "mirror" || variant === "decorated" || variant === "custom" ? (
            <div
              className="tabs-scroll-hidden -mx-1 mt-1.5 flex items-center gap-1 overflow-x-auto px-1 py-0.5 sm:mx-0 sm:mt-2 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:py-0"
              aria-label={`${variant} recipes`}
              data-testid={`${prefix}-recipes${suffix}`}
            >
              <span className="shrink-0 text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
                Recipes:
              </span>
              {(isCustom ? CUSTOM_RECIPES : isDecorated ? DECORATED_RECIPES : isMirror ? MIRROR_RECIPES : isVaporwave ? VAPORWAVE_RECIPES : isZalgo ? ZALGO_RECIPES : isUpside ? UPSIDE_RECIPES : isClan ? CLAN_RECIPES : isGamingNick ? GAMINGNICK_RECIPES : isRoblox ? ROBLOX_RECIPES : isPubg ? PUBG_RECIPES : isFreeFire ? FREEFIRE_RECIPES : isX ? X_RECIPES : isFacebook ? FACEBOOK_RECIPES : isWhatsApp ? WHATSAPP_RECIPES : isTikTok ? TIKTOK_RECIPES : isDiscord ? DISCORD_RECIPES : isInstagram ? INSTAGRAM_RECIPES : isMonospace ? MONOSPACE_RECIPES : isSmallCaps ? SMALL_CAPS_RECIPES : CURSIVE_RECIPES).map((recipe) => (
                <button
                  key={recipe.id}
                  type="button"
                  data-testid={`${prefix}-recipe-${recipe.id}${suffix}`}
                  aria-pressed={activeRecipeId === recipe.id}
                  onClick={() => {
                    setInputText(recipe.text);
                    setActiveRecipeId(recipe.id);
                    setTab("copy");
                    setRecipeSignal({
                      decorationId: recipe.decorationId,
                      groupId: recipe.groupId,
                      nonce: Date.now(),
                    });
                  }}
                  className={cn(
                    "inline-flex h-8 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full border px-2.5 text-[13px] leading-none font-semibold transition-colors duration-150",
                    activeRecipeId === recipe.id
                      ? "border-transparent bg-[#800F3A] hover:bg-[#52001F] text-white shadow"
                      : "border-dashed border-brand-primary/40 bg-[#FFF8FB] text-brand-primary hover:border-brand-primary",
                  )}
                >
                  {recipe.label}
                </button>
              ))}
            </div>
          ) : null}
    </>
  );

  return (
    <>
      {/* Unified tool card: presets, tabs, one shared input, utilities */}
      <div id="tool" className="mx-auto max-w-[1200px] scroll-mt-24 px-4 pt-5 sm:px-6">
        <div
          data-testid={`${prefix}-tool-card`}
          className="rounded-3xl border border-border-subtle bg-bg-card p-4 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:p-5"
        >
          <div className="hidden sm:block">{renderTryRecipes("")}</div>

          <div className="sm:mt-3">
            <GeneratorModeTabs
              mode={tab}
              onModeChange={setTab}
              testIdPrefix={prefix}
              ariaLabel={`${variant[0]!.toUpperCase()}${variant.slice(1)} generator mode`}
            />
          </div>

          {/* One shared input for both tabs */}
          <div className="mt-4 flex min-w-0 flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3">
            <div className="relative flex min-w-0 flex-1 basis-full items-center rounded-2xl border-2 border-brand-primary/60 sm:basis-auto bg-bg-main transition-all duration-150 focus-within:border-brand-primary focus-within:shadow-[0_0_0_3px_rgba(217,70,120,0.12)]">
              <span
                aria-hidden="true"
                className="ml-2.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white min-[480px]:flex sm:ml-3"
              >
                <PenLine className="h-4 w-4" aria-hidden="true" />
              </span>
              <label htmlFor={`${prefix}-shared-input`} className="sr-only">
                Type your text
              </label>
              <input
                id={`${prefix}-shared-input`}
                data-testid={`${prefix}-shared-input`}
                type="text"
                value={inputText}
                maxLength={1000}
                onChange={(event) => setInputText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && inputText.trim().length > 0) {
                    recordRecentInput(inputText);
                  }
                }}
                placeholder={inputPlaceholder}
                className="min-h-12 min-w-0 flex-1 bg-transparent px-3 text-base text-text-main outline-none"
              />
              {inputText ? (
                <button
                  type="button"
                  aria-label="Clear text"
                  data-testid={`${prefix}-clear-input`}
                  onClick={() => setInputText("")}
                  className="mr-0.5 inline-flex h-8 w-8 shrink-0 sm:mr-1 cursor-pointer items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-bg-subtle hover:text-brand-primary"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => void handlePaste()}
                aria-label="Paste from clipboard"
                title="Paste"
                data-testid={`${prefix}-paste`}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer sm:h-9 sm:w-9 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-[#f5f5f5] hover:text-brand-primary dark:hover:bg-white/5"
              >
                <ClipboardPaste className="h-4 w-4" aria-hidden="true" />
              </button>
              <ControlMenu
                testId={`${prefix}-recent-menu`}
                ariaLabel="Recent texts"
                buttonClassName="inline-flex h-8 w-8 cursor-pointer sm:h-9 sm:w-9 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-[#f5f5f5] hover:text-brand-primary dark:hover:bg-white/5"
                label={<Clock className="h-4 w-4" aria-hidden="true" />}
              >
                {(close) => (
                  <div data-testid="recent-history-bar">
                    {recentInputs.length > 0 ? (
                      <>
                        {recentInputs.slice(0, 5).map((entry, idx) => (
                          <button
                            key={`${entry}-${idx}`}
                            type="button"
                            role="menuitem"
                            data-testid={`recent-history-item-${idx}`}
                            onClick={() => {
                              setInputText(entry);
                              close();
                            }}
                            className={controlMenuItemClass}
                          >
                            <Clock className="menu-icon" aria-hidden="true" />
                            <span className="min-w-0 truncate">{entry}</span>
                          </button>
                        ))}
                        <button
                          type="button"
                          role="menuitem"
                          data-testid="clear-recent-history"
                          onClick={() => {
                            clearRecentInputs();
                            close();
                          }}
                          className="menu-item menu-muted"
                        >
                          Clear
                        </button>
                      </>
                    ) : (
                      <p className="menu-muted px-3 py-2 text-sm">
                        No recent texts yet
                      </p>
                    )}
                  </div>
                )}
              </ControlMenu>
              <ControlMenu
                testId={`${prefix}-more-menu`}
                ariaLabel="More input actions"
                buttonClassName="inline-flex h-8 w-8 cursor-pointer sm:h-9 sm:w-9 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-[#f5f5f5] hover:text-brand-primary dark:hover:bg-white/5"
                label={<MoreHorizontal className="h-4 w-4" aria-hidden="true" />}
              >
                {(close) => (
                  <>
                    <button
                      type="button"
                      role="menuitem"
                      data-testid={`${prefix}-random`}
                      onClick={() => {
                        handleRandom();
                        close();
                      }}
                      className={controlMenuItemClass}
                    >
                      <Dices className="menu-icon" aria-hidden="true" />
                      Random example
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      data-testid={`${prefix}-copy-invisible`}
                      title="Copies the invisible Hangul filler character gamers use as a space in names"
                      onClick={() => {
                        void handleCopyInvisible();
                        close();
                      }}
                      className={controlMenuItemClass}
                    >
                      <EyeOff className="menu-icon" aria-hidden="true" />
                      Copy invisible space (gaming name)
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      data-testid={`${prefix}-plain-text`}
                      title="Convert fancy Unicode text in the box back to normal plain text"
                      onClick={() => {
                        handlePlainText();
                        close();
                      }}
                      className={controlMenuItemClass}
                    >
                      <Eraser className="menu-icon" aria-hidden="true" />
                      Fancy → Plain text
                    </button>
                  </>
                )}
              </ControlMenu>
              <span className="mr-3 hidden shrink-0 text-xs font-medium text-text-secondary tabular-nums min-[480px]:block">
                {inputText.length} / 1,000
              </span>
            </div>
            {tab === "copy" ? (
              <>
                <button
                  type="button"
                  data-testid={`${prefix}-copy-all`}
                  disabled={copyAllDisabled}
                  onClick={() => void handleCopyAll()}
                  className="inline-flex min-h-12 min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#800F3A] hover:bg-[#52001F] px-3 text-sm font-bold whitespace-nowrap text-white shadow transition-transform hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:px-5"
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copy All
                </button>
                <button
                  type="button"
                  data-testid={`${prefix}-share-button`}
                  disabled={copyAllDisabled}
                  onClick={() => void handleShare()}
                  aria-label="Share"
                  title="Share"
                  className="inline-flex min-h-12 min-w-[52px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-4 text-sm font-bold whitespace-nowrap text-brand-primary transition-colors hover:border-brand-primary/50 hover:bg-bg-subtle disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-0 sm:px-5"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Share</span>
                </button>
              </>
            ) : null}
          </div>

          {/* Compact name-limit line (same as Fancy page, under the input) */}
          <NameLimitChecker text={inputText} compact defaultPlatform={variant === "instagram" ? "instagram-bio" : variant === "discord" ? "discord" : variant === "tiktok" ? "tiktok-nickname" : variant === "whatsapp" ? "whatsapp" : variant === "facebook" ? "facebook-bio" : variant === "x" ? "x-bio" : isRoblox ? "roblox-display" : isPubg ? "pubg-bgmi" : "free-fire"} />
        </div>
      </div>

      {tab === "copy" ? (
        <>
          {isGamingNick ? (
            <div className="mx-auto max-w-[1200px] px-4 pt-4 sm:px-6">
              <div
                data-testid="gn-game-selector"
                role="tablist"
                aria-label="Your game — card badges judge against this budget"
                className="flex flex-wrap items-center justify-center gap-1.5 rounded-3xl border border-border-subtle bg-bg-card px-4 py-3 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)]"
              >
                <span className="shrink-0 text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">
                  Your game:
                </span>
                {GN_GAMES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    role="tab"
                    aria-selected={gnGameId === g.id}
                    data-testid={`gn-game-${g.id}`}
                    onClick={() => setGnGameId(g.id)}
                    className={cn(
                      "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition-all",
                      gnGameId === g.id
                        ? "border-transparent bg-[#800F3A] hover:bg-[#52001F] text-white shadow"
                        : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary",
                    )}
                  >
                    {g.label} /{g.limit}
                  </button>
                ))}
                <span data-testid="gn-game-note" className="w-full text-center text-[11px] text-text-secondary">
                  Every card badge + the fits filter now judge against {gnGame.label} /{gnGame.limit} (budget unverified in-game — counters show visible + UTF-16).
                </span>
              </div>
            </div>
          ) : null}
          {isClan ? (
            <div className="mx-auto max-w-[1200px] px-4 pt-4 sm:px-6">
              <div data-testid="clan-game-selector" role="tablist" aria-label="Your clan game — card badges judge against this budget"
                className="flex flex-wrap items-center justify-center gap-1.5 rounded-3xl border border-border-subtle bg-bg-card px-4 py-3 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)]">
                <span className="shrink-0 text-[11px] font-bold tracking-[0.04em] text-text-secondary uppercase">Your clan:</span>
                {CLAN_GAMES.map((g) => (
                  <button key={g.id} type="button" role="tab" aria-selected={clanGameId === g.id} data-testid={`clan-game-${g.id}`}
                    onClick={() => setClanGameId(g.id)}
                    className={cn("inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-semibold transition-all",
                      clanGameId === g.id ? "border-transparent bg-[#800F3A] hover:bg-[#52001F] text-white shadow"
                        : "border-border-subtle bg-bg-card text-text-secondary hover:border-brand-primary/50 hover:text-brand-primary")}>
                    {g.label} /{g.limit}
                  </button>
                ))}
                <span data-testid="clan-game-note" className="w-full text-center text-[11px] text-text-secondary">
                  Every card badge + the fits filter now judge against {clanGame.label} /{clanGame.limit} (budget unverified in-game — counters show visible + UTF-16).
                </span>
              </div>
            </div>
          ) : null}
          <FancyTextGenerator
            styleIds={styleIds}
            toolPath={toolPath}
            defaultInputText={isCustom ? "Player One" : isDecorated ? "Decorated Text" : isMirror ? "Mirror Text 123" : isVaporwave ? "Aesthetic Dream 123" : isZalgo ? "Glitch Text 123" : isUpside ? "Hello World 123" : isClan ? "Shadow Wolves" : isGamingNick ? "Shadow Wolf" : isRoblox ? "Shadow Blox" : isPubg ? "Shadow OP" : isFreeFire ? "Shadow" : isBold ? "Make It Bold" : isItalic ? "Stay Curious" : isGothic ? "Dark Knight" : isBubble ? "Bubble Tea" : isSmall ? "Hello Tiny 2026" : isSmallCaps ? "Minimal Bio" : isMonospace ? "dev.mode 2026" : isInstagram ? "Digital Creator" : isDiscord ? "Shadow Fox" : isTikTok ? "new video live" : isWhatsApp ? "Good Morning" : isFacebook ? "Big Announcement" : isX ? "Building in Public" : "Hello Beautiful"}
            inputPlaceholder={inputPlaceholder}
            curatedTitle={curatedTitle}
            compactCards
            showUtilityStrip
            showSearch
            curatedFilterGroups={curatedFilterGroups}
            inputText={inputText}
            onInputTextChange={setInputText}
            onStyleCardClick={handleStyleCardClick}
            cursiveOptions
            xWeightedCounts={isX}
            ffBudget={isClan ? clanGame.limit : isGamingNick ? gnGame.limit : isRoblox ? 20 : isPubg ? 14 : isFreeFire ? 12 : undefined}
            ffBudgetLabel={isClan ? clanGame.short : isGamingNick ? gnGame.short : isPubg || isRoblox ? "" : undefined}
            hideStickyInput
            onCopyAllRegister={handleCopyAllRegister}
            belowToolbarSlot={
              <div
                data-testid={`${prefix}-try-recipes-mobile`}
                className="rounded-2xl border border-border-subtle bg-bg-card px-2.5 py-2 shadow-[0_8px_20px_-14px_rgba(82,0,31,0.18)] sm:hidden"
              >
                {renderTryRecipes("-mobile")}
              </div>
            }
            recipeSignal={variant === "cursive" || variant === "small-caps" || variant === "monospace" || variant === "instagram" || variant === "discord" || variant === "tiktok" || variant === "whatsapp" || variant === "facebook" || variant === "x" || variant === "freefire" || variant === "pubg" || variant === "roblox" || variant === "gamingnick" || variant === "clan" || variant === "upsidedown" || variant === "zalgo" || variant === "vaporwave" || variant === "mirror" || variant === "decorated" || variant === "custom" ? recipeSignal : null}
          />

          {isDecorated ? (
            <DecoratedPanel inputText={inputText} selectedStyleId={previewStyleId} />
          ) : isMirror ? (
            <MirrorPanel
              inputText={inputText}
              selectedStyleId={previewStyleId}
              onUseText={setInputText}
            />
          ) : isVaporwave ? (
            <VaporwavePanel inputText={inputText} selectedStyleId={previewStyleId} />
          ) : isZalgo ? (
            <ZalgoPanel
              inputText={inputText}
              selectedStyleId={previewStyleId}
              onUseText={setInputText}
            />
          ) : isUpside ? (
            <UpsideDownPanel
              inputText={inputText}
              selectedStyleId={previewStyleId}
              onUseText={setInputText}
            />
          ) : isFacebook ? (
            <FacebookPanel inputText={inputText} selectedStyleId={previewStyleId} />
          ) : isX ? (
            <XPanel inputText={inputText} selectedStyleId={previewStyleId} />
          ) : isInstagram || isDiscord || isTikTok || isWhatsApp || isFreeFire || isPubg || isRoblox || isGamingNick || isClan ? null : (
          <section aria-label="Platform preview" className="fancy-band-preview mt-2">
            <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
              <PlatformPreview
                text={inputText}
                onTextChange={setInputText}
                selectedStyleId={previewStyleId}
                onSelectedStyleIdChange={setPreviewStyleId}
                styleIds={styleIds}
              />
            </div>
          </section>
          )}
        </>
      ) : isCustom ? (
          <CursiveImageFonts
            text={inputText}
            fonts={CUSTOM_IMAGE_FONTS}
            filePrefix="lingojam-custom"
            ariaLabel="Mixed display image fonts"
            fallbackText="Player One"
            genericFamily="sans-serif"
            note="Mixed display fonts as images — 24 typefaces across script, gothic, bubble, bold, mono and caps families to download as PNG or SVG for logos, thumbnails and print. For Instagram/TikTok bios use the Copy & Paste tab, because bios need text, not pictures."
          />
        ) : isDecorated ? (
          <CursiveImageFonts
            text={inputText}
            fonts={DECORATED_IMAGE_FONTS}
            fontDir="decorated"
            filePrefix="lingojam-decorated"
            ariaLabel="Decorated image fonts"
            fallbackText="Decorated Text"
            genericFamily="sans-serif"
            allowFrame
            note="Real display fonts as images with a frame wrapped around your text — pick Royal Wings, crowns, stars or brackets and download PNG or SVG for banners, logos, thumbnails and stickers. For names and bios use the Copy & Paste tab."
          />
        ) : isMirror ? (
          <CursiveImageFonts
            text={inputText}
            fonts={MIRROR_IMAGE_FONTS}
            fontDir="mirror"
            filePrefix="lingojam-mirror"
            ariaLabel="Mirror image fonts"
            fallbackText="Mirror Text 123"
            genericFamily="sans-serif"
            allowFlip
            note="Real display fonts as images, flipped horizontally by default — the exact mirror image, digits included. Download PNG or SVG for ambulance-style lettering, logos, stickers and prank posts. Toggle Flip off for normal text. For chats and bios use the Copy & Paste tab."
          />
        ) : isVaporwave ? (
          <CursiveImageFonts
            text={inputText}
            fonts={VAPORWAVE_IMAGE_FONTS}
            fontDir="vaporwave"
            filePrefix="lingojam-vaporwave"
            ariaLabel="Vaporwave retro image fonts"
            fallbackText="Aesthetic Dream 123"
            genericFamily="sans-serif"
            initialColor="#ffffff"
            initialBackgroundId="sunset-gradient"
            allowGradient
            note="Real retro display fonts as images with vaporwave gradient backgrounds and gradient text — download PNG or SVG for playlist covers, posters, thumbnails and stickers. For bios and names use the Copy & Paste tab, because those fields need text, not pictures."
          />
        ) : isZalgo ? (
          <CursiveImageFonts
            text={inputText}
            fonts={ZALGO_IMAGE_FONTS}
            fontDir="zalgo"
            filePrefix="lingojam-zalgo"
            ariaLabel="Zalgo horror image fonts"
            fallbackText="Glitch Text 123"
            genericFamily="serif"
            initialColor="#ffffff"
            initialBackgroundId="dark"
            note="Real horror and blackletter fonts as images — white on dark by default for Halloween posts, band logos, thumbnails and stickers. Download PNG or SVG, or use the Copy & Paste tab for animated GIF export and copy-paste zalgo text for chats and bios."
          />
        ) : isUpside ? (
          <CursiveImageFonts
            text={inputText}
            fonts={UPSIDE_DOWN_IMAGE_FONTS}
            fontDir="upsidedown"
            filePrefix="lingojam-upside-down"
            ariaLabel="Upside down image fonts"
            fallbackText="Hello World 123"
            genericFamily="sans-serif"
            allowRotate
            note="Real fun display fonts as images, rotated 180° by default — download PNG or SVG for memes, stickers, prank posts and logos. Toggle Rotate off for normal text. For chats and bios use the Copy & Paste tab, because messages need text, not pictures."
          />
        ) : isClan ? (
          <CursiveImageFonts
            text={inputText}
            fonts={CLAN_IMAGE_FONTS}
            fontDir="clan"
            filePrefix="lingojam-clan-logo"
            ariaLabel="Clan logo image fonts"
            fallbackText="Shadow Wolves"
            genericFamily="sans-serif"
            initialColor="#ffffff"
            initialBackgroundId="dark"
            note="Real gaming fonts as images — white on dark by default for clan logos, guild banners, Discord server icons and stream overlays. Download PNG or SVG. For your in-game clan name and member tags use the Copy & Paste tab, because game fields need text, not pictures."
          />
        ) : isGamingNick ? (
          <CursiveImageFonts
            text={inputText}
            fonts={GAMINGNICK_IMAGE_FONTS}
            fontDir="gamingnick"
            filePrefix="lingojam-gaming-nickname"
            ariaLabel="Gaming nickname image fonts"
            fallbackText="Shadow Wolf"
            genericFamily="sans-serif"
            initialColor="#ffffff"
            initialBackgroundId="dark"
            note="Real gaming fonts as images — white on dark by default for clan banners, thumbnails, stream overlays and logos. Download PNG or SVG. For your in-game nickname use the Copy & Paste tab, because game name fields need text, not pictures."
          />
        ) : isRoblox ? (
          <CursiveImageFonts
            text={inputText}
            fonts={ROBLOX_IMAGE_FONTS}
            fontDir="roblox"
            filePrefix="lingojam-roblox"
            ariaLabel="Roblox image fonts"
            fallbackText="Shadow Blox"
            genericFamily="sans-serif"
            note="Real blocky and gaming fonts as images — download PNG or SVG for group logos, game thumbnails, profile banners and stream overlays. For your display name, bio and group text use the Copy & Paste tab, because Roblox fields need text, not pictures."
          />
        ) : isPubg ? (
          <CursiveImageFonts
            text={inputText}
            fonts={PUBG_IMAGE_FONTS}
            fontDir="pubg"
            filePrefix="lingojam-pubg-bgmi"
            ariaLabel="PUBG and BGMI image fonts"
            fallbackText="Shadow OP"
            genericFamily="sans-serif"
            initialColor="#ffffff"
            initialBackgroundId="dark"
            note="Real gaming fonts as images — white on dark by default for clan banners, thumbnails, stream overlays and logos. Download PNG or SVG. For your in-game nickname use the Copy & Paste tab, because PUBG/BGMI name fields need text, not pictures."
          />
        ) : isFreeFire ? (
          <CursiveImageFonts
            text={inputText}
            fonts={FREEFIRE_IMAGE_FONTS}
            fontDir="freefire"
            filePrefix="lingojam-free-fire"
            ariaLabel="Free Fire image fonts"
            fallbackText="Shadow"
            genericFamily="sans-serif"
            initialColor="#ffffff"
            initialBackgroundId="dark"
            note="Real gaming fonts as images — white on dark by default for guild banners, thumbnails, stream overlays and logos. Download PNG or SVG. For your in-game nickname use the Copy & Paste tab, because Free Fire name fields need text, not pictures."
          />
        ) : isX ? (
          <CursiveImageFonts
            text={inputText}
            fonts={X_IMAGE_FONTS}
            fontDir="x"
            filePrefix="lingojam-x"
            ariaLabel="X image fonts"
            fallbackText="Building in Public"
            genericFamily="sans-serif"
            initialColor="#ffffff"
            initialBackgroundId="dark"
            note="Real bold and display fonts as images — white on dark by default for post images, profile headers and logos. Download PNG or SVG. For your display name, bio and posts use the Copy & Paste tab, because X fields need text, not pictures."
          />
        ) : isFacebook ? (
          <CursiveImageFonts
            text={inputText}
            fonts={FACEBOOK_IMAGE_FONTS}
            fontDir="facebook"
            filePrefix="lingojam-facebook"
            ariaLabel="Facebook image fonts"
            fallbackText="Big Announcement"
            genericFamily="cursive"
            note="Real display and script fonts as images — download PNG or SVG for post images, cover photos, greetings and Page logos. For your bio, posts and comments use the Copy & Paste tab, because Facebook fields need text, not pictures."
          />
        ) : isWhatsApp ? (
          <CursiveImageFonts
            text={inputText}
            fonts={WHATSAPP_IMAGE_FONTS}
            fontDir="whatsapp"
            filePrefix="lingojam-whatsapp"
            ariaLabel="WhatsApp status image fonts"
            fallbackText="Good Morning"
            genericFamily="cursive"
            note="Real status-friendly script and display fonts as images — download PNG or SVG for status slides, greetings and group icons. For your profile name, About and chats use the Copy & Paste tab, because WhatsApp fields need text, not pictures."
          />
        ) : isTikTok ? (
          <CursiveImageFonts
            text={inputText}
            fonts={TIKTOK_IMAGE_FONTS}
            fontDir="tiktok"
            filePrefix="lingojam-tiktok"
            ariaLabel="TikTok image fonts"
            fallbackText="new video live"
            genericFamily="sans-serif"
            initialColor="#ffffff"
            initialBackgroundId="dark"
            note="Real bold, aesthetic and display fonts as images — white on dark by default for video overlays, cover text and logos. Download PNG or SVG. For your name, bio, captions and comments use the Copy & Paste tab, because TikTok fields need text, not pictures."
          />
        ) : isDiscord ? (
          <CursiveImageFonts
            text={inputText}
            fonts={DISCORD_IMAGE_FONTS}
            fontDir="discord"
            filePrefix="lingojam-discord"
            ariaLabel="Discord image fonts"
            fallbackText="Shadow Fox"
            genericFamily="sans-serif"
            initialColor="#ffffff"
            initialBackgroundId="dark"
            note="Real gaming and display fonts as images — white on dark by default for server banners, role icons, stream overlays and logos. Download PNG or SVG. For display names, nicknames and bios use the Copy & Paste tab, because Discord fields need text, not pictures."
          />
        ) : isInstagram ? (
          <CursiveImageFonts
            text={inputText}
            fonts={INSTAGRAM_IMAGE_FONTS}
            fontDir="instagram"
            filePrefix="lingojam-instagram"
            ariaLabel="Instagram image fonts"
            fallbackText="Digital Creator"
            genericFamily="cursive"
            note="Real aesthetic, script and display fonts as images — download PNG or SVG for highlight covers, quote posts, story text and logos. For your bio and name use the Copy & Paste tab, because Instagram fields need text, not pictures."
          />
        ) : isMonospace ? (
          <CursiveImageFonts
            text={inputText}
            fonts={MONOSPACE_IMAGE_FONTS}
            fontDir="monospace"
            filePrefix="lingojam-monospace"
            ariaLabel="Monospace image fonts"
            fallbackText="dev.mode 2026"
            genericFamily="monospace"
            initialColor="#4ADE80"
            initialBackgroundId="dark"
            note="Real monospace typefaces as images — terminal green on dark by default; download PNG or SVG for code screenshots, dev logos, stream overlays and print. For Instagram/TikTok bios use the Copy & Paste tab, because bios need text, not pictures."
          />
        ) : isSmallCaps ? (
          <CursiveImageFonts
            text={inputText}
            fonts={SMALL_CAPS_IMAGE_FONTS}
            fontDir="small-caps"
            filePrefix="lingojam-small-caps"
            ariaLabel="Small caps image fonts"
            fallbackText="Minimal Bio"
            genericFamily="serif"
            note="Real elegant caps and serif fonts as images — text renders exactly as typed, and capitals in these fonts give the refined small-caps look for logos, headings and print. For Instagram/TikTok bios use the Copy & Paste tab, because bios need text, not pictures."
          />
        ) : isSmall ? (
          <CursiveImageFonts
            text={inputText}
            fonts={SMALL_IMAGE_FONTS}
            fontDir="small"
            filePrefix="lingojam-small"
            ariaLabel="Small image fonts"
            fallbackText="tiny name"
            genericFamily="sans-serif"
            minSize={12}
            defaultSize={36}
            note="Real clean minimal fonts as images — drag Size down to 12px for truly small PNG labels, watermarks and footnotes. For Instagram/TikTok bios use the Copy & Paste tab, because bios need text, not pictures."
          />
        ) : isBubble ? (
          <CursiveImageFonts
            text={inputText}
            fonts={BUBBLE_IMAGE_FONTS}
            fontDir="bubble"
            filePrefix="lingojam-bubble"
            ariaLabel="Bubble image fonts"
            fallbackText="Bubble Tea"
            genericFamily="sans-serif"
            note="Real rounded bubble fonts as images — download PNG for stickers, party invites, logos and thumbnails. For Instagram/TikTok bios use the Copy & Paste tab, because bios need text, not pictures."
          />
        ) : isGothic ? (
          <CursiveImageFonts
            text={inputText}
            fonts={GOTHIC_IMAGE_FONTS}
            fontDir="gothic"
            filePrefix="lingojam-gothic"
            ariaLabel="Gothic image fonts"
            fallbackText="Dark Knight"
            genericFamily="serif"
            note="Real blackletter fonts as images — download PNG for tattoos, band logos, posters and print. For Instagram/TikTok bios use the Copy & Paste tab, because bios need text, not pictures."
          />
        ) : isItalic ? (
          <CursiveImageFonts
            text={inputText}
            fonts={ITALIC_IMAGE_FONTS}
            fontDir="italic"
            filePrefix="lingojam-italic"
            ariaLabel="Italic image fonts"
            fallbackText="Stay Curious"
            genericFamily="serif"
            note="Real italic fonts as images — download PNG for quote cards, book covers, posters and print. For Instagram/TikTok bios use the Copy & Paste tab, because bios need text, not pictures."
          />
        ) : isBold ? (
          <CursiveImageFonts
            text={inputText}
            fonts={BOLD_IMAGE_FONTS}
            fontDir="bold"
            filePrefix="lingojam-bold"
            ariaLabel="Bold image fonts"
            fallbackText="Make It Bold"
            genericFamily="sans-serif"
            note="Real heavyweight fonts as images — download PNG for thumbnails, posters, logos and print. For Instagram/TikTok bios use the Copy & Paste tab, because bios need text, not pictures."
          />
        ) : (
          <CursiveImageFonts text={inputText} />
      )}

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          data-testid={`${prefix}-toast`}
          data-floating-toast="true"
          className="copy-toast-enter pointer-events-none fixed bottom-6 left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#52001F] px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white shadow-lg"
        >
          <Check className="h-4 w-4 text-[#F294B4]" aria-hidden="true" />
          {feedback}
        </div>
      ) : null}
    </>
  );
}
