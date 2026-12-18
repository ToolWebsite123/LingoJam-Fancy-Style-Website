import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Check,
  ClipboardPaste,
  Copy,
  Gamepad2,
  Keyboard,
  Layers,
  Lightbulb,
  Mail,
  MessageCircle,
  MousePointerClick,
  Play,
  Sparkles,
  TriangleAlert,
  Type,
  X,
} from "lucide-react";
import { HomeFaqAccordion, type HomeFaqItem } from "./HomeFaqAccordion";
import { withTableDataLabels } from "./contentTableLabels";
import { platformLimit } from "@/lib/platform-limits";

/**
 * Home page content supplied by Max (Google Doc "LingoJam Home Page
 * Content", 16 Dec 2026). Copy is reproduced exactly; only layout,
 * boxes, tables and internal links are added. The doc's H1 is rendered
 * as the section's styled H2 so the page keeps a single H1 (the hero).
 */

export const HOME_FAQ_ITEMS: readonly HomeFaqItem[] = [
  {
    question: "Is LingoJam free to use?",
    answer:
      "LingoJam Online gives you a font generator with no sign-up or app downloads on every page.",
  },
  {
    question: "Is this site the same as lingojam.com?",
    answer:
      "No. This is an independent site of free text and font tools. The translator builder that many people search for as lingo jam is on lingojam.com, a separate website.",
  },
  {
    question: "What is a font generator?",
    answer:
      "It is a text writer tool that rewrites your words with lookalike Unicode characters, so the result looks like a different font but stays plain text you can paste anywhere.",
  },
  {
    question: "How do I change the font on Instagram or WhatsApp?",
    answer:
      "Neither app has a font menu for bios or names. Here is how to change font style in both: generate the style on this site, copy it, and paste it into the field.",
  },
  {
    question: "How do you copy and paste with a keyboard?",
    answer:
      "Select the text and press Ctrl+C to copy it, then click where you want it and press Ctrl+V to paste. On a Mac, use Cmd+C and Cmd+V instead.",
  },
  {
    question: "What font style is this, and where can I find a font like this?",
    answer:
      "Paste the styled text into the input box of any style page and compare it with the previews. Most copied font letters match one of the bold, script, gothic, double-struck, bubble or small caps sets in the styles table.",
  },
  {
    question: "Does it work in Word or Google Docs?",
    answer:
      "Yes, the characters paste in and keep their look. They do not change with the font menu, though, so use them for headings or decoration rather than body text.",
  },
  {
    question: "Can I use it as a text generator for games?",
    answer:
      "Yes. The gaming name tools add symbols and stylish letters for nicknames in games like Free Fire and PUBG, as long as the game's name field accepts Unicode.",
  },
];

const STEPS = [
  "Write the name, word or sentence you want to style in the box above.",
  "Look down the preview list and pick a font style: font names are printed above every sample.",
  "Hit the copy icon beside your pick, and the styled version lands on your clipboard.",
  "Switch to the app or website where it will go and tap inside its text box.",
  "Paste with Ctrl+V on Windows or Cmd+V on a Mac; on a phone, press and hold the box, then choose Paste.",
  "Preview the result before saving, since some fields refuse certain characters.",
] as const;

const TOOL_GROUPS = [
  {
    group: "Fancy text",
    tools:
      "Fancy text, cursive, bold, italic, gothic, bubble, small text, small caps, monospace, Custom Style Builder",
    get: "Different fonts for names, bios and posts",
  },
  {
    group: "Effects",
    tools: "Upside down, mirror, zalgo (glitch), vaporwave, decorated text, fancy symbols",
    get: "Flipped, reversed, glitchy or decorated text",
  },
  {
    group: "Social media",
    tools: "Instagram, Discord, TikTok, WhatsApp, Facebook and X fonts",
    get: "Styles grouped for each app's bio, name and post fields",
  },
  {
    group: "Gaming names",
    tools: "Free Fire and PUBG stylish names, Roblox usernames, clan and gaming names",
    get: "Nicknames with symbols for game profiles",
  },
  {
    group: "Converters and popular translators",
    tools: "Morse code, binary, Pig Latin, Text Repeater",
    get: "Coded, translated or repeated text",
  },
] as const;

