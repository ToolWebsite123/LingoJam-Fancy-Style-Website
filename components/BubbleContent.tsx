import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CaseSensitive,
  Check,
  CircleDot,
  Copy,
  Layers,
  Lightbulb,
  MessageCircle,
  Ruler,
  Scale,
  ShieldCheck,
  Sparkles,
  WholeWord,
  Wrench,
} from "lucide-react";
import { HomeFaqAccordion, type HomeFaqItem } from "./HomeFaqAccordion";
import { withTableDataLabels } from "./contentTableLabels";

/** Bubble Text Generator content written for Max, checks passed; exact copy. H1 as styled H2. */
export const BUBBLE_FAQ_ITEMS: readonly HomeFaqItem[] = [
  {
    question: "Is LingoJam Online the same as lingojam.com?",
    answer:
      "No. LingoJam Online at lingojam.online is an independent site with its own tools and pages. It is not lingojam.com and does not claim to be that site.",
  },
  {
    question: "Is this bubble text generator free?",
    answer:
      "Yes, the copy and paste styles and the image font downloads on this page are free to use. There is no sign-up step before copying.",
  },
  {
    question:
      "What is the difference between circle copy paste and circle copy and paste symbol results?",
    answer:
      "Both point to ringed characters such as Ⓐ or ①. A circle copy and paste symbol is usually one glyph, while circle copy paste often means a whole word, and the circle copy paste symbol rows above cover single glyphs.",
  },
  {
    question: "How do I get small circle copy and paste letters?",
    answer:
      "Use the lowercase row ⓐ to ⓩ or the Lowercase style card. Small circle text reads softer than capitals, and parenthesized ⒜ to ⒵ is smaller still.",
  },
  {
    question: "Can a circle font generator make a logo?",
    answer:
      "A circle font generator makes text, and text alone rarely holds up as a logo at large sizes. For a circle text logo, use the Image Fonts downloads instead, where you control colour, size and transparent background. That gives clean edges for print and thumbnails.",
  },
  {
    question: "Why does my bubble text font generator result change case?",
    answer:
      "Filled families have no lowercase characters in Unicode, so small letters become capitals in black and squared styles. White bubbles and parenthesized letters keep both cases. Pick those families when the case carries meaning.",
  },
  {
    question: "What does text in a circle mean for a profile?",
    answer:
      "Text in a circle usually means a display name or bio line written with ringed letters, such as ⒶⓁⒾ. It is decoration on the visible name, while the username or handle stays plain. That split keeps the profile findable.",
  },
  {
    question: "Does a circular font generator differ from this page?",
    answer:
      "A circular font generator search usually wants ringed letters, sometimes with a circular badge layout. This page converts letters and offers image fonts, but does not bend a sentence around a circular path.",
  },
  {
    question: "Does this page store the text I type?",
    answer:
      "Conversion runs in your browser as you type, and Favorites and recent entries stay in your browser storage on your device. Clearing browser storage removes them, and they do not follow you to another phone. Avoid pasting passwords or private codes into any web tool.",
  },
  {
    question: "Can I use bubble text in a Free Fire or PUBG name?",
    answer:
      "Sometimes, but test in the rename screen before you commit, because rejection can waste a rename card. Reported nickname limits are 12 characters in Free Fire and 14 in PUBG Mobile, and black or squared letters may count double. Short white bubble tags fit most safely.",
  },
];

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
  icon: typeof CircleDot;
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

