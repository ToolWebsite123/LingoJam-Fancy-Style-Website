import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpDown,
  CaseSensitive,
  Check,
  Copy,
  Keyboard,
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

/** Small Text Generator content, arranged order, 17 Dec 2026. H1 as styled H2. */
export const SMALL_TEXT_FAQ_ITEMS: readonly HomeFaqItem[] = [
  {
    question: "FAQ: is this a tiny text generator?",
    answer:
      "Yes. Tiny text, small text and mini text are names for the same Unicode characters, and the superscript family gives the smallest complete alphabet.",
  },
  {
    question: "How do you make a superscript on a phone?",
    answer:
      "Phone keyboards type plain letters only, so convert the word here, tap Copy and paste it into your app. That is also how to type superscript in a bio or caption.",
  },
  {
    question: "What is the smallest text I can copy?",
    answer:
      "Superscript and subscript letters are about half the height of normal text, and no generator can shrink them further. Their size scales with the text size of the app you paste into.",
  },
  {
    question: "Can I make small numbers?",
    answer:
      "Yes. Superscript and subscript both include all ten digits plus + - = ( ), so x², 10⁶ and H₂O all copy cleanly. Small capitals keep digits full size.",
  },
  {
    question: "Why does the letter q look different?",
    answer:
      "There is no widely supported raised or small capital q, so a look-alike character stands in. Rewording to avoid q is the only way to get a perfectly even line.",
  },
  {
    question: "Does small text save characters in a bio?",
    answer:
      "No. Each small letter still counts as one character in most apps, and some cost two on X. It changes the look, not the length.",
  },
  {
    question: "Can I use small text in a username?",
    answer:
      "Handles on Instagram, TikTok, X and Discord accept only plain letters, digits and a little punctuation. Use small text in the display name or nickname instead.",
  },
  {
    question: "Is LingoJam Online the same as lingojam.com?",
    answer:
      "No. LingoJam Online at lingojam.online is an independent site with its own tools, and it is not affiliated with lingojam.com.",
  },
  {
    question: "Does this page store the text I type?",
    answer:
      "Conversion runs in your browser, and favorites and recent texts are kept in your own browser storage. Avoid pasting passwords or private details into any online text tool.",
  },
  {
    question: "Is the small text generator free?",
    answer:
      "Yes. All 126 styles and the 24 image fonts are free, with no sign-up and no watermark.",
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
  icon: typeof CaseSensitive;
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
    <div className="mt-4 w-full space-y-4 text-[15px] leading-relaxed text-text-secondary sm:text-base">
      {children}
    </div>
  );
}

const inlineLink =
  "font-semibold text-brand-primary underline decoration-brand-primary/40 underline-offset-4 transition-colors hover:decoration-brand-primary";

