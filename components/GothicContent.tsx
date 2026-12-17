import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  Check,
  Copy,
  Crown,
  History,
  Keyboard,
  Layers,
  MessageCircle,
  Scale,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Swords,
  WholeWord,
  Wrench,
} from "lucide-react";
import { HomeFaqAccordion, type HomeFaqItem } from "./HomeFaqAccordion";
import { withTableDataLabels } from "./contentTableLabels";

/**
 * Gothic Font Generator page content supplied by Max (17 Dec 2026).
 * Copy is reproduced exactly; only layout, tables, images and internal
 * links are added. The content H1 is rendered as a styled H2 so the
 * page keeps a single H1 (the tool hero).
 */

export const GOTHIC_FAQ_ITEMS: readonly HomeFaqItem[] = [
  {
    question: "Is gothic text the same as old English text?",
    answer:
      "For copying and pasting, yes. Old English text, gothic text and text gothic searches all return the same Fraktur characters, and the label only describes the look, not the language.",
  },
  {
    question: "Is this an Old English translator?",
    answer:
      "No. A gothic font generator changes how letters look, not which words you use, so modern English stays modern English. The real Old English alphabet is shown above for reference.",
  },
  {
    question: "Can I use old English font copy paste in Word or Google Docs?",
    answer:
      "Yes, the characters paste into both, but they stay a fixed shape and some fonts show them unevenly. For a document, select ordinary text and apply Old English Text MT in Word or UnifrakturMaguntia in Google Docs, which also gives you digits.",
  },
  {
    question: "How do I copy and paste old English fonts on a phone?",
    answer:
      "Type in the box, tap the copy button beside a style and paste with a long press in the other app. The old English copy and paste and old English copy paste steps are the same on iPhone and Android, and a fancy old English font with frames from Decorate pastes the same way.",
  },
  {
    question: "Can I make a medieval font copy and paste for a game?",
    answer:
      "Yes, a medieval font copy paste works in most display-name fields. Test the name in the game first, because some games only draw a limited set of characters and will show boxes for the rest.",
  },
  {
    question:
      "What is the best old English writing font for handwriting practice?",
    answer:
      "Print a large sample in UnifrakturCook or Pirata One from the Image Fonts tab and trace it with a broad-nib pen. Keeping the pen at one fixed angle is what produces the thick and thin strokes of the old English writing style.",
  },
  {
    question: "Is LingoJam Online the same as lingojam.com?",
    answer:
      "No. LingoJam Online at lingojam.online is an independent site with its own tools, and it is not affiliated with lingojam.com.",
  },
  {
    question: "Is the gothic font generator free?",
    answer:
      "Yes. Every copy-and-paste style and every PNG or SVG download is free, with no sign-up and no watermark. To keep your data safe, avoid pasting passwords or other private details into any online text tool.",
  },
];

const FORMATS = [
  [
    "Unicode gothic text",
    "Copy-and-paste characters such as 𝔊𝔬𝔱𝔥𝔦𝔠",
    "Bios, display names, captions, chats",
  ],
  [
    "Image (PNG or SVG)",
    "A picture drawn in a real blackletter font",
    "Tattoo references, logos, posters, thumbnails",
  ],
  [
    "Font file (TTF or OTF)",
    "An installable typeface",
    "Word, Canva, Photoshop, Cricut, print work",
  ],
] as const;

const TAKEAWAYS = [
  "Gothic, blackletter, Fraktur and Old English generators online all hand you the same Unicode characters.",
  "Five light Fraktur capitals are borrowed from an older block, and no gothic digits exist.",
  "Each gothic letter uses two units of most character limits.",
  "Tattoos and print need a PNG or a real font, not pasted text.",
] as const;