const FONT_STYLES = [
  ["Bold sans", "𝗛𝗲𝗹𝗹𝗼", "Headlines in posts, emphasis in bios", "Overuse makes long text hard to read"],
  ["Italic", "𝐻𝑒𝑙𝑙𝑜", "Quotes and soft emphasis", "Letter h has a special code, so a few older generators break it"],
  ["Cursive script", "𝓗𝓮𝓵𝓵𝓸", "Names, aesthetic bios", "Thin script can be hard to read at small sizes"],
  ["Gothic (Fraktur)", "𝔊𝔬𝔱𝔥𝔦𝔠", "Gaming names, dark themes", "Some letters look alike (𝔐 and 𝔚)"],
  ["Double-struck", "𝔻𝕠𝕦𝕓𝕝𝕖", "Logos in bios, titles", "Hard to read in long sentences"],
  ["Bubble (circled)", "Ⓑⓤⓑⓑⓛⓔ", "Playful posts", "Symbols and punctuation have no circled form"],
  ["Small caps", "ꜱᴍᴀʟʟ ᴄᴀᴘꜱ", "Clean, minimal names", "Unicode has no true small capital x"],
  ["Monospace", "𝚃𝚢𝚙𝚎", "Typewriter look", "Wide spacing uses more of a field's width"],
  ["Upside down", "uʍop ǝpısdn", "Jokes and memes", "Text must be read in reverse order"],
  ["Zalgo", "Z̷̢a̸l̵g̶o̴", "Horror or glitch posts", "Some apps strip or cap combining marks"],
] as const;

const IDEAS = [
  { icon: Camera, text: "Instagram, TikTok and X bios, captions and comments" },
  { icon: MessageCircle, text: "Discord display names, server names and channel names" },
  { icon: Gamepad2, text: "Game nicknames, clan tags and squad names" },
  { icon: Play, text: "YouTube video titles and descriptions, used sparingly" },
  { icon: MessageCircle, text: "Text to copy into chats, such as WhatsApp or Telegram messages" },
  { icon: Sparkles, text: "Headings on party invitations, posters and personal notes" },
  { icon: Mail, text: "Short signatures at the end of emails or forum posts" },
] as const;

const INSTAGRAM_FIELDS = [
  ["Username (@handle)", "No: letters, numbers, periods and underscores only", `${platformLimit("instagramUsername")} characters (reported)`, false],
  ["Name (display name)", "Yes", `${platformLimit("instagramName")} characters (reported)`, true],
  ["Bio", "Yes", `${platformLimit("instagramBio")} characters`, true],
  ["Captions and comments", "Yes", "2,200 characters", true],
] as const;

const COMPARISON = [
  ["What you get", "Unicode characters", "A .ttf or .otf typeface"],
  ["Install needed", "No", "Yes, on each device"],
  ["Works in Instagram, Discord, games", "Yes, in text fields", "No, apps use their own font"],
  ["Works in Word, Canva, Photoshop", "Yes, but stays as symbols", "Yes, with full control of size and weight"],
  ["Readers see the same look", "Mostly, if their device has the glyphs", "Only if they have the font installed"],
] as const;

