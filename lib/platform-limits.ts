/**
 * Single source of truth for platform field limits used by tools,
 * previews, tables, FAQ copy and schema-generating article data.
 *
 * `status` is deliberately explicit:
 * - "official": stated by the platform (sourceUrl where we verified it).
 * - "reported": guides/app behaviour report it, but we did not find an
 *   official page stating the figure — UI copy must label it reported.
 * - "budget": a conservative working budget, not a confirmed hard limit.
 *
 * Verified 18 Dec 2026:
 * - Discord About Me 300: Discord's own 25 Sep 2026 update
 *   (https://discord.com/blog/discord-update-september-25-2026).
 * - WhatsApp About 50 (+ an emoji) and profile name 25: WhatsApp Help
 *   Center (https://faq.whatsapp.com/752120927696324/?cms_platform=web
 *   and https://faq.whatsapp.com/859240711908360/?cms_platform=android).
 * - Instagram bio 150: Instagram Help Center
 *   (https://help.instagram.com/728994388226960/computer-help?cms_platform=www).
 * - Instagram Name 30 vs 64: no official figure found; guides conflict
 *   (older guides say 64, current guides/testing say 30), so 30 is
 *   "reported", never presented as official.
 * - X username minimum 5 vs 4: X help wording quoted by guides is
 *   "more than 4 characters" (i.e. at least 5), while other guides say
 *   4–15; no official page was reachable in search, so 5 is "reported".
 */

export type PlatformLimitStatus = "official" | "reported" | "budget";

export interface PlatformLimit {
  label: string;
  limit: number;
  min?: number;
  status: PlatformLimitStatus;
  sourceUrl?: string;
  note: string;
}

const DISCORD_BIO_SOURCE =
  "https://discord.com/blog/discord-update-september-25-2026";
const WHATSAPP_ABOUT_SOURCE =
  "https://faq.whatsapp.com/752120927696324/?cms_platform=web";
const WHATSAPP_PROFILE_SOURCE =
  "https://faq.whatsapp.com/859240711908360/?cms_platform=android";
const INSTAGRAM_BIO_SOURCE =
  "https://help.instagram.com/728994388226960/computer-help?cms_platform=www";
const DISCORD_NAMES_SOURCE =
  "https://support.discord.com/hc/en-us/articles/12620128861463-New-Usernames-Display-Names";