function SubHeading({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h3
      id={id}
      className="mt-10 font-display text-lg font-bold text-text-main sm:text-xl"
    >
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

function BubbleImage({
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
      <table
        className={`content-table w-full ${minWidth} border-collapse text-left text-sm`}
      >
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

export function BubbleContent() {
  return (
    <div data-testid="bubble-content">
      <Section id="top">
        <SectionHeading icon={CircleDot}>
          {"Bubble Text Generator"}
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0 space-y-4">
            <Prose>
              <p>
                {
                  "A bubble text generator turns plain letters into round, ringed characters such as ⒽⒺⓁⓁⓄ that you can paste into a bio, name, caption or message. This page gives you 126 copy and paste styles in four groups, plus 24 image fonts for posters and thumbnails. It also explains limits, boxes and emoji surprises before they spoil a name."
                }
              </p>
            </Prose>
            <Prose>
              <p>
                <Link href="#top" className={inlineLink}>
                  {"Jump back to the tool"}
                </Link>
              </p>
            </Prose>
            <div
              aria-hidden="true"
              className="grid grid-cols-3 gap-3 text-center"
            >
              {["ⒽⒺⓁⓁⓄ", "ⓑⓤⓑⓑⓛⓔ", "①②③"].map((x) => (
                <div
                  key={x}
                  className="flex min-h-16 items-center justify-center rounded-3xl border border-border-subtle bg-bg-card px-2 text-lg font-bold text-brand-primary shadow-[var(--shadow-list)]"
                >
                  {x}
                </div>
              ))}
            </div>
          </div>
          <BubbleImage
            testId="bubble-image-intro"
            src="/images/bubble/bubble-alphabet-letters.webp"
            alt="Alphabet letters inside pink bubbles, in burgundy and pink"
          />
        </div>
      </Section>
      <Section id="bubble-text-generator-copy-and-paste" tinted>
        <SectionHeading icon={Sparkles}>
          {"Bubble Text Generator: Circle Text and Circle Fonts Copy and Paste"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "This page turns plain words into circled, squared and bracketed letters you can copy into a bio, display name, caption or game tag. Below the tool you will find the style families, a copyable alphabet, platform limits and fixes for boxes, emoji surprises and rejected names."
            }
          </p>
        </Prose>
      </Section>
      <Section id="what-is-a-bubble-text-generator">
        <SectionHeading icon={Copy}>{"What is bubble text?"}</SectionHeading>
        <Prose>
          <p>
            {
              "Bubble text is ordinary text written with enclosed Unicode characters, each letter carrying its own ring, square or bracket. People also call it a circle font, circled text or round letters. A circle text generator does the swapping letter by letter."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Our tool sorts its 126 styles into Classic Bubble (29), Black and Square (28), Decorated (51) and Framed (18). A Safe-only switch narrows the list to 6 styles when you want the plainest, most widely drawn set first. TRY samples load a short example into the box, which helps you judge a style before typing your own name."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Bubble text generator output is still text, not a picture, so a bubble font copy and paste result can sit inside a sentence, nickname or caption. Each app draws the characters with its own font, so size and weight vary by phone."
            }
          </p>
        </Prose>
      </Section>
      <Section id="how-to-make-bubble-text" tinted>
        <SectionHeading icon={Layers}>
          {"How to use the bubble text generator"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "You do not need a circle keyboard installed, because conversion happens in your browser as you type, on phone or computer."
            }
          </p>
        </Prose>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li
            key={0}
            className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"
          >
            <span
              aria-hidden="true"
              className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10"
            >
              1
            </span>
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">
              1
            </span>
            <p className="relative text-[15px] leading-relaxed text-text-secondary">
              {
                "Type or paste your word or short line into the box at the top of this page."
              }
            </p>
          </li>
          <li
            key={1}
            className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"
          >
            <span
              aria-hidden="true"
              className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10"
            >
              2
            </span>
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">
              2
            </span>
            <p className="relative text-[15px] leading-relaxed text-text-secondary">
              {
                "Scroll the style cards, use the category filter or Safe-only switch, then tap Copy on the version you like."
              }
            </p>
          </li>
          <li
            key={2}
            className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"
          >
            <span
              aria-hidden="true"
              className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10"
            >
              3
            </span>
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">
              3
            </span>
            <p className="relative text-[15px] leading-relaxed text-text-secondary">
              {
                "Paste it into your bio, display name, caption or chat, and check how it looks before you save."
              }
            </p>
          </li>
        </ol>
        <Prose>
          <p>
            {
              "Copy All grabs every visible style at once for comparing circle fonts in a notes app. Favorites, Share, Decorate and Customize handle reuse, links, frames and spacing. Favorites and recent entries stay in your browser storage."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {"For example, "}
            <code className="rounded bg-bg-subtle px-1.5 py-0.5 font-mono text-[0.9em]">
              {"hello"}
            </code>
            {" becomes ⓗⓔⓛⓛⓞ or ⒽⒺⓁⓁⓄ, and "}
            <code className="rounded bg-bg-subtle px-1.5 py-0.5 font-mono text-[0.9em]">
              {"VIP 7"}
            </code>
            {
              " keeps its digit ringed in the classic style. Short inputs read best, because a full ringed sentence is slow to scan. This bubble text generator updates every card as you type."
            }
          </p>
        </Prose>
      </Section>
      <Section id="bubble-text-styles-explained">
        <SectionHeading icon={WholeWord}>
          {"Bubble text styles you can make"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "The first cards on the page are Bubble, Spaced Bubble, Bubble Caps, Lowercase, Parenthesized, Halo Circled and Negative Circled. Squared, Negative Squared, Regional Indicator and Boxed Tiles follow, so the plain sets come before the decorated ones. A circled text generator and a round text generator are usually describing this same mix of rings and boxes."
            }
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Style family table"
            head={["Style family", "Example", "Best for", "Watch out"]}
          >
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Classic white bubble"}
              </th>
              <td className={cellClass}>{"Ⓑⓤⓑⓑⓛⓔ"}</td>
              <td className={cellClass}>{"Bios, captions, names"}</td>
              <td className={cellClass}>
                {"Light rings can look faint at small sizes"}
              </td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Black bubble"}
              </th>
              <td className={cellClass}>{"🅑🅤🅑🅑🅛🅔"}</td>
              <td className={cellClass}>{"Short tags and headings"}</td>
              <td className={cellClass}>
                {"Capitals only, heavier in name limits"}
              </td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Squared"}
              </th>
              <td className={cellClass}>{"🄱🅄🄱🄱🄻🄴"}</td>
              <td className={cellClass}>{"Labels and squad tags"}</td>
              <td className={cellClass}>{"Digits stay plain"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Negative squared"}
              </th>
              <td className={cellClass}>{"🅱🆄🅱🅱🅻🅴"}</td>
              <td className={cellClass}>{"Bold one-word labels"}</td>
              <td className={cellClass}>
                {"A, B, O and P can render as emoji"}
              </td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Parenthesized"}
              </th>
              <td className={cellClass}>{"⒝ⓤⓑⓑⓛⓔ"}</td>
              <td className={cellClass}>{"Soft, quiet decoration"}</td>
              <td className={cellClass}>{"No parenthesized zero exists"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Halo or ringed"}
              </th>
              <td className={cellClass}>{"A⃝B⃝C⃝"}</td>
              <td className={cellClass}>{"A hand-drawn ring look"}</td>
              <td className={cellClass}>
                {"The ring is an extra character per letter"}
              </td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Decorated and framed"}
              </th>
              <td className={cellClass}>{"✿Ⓛⓞⓥⓔ✿"}</td>
              <td className={cellClass}>{"Cute or aesthetic lines"}</td>
              <td className={cellClass}>
                {"Extra symbols eat character limits"}
              </td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>
            {
              "Hollow styles keep the background inside each ring, while filled styles print a dark disc with a pale letter. White bubbles suit longer lines, and black bubbles suit one or two words that must stand out."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Two families need care. Regional Indicator letters build flag emoji from country codes, so a pair can merge into a flag. Halo letters join a letter with a combining ring that some fonts misplace or drop."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Decorated and framed cards mix rings with hearts, stars and borders for a cute finish. Pick one family per line, because mixing three in one name hurts reading."
            }
          </p>
        </Prose>
      </Section>
      <Section id="bubble-alphabet-and-numbers" tinted>
        <SectionHeading icon={CaseSensitive}>
          {"Bubble alphabet, letters and numbers"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "This circle alphabet is a copyable article reference, separate from the tool cards. Copy a row for a single circle letter, build words in a circle from the alphabet inside circle rows, or check whether your device draws every circle symbol copy and paste glyph."
            }
          </p>
        </Prose>
        <ul className="mt-6 space-y-3">
          <li key={0} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {"White capitals: ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏ"}
            </span>
          </li>
          <li key={1} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {"White lowercase: ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ"}
            </span>
          </li>
          <li key={2} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {"Black capitals: 🅐🅑🅒🅓🅔🅕🅖🅗🅘🅙🅚🅛🅜🅝🅞🅟🅠🅡🅢🅣🅤🅥🅦🅧🅨🅩"}
            </span>
          </li>
          <li key={3} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {"Squared capitals: 🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉"}
            </span>
          </li>
          <li key={4} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {"Parenthesized lowercase: ⒜⒝⒞⒟⒠⒡⒢⒣⒤⒥⒦⒧⒨⒩⒪⒫⒬⒭⒮⒯⒰⒱⒲⒳⒴⒵"}
            </span>
          </li>
        </ul>
        <Prose>
          <p>
            {
              "Numbers follow the same idea, and a numbers in circles font row helps with lists, steps and rankings. White circled numbers run as single characters from ⓪ to ㊿, covering 0 to 50. Black circled numbers run from ⓿ to ⓴, covering 0 to 20, and parenthesized numbers cover ⑴ to ⒇ with no zero."
            }
          </p>
        </Prose>
        <ul className="mt-6 space-y-3">
          <li key={0} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {
                "White numbers 0 to 50: ⓪①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳㉑㉒㉓㉔㉕㉖㉗㉘㉙㉚㉛㉜㉝㉞㉟㊱㊲㊳㊴㊵㊶㊷㊸㊹㊺㊻㊼㊽㊾㊿"
              }
            </span>
          </li>
          <li key={1} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {"Black numbers 0 to 20: ⓿❶❷❸❹❺❻❼❽❾❿⓫⓬⓭⓮⓯⓰⓱⓲⓳⓴"}
            </span>
          </li>
          <li key={2} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {"Double circled 1 to 10: ⓵⓶⓷⓸⓹⓺⓻⓼⓽⓾"}
            </span>
          </li>
        </ul>
        <Prose>
          <p>
            {
              "The tool converts digits one at a time, so typing 10 gives two ringed digits rather than the single character ⑩. Copy ⑩ from the row above when you want one symbol for ten in a list. Nothing in Unicode gives a ready-made circled number above 50."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Ready labels include ⒩⒠⒲, ⓈⒶⓁⒺ and ⓛⓞⓥⓔ. Names in a circle, such as ⒶⓁⒾ, work the same way, and letters inside circles should keep a plain copy nearby for search."
            }
          </p>
        </Prose>
      </Section>
      <Section id="capitals-lowercase-and-digits">
        <SectionHeading icon={ShieldCheck}>
          {"Capitals, lowercase and digits: what each style covers"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Coverage differs by family. White bubbles have both cases, black and squared sets have capitals only, and parenthesized letters split across two Unicode blocks."
            }
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Family table"
            head={["Family", "Capitals", "Lowercase", "Digits"]}
          >
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"White bubble"}
              </th>
              <td className={cellClass}>{"Yes, Ⓐ to Ⓩ"}</td>
              <td className={cellClass}>{"Yes, ⓐ to ⓩ"}</td>
              <td className={cellClass}>{"Yes, ⓪ to ⑨ and beyond"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Black bubble"}
              </th>
              <td className={cellClass}>{"Yes, 🅐 to 🅩"}</td>
              <td className={cellClass}>{"No, forced to capitals"}</td>
              <td className={cellClass}>{"Yes, ⓿ to ❾"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Squared"}
              </th>
              <td className={cellClass}>{"Yes, 🄰 to 🅉"}</td>
              <td className={cellClass}>{"No, forced to capitals"}</td>
              <td className={cellClass}>{"No, digits stay plain"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Negative squared"}
              </th>
              <td className={cellClass}>{"Yes, 🅰 to 🆉"}</td>
              <td className={cellClass}>{"No, forced to capitals"}</td>
              <td className={cellClass}>{"No, digits stay plain"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Parenthesized"}
              </th>
              <td className={cellClass}>{"Yes, 🄐 to 🄩"}</td>
              <td className={cellClass}>{"Yes, ⒜ to ⒵"}</td>
              <td className={cellClass}>{"⑴ to ⒇, no zero"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Halo"}
              </th>
              <td className={cellClass}>{"Yes, with a combining ring"}</td>
              <td className={cellClass}>{"Yes, with a combining ring"}</td>
              <td className={cellClass}>{"Yes, ring added per digit"}</td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>
            {
              "Small letters turn into capitals in filled styles because Unicode never encoded lowercase black bubbles or lowercase squared letters. It is a character-set gap, not a setting you missed. Switch to white bubbles or parenthesized lowercase when case matters, such as in a small circle text line."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Digits convert in Bubble, Parenthesized, Halo and Negative Circled styles. Squared styles leave digits plain, so 🄿🅁🄾7 mixes boxes with a normal 7."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Accents, punctuation and emoji mostly pass through unchanged, because enclosed sets cover basic Latin letters and digits. Test the exact name in the destination app, since allowlists differ."
            }
          </p>
        </Prose>
      </Section>
      <Section id="where-bubble-text-works" tinted>
        <SectionHeading icon={Ruler}>
          {"Where bubble text works"}
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0">
            <Prose>
              <p>
                {
                  "Bubble letters fit display names, bios, captions, comments and short headings, but rarely usernames or handles. A circle nickname belongs in the display name field, while the handle stays plain and searchable."
                }
              </p>
            </Prose>
            <div className="mt-8">
              <StyledTable
                caption="Place table"
                head={["Place", "Good use", "Caution"]}
              >
                <tr className={rowClass}>
                  <th scope="row" className={firstCellClass}>
                    {"Instagram"}
                  </th>
                  <td className={cellClass}>
                    {"Bio line or name field highlight"}
                  </td>
                  <td className={cellClass}>{"Bio limit is 150 characters"}</td>
                </tr>
                <tr className={rowClass}>
                  <th scope="row" className={firstCellClass}>
                    {"TikTok"}
                  </th>
                  <td className={cellClass}>
                    {"Caption hook or profile line"}
                  </td>
                  <td className={cellClass}>
                    {"Keep the searchable words plain"}
                  </td>
                </tr>
                <tr className={rowClass}>
                  <th scope="row" className={firstCellClass}>
                    {"Discord"}
                  </th>
                  <td className={cellClass}>
                    {"Display name or server nickname"}
                  </td>
                  <td className={cellClass}>{"Username itself stays plain"}</td>
                </tr>
                <tr className={rowClass}>
                  <th scope="row" className={firstCellClass}>
                    {"WhatsApp"}
                  </th>
                  <td className={cellClass}>{"About line or status text"}</td>
                  <td className={cellClass}>
                    {"Limits vary, so test before saving"}
                  </td>
                </tr>
                <tr className={rowClass}>
                  <th scope="row" className={firstCellClass}>
                    {"Facebook"}
                  </th>
                  <td className={cellClass}>
                    {"Post heading or page intro line"}
                  </td>
                  <td className={cellClass}>
                    {"Long ringed paragraphs tire readers"}
                  </td>
                </tr>
                <tr className={rowClass}>
                  <th scope="row" className={firstCellClass}>
                    {"Snapchat"}
                  </th>
                  <td className={cellClass}>
                    {"Caption or display name accent"}
                  </td>
                  <td className={cellClass}>
                    {"Check rendering on the other phone"}
                  </td>
                </tr>
              </StyledTable>
            </div>
            <Prose>
              <p>
                {
                  "Platform Preview shows your line in 8 platform frames, catching awkward wrapping in narrow bio columns. Pair it with the name-limit checker for game and profile names."
                }
              </p>
            </Prose>
            <Prose>
              <p>
                {
                  "Gamers use ringed tags for nicks, clan names and squad labels. Free Fire and PUBG players should test in the rename screen first, because rejection can waste a rename card. Roblox tests in late 2026 found bubble letters refused, as of December 2026."
                }
              </p>
            </Prose>
            <Prose>
              <p>
                {
                  "Messages and captions work best with one highlighted word, such as ⒩⒠⒲, while the rest stays plain and searchable. Hashtags should stay plain, because ringed letters break tag matching."
                }
              </p>
            </Prose>
          </div>
          <BubbleImage
            testId="bubble-image-where"
            src="/images/bubble/bubble-name-phone-bio.webp"
            alt="Bubble letter name on a smartphone profile with game controller, in burgundy and pink"
          />
        </div>
      </Section>
      <Section id="character-limits-and-counting">
        <SectionHeading icon={Scale}>
          {"Character limits and how bubble letters count"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "A ringed letter looks like one character, and in white bubble styles it is one Unicode code point. Black bubbles, squared letters, parenthesized capitals and regional indicators sit above U+FFFF, so systems that count UTF-16 units charge two units for each one. That is why styled letters seem to count double in some name boxes."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Four counts can apply to the same line: visible characters, code points, UTF-16 units and weighted counts. An X post, for example, weights each circled letter as 2 toward its 280 limit, as of December 2026. Knowing which count a field uses matters more than memorising one rule for every app."
            }
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Field table"
            head={["Field", "Stated limit", "Counting note"]}
          >
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Instagram bio"}
              </th>
              <td className={cellClass}>{"150 characters"}</td>
              <td className={cellClass}>
                {"Official limit, counting method not stated"}
              </td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Discord display name"}
              </th>
              <td className={cellClass}>{"32 characters"}</td>
              <td className={cellClass}>
                {"Tests suggest black bubbles may count double"}
              </td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Discord username"}
              </th>
              <td className={cellClass}>{"2 to 32 characters"}</td>
              <td className={cellClass}>
                {"Plain letters, numbers, underscore and dot only"}
              </td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"X display name"}
              </th>
              <td className={cellClass}>{"50 characters"}</td>
              <td className={cellClass}>
                {"Counting method not officially verified"}
              </td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Free Fire nickname"}
              </th>
              <td className={cellClass}>{"12 characters reported"}</td>
              <td className={cellClass}>
                {"Not published by Garena, test in game"}
              </td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"PUBG Mobile nickname"}
              </th>
              <td className={cellClass}>{"14 characters reported"}</td>
              <td className={cellClass}>
                {"Not published by Krafton, test in game"}
              </td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Roblox display name"}
              </th>
              <td className={cellClass}>{"3 to 20 characters"}</td>
              <td className={cellClass}>
                {"Bubble letters reported as refused"}
              </td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>
            {
              "Limits marked reported come from guides and player tests, not from the game makers, so treat them as planning figures. Our name-limit checker covers Free Fire, PUBG, Roblox, Discord, WhatsApp and Instagram in one place. It warns before you paste, but the destination app still has the final say."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Paste the exact line into the real field and watch what survives. Truncation, rejection and boxes are different failures: shorten, choose plainer styles, or change family."
            }
          </p>
        </Prose>
      </Section>
      <Section id="bubble-text-vs-a-real-font" tinted>
        <SectionHeading icon={Wrench}>
          {"Bubble text vs a real font"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "A real font changes how plain letters are drawn, so the text underneath stays ordinary and searchable. Bubble text swaps each letter for a different enclosed character, which is why the ring survives pasting but search and counting behave differently. Installed fonts also offer colour, weight and shading controls that enclosed characters never carry."
            }
          </p>
        </Prose>
        <SubHeading id="how-bubble-text-works-in-unicode">
          {"How bubble text works in Unicode"}
        </SubHeading>
        <Prose>
          <p>
            {
              "Two Unicode blocks hold most bubble letters, with a third block adding whole numbers up to 50. Enclosed Alphanumerics (U+2460 to U+24FF) contains white circled letters, parenthesized lowercase, circled numbers 1 to 20 and the circled zero. Enclosed Alphanumeric Supplement (U+1F100 to U+1F1FF) holds black bubbles, squared letters, parenthesized capitals and regional indicators."
            }
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Block table"
            head={["Block", "Range", "What it gives you"]}
          >
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Enclosed Alphanumerics"}
              </th>
              <td className={cellClass}>{"U+2460 to U+24FF"}</td>
              <td className={cellClass}>
                {"White bubbles, parenthesized lowercase, numbers 0 to 20"}
              </td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Enclosed Alphanumeric Supplement"}
              </th>
              <td className={cellClass}>{"U+1F100 to U+1F1FF"}</td>
              <td className={cellClass}>
                {"Black bubbles, squared letters, parenthesized capitals"}
              </td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Enclosed CJK Letters and Months"}
              </th>
              <td className={cellClass}>{"U+3200 to U+32FF"}</td>
              <td className={cellClass}>{"Circled whole numbers 21 to 50"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Dingbats"}
              </th>
              <td className={cellClass}>{"U+2700 to U+27BF"}</td>
              <td className={cellClass}>{"Black circled digits ❶ to ❿"}</td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>
            {
              "These characters began as print symbols for lists, footnotes, maps and signage. Circled numbers marked steps and references, and enclosed letters labelled diagrams, long before social bios."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "A circle text symbol is not a font change, because the character differs from the plain letter. Enclosed characters travel with the text, so they survive pasting into another app."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Circled letters sit in rings, while bracketed letters sit in round brackets, and plain-text folding treats them differently. A circular text line reads bolder, and brackets feel quieter."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Drawn bubble letters are a separate craft for posters and printable lettering, built from rounded outlines with shading. Copyable text cannot carry shading, so a 3d bubble text generator request points to artwork, not Unicode."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Image Fonts cover that side with 24 named fonts, including Baloo 2, Fredoka, Luckiest Guy and Titan One. Download transparent PNG or SVG files with colour and size controls for a circle text logo, thumbnail or poster."
            }
          </p>
        </Prose>
      </Section>
      <Section id="common-bubble-text-problems">
        <SectionHeading icon={Lightbulb}>
          {"Common bubble text problems"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Forum threads about ringed letters keep raising the same questions: names that do not fit, characters that count double, and lines that look fine on one phone and broken on another. The fixes below cover each case."
            }
          </p>
        </Prose>
        <SubHeading id="why-do-bubble-letters-show-as-boxes">
          {"Why do bubble letters show as boxes?"}
        </SubHeading>
        <Prose>
          <p>
            {
              "Boxes, often called tofu, mean the device font has no glyph for that character. Older phones and game fonts miss the supplement block first, while white bubbles survive on more devices."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Coloured squares come from emoji presentation, not black bubbles turning into emoji. Negative squared 🅰, 🅱, 🅾 and 🅿 are blood-type and parking symbols, and Ⓜ also has an emoji form."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Plain digits inside a squared word are expected, because squared sets never included enclosed digits. A mixed result such as 🄽🄾7 is the character set speaking, not a copy error. Switch to white or black bubbles when the number must sit inside a ring."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "View the line on a second device, swap black or squared styles for white bubbles, and shorten it if a narrower screen truncates it."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "iPhone and Android support white bubbles broadly, and black or squared letters are common too. App filters can still reject them, so device support and app permission must both pass."
            }
          </p>
        </Prose>
        <SubHeading id="why-does-search-not-find-my-bubble-text-and-what-do-screen-readers-do">
          {
            "Why does search not find my bubble text, and what do screen readers do?"
          }
        </SubHeading>
        <Prose>
          <p>
            {
              "Search may not match ringed letters to plain queries. Some systems fold white bubbles to plain letters, while black bubbles stay unchanged and can hide from exact searches."
            }
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Style table"
            head={["Style", "Folds back to plain", "Example"]}
          >
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"White bubble"}
              </th>
              <td className={cellClass}>{"Yes"}</td>
              <td className={cellClass}>{"Ⓐ becomes A, ⑩ becomes 10"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Squared"}
              </th>
              <td className={cellClass}>{"Yes"}</td>
              <td className={cellClass}>{"🄰 becomes A"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Parenthesized"}
              </th>
              <td className={cellClass}>{"Partly"}</td>
              <td className={cellClass}>{"⒜ becomes (a)"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Black bubble"}
              </th>
              <td className={cellClass}>{"No"}</td>
              <td className={cellClass}>{"🅐 stays 🅐"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Negative squared"}
              </th>
              <td className={cellClass}>{"No"}</td>
              <td className={cellClass}>{"🅰 stays 🅰"}</td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>
            {
              "White and squared styles fold back cleanly, while black styles need retyping and lose case. This page has no reverse converter, so keep your original plain text."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Screen readers may announce ringed letters by character name, skip them, or read the plain letter. Emoji-form letters can sound odd inside a word, so keep essential information plain."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Skip bubble text for passwords, codes, addresses and instructions people must retype. A circled font line is display, not data."
            }
          </p>
        </Prose>
      </Section>
      <Section id="tips-for-using-bubble-text-well" tinted>
        <SectionHeading icon={Lightbulb}>
          {"Tips for using bubble text well"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Short ringed lines read best, and a quick test in the destination app saves a rejected name or a broken bio. The formulas below keep the decoration tidy."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Short formulas keep ringed text tidy: a label plus plain words, a name plus one ringed tag, or a framed single word. Decorate and Customize build these patterns without manual symbol hunting."
            }
          </p>
        </Prose>
        <ul className="mt-6 space-y-3">
          <li key={0} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {
                "Label first: ⒩⒠⒲ then your plain announcement, so the hook is ringed and the detail stays readable."
              }
            </span>
          </li>
          <li key={1} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {
                "Name plus tag: your plain name, then a short ringed tag such as ⓋⒾⓅ or ⓅⓇⓄ."
              }
            </span>
          </li>
          <li key={2} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {
                "Framed word: one decorated word between matching symbols for a caption opener."
              }
            </span>
          </li>
          <li key={3} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {
                "Numbered steps: ① ② ③ before short instructions in a post or worksheet."
              }
            </span>
          </li>
          <li key={4} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {
                "Soft sign-off: a lowercase ringed word such as ⓛⓞⓥⓔ at the end of a caption."
              }
            </span>
          </li>
        </ul>
        <Prose>
          <p>
            {
              "Popular examples include ⒽⒺⓁⓁⓄ, ⒼⒶⓂⒺ and ⓢⓐⓛⓔ. Country labels explain searches for japan bubble letters and japan in bubble letters, since JAPAN becomes ⒿⒶⓅⒶⓃ for travel posts or study notes."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Ring one idea per line and keep plain words beside it, because long ringed lines slow reading. Our "
            }
            <Link href="/fancy-symbols" className={inlineLink}>
              {"fancy symbols collection"}
            </Link>
            {" adds stars, hearts and dividers that pair with bubble styles."}
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "A bubble letter text generator result also marks sections in notes and timetables, with ringed numbers for steps. Keep step text plain so people can copy and search it."
            }
          </p>
        </Prose>
        <SubHeading id="quick-checks-before-you-paste">
          {"Quick checks before you paste"}
        </SubHeading>
        <ul className="mt-6 space-y-3">
          <li key={0} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {
                "Keep the handle or username plain, and put ringed letters in the display name."
              }
            </span>
          </li>
          <li key={1} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {
                "Choose white bubbles for longer lines and black bubbles for one or two words."
              }
            </span>
          </li>
          <li key={2} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {"Watch squared styles for plain digits and forced capitals."}
            </span>
          </li>
          <li key={3} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {
                "Keep a plain copy of important lines for search and screen readers."
              }
            </span>
          </li>
          <li key={4} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {
                "Shorten the line first when a field truncates it, instead of shrinking every word."
              }
            </span>
          </li>
        </ul>
        <Prose>
          <p>
            {
              "This is an online bubble text generator with no sign-up and no install, so the copy button is ready as soon as the page loads. App limits marked reported can change without notice. When a limit matters, such as a paid rename, test in the destination first."
            }
          </p>
        </Prose>
      </Section>
      <Section id="frequently-asked-questions" tinted>
        <SectionHeading icon={MessageCircle}>
          {"Frequently asked questions"}
        </SectionHeading>
        <HomeFaqAccordion items={BUBBLE_FAQ_ITEMS} />
        <Prose>
          <div className="mt-8 space-y-4">
            <p>
              {"For platform-ready lines, the "}
              <Link href="/instagram-fonts" className={inlineLink}>
                {"Instagram fonts page"}
              </Link>
              {" gathers styles for bios and captions."}
            </p>
            <p>
              {
                "A short ringed label from this bubble text generator pairs well with plainer styles elsewhere on the site."
              }
            </p>
            <p>
              {"For heavier decoration, the "}
              <Link href="/decorated-text-generator" className={inlineLink}>
                {"decorated text generator"}
              </Link>
              {" adds frames and symbols around styled words."}
            </p>
          </div>
        </Prose>
      </Section>
    </div>
  );
}
