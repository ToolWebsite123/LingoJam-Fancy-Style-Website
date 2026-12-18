import { platformLimit } from "@/lib/platform-limits";
export const DISCORD_BIO_LIMIT = platformLimit("discordBio");
/**
* Discord field logic for the Discord Font Generator page, from the
* 15 Dec 2026 deep live audit: field tabs with UTF-16-aware limits
* (display/nickname 32, About bio 300), username validation (Discord
* usernames reject fancy text), exact channel-name sanitizing,
* Markdown + ANSI generators, and the timestamp generator nobody else
* offers. Pure functions so everything is unit-testable.
*/

export type DiscordFieldId = "display" | "nickname" | "bio" | "channel";

export interface DiscordField {
id: DiscordFieldId;
label: string;
/** UTF-16 unit limit Discord enforces; null = channel (100 max). */
limit: number;
hint: string;
}

export const DISCORD_FIELDS: readonly DiscordField[] = [
{
id: "display",
label: "Display Name",
limit: platformLimit("discordDisplayName"),
hint: "Shown everywhere. Fancy Unicode works here — 32 characters max, and styled letters count double.",
},
{
id: "nickname",
label: "Server Nickname",
limit: platformLimit("discordNickname"),
hint: "Per-server name, same 32 limit. Some servers ask for mentionable plain nicknames.",
},
{
id: "bio",
label: "About Bio",
limit: platformLimit("discordBio"),
hint: "Profile About Me, 300 characters. Markdown works in bios too — see the generator below.",
},
{
id: "channel",
label: "Channel Name",
limit: platformLimit("discordChannel"),
hint: "Discord lowercases channel names, turns spaces into hyphens and strips most symbols. Preview shows exactly what will be saved.",
},
] as const;

/** True length Discord counts: UTF-16 code units (styled letters = 2). */
export function discordUtf16Length(text: string): number {
return text.length;
}

export function fieldFits(text: string, field: DiscordField): boolean {
return discordUtf16Length(text) <= field.limit;
}

/**
* Discord username rules: 2-32 chars, lowercase a-z, 0-9, underscore and
* period only, no consecutive periods. Returns a problem message or
* null when valid. Fancy Unicode is always rejected by Discord here.
*/
export function discordUsernameProblem(username: string): string | null {
const value = username.trim();
if (!value) return "Type a username to check it.";
if (value.length < 2) return "Too short — usernames need at least 2 characters.";
if (value.length > 32) return "Too long — usernames allow 32 characters max.";
if (/[A-Z]/.test(value))
return "Usernames must be lowercase — Discord will reject capital letters.";
if (/[^\x00-\x7F]/.test(value))
return "Fancy Unicode is rejected in usernames — use it in your Display Name instead.";
if (!/^[a-z0-9_.]+$/.test(value))
return "Only lowercase letters, numbers, underscores and periods are allowed.";
if (value.includes(".."))
return "Two periods in a row are not allowed in usernames.";
return null;
}

/**
* Exact channel-name result Discord saves: lowercase, spaces and
* underscores become hyphens, characters outside [a-z0-9-] plus a small
* set of surviving Unicode letters/symbols are stripped, repeated
* hyphens collapse, edges trimmed. Small-caps/bracket Unicode often
* survives visually, so non-ASCII letters are kept, emoji stripped.
*/
export function sanitizeChannelName(input: string): string {
const lowered = input.toLowerCase().trim();
const hyphenated = lowered.replace(/[\s_]+/g, "-");
const kept = [...hyphenated]
.filter((ch) => {
if (/[a-z0-9-]/.test(ch)) return true;
// Keep non-ASCII letters (small caps, brackets 『』) that
// Discord commonly preserves in channel names.
if (ch.codePointAt(0)! > 127 && /[\p{L}\p{M}『』〈〉《》]/u.test(ch))
return true;
return false;
})
.join("");
return kept.replace(/-+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100);
}

export interface DiscordMarkdownOutput {
id: string;
label: string;
hint: string;
value: string;
}

export function buildDiscordMarkdown(text: string): DiscordMarkdownOutput[] {
const value = text.trim() || "Discord Name";
const inline = value.replace(/`/g, "'");
return [
{ id: "bold", label: "Bold", hint: "**text**", value: `**${value}**`},
{ id: "italic", label: "Italic", hint: "*text*", value: `*${value}*`},
{
id: "bold-italic",
label: "Bold Italic",
hint: "***text***",
value: `***${value}***`,
},
{
id: "underline",
label: "Underline",
hint: "__text__",
value: `__${value}__`,
},
{
id: "strike",
label: "Strikethrough",
hint: "~~text~~",
value: `~~${value}~~`,
},
{
id: "spoiler",
label: "Spoiler",
hint: "||text|| — hidden until clicked",
value: `||${value}||`,
},
{
id: "code",
label: "Inline Code",
hint: "`text`",
value: "`" + inline + "`",
},
{
id: "code-block",
label: "Code Block",
hint: "Triple backticks, fixed-width block",
value: "```\n" + value + "\n```",
},
{
id: "heading",
label: "Heading",
hint: "# text — big heading in messages/bios",
value: `# ${value}`,
},
{
id: "quote",
label: "Quote",
hint: "> text",
value: `> ${value}`,
},
];
}

