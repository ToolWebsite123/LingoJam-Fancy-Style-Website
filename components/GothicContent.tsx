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
      "For copying and pasting, yes. Old English text and gothic text searches return the same Fraktur characters; the label describes the look, not the language.",
  },
  {
    question: "Is this an Old English translator?",
    answer:
      "No. A gothic font generator changes how letters look, not which words you use, so modern English stays modern English. The real Old English alphabet is shown above for reference.",
  },
  {
    question: "Can I use old English font copy paste in Word or Google Docs?",
    answer:
      "Yes, but they stay a fixed shape and can look uneven. For a document, apply Old English Text MT in Word or UnifrakturMaguntia in Google Docs to ordinary text instead.",
  },
  {
    question: "How do I copy and paste old English fonts on a phone?",
    answer:
      "Type in the box, tap copy beside a style, then long-press to paste in the other app. The old English copy and paste steps are the same on iPhone and Android.",
  },
  {
    question: "Can I make a medieval font copy and paste for a game?",
    answer:
      "Yes, a medieval font copy paste works in most display-name fields. Test it first, as some games show boxes for characters they cannot draw.",
  },
  {
    question:
      "What is the best old English writing font for handwriting practice?",
    answer:
      "Print a large sample in UnifrakturCook or Pirata One from Image Fonts and trace it with a broad-nib pen held at one fixed angle.",
  },
  {
    question: "Is LingoJam Online the same as lingojam.com?",
    answer:
      "No. LingoJam Online at lingojam.online is an independent site with its own tools, and it is not affiliated with lingojam.com.",
  },
  {
    question: "Why do numbers stay plain in gothic text?",
    answer:
      "Unicode never defined Fraktur digits, so 0 to 9 have no gothic twins and pass through unchanged. If a line needs styled numbers, pair gothic letters with double-struck digits, or use an image font where the whole line is drawn in one typeface.",
  },
  {
    question: "Why does gothic text show as boxes in some apps?",
    answer:
      "The app or device font has no glyph for those Fraktur characters, so it draws an empty box instead. Bold Fraktur styles travel best because they sit in one complete Unicode block; test a short line in the target app before saving a name.",
  },
  {
    question: "Is the gothic font generator free?",
    answer:
      "Yes. Every style and PNG or SVG download is free, with no sign-up or watermark. Avoid pasting passwords or private details into any online text tool.",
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
  "Gothic, blackletter, Fraktur and Old English generators all give the same Unicode characters.",
  "Five light Fraktur capitals come from an older block, and no gothic digits exist.",
  "Each gothic letter uses two units of most character limits.",
  "Tattoos and print need a PNG or real font, not pasted text.",
] as const;

const STEPS = [
  "Type your words, or tap a TRY sample such as Dark Knight or Vampire.",
  "Tap the chip for your app (Instagram, WhatsApp, Discord, Roblox, PUBG / BGMI or Free Fire) to flag lines over its limit.",
  "Browse the styles, search by name, or sort by Popular or A to Z.",
  "Add crosses, daggers or frames with Decorate, or blend styles with Customize.",
  "Copy one style, or Copy All to test several at once.",
  "Use Platform Preview to see the line in eight social layouts first.",
] as const;

const NAMES = [
  [
    "Textura",
    "Tall, tightly woven book hand of the Gutenberg Bible",
    "12th to 15th century",
  ],
  [
    "Rotunda",
    "Rounder blackletter popular in Italy",
    "13th to 15th century",
  ],
  [
    "Schwabacher (Bastarda)",
    "Quicker, cursive-style German blackletter",
    "Late 15th century",
  ],
  [
    "Fraktur",
    "German \"broken\" type with curly capitals",
    "1513 to the 1940s",
  ],
  [
    "Old English",
    "Trade name for heavy English blackletter",
    "Caslon foundry, about 1760",
  ],
  [
    "Unicode gothic",
    "Mathematical Fraktur characters",
    "Unicode 3.1, 2001",
  ],
] as const;

