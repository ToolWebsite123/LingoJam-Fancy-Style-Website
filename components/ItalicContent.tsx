import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  Check,
  Copy,
  Eraser,
  History,
  Italic,
  Layers,
  Lightbulb,
  MessageCircle,
  PenLine,
  Scale,
  ShieldCheck,
  Sparkles,
  WholeWord,
  Wrench,
} from "lucide-react";
import { HomeFaqAccordion, type HomeFaqItem } from "./HomeFaqAccordion";
import { withTableDataLabels } from "./contentTableLabels";

/**
 * Italic Font Generator page content supplied by Max (17 Dec 2026).
 * Copy is reproduced exactly; only layout, tables, images and internal
 * links are added. The content H1 is rendered as a styled H2 so the
 * page keeps a single H1 (the tool hero).
 */

export const ITALIC_FAQ_ITEMS: readonly HomeFaqItem[] = [
  {
    question: "Is italic the same as cursive?",
    answer:
      "No. Italic letters are slanted print shapes, while cursive copies joined handwriting with loops. In Unicode they are separate sets: 𝐼𝑡𝑎𝑙𝑖𝑐 versus 𝒞𝓊𝓇𝓈𝒾𝓋ℯ.",
  },
  {
    question: "How does italic copy and paste work?",
    answer:
      "The slant is stored in each character, so italic copy and paste keeps it in any app that shows the characters. An italic font copy paste into a bio works the same way as a chat, and you can copy paste italic letters one at a time from the alphabet table. Italic text copy and paste fails only where a field strips symbols, such as an @username.",
  },
  {
    question: "Is this an italicized text generator?",
    answer:
      "Yes. Whether you call it an italicized text generator or an italicized font generator, it does one job: get your text italicized at once, or italicize words and italicize letters one by one to mix italicized letters with plain ones.",
  },
  {
    question: "How do you write in italics on a phone?",
    answer:
      "Type the words in the italic font generator, tap Copy on an italic style, then paste into your app. For WhatsApp messages, wrapping words in underscores also works.",
  },
  {
    question: "How do I text in italics on iMessage or SMS?",
    answer:
      "Plain text messages have no formatting, so paste italic letters from this page. The other person needs a phone that can show them, which most modern phones do.",
  },
  {
    question: "Can emojis be italic?",
    answer:
      "No. Emojis have no italic versions in Unicode, so an italic emoji cannot be made with copy-paste text; they stay upright next to slanted letters.",
  },
  {
    question: "Does italic text use more characters?",
    answer:
      "Often. Unicode italic letters sit outside the basic character range, so X and some counters treat each one as two characters.",
  },
  {
    question: "Is this the lingojam italic text generator?",
    answer:
      "People searching for the lingojam italic text generator often mean the older page on lingojam.com. That page belongs to another website, and LingoJam Online is independent of it.",
  },
  {
    question: "Is the italic font generator free?",
    answer:
      "Yes. You pay nothing for the 126 slanted styles or the 24 italic image fonts, and there is no account to create, so italics copy and paste has no limit.",
  },
];

const KINDS = [
  [
    "True italic",
    "A separately drawn font style with its own letter shapes",
    "Book type set in Garamond Italic",
  ],
  [
    "Oblique or slanted font",
    "The upright letters tilted, with no redrawing, which gives a slanted typeface and tilted text",
    "Helvetica Oblique",
  ],
  [
    "Unicode italic text",
    "Math italic font characters you can paste anywhere",
    "𝐼𝑡𝑎𝑙𝑖𝑐 𝑡𝑒𝑥𝑡",
  ],
] as const;

const STEPS = [
  "Type or paste the text to italics, or tap a TRY line such as Quote of the day, Poetry or Book Title.",
  "Choose a platform chip, from Free Fire and PUBG / BGMI to Roblox, Discord, WhatsApp and Instagram, and the page warns you if the line is too long.",
  "Search the styles by name, pick a category, or switch between Popular and A to Z.",
  "Add sparkles or frames with Decorate, or mix styles with Customize.",
  "Copy a single style, or press Copy All to compare several in your app.",
  "Check Platform Preview to see the slanted line inside eight social layouts, then paste it.",
] as const;