export interface AnsiColor {
id: string;
label: string;
code: number;
/** CSS color approximating Discord's ANSI rendering for preview. */
css: string;
background?: boolean;
}

export const ANSI_COLORS: readonly AnsiColor[] = [
{ id: "gray", label: "Gray", code: 30, css: "#4f545c"},
{ id: "red", label: "Red", code: 31, css: "#dc322f"},
{ id: "green", label: "Green", code: 32, css: "#859900"},
{ id: "yellow", label: "Yellow", code: 33, css: "#b58900"},
{ id: "blue", label: "Blue", code: 34, css: "#268bd2"},
{ id: "pink", label: "Pink", code: 35, css: "#d33682"},
{ id: "cyan", label: "Cyan", code: 36, css: "#2aa198"},
{ id: "white", label: "White", code: 37, css: "#ffffff"},
{ id: "bg-red", label: "Red BG", code: 41, css: "#dc322f", background: true},
{ id: "bg-green", label: "Green BG", code: 42, css: "#859900", background: true},
{ id: "bg-yellow", label: "Yellow BG", code: 43, css: "#b58900", background: true},
{ id: "bg-blue", label: "Blue BG", code: 44, css: "#268bd2", background: true},
{ id: "bg-pink", label: "Pink BG", code: 45, css: "#d33682", background: true},
{ id: "bg-cyan", label: "Cyan BG", code: 46, css: "#2aa198", background: true},
] as const;

const ESC = "\u001b";

/** Discord ANSI colored text: ```ansi block with ESC[code m sequences. */
export function buildAnsiText(text: string, color: AnsiColor, bold = false): string {
const value = text.trim() || "Discord Name";
const codes = bold? `1;${color.code}`: `${color.code}`;
return "```ansi\n" + `${ESC}[${codes}m${value}${ESC}[0m` + "\n```";
}

export interface DiscordTimestamp {
id: string;
label: string;
format: string;
value: string;
/** Human preview of how Discord renders it (local time). */
preview: string;
}

/**
* Discord dynamic timestamps <t:unix:X> — render in each viewer's own
* timezone/language. Nobody in the audit offered this generator.
*/
export function buildDiscordTimestamps(date: Date): DiscordTimestamp[] {
const unix = Math.floor(date.getTime() / 1000);
const fmt = (options: Intl.DateTimeFormatOptions) =>
new Intl.DateTimeFormat(undefined, options).format(date);
const rows: { id: string; label: string; format: string; preview: string}[] = [
{
id: "relative",
label: "Relative",
format: "R",
preview: relativePreview(date),
},
{
id: "full",
label: "Full Date & Time",
format: "F",
preview: fmt({
weekday: "long",
year: "numeric",
month: "long",
day: "numeric",
hour: "numeric",
minute: "2-digit",
}),
},
{
id: "short-datetime",
label: "Short Date & Time",
format: "f",
preview: fmt({
year: "numeric",
month: "long",
day: "numeric",
hour: "numeric",
minute: "2-digit",
}),
},
{
id: "date",
label: "Date",
format: "D",
preview: fmt({ year: "numeric", month: "long", day: "numeric"}),
},
{
id: "short-date",
label: "Short Date",
format: "d",
preview: fmt({ year: "numeric", month: "2-digit", day: "2-digit"}),
},
{
id: "time",
label: "Time",
format: "T",
preview: fmt({ hour: "numeric", minute: "2-digit", second: "2-digit"}),
},
{
id: "short-time",
label: "Short Time",
format: "t",
preview: fmt({ hour: "numeric", minute: "2-digit"}),
},
];
return rows.map((row) => ({
...row,
value: `<t:${unix}:${row.format}>`,
}));
}

function relativePreview(date: Date): string {
const diffMs = date.getTime() - Date.now();
const abs = Math.abs(diffMs);
const minutes = Math.round(abs / 60000);
const hours = Math.round(abs / 3600000);
const days = Math.round(abs / 86400000);
const suffix = diffMs >= 0? "from now": "ago";
if (minutes < 1) return "just now";
if (minutes < 60) return `${minutes} minute${minutes === 1? "": "s"} ${suffix}`;
if (hours < 24) return `${hours} hour${hours === 1? "": "s"} ${suffix}`;
return `${days} day${days === 1? "": "s"} ${suffix}`;
}