const STEPS = [
  "Type your words, or tap a TRY sample such as Dark Knight, Medieval, Vampire, Old English, Tattoo or Est. 2026.",
  "Tap the chip for where the text is going (Instagram, WhatsApp, Discord, Roblox, PUBG / BGMI or Free Fire); the page flags a line that runs over that app's limit.",
  "Browse the styles, search them by name, or sort them by Popular or A to Z.",
  "Add crosses, daggers or frames with Decorate, or blend two styles with Customize.",
  "Copy one style, or use Copy All to test several at once in your app.",
  "Open Platform Preview to see the line inside eight social layouts before you paste it.",
] as const;

const NAMES = [
  [
    "Textura",
    "Tall, tightly woven book hand; the type of the Gutenberg Bible",
    "12th to 15th century",
  ],
  [
    "Rotunda",
    "Rounder, more open blackletter popular in Italy",
    "13th to 15th century",
  ],
  [
    "Schwabacher (Bastarda)",
    "Quicker, cursive-flavoured German blackletter",
    "Late 15th century",
  ],
  [
    "Fraktur",
    "German \"broken\" type with curly capitals",
    "1513 to the 1940s",
  ],
  [
    "Old English",
    "Trade name for heavy English blackletter, seen on mastheads and diplomas",
    "Caslon foundry, about 1760",
  ],
  [
    "Unicode gothic",
    "Mathematical Fraktur characters that look like blackletter",
    "Unicode 3.1, 2001",
  ],
] as const;

const MEANINGS = [
  "Blackletter: the medieval look this page produces.",
  "American sans-serif: 19th-century founders sold plain sans faces as Gothic, which is where Franklin Gothic and Century Gothic got their names.",
  "Japanese sans-serif: in Japan, a gothic font (ゴシック体) means a plain sans face.",
  "An ancient alphabet: the Gothic script devised by Bishop Ulfilas in the 4th century has its own Unicode block from U+10330 to U+1034F, and it looks nothing like blackletter.",
] as const;

const STYLES = [
  ["Gothic (Fraktur)", "𝔇𝔞𝔯𝔨 𝔎𝔫𝔦𝔤𝔥𝔱", "Mastheads, certificates, old-book titles"],
  ["Bold Gothic", "𝕯𝖆𝖗𝖐 𝕶𝖓𝖎𝖌𝖍𝖙", "Clan tags, metal names, dark backgrounds"],
  ["Gothic Caps", "𝔇𝔄ℜ𝔎", "One-word labels"],
  ["Small Caps Gothic Mix", "𝔇ᴀʀᴋ", "Names where only the first letter is ornate"],
  ["Spaced Gothic", "𝔙 𝔞 𝔪 𝔭", "Short aesthetic headers"],
  ["Double-Struck", "𝔻𝕒𝕣𝕜", "A hollow, engraved-sign feel"],
  ["Nordic Runic", "ᛞᚨᚱᚲ", "Viking or rune-themed names"],
] as const;

/** Fraktur capitals borrowed from Letterlike Symbols (holes in the block). */
const FRAKTUR_CAPITAL_EXCEPTIONS: Record<string, string> = {
  C: "ℭ",
  H: "ℌ",
  I: "ℑ",
  R: "ℜ",
  Z: "ℨ",
};

function codePointLabel(char: string): string {
  return `U+${(char.codePointAt(0) ?? 0).toString(16).toUpperCase()}`;
}

const ALPHABET_ROWS = Array.from({ length: 26 }, (_, i) => {
  const plain = String.fromCharCode(65 + i);
  const frakturCapital =
    FRAKTUR_CAPITAL_EXCEPTIONS[plain] ?? String.fromCodePoint(0x1d504 + i);
  const boldCapital = String.fromCodePoint(0x1d56c + i);
  return {
    plain,
    frakturCapital,
    frakturCode: codePointLabel(frakturCapital),
    boldCapital,
    boldCode: codePointLabel(boldCapital),
    frakturSmall: String.fromCodePoint(0x1d51e + i),
    boldSmall: String.fromCodePoint(0x1d586 + i),
  };
});