const MEANINGS = [
  "Blackletter: the medieval look this page produces.",
  "American sans-serif: plain faces sold as Gothic, as in Franklin Gothic.",
  "Japanese sans-serif: ゴシック体 means a plain sans face.",
  "An ancient alphabet: Bishop Ulfilas's 4th-century Gothic script (U+10330 to U+1034F), unrelated to blackletter.",
] as const;

const STYLES = [
  ["Gothic (Fraktur)", "𝔇𝔞𝔯𝔨 𝔎𝔫𝔦𝔤𝔥𝔱", "Mastheads, certificates, old-book titles"],
  ["Bold Gothic", "𝕯𝖆𝖗𝖐 𝕶𝖓𝖎𝖌𝖍𝖙", "Clan tags, metal names, dark backgrounds"],
  ["Gothic Caps", "𝔇𝔄ℜ𝔎", "One-word labels"],
  ["Small Caps Gothic Mix", "𝔇ᴀʀᴋ", "Only the first letter ornate"],
  ["Spaced Gothic", "𝔙 𝔞 𝔪 𝔭", "Short aesthetic headers"],
  ["Double-Struck", "𝔻𝕒𝕣𝕜", "Hollow, engraved-sign feel"],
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
    "Rejected; handles take a to z, digits, . and _",
    "30",
  ],
  [
    "Instagram",
    "Name and bio",
    "Works; search will not match it",
    "30 / 150",
  ],
  ["TikTok", "Username", "Not allowed", "2 to 24"],
  ["TikTok", "Nickname", "Works", "30"],
  [
    "Discord",
    "Username",
    "Not allowed: a to z, 0 to 9, _ and . only",
    "2 to 32",
  ],
  ["Discord", "Display name and server nickname", "Works", "32"],
  [
    "X",
    "Display name and posts",
    "Works; each letter counts as 2",
    "50 / 280",
  ],
  [
    "Facebook",
    "Profile name",
    "Rejected: unusual characters not allowed",
    "none stated",
  ],
  [
    "Games (Free Fire, PUBG, Roblox, Steam)",
    "In-game name",
    "Varies; some show boxes",
    "varies",
  ],
] as const;

const TATTOO_STEPS = [
  "Type the exact words and check spelling letter by letter; blackletter capitals are easy to misread.",
  "Compare Bold Gothic with a lighter Fraktur style for weight.",
  "In Image Fonts, pick a large size and transparent background, then download the PNG.",
  "Show the PNG to a few people and ask them to read it aloud.",
  "Take two or three versions to your artist to finish for the placement.",
] as const;

const PROBLEMS = [
  [
    "Why do I see boxes instead of letters?",
    "That device has no font covering these code points, so it shows a box. Older Android phones, smart TVs and many games are common cases. Send an Image Fonts PNG when it must look right for everyone.",
  ],
  [
    "Why won't my username save?",
    "Handles accept only plain letters, numbers and a little punctuation. Put the gothic version in your display name and keep the handle plain.",
  ],
  [
    "Can people find my gothic name in search?",
    "Usually not, because 𝔊 is a different character from G. Some systems normalize it to plain Gothic, but many skip that step, so leave an unstyled spelling in your bio.",
  ],
  [
    "Do screen readers read gothic text?",
    "Not as words. Letters are announced by Unicode name, such as mathematical fraktur capital G, or skipped. Keep gothic for decoration and essential text plain.",
  ],
  [
    "Why are Fraktur capitals hard to read?",
    "Several capitals (𝔄, 𝔘, 𝔍) look unlike modern forms. Use them for one name, not a sentence, or pick plain capitals.",
  ],
] as const;