const STYLES = [
  ["Italic (serif italic)", "𝑄𝑢𝑜𝑡𝑒 𝑜𝑓 𝑡ℎ𝑒 𝑑𝑎𝑦", "Book titles, a quote italic line, poetry"],
  ["Sans Italic", "𝘘𝘶𝘰𝘵𝘦 𝘰𝘧 𝘵𝘩𝘦 𝘥𝘢𝘺", "Bios and captions on phones"],
  ["Spaced Italic", "𝑃 𝑜 𝑒 𝑡 𝑟 𝑦", "Short aesthetic headers"],
  ["Italic Caps", "𝑃𝑂𝐸𝑇𝑅𝑌", "One-word labels"],
  ["Italic and Small Caps", "𝑃ᴏᴇᴛʀʏ", "Elegant names"],
  ["Bold Italic", "𝑷𝒐𝒆𝒕𝒓𝒚", "A heavier quote on a dark story"],
] as const;

const ALPHABET_SETS = [
  [
    "Serif italic capitals",
    "𝐴 𝐵 𝐶 𝐷 𝐸 𝐹 𝐺 𝐻 𝐼 𝐽 𝐾 𝐿 𝑀 𝑁 𝑂 𝑃 𝑄 𝑅 𝑆 𝑇 𝑈 𝑉 𝑊 𝑋 𝑌 𝑍",
  ],
  [
    "Serif italic small letters",
    "𝑎 𝑏 𝑐 𝑑 𝑒 𝑓 𝑔 ℎ 𝑖 𝑗 𝑘 𝑙 𝑚 𝑛 𝑜 𝑝 𝑞 𝑟 𝑠 𝑡 𝑢 𝑣 𝑤 𝑥 𝑦 𝑧",
  ],
  [
    "Sans italic capitals",
    "𝘈 𝘉 𝘊 𝘋 𝘌 𝘍 𝘎 𝘏 𝘐 𝘑 𝘒 𝘓 𝘔 𝘕 𝘖 𝘗 𝘘 𝘙 𝘚 𝘛 𝘜 𝘝 𝘞 𝘟 𝘠 𝘡",
  ],
  [
    "Sans italic small letters",
    "𝘢 𝘣 𝘤 𝘥 𝘦 𝘧 𝘨 𝘩 𝘪 𝘫 𝘬 𝘭 𝘮 𝘯 𝘰 𝘱 𝘲 𝘳 𝘴 𝘵 𝘶 𝘷 𝘸 𝘹 𝘺 𝘻",
  ],
] as const;

const USES = [
  [
    "Titles of long works",
    "𝑇ℎ𝑒 𝐺𝑟𝑒𝑎𝑡 𝐺𝑎𝑡𝑠𝑏𝑦, 𝐼𝑛𝑐𝑒𝑝𝑡𝑖𝑜𝑛, albums, newspapers",
    "Song, poem and article titles go in quotation marks",
  ],
  [
    "Unfamiliar foreign words",
    "𝑗𝑜𝑖𝑒 𝑑𝑒 𝑣𝑖𝑣𝑟𝑒, 𝑗𝑢𝑔𝑎𝑎𝑑",
    "Borrowed words already in the dictionary, like café",
  ],
  [
    "Scientific names",
    "𝐻𝑜𝑚𝑜 𝑠𝑎𝑝𝑖𝑒𝑛𝑠, 𝐸. 𝑐𝑜𝑙𝑖",
    "Family names such as Hominidae",
  ],
  ["Emphasis", "I said 𝑛𝑒𝑥𝑡 Friday", "Whole sentences of emphasis"],
  ["Words as words", "The word 𝑖𝑡𝑎𝑙𝑖𝑐 comes from Italy", "Normal use of the word"],
] as const;

const APPS = [
  ["Word, Google Docs", "Select the words, press Ctrl+I", "Press Ctrl+I again"],
  ["Pages and other Mac apps", "Select the words, press Cmd+I", "Press Cmd+I again"],
  ["WhatsApp", "Wrap the words in underscores: _text_", "Delete the underscores"],
  [
    "Discord",
    "One asterisk or underscore each side: *text* or _text_",
    "Delete the symbols",
  ],
  [
    "Telegram",
    "Ctrl+I on desktop, or two underscores: __text__",
    "Select the text and remove the style",
  ],
  [
    "YouTube comments and descriptions",
    "Underscores on each side: _text_, which shows YouTube italicized text",
    "Delete the underscores",
  ],
  [
    "Web pages (italic text HTML)",
    "The i or em tag, or the CSS rule font-style: italic",
    "Remove the tag or rule",
  ],
  [
    "LaTeX (TeX italics)",
    "\\textit{text} or \\emph{text}",
    "Remove the command",
  ],
  [
    "Instagram, TikTok, LinkedIn posts, Facebook posts",
    "No italic option: paste italic letters from this page",
    "Retype the words",
  ],
] as const;