const OLD_ENGLISH_LETTERS = [
  ["Þ þ", "Thorn", "th, as in thin", "U+00DE, U+00FE"],
  ["Ð ð", "Eth", "th, as in that", "U+00D0, U+00F0"],
  ["Æ æ", "Ash", "a, as in cat", "U+00C6, U+00E6"],
  ["Ƿ ƿ", "Wynn", "w", "U+01F7, U+01BF"],
  ["Ȝ ȝ", "Yogh", "y or gh (Middle English)", "U+021C, U+021D"],
] as const;

const PLACES = [
  [
    "Instagram",
    "Username (@handle)",
    "Rejected; handles take only a to z, digits, . and _",
    "30",
  ],
  [
    "Instagram",
    "Name and bio",
    "Works, but search will not match it",
    "30 / 150",
  ],
  ["TikTok", "Username", "Not allowed", "2 to 24"],
  ["TikTok", "Nickname", "Works", "30"],
  [
    "Discord",
    "Username",
    "Not allowed: lowercase a to z, 0 to 9, _ and . only",
    "2 to 32",
  ],
  ["Discord", "Display name and server nickname", "Works", "32"],
  [
    "X",
    "Display name and posts",
    "Works; each gothic letter counts as 2",
    "50 / 280",
  ],
  [
    "Facebook",
    "Profile name",
    "Rejected: symbols and unusual characters are not allowed",
    "none stated",
  ],
  [
    "Games (Free Fire, PUBG, Roblox, Steam)",
    "In-game name",
    "Varies; some show boxes or refuse it",
    "varies",
  ],
] as const;

const TATTOO_STEPS = [
  "Type the exact words, dates and names, then check the spelling letter by letter, because blackletter capitals are easy to misread.",
  "Compare Bold Gothic with a lighter Fraktur style to decide how heavy the line should be.",
  "Switch to Image Fonts, choose a large size and a transparent background, and download the PNG.",
  "Do a little readability testing: show the PNG to a few people and ask them to read it aloud.",
  "Take two or three versions to your artist and let your artist finish it, adjusting spacing and line weight for the placement.",
] as const;

const PROBLEMS = [
  [
    "Why do I see boxes instead of letters?",
    "The text arrived intact, but the device reading it has no font that covers these code points, so it shows an empty box. Older Android phones, some Windows programs, smart TVs and many games are the usual cases. Send a PNG from the Image Fonts tab when a name must look right for everyone.",
  ],
  [
    "Why won't my username save?",
    "Handles on Instagram, TikTok and Discord accept only plain letters, numbers and a little punctuation. Put the gothic version in your display name or nickname and keep the handle plain.",
  ],
  [
    "Can people find my gothic name in search?",
    "Usually not. App search compares the characters you type with the characters stored, and 𝔊 is a different character from G. A few systems run Unicode NFKC normalization, which turns 𝔊𝔬𝔱𝔥𝔦𝔠 into plain Gothic, yet an app may skip that step, so leave an unstyled spelling of your name somewhere in the bio.",
  ],
  [
    "Do screen readers read gothic text?",
    "Not as words. Depending on the reader and its settings, each letter is announced by its full Unicode name, such as mathematical fraktur capital G, or skipped entirely. Keep gothic letters for decoration and put anything people must hear in ordinary text.",
  ],
  [
    "Why are Fraktur capitals hard to read?",
    "Fraktur capitals were drawn for readers trained on them, and several (𝔄, 𝔘, 𝔍) look unlike their modern forms. Use them for one name, not a sentence, or choose a style with plain capitals.",
  ],
] as const;