const PROBLEMS = [
  {
    q: "Why do letters show as boxes or question marks?",
    a: "The character exists, but the viewer's device has no glyph for it, so it draws an empty box (often called tofu). Older phones, old email clients and a few apps are the usual cause. Stick to bold, italic and small caps for anything important, since those blocks have the widest support.",
  },
  {
    q: "Why does the text disappear after I post it?",
    a: "Some websites clean posts before saving them and delete characters they do not allow. This is a rule of that site, not a fault in the copied text, so switch to plain text or a simpler style there.",
  },
  {
    q: "Why does my friend see blocks in a text message?",
    a: "You may see the styled letters on your phone while the person you send them to sees blocks, question marks or nothing. Their phone lacks the glyphs, so send styled text in apps that both of you use, and keep important messages plain.",
  },
  {
    q: "Why does the app say my name is invalid?",
    a: "Handles and usernames often allow only plain letters, numbers and a few symbols. Put the styled version in the display name or bio instead, and keep the @handle plain.",
  },
  {
    q: "Why does the character count jump?",
    a: "Styled letters from the maths block sit outside the basic Unicode plane, so some apps count each one as two characters. On X, for example, a fully bold post fits only about half as many letters within the 280-character limit. Paste first and check the counter before you save a bio.",
  },
  {
    q: "Why can't people find me in search?",
    a: "Search engines and in-app search match plain letters, and 𝗁𝖾𝗅𝗅𝗈 shares no characters with hello. Keep your real name in plain text somewhere in the profile so you can still be found.",
  },
  {
    q: "Why do screen readers read it letter by letter?",
    a: "Assistive tools often read each styled character by its Unicode name, for example “mathematical bold capital H”, or skip it. Use fonts copy paste styles for short decorative parts, and keep key information such as links, prices and contact details in plain text.",
  },
] as const;

const TIPS = [
  "Style a word or a short line, not a whole paragraph.",
  "Mix one fancy style with plain text so the important words stand out.",
  "Test lettering fonts on a second phone before using them in a bio or channel name.",
  "Keep a plain copy of anything you style, in case a field strips the characters.",
] as const;