function SmallTextImage({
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

export function SmallTextContent() {
  return (
    <div data-testid="small-text-content">
      <Section id="small-text-generator-intro">
        <SectionHeading icon={CaseSensitive}>
          {"Small Text Generator"}
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0 space-y-4">
            <Prose>
              <p>
                {
                  "A small text generator turns ordinary letters into miniature Unicode characters such as ᵗⁱⁿʸ ᵗᵉˣᵗ and ₛₘₐₗₗ ₜₑₓₜ that you can paste into a bio, name, caption or message. This page offers 126 copy and paste styles, from raised superscript to lowered subscript, plus 24 image fonts for design work. It also explains the missing letters before they surprise you."
                }
              </p>
            </Prose>
            <Prose>
              <p>
                <Link href="#tool" className={inlineLink}>
                  {"Jump back to the tool"}
                </Link>
              </p>
            </Prose>
            <div
              aria-hidden="true"
              className="grid grid-cols-3 gap-3 text-center"
            >
              {["ᵗⁱⁿʸ ᵗᵉˣᵗ", "ₛₘₐₗₗ ₜₑₓₜ", "ꜱᴍᴀʟʟ ᴛᴇxᴛ"].map((x) => (
                <div
                  key={x}
                  className="flex min-h-16 items-center justify-center rounded-3xl border border-border-subtle bg-bg-card px-2 text-lg font-bold text-brand-primary shadow-[var(--shadow-list)]"
                >
                  {x}
                </div>
              ))}
            </div>
          </div>
          <SmallTextImage
            testId="small-text-image-intro"
            src="/images/small-text/small-text-superscript-formula.webp"
            alt="Superscript and subscript formula letters with a magnifying glass, in burgundy and pink"
          />
        </div>
      </Section>
      <Section id="small-text-generator-copy-and-paste" tinted>
        <SectionHeading icon={Sparkles}>
          {"Small Text Generator: Tiny Text Generator and Small Font"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "This small text generator takes a name, a short line or a formula once and every small style updates as you type. Below the tool you will find the style families, a copyable alphabet, platform notes and fixes for boxes and uneven letters."
            }
          </p>
        </Prose>
      </Section>
      <Section id="what-is-small-text">
        <SectionHeading icon={Copy}>{"What is small text?"}</SectionHeading>
        <Prose>
          <p>
            {
              "Small text is plain text written with characters that were drawn small on purpose, so the size travels with the letters when you paste them. People also call it tiny text, mini text or a small font, although no font file is involved. A tiny text generator and a tiny font generator do the same letter swapping job."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "The small text generator sorts 126 styles into superscript, subscript, spaced, dotted, underlined and mixed families. A Safe-only switch narrows the list to the plainest styles first, and TRY samples load a short example so you can judge a look before typing your own words. Decorate and Customize add frames, symbols and mixed styles when a plain result feels too bare."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Small text generator output stays selectable text, so you can edit it, copy it again or delete one letter at a time. Each app draws the characters with its own font, which means the same line can look slightly different on two phones."
            }
          </p>
        </Prose>
      </Section>
      <Section id="how-to-use" tinted>
        <SectionHeading icon={Layers}>
          {"How to use the small text generator"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "You do not need a special keyboard, because conversion happens in your browser as you type, on phone or computer."
            }
          </p>
        </Prose>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2">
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
                "Type or paste your word, name or short line into the box at the top of this page."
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
                "Browse the style cards, filter by category or switch on Safe-only, then tap Copy on the version you like."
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
                "Check the platform chip for your destination, such as Instagram, Discord or a game name, to see whether the line fits."
              }
            </p>
          </li>
          <li
            key={3}
            className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"
          >
            <span
              aria-hidden="true"
              className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10"
            >
              4
            </span>
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">
              4
            </span>
            <p className="relative text-[15px] leading-relaxed text-text-secondary">
              {
                "Paste the result into your bio, display name, caption or message, then look at it once before saving."
              }
            </p>
          </li>
        </ol>
        <Prose>
          <p>
            {
              "With the small text generator, convert only the part that should shrink. Type H2O, copy the subscript digit ₂ and paste it after a plain H, so the element letters stay full size. The same trick writes x², 10⁶ and footnote marks like note¹ in apps with no formatting button."
            }
          </p>
        </Prose>
      </Section>
      <Section id="small-text-styles">
        <SectionHeading icon={WholeWord}>
          {"Small text styles you can make"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "The formula and method are simple: each letter is looked up in a character map. Three families do most of the work, and the rest of the page builds decorated versions of them. Superscript sits high and reads like a whisper, subscript sits low and suits formulas, and small capitals stand on the line at lowercase height."
            }
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Style table"
            head={["Style", "Example", "Letters covered", "Best for"]}
          >
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Superscript"}
              </th>
              <td className={cellClass}>{"ᵗⁱⁿʸ ᵗᵉˣᵗ"}</td>
              <td className={cellClass}>{"25 of 26, q is a look-alike"}</td>
              <td className={cellClass}>
                {"Whisper lines, footnotes, exponents"}
              </td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Subscript"}
              </th>
              <td className={cellClass}>{"ₛₘₐₗₗ ₜₑₓₜ"}</td>
              <td className={cellClass}>{"17 of 26"}</td>
              <td className={cellClass}>{"Chemical formulas, indices"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Small capitals"}
              </th>
              <td className={cellClass}>{"ꜱᴍᴀʟʟ ᴛᴇxᴛ"}</td>
              <td className={cellClass}>{"25 of 26, x stays plain"}</td>
              <td className={cellClass}>{"Bios, headings, display names"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Spaced tiny"}
              </th>
              <td className={cellClass}>{"ᵗ ⁱ ⁿ ʸ"}</td>
              <td className={cellClass}>{"Same as superscript"}</td>
              <td className={cellClass}>{"Airy labels, aesthetic bios"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Dotted tiny"}
              </th>
              <td className={cellClass}>{"ᵗ·ⁱ·ⁿ·ʸ"}</td>
              <td className={cellClass}>{"Same as superscript"}</td>
              <td className={cellClass}>{"Soft separators, cute captions"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Mixed scale"}
              </th>
              <td className={cellClass}>{"ᴛⁱⁿʸ ₜₑₓₜ"}</td>
              <td className={cellClass}>{"Varies by letter"}</td>
              <td className={cellClass}>{"Playful names, short tags"}</td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>
            {
              "A mini text maker search usually lands on the superscript family, because those raised letters are the smallest complete set. A tiny text maker result and a small font generator result are the same characters under different names. If you want capital shapes instead of raised ones, the "
            }
            <Link href="/small-caps-generator" className={inlineLink}>
              {"small caps generator"}
            </Link>
            {" keeps every letter on the baseline."}
          </p>
        </Prose>
      </Section>
      <Section id="superscript-and-subscript" tinted>
        <SectionHeading icon={ArrowUpDown}>
          {"Superscript and subscript: what each one is for"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "People ask what is superscript when they meet it in a footnote or a power like x². It is text raised above the baseline and set smaller, used for exponents, footnote marks and ordinal endings such as 1ˢᵗ and 2ⁿᵈ. Writing 2nd in superscript gives 2ⁿᵈ, and the same raised letters write a whole superscript sentence when you want a quiet aside."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "A superscript generator raises letters, digits and signs together, which suits a superscript example sentence like ᵗʰⁱˢ ⁱˢ ᵃ ʷʰⁱˢᵖᵉʳ. Subscripts do the opposite job below the line, counting atoms in H₂O or labelling terms like x₁ and a₂. The plural subscripts simply means more than one lowered character."
            }
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable caption="Job table" head={["Job", "Use", "Example"]}>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Exponent"}
              </th>
              <td className={cellClass}>{"Superscript digits"}</td>
              <td className={cellClass}>{"x², 10⁶"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Footnote mark"}
              </th>
              <td className={cellClass}>{"Superscript digit"}</td>
              <td className={cellClass}>{"note¹"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Ordinal ending"}
              </th>
              <td className={cellClass}>{"Superscript letters"}</td>
              <td className={cellClass}>{"1ˢᵗ, 3ʳᵈ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Chemical formula"}
              </th>
              <td className={cellClass}>{"Subscript digits"}</td>
              <td className={cellClass}>{"H₂O, CO₂"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Sequence label"}
              </th>
              <td className={cellClass}>{"Subscript digits"}</td>
              <td className={cellClass}>{"x₁, x₂, x₃"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Whisper aside"}
              </th>
              <td className={cellClass}>{"Superscript letters"}</td>
              <td className={cellClass}>{"ᵖˡˢ ʰᵉˡᵖ"}</td>
            </tr>
          </StyledTable>
        </div>
      </Section>
      <Section id="small-alphabet">
        <SectionHeading icon={CaseSensitive}>
          {"Small alphabet, letters and numbers"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Copy single letters from this chart when you only need one character, such as a raised n or a lowered 2. A dash means Unicode has no widely supported small form for that letter."
            }
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Letter table"
            head={["Letter", "Superscript", "Small capitals", "Subscript"]}
          >
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"a"}
              </th>
              <td className={cellClass}>{"ᵃ"}</td>
              <td className={cellClass}>{"ᴀ"}</td>
              <td className={cellClass}>{"ₐ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"b"}
              </th>
              <td className={cellClass}>{"ᵇ"}</td>
              <td className={cellClass}>{"ʙ"}</td>
              <td className={cellClass}>{"-"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"c"}
              </th>
              <td className={cellClass}>{"ᶜ"}</td>
              <td className={cellClass}>{"ᴄ"}</td>
              <td className={cellClass}>{"-"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"d"}
              </th>
              <td className={cellClass}>{"ᵈ"}</td>
              <td className={cellClass}>{"ᴅ"}</td>
              <td className={cellClass}>{"-"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"e"}
              </th>
              <td className={cellClass}>{"ᵉ"}</td>
              <td className={cellClass}>{"ᴇ"}</td>
              <td className={cellClass}>{"ₑ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"f"}
              </th>
              <td className={cellClass}>{"ᶠ"}</td>
              <td className={cellClass}>{"ꜰ"}</td>
              <td className={cellClass}>{"-"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"g"}
              </th>
              <td className={cellClass}>{"ᵍ"}</td>
              <td className={cellClass}>{"ɢ"}</td>
              <td className={cellClass}>{"-"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"h"}
              </th>
              <td className={cellClass}>{"ʰ"}</td>
              <td className={cellClass}>{"ʜ"}</td>
              <td className={cellClass}>{"ₕ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"i"}
              </th>
              <td className={cellClass}>{"ⁱ"}</td>
              <td className={cellClass}>{"ɪ"}</td>
              <td className={cellClass}>{"ᵢ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"j"}
              </th>
              <td className={cellClass}>{"ʲ"}</td>
              <td className={cellClass}>{"ᴊ"}</td>
              <td className={cellClass}>{"ⱼ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"k"}
              </th>
              <td className={cellClass}>{"ᵏ"}</td>
              <td className={cellClass}>{"ᴋ"}</td>
              <td className={cellClass}>{"ₖ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"l"}
              </th>
              <td className={cellClass}>{"ˡ"}</td>
              <td className={cellClass}>{"ʟ"}</td>
              <td className={cellClass}>{"ₗ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"m"}
              </th>
              <td className={cellClass}>{"ᵐ"}</td>
              <td className={cellClass}>{"ᴍ"}</td>
              <td className={cellClass}>{"ₘ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"n"}
              </th>
              <td className={cellClass}>{"ⁿ"}</td>
              <td className={cellClass}>{"ɴ"}</td>
              <td className={cellClass}>{"ₙ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"o"}
              </th>
              <td className={cellClass}>{"ᵒ"}</td>
              <td className={cellClass}>{"ᴏ"}</td>
              <td className={cellClass}>{"ₒ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"p"}
              </th>
              <td className={cellClass}>{"ᵖ"}</td>
              <td className={cellClass}>{"ᴘ"}</td>
              <td className={cellClass}>{"ₚ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"q"}
              </th>
              <td className={cellClass}>{"ᑫ"}</td>
              <td className={cellClass}>{"ǫ"}</td>
              <td className={cellClass}>{"-"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"r"}
              </th>
              <td className={cellClass}>{"ʳ"}</td>
              <td className={cellClass}>{"ʀ"}</td>
              <td className={cellClass}>{"ᵣ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"s"}
              </th>
              <td className={cellClass}>{"ˢ"}</td>
              <td className={cellClass}>{"ꜱ"}</td>
              <td className={cellClass}>{"ₛ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"t"}
              </th>
              <td className={cellClass}>{"ᵗ"}</td>
              <td className={cellClass}>{"ᴛ"}</td>
              <td className={cellClass}>{"ₜ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"u"}
              </th>
              <td className={cellClass}>{"ᵘ"}</td>
              <td className={cellClass}>{"ᴜ"}</td>
              <td className={cellClass}>{"ᵤ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"v"}
              </th>
              <td className={cellClass}>{"ᵛ"}</td>
              <td className={cellClass}>{"ᴠ"}</td>
              <td className={cellClass}>{"ᵥ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"w"}
              </th>
              <td className={cellClass}>{"ʷ"}</td>
              <td className={cellClass}>{"ᴡ"}</td>
              <td className={cellClass}>{"-"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"x"}
              </th>
              <td className={cellClass}>{"ˣ"}</td>
              <td className={cellClass}>{"x"}</td>
              <td className={cellClass}>{"ₓ"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"y"}
              </th>
              <td className={cellClass}>{"ʸ"}</td>
              <td className={cellClass}>{"ʏ"}</td>
              <td className={cellClass}>{"-"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"z"}
              </th>
              <td className={cellClass}>{"ᶻ"}</td>
              <td className={cellClass}>{"ᴢ"}</td>
              <td className={cellClass}>{"-"}</td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>
            {
              "Worked examples: H2O becomes H₂O and x2 becomes x². Digits are complete in two families: superscript ⁰¹²³⁴⁵⁶⁷⁸⁹ and subscript ₀₁₂₃₄₅₆₇₈₉, with signs ⁺ ⁻ ⁼ ⁽ ⁾ and ₊ ₋ ₌ ₍ ₎ beside them. Small capitals have no small digits, so numbers stay full size in that style. The subscript 2 character, ₂, is the one most people copy for H₂O and CO₂."
            }
          </p>
        </Prose>
      </Section>
      <Section id="missing-letters" tinted>
        <SectionHeading icon={ShieldCheck}>
          {"Which letters are missing, and why?"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "What happens to each kind of input depends on the family, and none of the three alphabets was designed as a set. Linguists added these letters one by one for phonetic notation, so each family has holes where no sound ever needed that shape."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Superscript lacks a widely supported q, so generators borrow ᑫ, a look-alike from another alphabet, or leave q full size. A true raised q joined Unicode in 2021, but few phone fonts draw it yet, so it can show as a box. Small capitals lack x for a simpler reason: a lowercase x already looks like a shrunken capital, so nobody proposed a separate letter."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Subscript is the thinnest set, with forms for only a, e, h, i, j, k, l, m, n, o, p, r, s, t, u, v and x. The letters b, c, d, f, g, q, w, y and z stay normal size, which is why sorry comes out as ₛₒᵣᵣy. Check your word in the preview before you commit to a subscript name."
            }
          </p>
        </Prose>
      </Section>
      <Section id="where-it-works">
        <SectionHeading icon={MessageCircle}>
          {"Where small text works"}
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0">
            <Prose>
              <p>
                {
                  "Small text pastes into most fields that accept typed text, but account handles are the exception everywhere. Put it in the display name, bio or caption and keep the @handle plain."
                }
              </p>
            </Prose>
          </div>
          <SmallTextImage
            testId="small-text-image-where"
            src="/images/small-text/small-text-whisper-phone-bio.webp"
            alt="Phone profile with a small whisper bio line, in burgundy and pink"
          />
        </div>
        <div className="mt-8">
          <StyledTable
            caption="Place table"
            head={["Place", "Works in", "Keep plain"]}
          >
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Instagram"}
              </th>
              <td className={cellClass}>{"Name, bio, captions, comments"}</td>
              <td className={cellClass}>{"@username"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"TikTok"}
              </th>
              <td className={cellClass}>{"Nickname, bio, captions"}</td>
              <td className={cellClass}>{"@username"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Discord"}
              </th>
              <td className={cellClass}>
                {"Display name, About Me, channel names, messages"}
              </td>
              <td className={cellClass}>{"Username"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"X"}
              </th>
              <td className={cellClass}>{"Display name, bio, posts"}</td>
              <td className={cellClass}>{"@handle"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"WhatsApp"}
              </th>
              <td className={cellClass}>{"About, status, messages"}</td>
              <td className={cellClass}>{"Phone number"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Games"}
              </th>
              <td className={cellClass}>
                {"Display names that accept Unicode"}
              </td>
              <td className={cellClass}>{"Account login name"}</td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>
            {
              "Discord messages also have built-in small text: start a line with "
            }
            <code className="rounded bg-bg-subtle px-1.5 py-0.5 font-mono text-[0.9em]">
              {"-#"}
            </code>
            {
              " and a space and the line renders small and grey. That marker works only at the start of a message line, so names and nicknames still need copied letters. The "
            }
            <Link href="/discord-fonts" className={inlineLink}>
              {"Discord fonts page"}
            </Link>
            {" gathers styles that suit that app."}
          </p>
        </Prose>
      </Section>
      <Section id="character-limits" tinted>
        <SectionHeading icon={Ruler}>
          {"Character limits and how small letters count"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Small letters look shorter but they do not save space. Most superscript, subscript and small capital letters count as one character each, the same as plain letters, so a 150-character Instagram bio holds the same number of characters either way, as of December 2026."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "On X the count is weighted: characters up to U+10FF cost one and most others cost two, as of December 2026. Many small letters sit above that line, so a tiny line can use more of a 280-character post than the same words in plain text. Spaced styles cost extra because every gap is a real space character."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Game names are tighter still, so use the platform chip on this page before copying. It flags a line that runs over the field limit instead of letting the game reject it. Short names in superscript or small capitals fit most fields without trimming."
            }
          </p>
        </Prose>
      </Section>
      <Section id="word-and-docs">
        <SectionHeading icon={Keyboard}>
          {"How to superscript and subscript in Word and Google Docs"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Inside a document, real formatting beats copied characters because the letters stay searchable and every letter works. These shortcuts are current as of December 2026."
            }
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="App table"
            head={["App", "Superscript", "Subscript"]}
          >
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Word on Windows"}
              </th>
              <td className={cellClass}>{"Ctrl+Shift+="}</td>
              <td className={cellClass}>{"Ctrl+="}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Word on Mac"}
              </th>
              <td className={cellClass}>{"Cmd+Shift+="}</td>
              <td className={cellClass}>{"Cmd+="}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Google Docs"}
              </th>
              <td className={cellClass}>{"Ctrl+. or Cmd+."}</td>
              <td className={cellClass}>{"Ctrl+, or Cmd+,"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Discord message"}
              </th>
              <td className={cellClass}>{"Paste copied letters"}</td>
              <td className={cellClass}>
                {"Start the line with "}
                <code className="rounded bg-bg-subtle px-1.5 py-0.5 font-mono text-[0.9em]">
                  {"-#"}
                </code>
                {" for small grey subtext"}
              </td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>
            {
              "Searches like how to superscript, how do i do superscript and how to do superscript usually mean one of these shortcuts. The same goes for how to subscript and how to do subscript in a document. In chat apps and bios with no format button, copied Unicode letters are the only route."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "To learn how to write superscript by hand, raise the letters above the line and shrink them to about half height. For how to type superscript on a phone, convert the word here and paste it, because phone keyboards have no raised letters. The answers for how to write superscript in a caption and how to add superscript to a bio are the same paste step."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "If you need how to put a superscript on a number, convert just the ending, so 2nd becomes 2ⁿᵈ. For how to write subscript in a formula, lower only the count, so H2O becomes H₂O. A subscript generator handles the digit and sign rows for you."
            }
          </p>
        </Prose>
      </Section>
      <Section id="small-text-vs-real-font" tinted>
        <SectionHeading icon={Scale}>
          {"Small text vs a real font"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "A real font is a design file that an app loads to draw ordinary letters. Small text is a row of separate Unicode characters that happen to look miniature, which is why it survives a paste into apps with no font picker."
            }
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Point table"
            head={[
              "Point",
              "Copied small text",
              "Installed font",
              "Image Fonts on this page",
            ]}
          >
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Form"}
              </th>
              <td className={cellClass}>{"Unicode characters"}</td>
              <td className={cellClass}>{"Font file"}</td>
              <td className={cellClass}>{"PNG or SVG picture"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Works in bios"}
              </th>
              <td className={cellClass}>{"Yes"}</td>
              <td className={cellClass}>{"No"}</td>
              <td className={cellClass}>{"Only as an image post"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Searchable"}
              </th>
              <td className={cellClass}>{"Weakly"}</td>
              <td className={cellClass}>{"Yes"}</td>
              <td className={cellClass}>{"No"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Every letter"}
              </th>
              <td className={cellClass}>{"Gaps in each family"}</td>
              <td className={cellClass}>{"Yes"}</td>
              <td className={cellClass}>{"Yes"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Best for"}
              </th>
              <td className={cellClass}>{"Names, captions, formulas"}</td>
              <td className={cellClass}>{"Documents, design"}</td>
              <td className={cellClass}>{"Logos, cards, thumbnails"}</td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>
            {
              "The Image Fonts tab draws your words in 24 clean minimal typefaces at truly small sizes. Pick a colour and background, drag the size slider, then download a PNG or SVG for a poster or profile picture. A tiny font look for print belongs there, not in pasted letters."
            }
          </p>
        </Prose>
      </Section>
      <Section id="common-problems">
        <SectionHeading icon={Wrench}>
          {"Common small text problems"}
        </SectionHeading>
        <SubHeading>{"Why do some letters stay full size?"}</SubHeading>
        <Prose>
          <p>
            {
              "Unicode never encoded a small form for them, most often in subscript. The generator leaves those letters unchanged instead of faking a shape, so check words with b, c, d, f, g, q, w, y or z before copying a subscript style."
            }
          </p>
        </Prose>
        <SubHeading>{"Why does small text show as boxes?"}</SubHeading>
        <Prose>
          <p>
            {
              "The reader device has no glyph for that character, so it draws an empty rectangle. Newer letters such as the raised q fail first, while older superscript and small capital letters render almost everywhere. Try a plainer style and test on a second phone."
            }
          </p>
        </Prose>
        <SubHeading>
          {"Why can people not find my small name in search?"}
        </SubHeading>
        <Prose>
          <p>
            {
              "App search matches plain letters, and ᵗⁱⁿʸ shares no characters with tiny. Keep your real name in normal letters somewhere on the profile so friends can still find you. Hashtags and links should stay plain for the same reason."
            }
          </p>
        </Prose>
        <SubHeading>{"Do screen readers read small text?"}</SubHeading>
        <Prose>
          <p>
            {
              "Not reliably. Readers may announce each letter by its phonetic name, spell the word out or skip it entirely. Keep dates, prices and instructions in normal text, and use small letters only for decoration."
            }
          </p>
        </Prose>
      </Section>
      <Section id="tips" tinted>
        <SectionHeading icon={Lightbulb}>
          {
            "Tips for using small text well: glossary and troubleshooting common issues"
          }
        </SectionHeading>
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
                "Pick small capitals for a name people must read at a glance, and superscript for a short whisper or footnote joke."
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
                "Avoid subscript for whole words unless every letter exists in the lowered set."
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
                "Convert only the ending of ordinals and only the count in formulas, so the main word stays readable."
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
                "Keep one small line per bio instead of shrinking everything, because contrast is what makes it stand out."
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
                "Test the pasted result in the real app before saving, especially on an older phone."
              }
            </span>
          </li>
        </ul>
        <Prose>
          <p>
            {"For a stronger look, the "}
            <Link href="/fancy-text-generator" className={inlineLink}>
              {"fancy text generator"}
            </Link>
            {
              " mixes small styles with bold, script and decorated families in one list. Small text works best as the quiet line under a louder name."
            }
          </p>
        </Prose>
      </Section>
      <Section id="faq" tinted>
        <SectionHeading icon={MessageCircle}>
          {"Frequently asked questions"}
        </SectionHeading>
        <HomeFaqAccordion items={SMALL_TEXT_FAQ_ITEMS} />
      </Section>
    </div>
  );
}