const WHEN_NOT = [
  "Good fits: a display name, a clan tag, a single bio line, a header on a dark post, a tattoo mock-up, a Halloween or metal event title.",
  "Poor fits: full sentences, prices, dates people must read quickly, links, contact details, instructions, and anything you want found in search.",
  "Clashing brands: modern technology brands, cute or playful brands, and professional business documents usually look wrong in blackletter.",
  "Mixed lines: don't mix gothic with incompatible styles such as bubble or cursive letters in the same name.",
  "Never in: handles, email addresses, passwords or legal names on official forms.",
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
    <section id={id} className={`scroll-mt-24 ${tinted ? "bg-bg-subtle/60" : ""}`}>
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
  icon: typeof Crown;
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

function SubHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="mt-10 font-display text-lg font-bold text-text-main sm:text-xl">
      {children}
    </h3>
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

function GothicImage({
  src,
  alt,
  testId,
}: {
  src: string;
  alt: string;
  testId: string;
}) {
  return (
    <figure className="order-2 w-full md:max-w-[340px] lg:max-w-[460px]">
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
  minWidth = "min-w-[720px]",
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
            {head.map((h, i) => (
              <th key={`${h}-${i}`} scope="col" className="px-5 py-4 font-bold">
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
const sampleCellClass =
  "px-5 py-4 align-top text-lg font-bold whitespace-nowrap text-brand-primary";
const glyphCellClass =
  "px-5 py-4 align-top text-xl font-bold text-brand-primary";

export function GothicContent() {
  return (
    <div data-testid="gothic-content">
      {/* Intro — content H1 rendered as styled H2 (single H1 stays in hero) */}
      <Section id="gothic-font-generator-intro">
        <SectionHeading icon={Crown}>
          Gothic Font Generator: Old English Letters and Blackletter Text
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0">
            <Prose>
              <p>
                Type a name once and this gothic font generator returns 126
                blackletter styles you can copy, from light Fraktur to heavy
                Bold Gothic. Paste the result into a bio, a clan tag or a
                poster draft, and the medieval look travels with the
                characters. Need artwork instead of text? Switch to Image
                Fonts, where 24 real blackletter typefaces render your words
                as a downloadable picture for a tattoo stencil or band logo.
              </p>
              <p>
                <Link href="#gothic-alphabet" className={inlineLink}>
                  Jump to the gothic font alphabet
                </Link>{" "}
                to grab single letters.
              </p>
            </Prose>
            <div
              aria-hidden="true"
              className="mt-6 grid grid-cols-3 gap-3 text-center"
            >
              {["𝔊𝔬𝔱𝔥𝔦𝔠", "𝕯𝖆𝖗𝖐", "𝔇𝔄ℜ𝔎"].map((sample) => (
                <div
                  key={sample}
                  className="flex min-h-16 items-center justify-center rounded-3xl border border-border-subtle bg-bg-card px-2 text-lg font-bold text-brand-primary shadow-[var(--shadow-list)]"
                >
                  {sample}
                </div>
              ))}
            </div>
          </div>
          <GothicImage
            testId="gothic-image-book"
            src="/images/gothic/gothic-old-english-book.webp"
            alt="An old book with blackletter lettering and a gothic castle by candlelight, in burgundy and pink"
          />
        </div>
      </Section>

      <Section id="what-is-a-gothic-font-generator" tinted>
        <SectionHeading icon={Sparkles}>
          What is a gothic font generator?
        </SectionHeading>
        <Prose>
          <p>
            The lettering most people picture as gothic is blackletter: tall,
            narrow strokes with sharp breaks, first written by scribes in the
            12th century. Unicode stores two copy-ready versions of it, called
            Fraktur (U+1D504 to U+1D537) and Bold Fraktur (U+1D56C to
            U+1D59F), inside the Mathematical Alphanumeric Symbols block added
            in Unicode 3.1 in 2001. A gothic font generator swaps every typed
            A to Z for its partner in one of those sets.
          </p>
          <p>
            Gothic font generator output is made of characters rather than
            formatting, so it keeps its shape after you leave the page. That
            is also why it differs from changing a font in a word processor,
            where the letters stay ordinary and only the display changes.
            There are three ways to get the look, and each fits a different
            job:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="What is a gothic font generator?"
            head={["Format", "What you get", "Best for"]}
          >
            {FORMATS.map(([format, what, best]) => (
              <tr key={format} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {format}
                </th>
                <td className={cellClass}>{what}</td>
                <td className={cellClass}>{best}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">Key takeaways before you start:</p>
        </Prose>
        <ul className="mt-4 space-y-3">
          {TAKEAWAYS.map((item) => (
            <li key={item} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
              >
                <Check className="h-3.5 w-3.5" />
              </span>
              <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
                {item}
              </span>
            </li>
          ))}
        </ul>
        <Prose>
          <p className="mt-6">
            The tool turns up under many names. People search for a gothic
            text maker, a font gothic generator, an old English generator or
            a medieval font generator; others type old English font generator
            or old English text generator. The old English font text
            generator, old English font text generator free and old English
            font text generator copy and paste searches all lead to this one
            free page.
          </p>
        </Prose>
      </Section>

      <Section id="how-to-use">
        <SectionHeading icon={Copy}>
          How to use the gothic font generator
        </SectionHeading>
        <Prose>
          <p>
            You can create gothic text in under a minute. The page also has a
            few helpers that make the result fit where it is going:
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
        <Prose>
          <p className="mt-6">
            The Image Fonts (PNG) tab holds 24 real typefaces under open
            licences. Blackletter choices include UnifrakturMaguntia,
            UnifrakturCook, Pirata One, Grenze Gotisch, Jacquard 12 and
            Jacquard 24, while New Rocker, Metal Mania and Creepster cover
            metal and horror. Set the ink colour, drag the size and pick a
            transparent, white, cream or dark backdrop before saving the PNG
            or SVG.
          </p>
        </Prose>
      </Section>

      <Section id="gothic-blackletter-fraktur-old-english" tinted>
        <SectionHeading icon={ScrollText}>
          Gothic, blackletter, Fraktur and Old English: what is the
          difference?
        </SectionHeading>
        <Prose>
          <p>
            Online these four labels are used for the same broken-stroke
            lettering. Historically, blackletter is the family name and the
            others are branches of it, or modern trade names for it:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Gothic, blackletter, Fraktur and Old English: what is the difference?"
            head={["Name", "What it is", "Period or source"]}
            minWidth="min-w-[820px]"
          >
            {NAMES.map(([name, what, period]) => (
              <tr key={name} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {name}
                </th>
                <td className={cellClass}>{what}</td>
                <td className={cellClass}>{period}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            Old English as a lettering label is a misnomer that stuck. The Old
            English language was spoken centuries before blackletter existed,
            and its scribes wrote in an insular hand, not in this style.
          </p>
        </Prose>
        <SubHeading>Four things the word gothic can mean</SubHeading>
        <Prose>
          <p className="mt-3">
            Gothic is one of the most overloaded words in type, and the name
            confusion explained below saves a wasted search:
          </p>
        </Prose>
        <ul className="mt-4 space-y-3">
          {MEANINGS.map((item) => (
            <li key={item} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
              >
                <Check className="h-3.5 w-3.5" />
              </span>
              <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
                {item}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="old-english-font-styles">
        <SectionHeading icon={Layers}>
          Old English font styles you can copy
        </SectionHeading>
        <Prose>
          <p>
            The gothic font generator groups its blackletter family at the top
            of the list, so the strongest options are the first you see. These
            old English font styles cover nearly every use:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Old English font styles you can copy"
            head={["Style", "Example", "Good for"]}
          >
            {STYLES.map(([style, example, good]) => (
              <tr key={style} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {style}
                </th>
                <td className={sampleCellClass}>{example}</td>
                <td className={cellClass}>{good}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <SubHeading>Bold Fraktur font copy and paste</SubHeading>
        <Prose>
          <p className="mt-3">
            Bold Fraktur is the style most people mean by gothic text. Its
            thick strokes stay readable at the small size of a member list,
            and it is the only gothic set in Unicode with all 52 letters in
            one unbroken run. For bold Fraktur font copy and paste, pick Bold
            Gothic and paste it as it is; the five mismatched capitals
            described below do not occur in this set.
          </p>
        </Prose>
        <SubHeading>A simple old English font for readable names</SubHeading>
        <Prose>
          <p className="mt-3">
            Fraktur capitals can look very different from modern ones, and
            some people dislike the curly capitals on a name. For a simple old
            English font, use Small Caps Gothic Mix, which keeps only the
            first letter ornate, or set the whole name in Bold Gothic
            lowercase. If you want no blackletter at all on the tail of a
            name, the{" "}
            <Link href="/small-caps-generator" className={inlineLink}>
              small caps generator
            </Link>{" "}
            makes a cleaner, smaller line.
          </p>
        </Prose>
      </Section>

      <Section id="gothic-alphabet" tinted>
        <SectionHeading icon={WholeWord}>
          Gothic font alphabet: A to Z with code points
        </SectionHeading>
        <Prose>
          <p>
            Copy single letters in old English font from this table, or treat
            it as a chart of old English font letters. It lists the gothic
            font alphabet in both Unicode sets, capitals and small letters,
            with the code point of each capital:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Gothic font alphabet: A to Z with code points"
            head={[
              "Plain",
              "Fraktur capital",
              "Code point",
              "Bold capital",
              "Code point",
              "Fraktur small",
              "Bold small",
            ]}
            minWidth="min-w-[820px]"
          >
            {ALPHABET_ROWS.map((row) => (
              <tr key={row.plain} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {row.plain}
                </th>
                <td className={glyphCellClass}>{row.frakturCapital}</td>
                <td className={cellClass}>{row.frakturCode}</td>
                <td className={glyphCellClass}>{row.boldCapital}</td>
                <td className={cellClass}>{row.boldCode}</td>
                <td className={glyphCellClass}>{row.frakturSmall}</td>
                <td className={glyphCellClass}>{row.boldSmall}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            Searching for the old English D font, or any lone initial? Copy
            the capital from this row set; 𝔇 and 𝕯 are the two Unicode D
            shapes.
          </p>
        </Prose>
        <SubHeading>Why do C, H, I, R and Z look different?</SubHeading>
        <Prose>
          <p className="mt-3">
            Five slots in the light Fraktur range (U+1D506, U+1D50B, U+1D50C,
            U+1D515 and U+1D51D) are reserved and empty. Blackletter versions
            of those capitals were already encoded in the older Letterlike
            Symbols block as ℭ, ℌ, ℑ, ℜ and ℨ, so Unicode points to them
            instead of repeating them. A device may draw those five from
            another font, which is why a word like RICH can look slightly
            uneven.
          </p>
        </Prose>
        <SubHeading>Why do numbers and accents stay plain?</SubHeading>
        <Prose>
          <p className="mt-3">
            Neither Fraktur set has digits, punctuation or accented letters,
            so 2026, a comma or an é passes through unchanged. Gothic dates
            look best with heavy numerals, which the{" "}
            <Link href="/bold-font-generator" className={inlineLink}>
              bold font generator
            </Link>{" "}
            supplies; writing the number as words also works. For a tattoo
            that needs ü or ñ, use an Image Fonts PNG, because the real
            typefaces include those letters.
          </p>
        </Prose>
      </Section>

      <Section id="old-english-letters">
        <SectionHeading icon={BookOpen}>
          Old English letters: the real alphabet of the language
        </SectionHeading>
        <Prose>
          <p>
            Old English letters, in the strict sense, are the alphabet of the
            language spoken in England from about 450 to 1150. That alphabet
            had roughly 24 letters, mostly Latin, plus four that modern
            English dropped:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Old English letters: the real alphabet of the language"
            head={["Letter", "Name", "Sound", "Code points"]}
          >
            {OLD_ENGLISH_LETTERS.map(([letter, name, sound, codes]) => (
              <tr key={name} className={rowClass}>
                <th scope="row" className={glyphCellClass}>
                  {letter}
                </th>
                <td className={cellClass}>{name}</td>
                <td className={cellClass}>{sound}</td>
                <td className={cellClass}>{codes}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            Thorn and wynn came from the runic futhorc alphabet, eth is a
            crossed d, and ash is a joined a and e. Yogh grew out of the
            insular g and only became a separate letter in Middle English.
            These are ordinary characters on every keyboard map, not Fraktur,
            so they look plain unless you set them in a blackletter typeface.
          </p>
          <p>
            If you came for an old English letter set to write a tattoo or a
            sign, you most likely want old English lettering, the blackletter
            style, rather than this alphabet. Writing in old English font
            means applying that style to modern words; the gothic font
            generator does not translate words into the Old English language.
            The old English letters font look and the real alphabet can be
            combined, though: a Fraktur word followed by a plain þ still
            pastes cleanly.
          </p>
        </Prose>
      </Section>

      <Section id="how-to-type-gothic-text" tinted>
        <SectionHeading icon={Keyboard}>
          How to type gothic text without the generator
        </SectionHeading>
        <Prose>
          <p>
            A gothic keyboard is usually a third-party app that swaps letters
            the same way a gothic font generator does. You can get the same
            effect on your phone&apos;s own keyboard with a saved shortcut,
            so a name you use often is two keystrokes away:
          </p>
          <p>
            iPhone or iPad: open Settings, then General, Keyboard and Text
            Replacement, tap the plus button, paste the gothic name into
            Phrase and type a short code into Shortcut.
          </p>
          <p>
            Android with Gboard: open Gboard settings, then Dictionary and
            Personal dictionary, pick a language, tap the plus button, paste
            the gothic word and add a shortcut; Gboard then offers it as a
            suggestion.
          </p>
        </Prose>
        <SubHeading>Gothic fonts in Word and Google Docs</SubHeading>
        <Prose>
          <p className="mt-3">
            Inside a document you do not need Unicode at all. Microsoft lists
            Old English Text MT, a Monotype design with the file name
            Oldengl.ttf, in its own font catalogue, and Monotype says it is
            based on Caslon Black from about 1760. In Google Docs, open the
            font menu, choose More fonts and search for UnifrakturMaguntia or
            UnifrakturCook, which come from the Google Fonts library.
          </p>
        </Prose>
        <SubHeading>Free old English font downloads</SubHeading>
        <Prose>
          <p className="mt-3">
            Want an old English font free for commercial work? Both
            Unifraktur fonts ship under the SIL Open Font License: you may put
            them on logos, merch and printed work, though the font files
            themselves cannot be sold. The Monotype old English text font is
            a paid typeface for most uses, so check its licence before using
            it on products.
          </p>
          <p>
            Fonts similar to old English include Cloister Black, drawn by
            Morris Fuller Benton in 1904, and the Old London display face.
            Anyone looking for an old English font for free, a free old
            English font or a typeface old English for a certificate can
            start with the open-licence options above. They are also the
            easiest writing fonts old English fans can install on every
            device.
          </p>
        </Prose>
      </Section>

      <Section id="where-gothic-text-works">
        <SectionHeading icon={ShieldCheck}>
          Where gothic text works
        </SectionHeading>
        <Prose>
          <p>
            Display names and bios accept gothic characters almost
            everywhere, while account handles reject them. The table shows
            the field limits as of December 2026:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Where gothic text works"
            head={["Platform", "Field", "Gothic text", "Limit"]}
            minWidth="min-w-[820px]"
          >
            {PLACES.map(([platform, field, gothic, limit]) => (
              <tr key={`${platform}-${field}`} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {platform}
                </th>
                <td className={cellClass}>{field}</td>
                <td className={cellClass}>{gothic}</td>
                <td className={cellClass}>{limit}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            For{" "}
            <Link href="/instagram-fonts" className={inlineLink}>
              IG fonts
            </Link>
            , gothic styling is ready to paste into the Instagram name and
            bio fields, while the handle stays plain. The character count
            matters because every Fraktur letter sits above U+FFFF and is
            stored as a surrogate pair. X documents a weighted count in which
            these letters cost 2, so a 280-character post fits about 140
            gothic letters. Many other apps measure text the same way, so
            leave room in a 30-character name.
          </p>
        </Prose>
      </Section>

      <Section id="gothic-lettering-tattoos-logos-print" tinted>
        <SectionHeading icon={Swords}>
          Gothic lettering for tattoos, logos and print
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0">
            <Prose>
              <p>
                For permanent work, the gothic font generator is a mock-up
                tool, not a source of finished art. It has no kerning, no
                ligatures and no swashes, and those details are what give a
                real blackletter tattoo its shape. Use this process to get a
                clean reference:
              </p>
            </Prose>
            <ol className="mt-6 space-y-3">
              {TATTOO_STEPS.map((step, i) => (
                <li key={step} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-xs font-bold text-white"
                  >
                    {i + 1}
                  </span>
                  <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <GothicImage
            testId="gothic-image-tattoo"
            src="/images/gothic/gothic-tattoo-lettering.webp"
            alt="Blackletter tattoo lettering with a skull, sword and burgundy roses"
          />
        </div>
        <Prose>
          <p className="mt-6">
            Musicians use the same PNG route for band branding on merch and
            tour posters, and gamers in Discord communities use it for server
            banners. For a band logo or a shop sign, start from that PNG and
            give it to a designer. The open licences on these fonts allow
            commercial use, but each typeface card shows its licence, so
            confirm it before printing merchandise.
          </p>
        </Prose>
      </Section>

      <Section id="history-of-blackletter">
        <SectionHeading icon={History}>
          A short history of blackletter
        </SectionHeading>
        <Prose>
          <p>
            Blackletter began as a space-saving book hand in 12th-century
            northern Europe, when scribes compressed rounded letters to fit
            more text on expensive parchment. Johannes Gutenberg cut his type
            to imitate the formal Textura hand for the 42-line Bible, first
            available in about 1455. Renaissance Italian humanists later
            called the style Gothic, using the name of the Goths as a word
            for barbaric.
          </p>
          <p>
            Fraktur arrived in 1513, when the Augsburg printer Johann
            Schönsperger set Emperor Maximilian I&apos;s prayer book in it,
            and it stayed the main German print type for four centuries. On 3
            January 1941 a circular signed by Martin Bormann ordered German
            authorities to stop using it, falsely calling it Jewish letters.
            The party letterhead on that circular was itself printed in
            Fraktur.
          </p>
          <p>
            Since then the style has lived on in newspaper mastheads,
            diplomas, beer labels and, from the 1970s, metal album covers and
            tattoo flash. Goth text in a Discord name is the newest stop on
            that line.
          </p>
        </Prose>
      </Section>

      <Section id="common-gothic-problems" tinted>
        <SectionHeading icon={Wrench}>
          Common gothic text problems
        </SectionHeading>
        <div className="grid gap-4 sm:grid-cols-2">
          {PROBLEMS.map(([question, answer]) => (
            <div
              key={question}
              className="rounded-3xl border border-border-subtle bg-bg-card p-6 shadow-[var(--shadow-list)]"
            >
              <h3 className="font-display text-base font-bold text-text-main sm:text-lg">
                {question}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
                {answer}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="when-not-to-use-gothic-text">
        <SectionHeading icon={Scale}>
          When not to use gothic text
        </SectionHeading>
        <Prose>
          <p>
            Gothic lettering is an accent, and readability is the important
            consideration: dense blackletter slows reading, so it works best
            when everything around it stays plain. A quick guide:
          </p>
        </Prose>
        <ul className="mt-8 space-y-3">
          {WHEN_NOT.map((item) => (
            <li key={item} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
              >
                <Check className="h-3.5 w-3.5" />
              </span>
              <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
                {item}
              </span>
            </li>
          ))}
        </ul>
        <Prose>
          <p className="mt-6">
            When you want a softer decorative line instead, the{" "}
            <Link href="/cursive-font-generator" className={inlineLink}>
              cursive
            </Link>{" "}
            and calligraphy styles on our other pages give a similar mood
            with easier capitals.
          </p>
        </Prose>
      </Section>

      <Section id="faq" tinted>
        <SectionHeading icon={MessageCircle}>
          Gothic font generator FAQ: frequently asked questions
        </SectionHeading>
        <HomeFaqAccordion items={GOTHIC_FAQ_ITEMS} />
      </Section>
    </div>
  );
}