function Section({
  id,
  tinted = false,
  children,
}: {
  id: string;
  tinted?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-24 ${tinted ? "bg-bg-subtle/60" : ""}`}
    >
      <div className="home-reveal mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        {children}
      </div>
    </section>
  );
}

function SectionHeading({
  icon: Icon,
  children,
}: {
  icon: typeof Type;
  children: ReactNode;
}) {
  return (
    <div className="mb-8 flex items-start gap-4 sm:mb-10">
      <span
        aria-hidden="true"
        className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#800F3A] text-white shadow-[0_10px_20px_-8px_rgba(128,15,58,0.6)]"
      >
        <Icon className="h-5 w-5" />
      </span>
      <h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.015em] text-text-main sm:text-[32px]">
        {children}
      </h2>
    </div>
  );
}

function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="w-full space-y-4 text-[15px] leading-relaxed text-text-secondary sm:text-base">
      {children}
    </div>
  );
}

const inlineLink =
  "font-semibold text-brand-primary underline decoration-brand-primary/40 underline-offset-4 transition-colors hover:decoration-brand-primary";

/**
 * Decorative illustration on the right side of its section on
 * tablet/desktop (max 460px wide), full container width below the
 * heading on mobile. Intrinsic 1200x800 size avoids layout shift.
 */
function HomeImage({
  src,
  alt,
  testId,
}: {
  src: string;
  alt: string;
  testId: string;
}) {
  return (
    <figure className="order-1 w-full md:order-2 md:max-w-[340px] lg:max-w-[460px]">
      <Image
        data-testid={testId}
        src={src}
        alt={alt}
        width={1200}
        height={800}
        loading="lazy"
        sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 340px, 460px"
        className="aspect-[16/10] h-auto w-full rounded-3xl border border-border-subtle bg-white object-cover shadow-[var(--shadow-list)]"
      />
    </figure>
  );
}

function StyledTable({
  caption,
  head,
  minWidth = "min-w-[640px]",
  children,
}: {
  caption: string;
  head: readonly string[];
  minWidth?: string;
  children: ReactNode;
}) {
  return (
    <div className="content-table-wrap overflow-x-auto rounded-3xl border border-border-subtle bg-bg-card shadow-[var(--shadow-list)]">
      <table className={`content-table w-full ${minWidth} border-collapse text-left text-sm`}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-[#800F3A] text-white">
            {head.map((h) => (
              <th key={h} scope="col" className="px-5 py-4 font-bold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{withTableDataLabels(children, head)}</tbody>
      </table>
    </div>
  );
}

const rowClass =
  "border-t border-border-subtle transition-colors hover:bg-bg-subtle/70";
const cellClass = "px-5 py-4 align-top leading-relaxed text-text-secondary";
const firstCellClass = "px-5 py-4 align-top font-bold text-text-main";

export function HomeContent() {
  return (
    <div data-testid="home-content">
      {/* Intro — doc H1 rendered as styled H2 (single H1 stays in hero) */}
      <Section id="font-generator">
        <div className="space-y-8">
          <div>
            <SectionHeading icon={Type}>
              LingoJam Font Generator: Copy and Paste Fonts for Any Text
            </SectionHeading>
            <Prose>
              <p>
                LingoJam is a free font generator and text converter that
                turns plain words into bold, cursive, gothic, bubble, tiny
                and upside down styles. Enter your words once, watch each
                style change as you type, and grab the one you want in a
                single tap. No sign-up
                and no download are needed.
              </p>
              <p>
                Open the{" "}
                <Link href="/tools" className={inlineLink}>
                  full list of text tools
                </Link>{" "}
                to pick a style generator, a social media font page or a
                gaming name maker.
              </p>
            </Prose>
          </div>
          <div
            aria-hidden="true"
            className="home-float grid grid-cols-2 gap-3 sm:grid-cols-4"
          >
            {["𝗕𝗼𝗹𝗱", "𝒮𝒸𝓇𝒾𝓅𝓉", "𝔊𝔬𝔱𝔥𝔦𝔠", "Ⓑⓤⓑⓑⓛⓔ"].map((sample) => (
              <div
                key={sample}
                className="flex min-h-24 items-center justify-center rounded-3xl border border-border-subtle bg-bg-card px-3 text-center text-xl font-bold text-brand-primary shadow-[var(--shadow-list)]"
              >
                {sample}
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section id="what-lingojam-does" tinted>
        <SectionHeading icon={Sparkles}>
          What LingoJam Online does
        </SectionHeading>
        <div className="w-full space-y-4">
          {[
            "The site works as a font changer for places that only accept plain text, such as an Instagram bio, a Discord name or a game chat. It swaps each normal letter for a lookalike character, so 𝗕𝗼𝗹𝗱 and 𝒮𝒸𝓇𝒾𝓅𝓉 are really different characters, not a new typeface. That is why the result survives copy and paste: the app shows the characters in its own font, and the shape comes along with them.",
            "The site groups its tools into fancy text, social media, gaming names and text converters, so you can jump straight to the style you need. Each tool page has an input box, a live preview and a copy button. Nothing has to be installed, and the tools work on phones, tablets and desktop browsers.",
            "LingoJam text styles also work as a quick text maker for short pieces: a name, a caption, a heading or a long text copy paste for a post. Letters A to Z change in every style. Numbers change only in styles that have their own digits, such as bold, monospace, double-struck and bubble. In script, gothic and italic they stay plain, and emojis and most punctuation do not change.",
          ].map((text) => (
            <p
              key={text.slice(0, 24)}
              className="text-[15px] leading-relaxed text-text-secondary"
            >
              {text}
            </p>
          ))}
        </div>
      </Section>

      <Section id="how-to-copy">
        <SectionHeading icon={Copy}>How to copy and paste fonts</SectionHeading>
        <Prose>
          <p>
            Each tool follows the same short routine, for a single word or a
            whole bio:
          </p>
        </Prose>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((step, i) => (
            <li
              key={step}
              className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)] transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <span
                aria-hidden="true"
                className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10"
              >
                {i + 1}
              </span>
              <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">
                {i + 1}
              </span>
              <p className="relative text-[15px] leading-relaxed text-text-secondary">
                {step}
              </p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex gap-4 rounded-3xl border border-brand-primary/30 bg-bg-subtle/70 p-6">
          <ClipboardPaste
            aria-hidden="true"
            className="mt-0.5 h-6 w-6 shrink-0 text-brand-primary"
          />
          <p className="text-[15px] leading-relaxed text-text-secondary">
            When the copy icon fails on a phone, highlight the styled line
            yourself and use the phone&apos;s built-in Copy option. Pages opened
            from a link inside Instagram or Facebook load in that app&apos;s
            built-in browser, which can block the copy button, so use its menu
            to open the page in Chrome or Safari.
          </p>
        </div>
      </Section>

      <Section id="all-text-tools" tinted>
        <SectionHeading icon={Layers}>All text tools on this site</SectionHeading>
        <Prose>
          <p>
            Most tools below are a text font generator with their own set of
            styles, while the converters turn text into codes:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="All text tools on this site"
            head={["Tool group", "Tools included", "What you get"]}
          >
            {TOOL_GROUPS.map((row) => (
              <tr key={row.group} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {row.group}
                </th>
                <td className={cellClass}>{row.tools}</td>
                <td className={cellClass}>{row.get}</td>
              </tr>
            ))}
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                Urdu and bios
              </th>
              <td className={cellClass}>
                <Link href="/urdu-stylish-text" className={inlineLink}>
                  Urdu Stylish Text
                </Link>
                {", "}
                <Link href="/bio-builder" className={inlineLink}>
                  Bio Builder
                </Link>
              </td>
              <td className={cellClass}>
                Decorated Urdu names and ready-made profile bios
              </td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            The Custom Style Builder works as a lettering creator online: you
            mix symbols and letter styles into a look of your own, then copy it
            like any other style.
          </p>
        </Prose>
      </Section>

      <Section id="font-styles">
        <SectionHeading icon={Type}>Font styles you can make</SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-2 min-w-0 md:order-1">
            <Prose>
              <p>
                The table shows the main alphabet fonts, a sample of each, and
                where they tend to display well:
              </p>
            </Prose>
            <div
              aria-hidden="true"
              className="mt-6 grid grid-cols-2 gap-3"
            >
              {FONT_STYLES.slice(0, 4).map(([style, sample]) => (
                <div
                  key={style}
                  className="rounded-3xl border border-border-subtle bg-bg-card px-4 py-5 text-center shadow-[var(--shadow-list)]"
                >
                  <div className="text-xl font-bold text-brand-primary">
                    {sample}
                  </div>
                  <div className="mt-1 text-xs font-semibold tracking-wide text-text-secondary uppercase">
                    {style}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <HomeImage
            testId="home-image-alphabet"
            src="/images/home/fancy-alphabet-letters.webp"
            alt="Fancy alphabet letters A to Z in burgundy and pink script, gothic, bubble and bold styles with a feather quill"
          />
        </div>
        <div className="mt-10">
          <StyledTable
            caption="Font styles you can make"
            head={["Style", "Sample", "Good for", "Watch out for"]}
            minWidth="min-w-[720px]"
          >
            {FONT_STYLES.map(([style, sample, good, watch]) => (
              <tr key={style} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {style}
                </th>
                <td className="px-5 py-4 align-top text-lg font-bold whitespace-nowrap text-brand-primary">
                  {sample}
                </td>
                <td className={cellClass}>{good}</td>
                <td className={cellClass}>{watch}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            For a single style with more variations, the{" "}
            <Link href="/bold-font-generator" className={inlineLink}>
              bold text generator
            </Link>{" "}
            shows more bold variations on one page.
          </p>
        </Prose>
      </Section>

      <Section id="ideas" tinted>
        <SectionHeading icon={Lightbulb}>
          Ideas for using your copied fonts
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-2 min-w-0 md:order-1">
            <Prose>
              <p>
                Styled letters work almost anywhere you can type plain text:
              </p>
            </Prose>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {IDEAS.map(({ icon: Icon, text }) => (
            <li
              key={text}
              className="flex items-start gap-4 rounded-3xl border border-border-subtle bg-bg-card p-5 shadow-[var(--shadow-list)] transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-bg-subtle text-brand-primary"
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-[15px] leading-relaxed font-medium text-text-main">
                {text}
              </span>
            </li>
          ))}
            </ul>
          </div>
          <HomeImage
            testId="home-image-gaming"
            src="/images/home/gaming-legend-name.webp"
            alt="Stylish gaming nickname LEGEND in burgundy letters with a crown, gaming headset and controller"
          />
        </div>
      </Section>

      <Section id="profile-fields">
        <SectionHeading icon={Camera}>
          Which profile fields accept styled text?
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-2 min-w-0 md:order-1">
            <Prose>
              <p>
                Most text fields accept these characters, but profile fields
                have their own rules. Instagram shows the pattern clearly:
              </p>
            </Prose>
            <div className="mt-6">
              <StyledTable
                caption="Which Instagram profile fields accept styled text"
                head={["Instagram field", "Styled text accepted?", "Limit"]}
                minWidth="min-w-[520px]"
              >
            {INSTAGRAM_FIELDS.map(([field, accepted, limit, yes]) => (
              <tr key={field} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {field}
                </th>
                <td className={cellClass}>
                  <span className="inline-flex items-center gap-2">
                    {yes ? (
                      <Check
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-emerald-600"
                      />
                    ) : (
                      <X
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-red-600"
                      />
                    )}
                    {accepted}
                  </span>
                </td>
                <td className={`${cellClass} whitespace-nowrap`}>{limit}</td>
              </tr>
            ))}
              </StyledTable>
            </div>
          </div>
          <HomeImage
            testId="home-image-phone-bio"
            src="/images/home/instagram-bio-fonts-phone.webp"
            alt="Phone showing an Instagram profile with a stylish aesthetic bio in fancy fonts, surrounded by burgundy letter tiles"
          />
        </div>
        <Prose>
          <p className="mt-6">
            The same pattern applies on most apps: the handle people type to
            find you stays plain, while the display name, bio and posts accept
            fun fonts. The{" "}
            <Link href="/instagram-fonts" className={inlineLink}>
              Instagram fonts page
            </Link>{" "}
            groups the styles that look best in bios and captions.
          </p>
        </Prose>
      </Section>

      <Section id="unicode" tinted>
        <SectionHeading icon={Keyboard}>
          What is Unicode, and how do copied fonts work?
        </SectionHeading>
        <div className="grid gap-5 lg:grid-cols-2">
          {[
            "Copied fonts are not font files. They are Unicode characters, and Unicode is the shared list of characters that phones, computers and apps use, where every letter, symbol and emoji has its own number. As of Unicode 18.0 (released September 2026), the list holds more than 172,000 characters across hundreds of writing systems and symbol sets.",
            "Inside that list are whole alphabets that only look like styled Latin letters. The Mathematical Alphanumeric Symbols block, built for maths notation, holds bold, italic, script, Fraktur, double-struck and monospace letter fonts. Circled and squared letters come from the enclosed alphanumeric blocks, small caps come from phonetic alphabets, and glitch text stacks combining marks on top of each letter.",
            "A real font file is different: it is a set of drawings that a website or app applies to normal letters. You cannot paste Comic Sans into an Instagram bio, because the app decides which font to use. You can paste the lookalike characters, because they are text, not drawings.",
            "Accented letters such as é or ñ, and scripts such as Urdu, Hindi or Arabic, stay unchanged in these tools. Unicode does include some styled Greek and Arabic letters, but they were made for mathematics, so this generator styles the basic Latin alphabet.",
          ].map((text) => (
            <article
              key={text.slice(0, 24)}
              className="rounded-3xl border border-border-subtle bg-bg-card p-6 text-[15px] leading-relaxed text-text-secondary shadow-[var(--shadow-list)]"
            >
              {text}
            </article>
          ))}
        </div>
      </Section>

      <Section id="copy-paste-vs-installed">
        <SectionHeading icon={Layers}>
          Copy-paste fonts vs installed fonts
        </SectionHeading>
        <Prose>
          <p>
            Now that you know how copied fonts work, here is how they compare
            with a font file you download and install:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Copy-paste fonts vs installed fonts"
            head={[
              "Point",
              "Copy-paste styled text",
              "Downloaded font file (dafont style sites)",
            ]}
            minWidth="min-w-[680px]"
          >
            {COMPARISON.map(([point, copyPaste, downloaded]) => (
              <tr key={point} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {point}
                </th>
                <td className={cellClass}>{copyPaste}</td>
                <td className={cellClass}>{downloaded}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            In Word or Google Docs, pasted styled letters keep their shape, but
            spell check and search treat them as symbols. For documents, pick a
            real typeface from the font menu instead, and use copy-paste styles
            for social posts and names.
          </p>
        </Prose>
      </Section>

      <Section id="common-problems" tinted>
        <SectionHeading icon={TriangleAlert}>
          Common copy and paste problems and fixes
        </SectionHeading>
        <Prose>
          <p>
            These are the questions people ask most often in forums and help
            threads about font copy and paste, with a fix for each.
          </p>
        </Prose>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {PROBLEMS.map((item) => (
            <article
              key={item.q}
              className="rounded-3xl border border-border-subtle bg-bg-card p-6 shadow-[var(--shadow-list)] transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <h3 className="mb-3 flex items-start gap-3 text-base font-bold text-text-main">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bg-subtle font-display text-brand-primary"
                >
                  ?
                </span>
                <span className="pt-1">{item.q}</span>
              </h3>
              <p className="text-[15px] leading-relaxed text-text-secondary">
                {item.a}
              </p>
            </article>
          ))}
        </div>
      </Section>

      <Section id="tips">
        <SectionHeading icon={Lightbulb}>
          Tips for using fun fonts well
        </SectionHeading>
        <Prose>
          <p>A few habits keep styled text readable and working everywhere:</p>
        </Prose>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {TIPS.map((tip) => (
            <li
              key={tip}
              className="flex items-start gap-4 rounded-3xl border border-border-subtle bg-bg-card p-5 shadow-[var(--shadow-list)]"
            >
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
              >
                <Check className="h-4 w-4" />
              </span>
              <span className="text-[15px] leading-relaxed font-medium text-text-main">
                {tip}
              </span>
            </li>
          ))}
          <li className="flex items-start gap-4 rounded-3xl border border-brand-primary/30 bg-bg-subtle/70 p-5 sm:col-span-2">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <MousePointerClick className="h-4 w-4" />
            </span>
            <span className="text-[15px] leading-relaxed font-medium text-text-main">
              For tiny superscript-style text, the{" "}
              <Link href="/small-text-generator" className={inlineLink}>
                tiny text generator
              </Link>{" "}
              collects the small letter styles.
            </span>
          </li>
        </ul>
      </Section>

      <Section id="faq" tinted>
        <div className="w-full">
          <div className="mb-8 text-center sm:mb-10">
            <h2 className="font-display text-2xl font-bold tracking-[-0.015em] text-text-main sm:text-[32px]">
              Frequently asked questions
            </h2>
          </div>
          <HomeFaqAccordion items={HOME_FAQ_ITEMS} />
          <div className="mt-10 text-center">
            <Link
              href="/tools"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#800F3A] px-7 py-3 text-sm font-bold text-white uppercase shadow-[0_16px_30px_-12px_rgba(128,15,58,0.55)] transition-colors hover:bg-[#52001F]"
            >
              <span>Browse All Tools</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </Section>
    </div>
  );
}
