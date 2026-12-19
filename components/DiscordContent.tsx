import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Crown,
  Gamepad2,
  Hash,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Lightbulb,
  MessageCircle,
  Palette,
  Ruler,
  Sparkles,
  Star,
  Type,
  WholeWord,
  Wrench,
} from "lucide-react";
import { HomeFaqAccordion, type HomeFaqItem } from "./HomeFaqAccordion";
import { withTableDataLabels } from "./contentTableLabels";
import { platformLimit, platformLimitLabel } from "@/lib/platform-limits";

/** Discord Fonts content, implemented 17 Dec 2026 from approved article md. */
export const DISCORD_FAQ_ITEMS: readonly HomeFaqItem[] = [
  { question: "How do I change my Discord font?", answer: "No font menu hides in settings; you swap the characters. Build a version above, copy it, paste it over your display name, nickname or bio. In chat, Markdown like **bold** reshapes ordinary letters instead." },
  { question: "How to change font on discord for a server nickname?", answer: "Open your profile inside that server and find its nickname entry; if missing, your role lacks that permission. A style saved there relabels you in that community alone, while other servers show your global name." },
  { question: "How to change name font on discord without Nitro?", answer: "Free accounts can already paste styled characters, symbols and spaces into the display name. Nitro only adds Discord-rendered lettering and colour effects; skipping it loses those extras, not the Unicode styles." },
  { question: "Do these styles work on mobile?", answer: "Pasting works identically in the phone apps, and mainstream alphabets display on current devices. Risk concentrates in framed and heavily decorated results. Choosing from Safe-only and checking on a second handset prevents most surprises, while ANSI colour remains the one feature phones may flatten." },
  { question: "How to change font in discord messages?", answer: "Two routes exist. Markdown handles weight and shape: **bold**, *italic*, __underline__, ~~strikethrough~~, plus # headings and -# subtext at a line start. Letterforms come from pasting a generated line instead, and combining both heavily hurts readability." },
  { question: "How do name fields differ from the username?", answer: "Think public label versus login ID. The public labels, display name and nickname, welcome styled letters, symbols and spaces up to 32 characters. The ID, your username, admits only lowercase letters, numbers, underscore and period. Decorate the label; keep the ID plain." },
  { question: "What is a Discord font changer?", answer: "It swaps each ordinary letter for a styled Unicode twin that you copy and paste. Your account settings stay untouched and nothing installs." },
  { question: "Are copy and paste styles allowed on Discord?", answer: "Nothing in Discord's rules bans styled characters in names or messages by themselves. Individual servers can still enforce readable-name policies, and copying another person's identity can be reported. Keep any styled name clear enough for moderators to act on." },
  { question: "Which style is safest?", answer: "Reach for bold, italic, small caps or monospace first; those alphabets draw correctly on the widest mix of phones and computers. Safe-only narrows this grid to 12 such options. Save framed and decorated results for bios and announcements." },
  { question: "What styles are on this page?", answer: "Six groups of 22 make up the styles on this page: Gaming, Gothic, Bold, Cute, Aesthetic and Decorated. Whichever style you choose copies as plain characters for a name, bio, channel or message. Image fonts are a separate download for graphics." },
  { question: "How many characters can a Discord bio have?", answer: `A Discord About Me bio can have up to ${platformLimit("discordBio")} characters. Discord raised the limit from 190 to ${platformLimit("discordBio")} in its September 2026 update, though some older help pages still show 190.` },
  { question: "Is LingoJam Online part of Discord or lingojam.com?", answer: "Neither. LingoJam Online is an independent fancy text site with no affiliation to Discord or to lingojam.com. Discord is a trademark of its owner, and this page only prepares styled characters for you to paste." },
];