export const PLATFORM_LIMITS = {
  freeFireName: { label: "Free Fire name", limit: 12, status: "budget", note: "Reported budget; counting method not verified in-game." },
  freeFireGuild: { label: "Free Fire guild", limit: 12, status: "budget", note: "Reported budget; counting method not verified in-game." },
  freeFireGuildTag: { label: "Free Fire guild tag", limit: 4, status: "budget", note: "Reported budget." },
  freeFireBio: { label: "Free Fire bio", limit: 50, status: "budget", note: "Working budget; exact in-game limit not verified." },
  pubgName: { label: "PUBG / BGMI name", limit: 14, status: "budget", note: "Sources disagree (14 vs 16); budgeted to the stricter 14." },
  pubgNameAlt: { label: "PUBG / BGMI name (alt report)", limit: 16, status: "reported", note: "Some sources say 16; not verified in-game." },
  pubgClan: { label: "PUBG / BGMI clan", limit: 20, status: "budget", note: "Helper budget; not verified in-game." },
  pubgClanTag: { label: "PUBG / BGMI clan tag", limit: 6, status: "budget", note: "Helper budget." },
  pubgBio: { label: "PUBG / BGMI bio", limit: 50, status: "budget", note: "Helper budget; not verified in-game." },
  robloxDisplayName: { label: "Roblox display name", limit: 20, status: "reported", note: "Reported display-name limit." },
  robloxBio: { label: "Roblox bio", limit: 1000, status: "reported", note: "Reported About/bio limit." },
  robloxGroup: { label: "Roblox group", limit: 50, status: "budget", note: "Helper budget." },
  discordDisplayName: { label: "Discord display name", limit: 32, min: 1, status: "official", sourceUrl: DISCORD_NAMES_SOURCE, note: "Discord help: display names 1–32 characters." },
  discordNickname: { label: "Discord nickname", limit: 32, status: "reported", note: "Server nickname budget." },
  discordUsername: { label: "Discord username", limit: 32, min: 2, status: "official", sourceUrl: DISCORD_NAMES_SOURCE, note: "Discord help: usernames 2–32 characters." },
  discordBio: { label: "Discord bio", limit: 300, status: "official", sourceUrl: DISCORD_BIO_SOURCE, note: "Raised from 190 to 300 in Discord's 25 Sep 2026 update; some older help pages still show 190." },
  discordChannel: { label: "Discord channel name", limit: 100, status: "reported", note: "Reported channel-name limit." },
  discordMessage: { label: "Discord message", limit: 2000, status: "reported", note: "Standard message limit; Nitro raises it." },
  whatsappName: { label: "WhatsApp name", limit: 25, status: "official", sourceUrl: WHATSAPP_PROFILE_SOURCE, note: "WhatsApp Help Center: profile name limit is 25 characters." },
  whatsappAbout: { label: "WhatsApp About", limit: 50, status: "official", sourceUrl: WHATSAPP_ABOUT_SOURCE, note: "WhatsApp Help Center: an emoji plus up to 50 characters of text. Older builds/business profiles may still show the old 139." },
  whatsappGroupName: { label: "WhatsApp group name", limit: 100, status: "official", sourceUrl: "https://faq.whatsapp.com/493270532852273/?cms_platform=android&helpref=platform_switcher", note: "WhatsApp Help Center: group name limit is 100 characters." },
  whatsappGroupDescription: { label: "WhatsApp group description", limit: 2048, status: "reported", note: "Reported group description limit." },
  whatsappStatusCaption: { label: "WhatsApp status caption", limit: 700, status: "reported", note: "Reported status caption limit." },
  instagramName: { label: "Instagram name", limit: 30, status: "reported", note: "Reported by current guides/testing; Instagram does not publish the figure and older guides say 64." },
  instagramUsername: { label: "Instagram username", limit: 30, status: "reported", note: "Reported; Instagram does not publish the figure." },
  instagramBio: { label: "Instagram bio", limit: 150, status: "official", sourceUrl: INSTAGRAM_BIO_SOURCE, note: "Instagram Help Center: bio up to 150 characters." },
  instagramCaption: { label: "Instagram caption", limit: 2200, status: "reported", note: "Reported caption limit." },
  tiktokNickname: { label: "TikTok nickname", limit: 30, status: "reported", note: "Reported nickname limit." },
  tiktokBio: { label: "TikTok bio", limit: 80, status: "reported", note: "Reported bio limit." },
  tiktokComment: { label: "TikTok comment", limit: 150, status: "reported", note: "Reported comment limit." },
  tiktokCaption: { label: "TikTok caption", limit: 4000, status: "reported", note: "Reported caption limit." },
  facebookBio: { label: "Facebook bio", limit: 101, status: "reported", note: "Reported profile intro limit." },
  facebookName: { label: "Facebook profile name", limit: 50, status: "reported", note: "Reported profile name limit." },
  facebookPageName: { label: "Facebook Page name", limit: 75, status: "reported", note: "Reported Page name limit." },
  facebookGroupName: { label: "Facebook group name", limit: 75, status: "reported", note: "Reported group name limit." },
  xDisplayName: { label: "X display name", limit: 50, status: "reported", note: "Reported display-name limit." },
  xBio: { label: "X bio", limit: 160, status: "reported", note: "Reported bio limit." },
  xPost: { label: "X post", limit: 280, status: "reported", note: "Weighted post limit for standard accounts." },
  xUsername: { label: "X username", limit: 15, min: 5, status: "reported", note: "Reported: X help wording quoted by guides is 'more than 4 characters' (at least 5) up to 15; some guides say 4–15, so treat 5 as the safe minimum." },
  xboxGamertag: { label: "Xbox gamertag", limit: 12, status: "budget", note: "Plain gamertag budget." },
  steamProfileName: { label: "Steam profile name", limit: 32, status: "budget", note: "Profile name budget." },
  genericClan: { label: "Generic clan", limit: 32, status: "budget", note: "Conservative all-game budget." },
  spotifyPlaylistTitle: { label: "Spotify playlist title", limit: 100, status: "reported", note: "Reported playlist title limit." },
  discordServer: { label: "Discord server name", limit: 100, status: "budget", note: "Server-name budget." },
  whatsappMessage: { label: "WhatsApp message", limit: 65536, status: "reported", note: "Reported message length ceiling used by the repeater checker." },
  gamingId: { label: "Gaming ID", limit: 24, status: "budget", note: "Generic gaming-ID budget." },
  smsSingle: { label: "SMS (single)", limit: 160, status: "reported", note: "Single-segment SMS budget." },
} as const satisfies Record<string, PlatformLimit>;

export type PlatformLimitId = keyof typeof PLATFORM_LIMITS;

/** Numeric limit for a shared platform field. */
export function platformLimit(id: PlatformLimitId): number {
  return PLATFORM_LIMITS[id].limit;
}

/** "300" / "5 to 15" style label for tables and FAQ copy. */
export function platformLimitLabel(id: PlatformLimitId): string {
  const entry = PLATFORM_LIMITS[id];
  return "min" in entry && entry.min
    ? `${entry.min} to ${entry.limit}`
    : `${entry.limit}`;
}
