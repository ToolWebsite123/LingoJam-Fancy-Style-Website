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

/** Bubble Text Generator content written for Max, shortened 17 Dec 2026. H1 as styled H2. */
export const BUBBLE_FAQ_ITEMS: readonly HomeFaqItem[] = [
  {
    question: "Is LingoJam Online the same as lingojam.com?",
    answer:
      "No. LingoJam Online at lingojam.online is an independent site with its own tools. It is not lingojam.com.",
  },
  {
    question: "Is this bubble text generator free?",
    answer:
      "Yes. The copy and paste styles and image font downloads here are free, with no sign-up before copying.",
  },
  {
    question:
      "What is the difference between circle copy paste and circle copy and paste symbol results?",
    answer:
      "Both mean ringed characters such as Ⓐ or ①. A circle copy and paste symbol is usually one glyph; circle copy paste often means a whole word. The circle copy paste symbol rows above cover single glyphs.",
  },
  {
    question: "How do I get small circle copy and paste letters?",
    answer:
      "Use the lowercase row ⓐ to ⓩ or the Lowercase card. Small circle text reads softer than capitals; parenthesized ⒜ to ⒵ is smaller still.",
  },
  {
    question: "Can a circle font generator make a logo?",
    answer:
      "A circle font generator makes text, which rarely holds up as a logo at large sizes. For a circle text logo, use Image Fonts, where you control colour, size and transparent background.",
  },
  {
    question: "Why does my bubble text font generator result change case?",
    answer:
      "Filled families have no lowercase Unicode characters, so small letters become capitals in black and squared styles. White bubbles and parenthesized letters keep both cases.",
  },
  {
    question: "What does text in a circle mean for a profile?",
    answer:
      "Text in a circle usually means a display name or bio line in ringed letters, such as ⒶⓁⒾ. The username stays plain, which keeps the profile findable.",
  },
  {
    question: "Does a circular font generator differ from this page?",
    answer:
      "A circular font generator search usually wants ringed letters, sometimes in a circular badge layout. This page converts letters and offers image fonts, but does not bend text around a circular path.",
  },
  {
    question: "Does this page store the text I type?",
    answer:
      "Conversion runs in your browser, and Favorites and recent entries stay in browser storage on your device. Clearing storage removes them. Avoid pasting passwords or private codes into any web tool.",
  },
  {
    question: "Can I use bubble text in a Free Fire or PUBG name?",
    answer:
      "Sometimes. Test in the rename screen first, because rejection can waste a rename card. Reported limits are 12 characters in Free Fire and 14 in PUBG Mobile, and black or squared letters may count double. Short white bubble tags fit most safely.",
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
                  "A bubble text generator turns plain letters into ringed characters such as ⒽⒺⓁⓁⓄ for a bio, name, caption or message. This page has 126 copy and paste styles in four groups, plus 24 image fonts for posters and thumbnails."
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
              "Turn plain words into circled, squared and bracketed letters for a bio, display name, caption or game tag. Below are the style families, a copyable alphabet, platform limits and fixes for boxes and rejected names."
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
              "The 126 styles sit in Classic Bubble (29), Black and Square (28), Decorated (51) and Framed (18). Safe-only narrows the list to 6 plain, widely drawn styles. TRY samples load an example so you can judge a style first."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Bubble text generator output is still text, not a picture, so a bubble font copy and paste result can sit inside a sentence or caption. Each app draws it with its own font, so size and weight vary."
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
              "No circle keyboard is needed, because conversion happens in your browser as you type."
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
              {"Type or paste your word or short line into the box at the top."}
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
                "Scroll the style cards, filter by category or Safe-only, then tap Copy."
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
                "Paste it into your bio, name, caption or chat, and check it before saving."
              }
            </p>
          </li>
        </ol>
        <Prose>
          <p>
            {
              "Copy All grabs every visible style for comparing circle fonts in a notes app. Favorites, Share, Decorate and Customize handle reuse, links, frames and spacing."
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
              " keeps its digit ringed in the classic style. Short inputs read best, as a full ringed sentence is slow to scan. This bubble text generator updates every card as you type."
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
              "The first cards are Bubble, Spaced Bubble, Bubble Caps, Lowercase, Parenthesized, Halo Circled and Negative Circled, then Squared, Negative Squared, Regional Indicator and Boxed Tiles. A circled text generator and a round text generator usually mean this same mix of rings and boxes."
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
              <td className={cellClass}>{"Faint at small sizes"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Black bubble"}
              </th>
              <td className={cellClass}>{"🅑🅤🅑🅑🅛🅔"}</td>
              <td className={cellClass}>{"Short tags and headings"}</td>
              <td className={cellClass}>{"Capitals only, counts heavier"}</td>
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
              <td className={cellClass}>{"Extra character per letter"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Decorated and framed"}
              </th>
              <td className={cellClass}>{"✿Ⓛⓞⓥⓔ✿"}</td>
              <td className={cellClass}>{"Cute or aesthetic lines"}</td>
              <td className={cellClass}>{"Symbols eat character limits"}</td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>
            {
              "Hollow styles keep the background inside each ring; filled styles print a dark disc with a pale letter. White bubbles suit longer lines, black bubbles one or two words."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Regional Indicator letters build flag emoji from country codes, so a pair can merge into a flag. Halo letters add a combining ring that some fonts misplace or drop."
            }
          </p>
        </Prose>
        <Prose>
          <p>{"Pick one family per line, as mixing three hurts reading."}</p>
        </Prose>
      </Section>
      <Section id="bubble-alphabet-and-numbers" tinted>
        <SectionHeading icon={CaseSensitive}>
          {"Bubble alphabet, letters and numbers"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "This circle alphabet is a copyable reference, separate from the tool cards. Copy a row for a single circle letter, build words in a circle from the alphabet inside circle rows, or test every circle symbol copy and paste glyph on your device."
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
              "A numbers in circles font row helps with lists and rankings. White circled numbers run from ⓪ to ㊿ (0 to 50), black from ⓿ to ⓴ (0 to 20), and parenthesized numbers cover ⑴ to ⒇ with no zero."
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
              "The tool converts digits one at a time, so 10 becomes two ringed digits, not the single character ⑩. Copy ⑩ from the row above for lists. No ready-made circled number exists above 50."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Names in a circle, such as ⒶⓁⒾ, work the same way; keep a plain copy of letters inside circles nearby for search."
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
              "White bubbles have both cases, black and squared sets have capitals only, and parenthesized letters split across two Unicode blocks."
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
              <td className={cellClass}>{"Yes, ⓪ onwards"}</td>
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
              <td className={cellClass}>{"Yes, combining ring"}</td>
              <td className={cellClass}>{"Yes, combining ring"}</td>
              <td className={cellClass}>{"Yes, ring per digit"}</td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>
            {
              "Filled styles force capitals because Unicode never encoded lowercase black bubbles or squared letters. It is a character-set gap, not a missed setting. Use white bubbles or parenthesized lowercase when case matters, such as in a small circle text line."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Digits convert in Bubble, Parenthesized, Halo and Negative Circled styles. Squared styles leave them plain, so 🄿🅁🄾7 mixes boxes with a normal 7."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Accents and emoji mostly pass through unchanged; test in the destination app."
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
                  "Bubble letters fit display names, bios, captions and short headings, but rarely usernames. A circle nickname belongs in the display name field; the handle stays plain and searchable."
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
                  <td className={cellClass}>{"150 character bio limit"}</td>
                </tr>
                <tr className={rowClass}>
                  <th scope="row" className={firstCellClass}>
                    {"TikTok"}
                  </th>
                  <td className={cellClass}>
                    {"Caption hook or profile line"}
                  </td>
                  <td className={cellClass}>{"Keep searchable words plain"}</td>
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
                  <td className={cellClass}>{"Limits vary, test first"}</td>
                </tr>
              </StyledTable>
            </div>
            <Prose>
              <p>
                {
                  "Platform Preview shows your line in 8 platform frames, catching awkward wrapping. Pair it with the name-limit checker for game and profile names."
                }
              </p>
            </Prose>
            <Prose>
              <p>
                {
                  "Gamers use ringed tags for nicks and squad labels. Test Free Fire and PUBG names in the rename screen first, because rejection can waste a rename card. Roblox refused bubble letters in late 2026 tests, as of December 2026."
                }
              </p>
            </Prose>
            <Prose>
              <p>
                {
                  "In messages and captions, highlight one word, such as ⒩⒠⒲, and keep the rest plain and searchable. Hashtags should stay plain, because ringed letters break tag matching."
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
              "A white bubble letter is one Unicode code point. Black bubbles, squared letters, parenthesized capitals and regional indicators sit above U+FFFF, so systems counting UTF-16 units charge two units each. That is why styled letters can count double."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Four counts can apply: visible characters, code points, UTF-16 units and weighted counts. An X post weights each circled letter as 2 toward its 280 limit, as of December 2026. Check which count your field uses."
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
              <td className={cellClass}>{"Counting method not stated"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Discord display name"}
              </th>
              <td className={cellClass}>{"32 characters"}</td>
              <td className={cellClass}>{"Black bubbles may count double"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"X display name"}
              </th>
              <td className={cellClass}>{"50 characters"}</td>
              <td className={cellClass}>{"Counting method not verified"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Free Fire nickname"}
              </th>
              <td className={cellClass}>{"12 characters reported"}</td>
              <td className={cellClass}>{"Not published by Garena"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"PUBG Mobile nickname"}
              </th>
              <td className={cellClass}>{"14 characters reported"}</td>
              <td className={cellClass}>{"Not published by Krafton"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Roblox display name"}
              </th>
              <td className={cellClass}>{"3 to 20 characters"}</td>
              <td className={cellClass}>{"Reported as refused"}</td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>
            {
              "Reported limits come from guides and player tests, not the game makers, so treat them as planning figures. Our name-limit checker covers Free Fire, PUBG, Roblox, Discord, WhatsApp and Instagram, but the destination app has the final say."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Paste the exact line into the real field. Truncation, rejection and boxes are different failures: shorten, choose plainer styles, or change family."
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
              "A real font redraws plain letters, so the text stays ordinary and searchable. Bubble text swaps each letter for an enclosed character, so the ring survives pasting but search and counting differ. Fonts also offer colour and weight controls enclosed characters never carry."
            }
          </p>
        </Prose>
        <SubHeading id="how-bubble-text-works-in-unicode">
          {"How bubble text works in Unicode"}
        </SubHeading>
        <Prose>
          <p>
            {
              "Two Unicode blocks hold most bubble letters, with a third adding whole numbers to 50. Enclosed Alphanumerics (U+2460 to U+24FF) has white circled letters and numbers 0 to 20. Enclosed Alphanumeric Supplement (U+1F100 to U+1F1FF) holds black bubbles, squared letters and regional indicators."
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
              <td className={cellClass}>{"White bubbles, numbers 0 to 20"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Enclosed Alphanumeric Supplement"}
              </th>
              <td className={cellClass}>{"U+1F100 to U+1F1FF"}</td>
              <td className={cellClass}>{"Black bubbles, squared letters"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Enclosed CJK Letters and Months"}
              </th>
              <td className={cellClass}>{"U+3200 to U+32FF"}</td>
              <td className={cellClass}>{"Circled whole numbers 21 to 50"}</td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>{"These began as print symbols for lists and signage."}</p>
        </Prose>
        <Prose>
          <p>
            {
              "A circle text symbol is not a font change, because the character differs from the plain letter. It travels with the text, so it survives pasting."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Circled letters sit in rings and a circular text line reads bolder; bracketed letters sit in round brackets and feel quieter."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Drawn bubble letters for posters use rounded outlines with shading, which copyable text cannot carry. A 3d bubble text generator request therefore points to artwork, not Unicode."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Image Fonts cover that side with 24 fonts, including Baloo 2, Fredoka, Luckiest Guy and Titan One. Download transparent PNG or SVG files with colour and size controls for a circle text logo, thumbnail or poster."
            }
          </p>
        </Prose>
      </Section>
      <Section id="common-bubble-text-problems">
        <SectionHeading icon={Lightbulb}>
          {"Common bubble text problems"}
        </SectionHeading>
        <Prose>
          <p>{"The usual problems have simple fixes."}</p>
        </Prose>
        <SubHeading id="why-do-bubble-letters-show-as-boxes">
          {"Why do bubble letters show as boxes?"}
        </SubHeading>
        <Prose>
          <p>
            {
              "Boxes, or tofu, mean the device font has no glyph for that character. Older phones and game fonts miss the supplement block first; white bubbles survive on more devices."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Coloured squares come from emoji presentation. Negative squared 🅰, 🅱, 🅾 and 🅿 are blood-type and parking symbols, and Ⓜ also has an emoji form."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Plain digits in a squared word are expected, because squared sets have no enclosed digits. Switch to white or black bubbles when the number must sit in a ring."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Check a second device, swap to white bubbles, and shorten if truncated."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "iPhone and Android support white bubbles broadly, but app filters can still reject them."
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
              "Search may not match ringed letters to plain queries. Some systems fold white bubbles to plain letters; black bubbles stay unchanged and can hide from exact searches."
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
              "White and squared styles fold back cleanly; black styles need retyping and lose case. This page has no reverse converter, so keep your plain original."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Screen readers may announce ringed letters by name, skip them, or read the plain letter, so keep essential information plain."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Skip bubble text for passwords, codes and addresses. A circled font line is display, not data."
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
              "Short ringed lines read best, so test in the destination app first."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Short formulas keep ringed text tidy: a label plus plain words, a name plus one ringed tag, or a framed word. Decorate and Customize build these without manual symbol hunting."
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
                "Label first: ⒩⒠⒲ then a plain announcement, so the detail stays readable."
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
                "Name plus tag: your plain name, then a short ringed tag such as ⓋⒾⓅ."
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
              {"Framed word: one decorated word between matching symbols."}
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
              {"Numbered steps: ① ② ③ before short instructions."}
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
              {"Soft sign-off: a lowercase ringed word such as ⓛⓞⓥⓔ."}
            </span>
          </li>
        </ul>
        <Prose>
          <p>
            {
              "Popular examples include ⒽⒺⓁⓁⓄ and ⓢⓐⓛⓔ. Country labels explain searches for japan bubble letters and japan in bubble letters, since JAPAN becomes ⒿⒶⓅⒶⓃ."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {"Ring one idea per line and keep plain words beside it. Our "}
            <Link href="/fancy-symbols" className={inlineLink}>
              {"fancy symbols collection"}
            </Link>
            {" adds stars, hearts and dividers that pair with bubble styles."}
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "A bubble letter text generator result also marks sections in notes, with ringed numbers for steps. Keep step text plain so people can search it."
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
              {"Keep the handle plain; put ringed letters in the display name."}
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
                "White bubbles for longer lines, black bubbles for one or two words."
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
              {"Keep a plain copy for search and screen readers."}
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
              {"Shorten first when a field truncates the line."}
            </span>
          </li>
        </ul>
        <Prose>
          <p>
            {
              "This is an online bubble text generator with no sign-up or install. Reported app limits can change, so test in the destination first when a limit matters, such as a paid rename."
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
              {" gathers bio and caption styles."}
            </p>
            <p>
              {
                "A short ringed label from this bubble text generator pairs well with plainer styles on the site."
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