const WHEN_NOT = [
  "Good fits: display names, clan tags, one bio line, tattoo mock-ups, Halloween or metal titles.",
  "Poor fits: sentences, prices, dates, links, contact details, instructions, anything searchable.",
  "Clashing brands: tech, cute or professional brands usually look wrong in blackletter.",
  "Mixed lines: do not mix gothic with bubble or cursive in one name.",
  "Never in: handles, emails, passwords or legal names.",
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
                blackletter styles to copy, from light Fraktur to heavy Bold
                Gothic, for bios, clan tags and poster drafts. Need artwork
                instead? Image Fonts renders 24 real blackletter typefaces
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
            Gothic lettering is blackletter: tall, narrow strokes with sharp
            breaks, first written by 12th-century scribes. Unicode stores two
            copy-ready sets, Fraktur (U+1D504 to U+1D537) and Bold Fraktur
            (U+1D56C to U+1D59F), added in Unicode 3.1 in 2001. A gothic font
            generator swaps each typed letter for its partner in one set.
          </p>
          <p>
            The output is characters, not formatting, so it keeps its shape
            after pasting, unlike a word-processor font change. Three ways
            to get the look fit different jobs:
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
            People also search for a gothic text maker, old English font
            generator, old English text generator or medieval font generator.
            All of those searches lead to this one free page.
          </p>
        </Prose>
      </Section>

      <Section id="how-to-use">
        <SectionHeading icon={Copy}>
          How to use the gothic font generator
        </SectionHeading>
        <Prose>
          <p>
            Create gothic text in under a minute, with helpers that fit it
            to where it is going:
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
            Image Fonts (PNG) holds 24 open-licence typefaces, including
            UnifrakturMaguntia, Pirata One, Grenze Gotisch and Jacquard 12,
            plus New Rocker and Metal Mania for metal styles. Set colour and
            size, pick a transparent, white, cream or dark backdrop, then
            save the PNG or SVG.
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
            Online, these four labels mean the same broken-stroke lettering.
            Historically, blackletter is the family name:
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
            Old English is a misnomer here: that language predates
            blackletter by centuries, and its scribes wrote an insular hand.
          </p>
        </Prose>
        <SubHeading>Four things the word gothic can mean</SubHeading>
        <Prose>
          <p className="mt-3">
            Gothic is an overloaded word in type, so check which meaning a
            search intends:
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
            These old English font styles, grouped at the top of the list,
            cover nearly every use:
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
            Bold Fraktur is what most people mean by gothic text. Its thick
            strokes stay readable at small sizes, and it is the only gothic
            set with all 52 letters in one run. For bold Fraktur font copy
            and paste, pick Bold Gothic; the five mismatched capitals below
            do not occur here.
          </p>
        </Prose>
        <SubHeading>A simple old English font for readable names</SubHeading>
        <Prose>
          <p className="mt-3">
            For a simple old English font, use Small Caps Gothic Mix, with
            only the first letter ornate, or Bold Gothic lowercase throughout.
            For no blackletter on the tail of a name, the{" "}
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
            Copy single old English font letters from this gothic font
            alphabet chart, in both Unicode sets with capital code points:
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
            For a lone initial such as the old English D font, copy 𝔇 or 𝕯
            from the table.
          </p>
        </Prose>
        <SubHeading>Why do C, H, I, R and Z look different?</SubHeading>
        <Prose>
          <p className="mt-3">
            Five light Fraktur slots are empty because ℭ, ℌ, ℑ, ℜ and ℨ were
            already encoded in the older Letterlike Symbols block. Devices
            may draw them from another font, so a word like RICH can look
            slightly uneven.
          </p>
        </Prose>
        <SubHeading>Why do numbers and accents stay plain?</SubHeading>
        <Prose>
          <p className="mt-3">
            Neither set has digits, punctuation or accents, so 2026 or é
            passes through unchanged. For heavy numerals, the{" "}
            <Link href="/bold-font-generator" className={inlineLink}>
              bold font generator
            </Link>{" "}
            supplies them, or write the number as words. For ü or ñ, use an
            Image Fonts PNG.
          </p>
        </Prose>
      </Section>

      <Section id="old-english-letters">
        <SectionHeading icon={BookOpen}>
          Old English letters: the real alphabet of the language
        </SectionHeading>
        <Prose>
          <p>
            Strictly, old English letters are the alphabet of the language
            spoken in England from about 450 to 1150: roughly 24 letters,
            including four modern English dropped:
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
            Thorn and wynn came from the runic futhorc, eth is a crossed d,
            and ash joins a and e. These are ordinary characters, not
            Fraktur, so they look plain without a blackletter typeface.
          </p>
          <p>
            For a tattoo or sign, you most likely want old English
            lettering, the blackletter style, not this alphabet. Writing in
            old English font applies that style to modern words; it does not
            translate them. A Fraktur word plus a plain þ still pastes
            cleanly.
          </p>
        </Prose>
      </Section>

      <Section id="how-to-type-gothic-text" tinted>
        <SectionHeading icon={Keyboard}>
          How to type gothic text without the generator
        </SectionHeading>
        <Prose>
          <p>
            A gothic keyboard app swaps letters the same way this page does.
            A saved shortcut on your own keyboard does the same job:
          </p>
          <p>
            iPhone: Settings, General, Keyboard, Text Replacement. Paste the
            gothic name into Phrase and add a short Shortcut code.
          </p>
          <p>
            Android Gboard: Settings, Dictionary, Personal dictionary. Paste
            the gothic word, add a shortcut, and Gboard offers it as a
            suggestion.
          </p>
        </Prose>
        <SubHeading>Gothic fonts in Word and Google Docs</SubHeading>
        <Prose>
          <p className="mt-3">
            In documents, skip Unicode. Word includes Old English Text MT,
            based on Caslon Black from about 1760. In Google Docs, choose
            More fonts and add UnifrakturMaguntia or UnifrakturCook.
          </p>
        </Prose>
        <SubHeading>Free old English font downloads</SubHeading>
        <Prose>
          <p className="mt-3">
            Both Unifraktur fonts use the SIL Open Font License, so an old
            English font free for logos, merch and print is easy to get,
            though the font files cannot be sold. Old English Text MT is
            paid for most uses, so check its licence first.
          </p>
          <p>
            Similar faces include Cloister Black (1904) and Old London. For a
            certificate, start with the open-licence options above.
          </p>
        </Prose>
      </Section>

      <Section id="where-gothic-text-works">
        <SectionHeading icon={ShieldCheck}>
          Where gothic text works
        </SectionHeading>
        <Prose>
          <p>
            Display names and bios accept gothic text almost everywhere;
            handles reject it. Test text from the gothic font generator in
            the exact field before saving. Limits as of December 2026:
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
            , paste gothic styling into the Instagram name and bio, and keep
            the handle plain. Each Fraktur letter sits above U+FFFF, so X
            counts it as 2 and a 280-character post fits about 140 gothic
            letters. Leave room in a 30-character name.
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
                For permanent work, this gothic font generator is a mock-up
                tool, not finished art: it has no kerning, ligatures or
                swashes. Use this process for a clean reference:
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
            The same PNG route suits band merch, tour posters and Discord
            banners. For a logo or shop sign, give the PNG to a designer,
            and confirm each typeface licence before printing merchandise.
          </p>
        </Prose>
      </Section>

      <Section id="history-of-blackletter">
        <SectionHeading icon={History}>
          A short history of blackletter
        </SectionHeading>
        <Prose>
          <p>
            Blackletter began as a space-saving 12th-century book hand, and
            Gutenberg imitated its formal Textura form for the 42-line Bible
            of about 1455. Italian humanists later called it Gothic, meaning
            barbaric.
          </p>
          <p>
            Fraktur arrived in 1513 and stayed Germany&apos;s main print type
            for four centuries, until a 1941 circular ordered authorities to
            stop using it.
          </p>
          <p>
            It lives on in mastheads, diplomas, beer labels, metal covers,
            tattoos and now Discord names.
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
            Gothic lettering is an accent. Dense blackletter slows reading,
            so keep everything around it plain:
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
            For a softer decorative line, try the{" "}
            <Link href="/cursive-font-generator" className={inlineLink}>
              cursive
            </Link>{" "}
            styles on our other pages, with easier capitals.
          </p>
        </Prose>
      </Section>

      <Section id="faq" tinted>
        <SectionHeading icon={MessageCircle}>
          Frequently asked questions
        </SectionHeading>
        <HomeFaqAccordion items={GOTHIC_FAQ_ITEMS} />
      </Section>
    </div>
  );
}