const PLACES = [
  [
    "Instagram",
    "Name, bio, captions, comments",
    "Your handle, since Instagram rejects any styled character there",
  ],
  [
    "X",
    "Posts, replies, bio, display name",
    "Hashtags; each italic letter also counts as 2 characters",
  ],
  [
    "Discord",
    "Display name, About Me, channel names",
    "Chat, where *text* gives real italics",
  ],
  [
    "LinkedIn",
    "Posts, comments, About",
    "Your headline, so recruiters can search it",
  ],
  ["Facebook", "Posts, comments, Page names", "Personal profile names"],
  [
    "YouTube",
    "Channel name, titles, descriptions",
    "Comments, where underscores are simpler",
  ],
] as const;

const PROBLEMS = [
  [
    "Why does the letter h look different in italic text?",
    "The serif italic h is the older Planck constant character, not part of the main italic set, so some fonts draw it a little thicker or taller. Switch to sans italic if it bothers you.",
  ],
  [
    "Why don't all characters convert?",
    "Unicode has italic forms only for A to Z, a to z and Greek. Digits, punctuation and accented letters stay upright, so numbers in italics need a real italic font, such as one from the Image Fonts tab.",
  ],
  [
    "Why does italic text show as boxes?",
    "Nothing on the reader's device can draw that character, so a blank box appears in its place. Sans italic has wide support, so try it before decorated styles.",
  ],
  [
    "Can people search for my italic name?",
    "Not reliably. App search compares plain letters, and 𝘔𝘢𝘳𝘺 is a different string from Mary, so keep your real name in normal letters too.",
  ],
  [
    "Is italic Unicode accessible and searchable?",
    "Not reliably. Some screen readers skip it, and others read each letter as \"mathematical italic small\" plus the letter. As an accessibility note, keep important text readable: dates, links and instructions belong in plain letters.",
  ],
] as const;