function Section({ id, tinted = false, children }: { id: string; tinted?: boolean; children: ReactNode }) {
  return (
    <section id={id} className={`scroll-mt-24 ${tinted ? "bg-bg-subtle/60" : ""}`}>
      <div className="home-reveal mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">{children}</div>
    </section>
  );
}
function SectionHeading({ icon: Icon, children }: { icon: typeof Gamepad2; children: ReactNode }) {
  return (
    <div className="mb-8 flex items-start gap-4 sm:mb-10">
      <span aria-hidden="true" className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#800F3A] text-white shadow-[0_10px_20px_-8px_rgba(128,15,58,0.6)]">
        <Icon className="h-5 w-5" />
      </span>
      <h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.015em] text-text-main sm:text-[32px]">{children}</h2>
    </div>
  );
}
function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className="mt-10 font-display text-lg font-bold text-text-main sm:text-xl">{children}</h3>;
}
function Prose({ children }: { children: ReactNode }) {
  return <div className="mt-4 w-full space-y-4 text-[15px] leading-relaxed text-text-secondary sm:text-base">{children}</div>;
}
const inlineLink = "font-semibold text-brand-primary underline decoration-brand-primary/40 underline-offset-4 transition-colors hover:decoration-brand-primary";
const codeClass = "rounded-md bg-bg-subtle px-1.5 py-0.5 font-mono text-[0.9em] font-semibold text-brand-primary";
function DiscordImage({ src, alt, testId }: { src: string; alt: string; testId: string }) {
  return (
    <figure className="order-2 w-full md:max-w-[340px] lg:max-w-[460px]">
      <Image data-testid={testId} src={src} alt={alt} width={1200} height={800} loading="lazy" sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 340px, 460px" className="aspect-[16/10] h-auto w-full rounded-3xl border border-border-subtle bg-white object-cover shadow-[var(--shadow-list)]" />
    </figure>
  );
}
function StyledTable({ caption, head, children }: { caption: string; head: readonly string[]; children: ReactNode }) {
  return (
    <div className="content-table-wrap mt-8 overflow-x-auto rounded-3xl border border-border-subtle bg-bg-card shadow-[var(--shadow-list)]">
      <table className="content-table w-full min-w-[640px] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead><tr className="bg-[#800F3A] text-white">{head.map((h, i) => (<th key={`${h}-${i}`} scope="col" className="px-5 py-4 font-bold">{h}</th>))}</tr></thead>
        <tbody>{withTableDataLabels(children, head)}</tbody>
      </table>
    </div>
  );
}
const rowClass = "border-t border-border-subtle transition-colors hover:bg-bg-subtle/70";
const cellClass = "px-5 py-4 align-top leading-relaxed text-text-secondary";
const firstCellClass = "px-5 py-4 align-top font-bold text-text-main";

export function DiscordContent() {
  return (
    <div data-testid="discord-content">
      <Section id="top">
        <SectionHeading icon={Gamepad2}>{"Styled names without installing anything"}</SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0 space-y-4">
            <Prose><p>{"Discord fonts let a display name, nickname, bio or channel label stand out without installing anything. This page gives 132 copy and paste styles, 24 image fonts, and separates Unicode letters, message Markdown, ANSI colour and Nitro name styles."}</p></Prose>
            <Prose><p><Link href="#tool" className={inlineLink}>{"Jump back to the tool"}</Link></p></Prose>
            <div aria-hidden="true" className="grid grid-cols-3 gap-3 text-center">
              {["𝕊𝕙𝕒𝕕𝕠𝕨 𝔽𝕠𝕩", "★ Nova ★", "𝔖𝔥𝔞𝔡𝔬𝔴 𝔉𝔬𝔵"].map((x) => (
                <div key={x} className="flex min-h-16 items-center justify-center rounded-3xl border border-border-subtle bg-bg-card px-2 text-base font-bold text-brand-primary shadow-[var(--shadow-list)]">{x}</div>
              ))}
            </div>
          </div>
          <DiscordImage testId="discord-image-intro" src="/images/discord/discord-fonts-headset-nameplate.webp" alt="Gaming headset beside a Discord Fonts nameplate reading Nova, in burgundy and pink" />
        </div>
      </Section>
      <Section id="discord-fonts-generator" tinted>
        <SectionHeading icon={Sparkles}>{"Styles you can copy and paste"}</SectionHeading>
        <Prose><p>{"Type a name or short line once and every card updates together. The groups are Gaming (22), Gothic (22), Bold (22), Cute (22), Aesthetic (22) and Decorated (22), and the Category menu holds a Safe-only toggle that leaves 12 widely supported styles."}</p></Prose>
        <Prose><p>{"This generator works on plain characters, so nothing is installed into the app. The output pastes into a bio, an announcement or anywhere else Unicode text is accepted."}</p></Prose>
      </Section>
      <Section id="what-are-discord-fonts">
        <SectionHeading icon={Type}>{"What are Discord fonts?"}</SectionHeading>
        <Prose><p>{"These are not a setting inside Discord, because the app offers no font picker for ordinary text. A styled name is made by replacing plain letters with lookalike Unicode characters, like 𝐀 instead of A. The look lives inside the characters themselves, which is why a styled name survives being copied to another device."}</p></Prose>
        <Prose><p>{"Most alphabets belong to the Mathematical Alphanumeric Symbols range: bold, italic, script, Fraktur and double-struck. Others borrow circled forms, small capitals and fullwidth letters, drawn by each device with its own fallback font."}</p></Prose>
        <Prose><p>{"One chosen style from the set is enough for most names; mixing several alphabets in one label usually hurts readability."}</p></Prose>
        <Prose><p>{"The styles here are free and need no Nitro, bot or download. Nitro only adds Discord's own display name styles, which are real fonts applied by the app rather than pasted characters."}</p></Prose>
      </Section>
      <Section id="how-to-use" tinted>
        <SectionHeading icon={Layers}>{"How to use this generator"}</SectionHeading>
        <Prose><p>{"The top box works like a stencil, redrawing your words 132 ways at once. Settle the spelling first; a letter typed later inside Discord arrives plain and breaks the pattern."}</p></Prose>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2">
          <li key={0} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]">
            <span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">1</span>
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">1</span>
            <p className="relative text-[15px] leading-relaxed text-text-secondary">{"Put the exact words in the box, for instance "} <code className={codeClass}>{"Nova"}</code> {" or "} <code className={codeClass}>{"gg only"}</code> {"."}</p>
          </li>
          <li key={1} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]">
            <span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">2</span>
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">2</span>
            <p className="relative text-[15px] leading-relaxed text-text-secondary">{"Narrow the grid with a category, or switch Safe-only on when the name must survive older phones."}</p>
          </li>
          <li key={2} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]">
            <span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">3</span>
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">3</span>
            <p className="relative text-[15px] leading-relaxed text-text-secondary">{"Press Copy under your chosen result."}</p>
          </li>
          <li key={3} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]">
            <span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">4</span>
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">4</span>
            <p className="relative text-[15px] leading-relaxed text-text-secondary">{"Drop the result into Discord, save, and glance at it in the member list at small size."}</p>
          </li>
        </ol>
        <Prose><p>{"Decorate holds frames and symbols; Customize mixes alphabets and controls digits and case. The length checker has a Discord setting capped at 32."}</p></Prose>
      </Section>
      <Section id="styles-you-can-make">
        <SectionHeading icon={WholeWord}>{"Discord font styles you can make"}</SectionHeading>
        <Prose><p>{"The 132 styles here cover dark gaming looks through soft cute lettering. Short names carry heavy decoration well, while longer bios read better in bold, small caps and spaced forms."}</p></Prose>
        <StyledTable caption="Discord font styles you can make table" head={["Group", "Example", "Best for"]}>
          <tr className={rowClass}><td className={firstCellClass}>{"Gaming"}</td><td className={cellClass}>{"𝕊𝕙𝕒𝕕𝕠𝕨 𝔽𝕠𝕩"}</td><td className={cellClass}>{"Clan tags, squad names"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Gothic"}</td><td className={cellClass}>{"𝔖𝔥𝔞𝔡𝔬𝔴 𝔉𝔬𝔵"}</td><td className={cellClass}>{"Dark servers, role names"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Bold"}</td><td className={cellClass}>{"𝐒𝐡𝐚𝐝𝐨𝐰 𝐅𝐨𝐱"}</td><td className={cellClass}>{"Display names, headings"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Cute"}</td><td className={cellClass}>{"Ⓢⓗⓐⓓⓞⓦ Ⓕⓞⓧ"}</td><td className={cellClass}>{"Soft profiles, friend servers"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Aesthetic"}</td><td className={cellClass}>{"Ｓｈａｄｏｗ Ｆｏｘ"}</td><td className={cellClass}>{"Bios, channel dividers"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Decorated"}</td><td className={cellClass}>{"★彡[ꜱʜᴀᴅᴏᴡ ꜰᴏx]彡★"}</td><td className={cellClass}>{"Announcements, server names"}</td></tr>
        </StyledTable>
        <Prose><p>{"A soft profile pairs circled letters with hearts and brackets such as ꒰ ꒱, while a bolder look uses double-struck or gothic shapes with a short symbol frame. Both come from the same character swap, so one strong alphabet with light decoration keeps a name readable."}</p></Prose>
        <Prose><p>{"Only A to Z and a to z convert in most styles. Digits convert in some alphabets, accented letters and emoji pass through unchanged, and a few alphabets lack a letter, leaving one plain character inside a styled word."}</p></Prose>
      </Section>
      <Section id="discord-markdown" tinted>
        <SectionHeading icon={Hash}>{"Discord Markdown: formatting inside messages"}</SectionHeading>
        <Prose><p>{"Messages have a second system that needs no generator at all. Discord reads Markdown symbols around plain letters and renders bold, italic, headings and more, while the underlying words stay ordinary text."}</p></Prose>
        <StyledTable caption="Discord Markdown: formatting inside messages table" head={["You type", "Result"]}>
          <tr className={rowClass}><td className={firstCellClass}><code className={codeClass}>{"**bold**"}</code></td><td className={cellClass}>{"Bold text"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}><code className={codeClass}>{"*italic*"}</code> {" or "} <code className={codeClass}>{"_italic_"}</code></td><td className={cellClass}>{"Italic text"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}><code className={codeClass}>{"***bold italic***"}</code></td><td className={cellClass}>{"Bold italic text"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}><code className={codeClass}>{"__underline__"}</code></td><td className={cellClass}>{"Underlined text"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}><code className={codeClass}>{"~~strikethrough~~"}</code></td><td className={cellClass}>{"Crossed-out text"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}><code className={codeClass}>{"# heading"}</code></td><td className={cellClass}>{"Large heading"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}><code className={codeClass}>{"## heading"}</code></td><td className={cellClass}>{"Medium heading"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}><code className={codeClass}>{"-# small text"}</code></td><td className={cellClass}>{"Small grey subtext"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}><code className={codeClass}>{"> quote"}</code></td><td className={cellClass}>{"Block quote"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}><code className={codeClass}>{"||spoiler||"}</code></td><td className={cellClass}>{"Hidden spoiler text"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}><code className={codeClass}>{"`code`"}</code></td><td className={cellClass}>{"Inline code"}</td></tr>
        </StyledTable>
        <Prose><p>{"Headings and subtext need the start of a line, with a space after the symbols. These Markdown commands render in messages and bios, never in name fields, where "} <code className={codeClass}>{"**name**"}</code> {" shows its asterisks."}</p></Prose>
        <Prose><p>{"Discord also has a native small-text option: the "} <code className={codeClass}>{"-#"}</code> {" subtext line, which Discord renders small and grey in messages. Tiny Unicode letters are different: you paste them, so they also work in names where Markdown does nothing. Our "} <Link href="https://www.lingojam.online/small-text-generator" className={inlineLink}>{"small text generator"}</Link> {" makes those raised and lowered forms."}</p></Prose>
      </Section>
      <Section id="ansi-colour">
        <SectionHeading icon={Palette}>{"Coloured text with ANSI code blocks"}</SectionHeading>
        <Prose><p>{"Colour is a third system, and it works only inside code blocks in messages. A block opened with three backticks and the word ansi can contain ANSI escape sequences that colour the text on desktop and web clients."}</p></Prose>
        <Prose><p>{"Those sequences need an escape character that cannot be typed normally, so they are usually copied from a ready-made ANSI snippet. Text codes run 30 to 37, backgrounds 40 to 47, with 1 for bold, 4 for underline and 0 to reset."}</p></Prose>
        <Prose><p>{"Mobile support is unreliable: phones may show the block plain. Never let colour carry meaning alone, and remember colour never works in names, bios or channel labels."}</p></Prose>
      </Section>
      <Section id="where-it-works" tinted>
        <SectionHeading icon={LayoutGrid}>{"Where styled text works on Discord"}</SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0 space-y-4">
            <Prose><p>{"Each field follows its own rules, and the username is the strictest of all. Knowing which field accepts what prevents most failed saves."}</p></Prose>
          </div>
          <DiscordImage testId="discord-image-channels" src="/images/discord/discord-channel-fonts-list.webp" alt="Server channel list illustration with announcements, general-chat and game-night channels, in burgundy and pink" />
        </div>
        <StyledTable caption="Where styled text works on Discord table" head={["Field", "Unicode styles", "Markdown", "Limit"]}>
          <tr className={rowClass}><td className={firstCellClass}>{"Display name"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"No"}</td><td className={cellClass}>{`${platformLimitLabel("discordDisplayName")} characters`}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Server nickname"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"No"}</td><td className={cellClass}>{`${platformLimitLabel("discordDisplayName")} characters`}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Username"}</td><td className={cellClass}>{"No"}</td><td className={cellClass}>{"No"}</td><td className={cellClass}>{`${platformLimitLabel("discordUsername")} characters`}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"About Me bio"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{`${platformLimit("discordBio")} characters`}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Message"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{`${platformLimit("discordMessage").toLocaleString()} characters`}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Text channel name"}</td><td className={cellClass}>{"Partly"}</td><td className={cellClass}>{"No"}</td><td className={cellClass}>{"1 to 100 characters"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Server name"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"No"}</td><td className={cellClass}>{"2 to 100 characters"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Role name"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"No"}</td><td className={cellClass}>{"100 characters"}</td></tr>
        </StyledTable>
        <Prose><p>{"Picture two nameplates. Your @handle is an ID card accepting only lowercase letters, digits, underscore and single periods, so styled letters cannot live inside it. The public nameplate above it is where styled names belong, free from this page; Nitro matters only when Discord supplies the lettering itself."}</p></Prose>
        <Prose><p>{"Scope differs too: a styled display name follows you everywhere, while a styled nickname relabels you in one community only. That box sits behind a permission toggle, and staff can clear nicknames that clash with server rules."}</p></Prose>
        <Prose><p>{"Channels act like filing labels. Channel names often lose capitals, spaces turn into hyphens and some styled letters vanish on save, so trial a pattern on one spare channel first. Category headings forgive more, making them the natural home for heavier styling."}</p></Prose>
        <Prose><p>{"Server names are forgiving too: decorate the edges, keep the recognisable word easy to spot."}</p></Prose>
      </Section>
      <Section id="limits-and-counting">
        <SectionHeading icon={Ruler}>{"Character limits and counting"}</SectionHeading>
        <Prose><p>{"Styled names run into limits sooner than plain text, because styled letters can count double. Plenty of mathematical letters occupy a double-width slot in storage, so a name that looks 20 characters long may be tallied as 40 and refuse to save. Discord does not publish its counting rule, so trust the counter inside the app over any estimate."}</p></Prose>
        <Prose><p>{`Display names and nicknames cap at ${platformLimit("discordDisplayName")} characters; usernames run ${platformLimitLabel("discordUsername")}. The About Me limit is ${platformLimit("discordBio")} characters, raised from 190 in September 2026, though older help pages still show 190. Messages hold ${platformLimit("discordMessage").toLocaleString()} characters, or 4,000 with full Nitro.`}</p></Prose>
        <Prose><p>{"Official source: "} <a href="https://support.discord.com/hc/en-us/articles/12620128861463-New-Usernames-Display-Names" target="_blank" rel="noopener noreferrer" className={inlineLink}>{"Discord help on usernames and display names"}</a> {" gives the username and display-name limits above. Other figures here are reported, not official."}</p></Prose>
        <Prose><p>{"Channel names allow 1 to 100 characters, and Discord publishes no single official list of allowed channel-name characters. Symbols such as ★, ・ and ꒰ ꒱ often save while others are removed, so test one channel before applying a pattern."}</p></Prose>
      </Section>
      <Section id="nitro-and-tags" tinted>
        <SectionHeading icon={Crown}>{"Nitro name styles and server tags"}</SectionHeading>
        <Prose><p>{"Display Name Styles is Discord's Nitro answer: real fonts such as Tempo, Sakura and Medieval (12 in total, as reported in December 2026), plus colour effects a server can switch off."}</p></Prose>
        <Prose><p>{"Those options keep plain letters underneath, so search, mentions and screen readers work normally. Pasted styles are free and more varied, but their characters are unusual."}</p></Prose>
        <Prose><p>{"Paid features never unlock Unicode in the username; display name symbols were always free."}</p></Prose>
      </Section>
      <Section id="symbols-and-ideas">
        <SectionHeading icon={Star}>{"Symbols, names and ready-made ideas"}</SectionHeading>
        <Prose><p>{"Symbol sets such as ★ ☆ ✦ ♡ ☾ ❀ and dividers like ・ or ┃ are ordinary Unicode characters. They paste into display names, nicknames, bios and some channel names, and each one counts toward the field limit."}</p></Prose>
        <Prose><p>{"Decoration at the edges with a plain core, such as "} <code className={codeClass}>{"★ Nova ★"}</code> {", stays searchable and mentionable. Fully styled names can vanish from plain-word search."}</p></Prose>
        <Prose><p>{"Fancy text for announcements works when the heading is styled and the body stays plain. Our "} <Link href="https://www.lingojam.online/fancy-text-generator" className={inlineLink}>{"fancy text generator"}</Link> {" covers wider alphabets for headings."}</p></Prose>
      </Section>
      <Section id="image-fonts" tinted>
        <SectionHeading icon={ImageIcon}>{"Image fonts for server graphics"}</SectionHeading>
        <Prose><p>{"The Image Fonts tab renders your text as a picture in 24 display typefaces, including Oswald, Bebas Neue, Cinzel, Playfair Display and Nosifer. Download the result as PNG or SVG, with transparent, white, cream and dark backdrop choices."}</p></Prose>
        <Prose><p>{"Use the downloads for banners, event posters and server icons. Name fields take characters only, so a picture will never fit there. The same picture approach powers our "} <Link href="https://www.lingojam.online/instagram-fonts" className={inlineLink}>{"instagram fonts"}</Link> {" page."}</p></Prose>
      </Section>
      <Section id="common-problems">
        <SectionHeading icon={Wrench}>{"Common Discord font problems"}</SectionHeading>
        <SubHeading>{"Why does my styled name show boxes on some phones?"}</SubHeading>
        <Prose><p>{"An empty rectangle, often called tofu, appears when the phone has no drawing for that code point. Your text is intact; the handset simply cannot paint it. Older Android builds and budget devices miss newer symbol ranges first, while bold, italic and monospace letters from the mathematical block render almost everywhere."}</p></Prose>
        <Prose><p>{"Fix it by swapping the alphabet before touching anything else. Turn on Safe-only, copy one of those 12 results, and view your profile from a second phone or ask a friend for a screenshot. If boxes survive, drop frames and rare symbols next, since decoration fails more often than the letters themselves."}</p></Prose>
        <SubHeading>{"Why will Discord not accept my styled username?"}</SubHeading>
        <Prose><p>{"Length is rarely the culprit. The handle checks each character against a short guest list (lowercase a to z, digits, underscore, periods never side by side); a styled letter, space or star is not on it, so the edit bounces."}</p></Prose>
        <Prose><p>{"Split the job instead. Leave the handle boring and typeable, and give the decorated version to the display name, the label rendered next to your messages and avatar."}</p></Prose>
        <SubHeading>{"Why did my channel name change when I saved it?"}</SubHeading>
        <Prose><p>{"Saving triggers a cleanup pass on text channels. Capitals fold to lowercase, gaps between words become hyphens, and characters Discord dislikes in that field disappear without a warning. The result can look quite different from what you pasted."}</p></Prose>
        <Prose><p>{"Trial the pattern on a throwaway channel first. Categories tolerate capitals and spaces far better, so heavy styling belongs there, with one ordinary word left in each channel name for the jump search."}</p></Prose>
        <SubHeading>{"Why can nobody find my styled name in search?"}</SubHeading>
        <Prose><p>{"Search compares exact characters. A double-struck capital and a plain capital are different code points, so a member typing the ordinary spelling gets no match. The same gap affects mention autocomplete and message search."}</p></Prose>
        <Prose><p>{"Leave at least one everyday word untouched in names people must locate. Decoration around a readable core keeps the look while restoring findability."}</p></Prose>
        <SubHeading>{"Why did a moderator reset my nickname?"}</SubHeading>
        <Prose><p>{"Discord allowing a character does not oblige a server to accept it. Staff must read names aloud, type them into commands and tell members from bots; AutoMod lists can catch profile text too."}</p></Prose>
        <Prose><p>{"Treat the reset as a question, not a puzzle to outsmart. Ask what format that community expects; a plain core with modest symbols at the ends tends to survive where a fully converted alphabet did not."}</p></Prose>
        <SubHeading>{"Why does coloured text look plain on my phone?"}</SubHeading>
        <Prose><p>{"ANSI sequences inside code blocks are a desktop and web behaviour. The mobile apps frequently render the block as ordinary monospace text, so the colour layer vanishes while the words remain."}</p></Prose>
        <Prose><p>{"Treat colour as a bonus for desktop readers. Announcements must still make sense with colour ignored."}</p></Prose>
      </Section>
      <Section id="tips" tinted>
        <SectionHeading icon={Lightbulb}>{"Tips for readable styled names"}</SectionHeading>
        <Prose><p>{"Pick a single alphabet and let symbols do the decorating at both ends. In a long bio, styling only the opening line keeps the rest effortless to scan."}</p></Prose>
        <Prose><p>{"Judge the result at member-list size, not in the editor. Stacked zalgo marks clip in small rows, and boxes show up on phones long before they show up on a desktop. A quick mobile preview catches both."}</p></Prose>
        <Prose><p>{"Assistive software might spell out each unusual character in full, or pass over it in silence. Keeping one plain word in the name gives assistive tools and new friends a reliable anchor."}</p></Prose>
      </Section>
      <Section id="faq">
        <SectionHeading icon={MessageCircle}>{"Frequently asked questions"}</SectionHeading>
        <HomeFaqAccordion items={DISCORD_FAQ_ITEMS} />
      </Section>
    </div>
  );
}