const TIPS = [
  "Make one word italic, or one phrase, title or quote, rather than a full paragraph; a whole post of words in italics is tiring to read.",
  "Mark a thought, a sound effect or an aside in a caption, the way novels do.",
  "Put the source of a quote in plain text after the italic line.",
  "Keep links, @mentions and hashtags plain, or they stop working.",
  "In bios and taglines, slant one short line and leave the rest upright.",
  "Italic text for special occasions, such as a wedding line or a birthday quote, feels softer than bold.",
  "Test on a second phone, since the slant and the h can look different.",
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
  icon: typeof Italic;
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

function ItalicImage({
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
const sampleCellClass =
  "px-5 py-4 align-top text-lg font-bold whitespace-nowrap text-brand-primary";

export function ItalicContent() {
  return (
    <div data-testid="italic-content">
      {/* Intro — content H1 rendered as styled H2 (single H1 stays in hero) */}
      <Section id="italic-font-generator-intro">
        <SectionHeading icon={Italic}>
          Italic Font Generator: Slanted Text for Quotes, Titles and Bios
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0">
            <Prose>
              <p>
                This italic font generator turns ordinary typing into 126
                slanted styles you can copy and paste, from classic serif
                italic to clean sans italic. Write a quote, a book title or a
                short line once, and each italicized version is ready to drop
                into a caption or a chat. When the words are headed for a
                quote card or a book cover, the Image Fonts tab sets them in
                24 real italic typefaces.
              </p>
              <p>
                <Link href="#italic-alphabet" className={inlineLink}>
                  See the full italic alphabet
                </Link>{" "}
                if you only need a few letters.
              </p>
            </Prose>
            <div
              aria-hidden="true"
              className="mt-6 grid grid-cols-3 gap-3 text-center"
            >
              {["𝐼𝑡𝑎𝑙𝑖𝑐", "𝘐𝘵𝘢𝘭𝘪𝘤", "𝑷𝒐𝒆𝒕𝒓𝒚"].map((sample) => (
                <div
                  key={sample}
                  className="flex min-h-16 items-center justify-center rounded-3xl border border-border-subtle bg-bg-card px-2 text-lg font-bold text-brand-primary shadow-[var(--shadow-list)]"
                >
                  {sample}
                </div>
              ))}
            </div>
          </div>
          <ItalicImage
            testId="italic-image-book"
            src="/images/italic/italic-book-quote.webp"
            alt="An open book with an italic quote and a burgundy feather quill, in burgundy and pink"
          />
        </div>
      </Section>

      <Section id="what-is-an-italic-font-generator" tinted>
        <SectionHeading icon={Sparkles}>
          What is an italic font generator?
        </SectionHeading>
        <Prose>
          <p>
            In print, a font in italics is a separate design: an italic
            typeface drawn to lean right, often with rounder, more flowing
            letters. Online there are three types of italics, and they behave
            differently:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="What is an italic font generator?"
            head={["Name", "What it really is", "Example"]}
          >
            {KINDS.map(([name, what, example]) => (
              <tr key={name} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {name}
                </th>
                <td className={cellClass}>{what}</td>
                <td className={cellClass}>{example}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            The elements of italic typography are a rightward slant, slightly
            narrower letters and a flowing, pen-made feel. An italic text
            generator produces the third kind, and it differs from HTML,
            Markdown or rich text, which only show italics in apps that read
            them. Each letter is replaced by its partner in the Mathematical
            Alphanumeric Symbols block, so the italic font style is part of
            the characters and survives where formatting buttons do not exist.
          </p>
          <p>
            The same tool goes by many names. You may know it as an italics
            generator, an italic generator, an italicizer or a text
            italicizer, and some people call it an italic converter or a
            slanted text generator. Searchers also ask for an italic text
            maker, an italic letters generator or an italics text generator;
            the italics font generator and italic fonts generator labels mean
            the same thing, because no italics font file is involved.
          </p>
        </Prose>
      </Section>

      <Section id="how-to-use">
        <SectionHeading icon={Copy}>
          How to use the italic font generator
        </SectionHeading>
        <Prose>
          <p>
            Getting italicized text takes seconds. These steps also show the
            helpers built into the page:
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
            The Image Fonts (PNG) tab lists 24 italic typefaces: serif ones
            such as Playfair Display, EB Garamond, Lora and Libre Baskerville,
            and sans ones such as Inter, Roboto and Montserrat. Pick a colour
            and background, drag the size slider, and save the result as PNG
            or SVG for a slide or a printout.
          </p>
        </Prose>
      </Section>

      <Section id="italic-styles" tinted>
        <SectionHeading icon={Layers}>Italic text styles you can make</SectionHeading>
        <Prose>
          <p>
            Which styles are available, and what is the difference between the
            italic styles? The italic font generator lists the italic family
            first, and this comparison covers the ones most people need:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Italic text styles you can make"
            head={["Style", "Looks like", "Use it for"]}
          >
            {STYLES.map(([style, looks, use]) => (
              <tr key={style} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {style}
                </th>
                <td className={sampleCellClass}>{looks}</td>
                <td className={cellClass}>{use}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            Among the related styles, the{" "}
            <Link href="/bold-font-generator" className={inlineLink}>
              bold font generator
            </Link>{" "}
            gives the same words more weight without the slant.
          </p>
        </Prose>
      </Section>

      <Section id="serif-or-sans-italic">
        <SectionHeading icon={Scale}>Serif italic or sans italic?</SectionHeading>
        <Prose>
          <p>
            Serif italic has small feet and tails on each letter and looks
            like the italic in a printed novel, so it suits quotes and titles.
            Sans italic is plain and slanted, much closer to the system font
            on Instagram, TikTok and X, so it blends into a bio. Choose one
            and keep it for the whole line, because the two sets have
            different widths.
          </p>
        </Prose>
      </Section>

      <Section id="italic-alphabet" tinted>
        <SectionHeading icon={WholeWord}>
          Italic alphabet, letters and numbers
        </SectionHeading>
        <Prose>
          <p>
            The italic alphabet below covers every letter you can copy. Tap
            and hold a row on a phone to select it:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Italic alphabet, letters and numbers"
            head={["Set", "Letters"]}
            minWidth="min-w-[640px]"
          >
            {ALPHABET_SETS.map(([set, letters]) => (
              <tr key={set} className={rowClass}>
                <th scope="row" className={`${firstCellClass} whitespace-nowrap`}>
                  {set}
                </th>
                <td className="px-5 py-4 align-top text-lg leading-relaxed font-bold text-brand-primary">
                  {letters}
                </td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            Look closely at the serif small h. Unicode never gave it its own
            slot in the maths block, because an italic ℎ already existed as
            the Planck constant sign (U+210E). Some fonts draw that one
            character in a slightly different design. The sans italic set has
            no such gap.
          </p>
          <p>
            There are no italic numbers in Unicode, so italicized numbers are
            impossible: a year or a price inside italic text stays upright.
            Italic Greek does exist (𝛼 𝛽 𝛾), and the Unicode block named Old
            Italic is something else entirely, an ancient alphabet from the
            Italian peninsula rather than slanted letters.
          </p>
        </Prose>
      </Section>

      <Section id="when-to-use-italics">
        <SectionHeading icon={BookOpen}>When to use italics</SectionHeading>
        <Prose>
          <p>
            Style guides such as APA, MLA and Chicago agree on the main jobs
            that italic words do in writing:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="When to use italics"
            head={["Use", "Italics examples", "Not italic"]}
            minWidth="min-w-[820px]"
          >
            {USES.map(([use, examples, notItalic]) => (
              <tr key={use} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {use}
                </th>
                <td className={cellClass}>{examples}</td>
                <td className={cellClass}>{notItalic}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            These italic print examples follow general practice, but each
            guide has exceptions. British English spells it italicised, and
            italicised text follows the same rules. AP style, used by many
            newsrooms, puts book titles in quotation marks instead.
          </p>
        </Prose>
        <h3 className="mt-10 font-display text-lg font-bold text-text-main sm:text-xl">
          Italicize the title in a social post
        </h3>
        <Prose>
          <p className="mt-3">
            Social apps strip formatting, which is why a book title in a
            caption usually loses its italics. The italic font generator gets
            around that. To italicize the title anyway, run just those words
            through this page and paste them back.
          </p>
          <p>
            A few italic examples for captions: a film name, a song lyric you
            are quoting, or a one-word aside. Quotes in italics work the same
            way: an italic quote set off from the plain caption reads like a
            pull quote in a magazine.
          </p>
        </Prose>
      </Section>

      <Section id="how-to-italicize-text-in-any-app" tinted>
        <SectionHeading icon={Italic}>
          How to italicize text in any app
        </SectionHeading>
        <Prose>
          <p>
            Quick searches such as &quot;how to italics&quot; or &quot;how to
            text in italics&quot; usually come from chat apps, while how to
            write in italics is more often about documents. Typing in italics
            on a keyboard works in apps that read formatting.
          </p>
          <p>
            How do you italicize text when an app has its own formatting? Use
            it first, because native italics stay searchable and read
            correctly aloud. This table shows how to do italics, and how to
            undo them, in common apps:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="How to italicize text in any app"
            head={["App", "How to type in italics", "How to turn italics off"]}
            minWidth="min-w-[820px]"
          >
            {APPS.map(([app, how, off]) => (
              <tr key={app} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {app}
                </th>
                <td className={cellClass}>{how}</td>
                <td className={cellClass}>{off}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            So the answer to how do I italicize depends on the app. The
            italics shortcut covers documents, symbols cover chat apps, and
            copy and paste italics covers everything else, including an italic
            font on iPhone apps with no format menu.
          </p>
        </Prose>
        <h3 className="mt-10 font-display text-lg font-bold text-text-main sm:text-xl">
          Why do my underscores show instead of italics?
        </h3>
        <Prose>
          <p className="mt-3">
            The underscore must touch the words, with no space between them,
            as in _today_ rather than _ today _. If it still fails, the app
            may not support that shortcut at all. Instagram, LinkedIn and
            Facebook print the underscores as typed, so paste Unicode italic
            letters there instead.
          </p>
        </Prose>
        <h3 className="mt-10 flex items-center gap-2 font-display text-lg font-bold text-text-main sm:text-xl">
          <Eraser aria-hidden="true" className="h-5 w-5 text-brand-primary" />
          How to remove italics
        </h3>
        <Prose>
          <p className="mt-3">
            In a document, select the italicized words and press the same
            shortcut again to get unitalicized text. Copied italic letters
            are their own characters with nothing to switch off, so either
            type the words again or run them through a normalizer that uses
            Unicode NFKC, which maps them back to ordinary letters.
          </p>
        </Prose>
      </Section>

      <Section id="italic-writing-by-hand">
        <SectionHeading icon={PenLine}>Italic writing by hand</SectionHeading>
        <Prose>
          <p>
            Many people asking how to do italic writing, or how to write
            italic letters, mean a handwriting style rather than copy-paste
            text. Italic handwriting comes from the chancery hand of
            Renaissance Italy. A modern teaching version, Getty-Dubay Italic,
            was created in 1976 in Portland, Oregon, by Barbara Getty and Inga
            Dubay.
          </p>
          <p>
            It has two forms. Basic italic is the print style, with oval
            letters and a slight slope; cursive italic joins many of the same
            letters without the loops of traditional cursive, so learners keep
            the shapes they already know. A chisel-tip pen held at a steady
            angle gives the thick and thin strokes. For loop-style school
            handwriting instead, see the{" "}
            <Link href="/cursive-font-generator" className={inlineLink}>
              cursive font generator
            </Link>
            .
          </p>
        </Prose>
      </Section>

      <Section id="where-italic-text-works" tinted>
        <SectionHeading icon={ShieldCheck}>
          Where italic text works
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0">
            <Prose>
              <p>
                Unicode italic letters paste into most text fields. Names and
                usernames are where the limits show:
              </p>
            </Prose>
            <div
              aria-hidden="true"
              className="mt-6 grid grid-cols-2 gap-3 text-center"
            >
              {["𝑄𝑢𝑜𝑡𝑒", "𝘉𝘪𝘰 𝘭𝘪𝘯𝘦"].map((sample) => (
                <div
                  key={sample}
                  className="flex min-h-16 items-center justify-center rounded-3xl border border-border-subtle bg-bg-card px-2 text-lg font-bold text-brand-primary shadow-[var(--shadow-list)]"
                >
                  {sample}
                </div>
              ))}
            </div>
          </div>
          <ItalicImage
            testId="italic-image-phone"
            src="/images/italic/italic-phone-quote.webp"
            alt="A phone showing an italic quote with hearts and sparkles, in burgundy and pink"
          />
        </div>
        <div className="mt-8">
          <StyledTable
            caption="Where italic text works"
            head={["Platform", "Italic works in", "Keep plain"]}
            minWidth="min-w-[820px]"
          >
            {PLACES.map(([platform, works, plain]) => (
              <tr key={platform} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {platform}
                </th>
                <td className={cellClass}>{works}</td>
                <td className={cellClass}>{plain}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
      </Section>

      <Section id="history-of-italic-type">
        <SectionHeading icon={History}>
          A short history of italic type
        </SectionHeading>
        <Prose>
          <p>
            Italic font generator styles echo a design that began in Venice.
            Italic type was first printed there by Aldus Manutius around 1500,
            and his 1501 Virgil was the first book set entirely in it. The
            punchcutter Francesco Griffo modelled the letters on the slanted
            humanist handwriting of the day.
          </p>
          <p>
            Aldus did not use italic for emphasis. The narrow letters let him
            fit more text on a small page, which made pocket-sized books
            cheaper. Its role as a way to stress a word or mark a title came
            later, once printers paired italic with upright roman type.
          </p>
        </Prose>
      </Section>

      <Section id="common-italic-problems" tinted>
        <SectionHeading icon={Wrench}>
          Common italic text problems
        </SectionHeading>
        <Prose>
          <p>
            Readers on help boards keep asking the same five things:
          </p>
        </Prose>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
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

      <Section id="tips-for-italic-words">
        <SectionHeading icon={Lightbulb}>
          Tips for italic words that read well
        </SectionHeading>
        <Prose>
          <p>
            Italics are quieter than bold, so they work best in small doses:
          </p>
        </Prose>
        <ul className="mt-8 space-y-3">
          {TIPS.map((tip) => (
            <li key={tip} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
              >
                <Check className="h-3.5 w-3.5" />
              </span>
              <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
                {tip}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="faq" tinted>
        <SectionHeading icon={MessageCircle}>
          Frequently asked questions
        </SectionHeading>
        <Prose>
          <p className="mb-8">Short answers to the italic FAQ that come up most:</p>
        </Prose>
        <HomeFaqAccordion items={ITALIC_FAQ_ITEMS} />
      </Section>
    </div>
  );
}
