import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlignHorizontalJustifyCenter,
  CaseSensitive,
  Check,
  CodeXml,
  Copy,
  FileText,
  History,
  Keyboard,
  Layers,
  Lightbulb,
  MessageCircle,
  Ruler,
  Scale,
  Sparkles,
  WholeWord,
  Wrench,
} from "lucide-react";
import { HomeFaqAccordion, type HomeFaqItem } from "./HomeFaqAccordion";
import { withTableDataLabels } from "./contentTableLabels";

/** Monospace Font Generator content, exact supplied copy. H1 as styled H2. */
export const MONOSPACE_FAQ_ITEMS: readonly HomeFaqItem[] = [
  {
    question: "Is this a real monospace font I can download?",
    answer:
      "The copy and paste styles are Unicode characters, not font files, so nothing is installed. For a downloadable look, switch to Image Fonts, which saves your words as a PNG or SVG in a real fixed-width typeface.",
  },
  {
    question: "How do I type monospace text on a phone?",
    answer:
      "A phone keyboard produces ordinary letters, nothing styled. Write the word here, copy the monospace style, and paste it where you need it. The same steps work on Android and iPhone.",
  },
  {
    question: "Does monospace text work in Discord and WhatsApp?",
    answer:
      "Yes, in display names, bios and About fields. Inside chats, both apps have native code formatting with backticks, which stays searchable and accessible. Use pasted letters only where formatting is unavailable.",
  },
  {
    question: "Can I use monospace numbers?",
    answer:
      "Yes, because the set includes digits 𝟶 to 𝟿, unlike script or italic styles. Dates and prices keep the typewriter look. Punctuation between numbers stays plain.",
  },
  {
    question: "Why does the space look narrower than the letters?",
    answer:
      "Unicode has no monospace space in this block, so spaces stay ordinary width. That is why pasted columns drift. A real font fixes it in documents.",
  },
  {
    question: "Is a typewriter font the same as monospace?",
    answer:
      "Typewriter fonts are one family of monospace fonts, with slab serifs and a typed-page feel. Coding fonts are monospace too, but drawn for screens. Both share equal character width.",
  },
  {
    question: "Can I use monospace text commercially?",
    answer:
      "Yes, because Unicode characters are a public standard and the image fonts carry open licences. Check each image font card before printing merchandise. Pasted text itself needs no licence.",
  },
  {
    question: "Is LingoJam Online the same as lingojam.com?",
    answer:
      "No. This site, LingoJam Online, runs independently at lingojam.online and has no affiliation with lingojam.com.",
  },
  {
    question: "Does this page store the text I type?",
    answer:
      "Styles are generated locally in your browser while you type. Never enter passwords or private details into online text tools.",
  },
  {
    question: "Is the monospace font generator free?",
    answer:
      "Yes. Every one of the 155 styles and 24 image fonts costs nothing, needs no account and adds no watermark.",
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

function MonospaceImage({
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

export function MonospaceContent() {
  return (
    <div data-testid="monospace-content">
      <Section id="monospace-font-generator-intro">
        <SectionHeading icon={Keyboard}>
          {"Monospace Font Generator"}
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0 space-y-4">
            <Prose>
              <p>
                {
                  "A monospace font generator converts ordinary typing into even-width letters like 𝚝𝚢𝚙𝚎𝚠𝚛𝚒𝚝𝚎𝚛 𝚝𝚎𝚡𝚝 which hold their typed look wherever they land. This page gives you 155 copy and paste styles, led by the classic typewriter look, plus 24 real monospace image fonts for posters and logos. It also explains where the letters come from and why columns sometimes refuse to line up."
                }
              </p>
            </Prose>
            <Prose>
              <p>
                <Link href="#tool" className={inlineLink}>
                  {"Back to the generator"}
                </Link>
              </p>
            </Prose>
            <div
              aria-hidden="true"
              className="grid grid-cols-3 gap-3 text-center"
            >
              {["𝚝𝚢𝚙𝚎𝚍", "𝙼𝚘𝚗𝚘", "❯ 𝚛𝚞𝚗"].map((x) => (
                <div
                  key={x}
                  className="flex min-h-16 items-center justify-center rounded-3xl border border-border-subtle bg-bg-card px-2 text-lg font-bold text-brand-primary shadow-[var(--shadow-list)]"
                >
                  {x}
                </div>
              ))}
            </div>
          </div>
          <MonospaceImage
            testId="monospace-image-intro"
            src="/images/monospace/monospace-typewriter-hello.webp"
            alt="Burgundy typewriter with a hello typewriter text page, in burgundy and pink"
          />
        </div>
      </Section>
      <Section
        id="monospace-font-generator-typewriter-font-copy-and-paste"
        tinted
      >
        <SectionHeading icon={Sparkles}>
          {"Monospace Font Generator: Typewriter Font Copy and Paste"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "This monospace font generator accepts a name, code line or quote once, refreshing every style live. Further down sit the style families, the full alphabet, platform notes and alignment fixes."
            }
          </p>
        </Prose>
      </Section>
      <Section id="what-is-monospace-text">
        <SectionHeading icon={Copy}>{"What is monospace text?"}</SectionHeading>
        <Prose>
          <p>
            {
              "Monospace means every character takes the same width, so an i and an m occupy identical space on the line. Typewriters worked this way because the carriage moved one fixed step per key press. Early computers kept the habit, which is why code and terminal text still use fixed-width letters today."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "People reach this page with different words for the same job. A typewriter font, a typewriter font generator and plain monospace text all describe letters that look typed rather than written. The typewriter font style here is built from Unicode characters, so no font file is installed on your device."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Fixed width also made early screen text predictable, because every column held one character. Programmers kept it for code, where alignment shows structure at a glance. That is why a terminal line and a typed letter share the same even rhythm."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Not every typewriter style font is truly monospace, because some later typewriters used proportional spacing. The styles on this page use the Unicode monospace set, so the letters themselves are fixed width by design. The reader's fallback font still decides the final shape."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Monospace font generator result remains ordinary selectable text that you can edit or trim letter by letter. Every app renders these glyphs with its own fallback, so weight can differ between phones."
            }
          </p>
        </Prose>
      </Section>
      <Section id="how-to-use" tinted>
        <SectionHeading icon={Layers}>
          {"How to use the monospace font generator"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "No special keyboard is required, since conversion runs in the browser while you type."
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
              {"Enter a word, name or short line in the input box above."}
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
                "Scan the cards, narrow by category or Safe-only, then copy the version you prefer."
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
                "Paste the result into a bio, caption, display name or chat, and check it on a second device if the name matters."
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
                "Use Copy All when you want every style at once for testing in your app."
              }
            </p>
          </li>
        </ol>
        <Prose>
          <p>
            {
              "TRY presets fill in an example, letting you judge each look before entering your own text. Frames, symbols and mixed styles live under Decorate and Customize for plainer results. Platform chips warn you when a name runs over a field limit."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "The typewriter font copy paste route works the same on every device, because the characters carry the look with them. Nothing is uploaded to make the styles, and the preview updates letter by letter. If a style looks uneven, switch to the plain monospace family first, since it has the widest support."
            }
          </p>
        </Prose>
      </Section>
      <Section id="monospace-styles">
        <SectionHeading icon={WholeWord}>
          {"Monospace styles you can make"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "The 155 styles fall into a few families, and the plainest ones travel best. Short names suit every family, while longer lines read best in the classic monospace or a spaced variant."
            }
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Style table"
            head={["Style", "Example", "Best for"]}
          >
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Monospace"}
              </th>
              <td className={cellClass}>{"𝙼𝚘𝚗𝚘𝚜𝚙𝚊𝚌𝚎 𝚃𝚎𝚡𝚝"}</td>
              <td className={cellClass}>{"Bios, names, code lines"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Typewriter"}
              </th>
              <td className={cellClass}>{"𝚃𝚢𝚙𝚎𝚠𝚛𝚒𝚝𝚎𝚛 𝚝𝚎𝚡𝚝 𝟷𝟸𝟹"}</td>
              <td className={cellClass}>{"Quotes, vintage captions"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Spaced Monospace"}
              </th>
              <td className={cellClass}>{"𝙼 𝚘 𝚗 𝚘"}</td>
              <td className={cellClass}>{"Short aesthetic headers"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Monospace Caps"}
              </th>
              <td className={cellClass}>{"𝙼𝙾𝙽𝙾𝚂𝙿𝙰𝙲𝙴"}</td>
              <td className={cellClass}>{"Labels and clan tags"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Terminal Prompt"}
              </th>
              <td className={cellClass}>{"❯ 𝚛𝚞𝚗 𝚝𝚎𝚜𝚝"}</td>
              <td className={cellClass}>{"Developer bios, status lines"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Code Frame"}
              </th>
              <td className={cellClass}>
                <code className="rounded bg-bg-subtle px-1.5 py-0.5 font-mono text-[0.9em]">
                  {"𝚑𝚎𝚕𝚕𝚘"}
                </code>
              </td>
              <td className={cellClass}>{"Chat lines that mimic code"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Boxed Monospace"}
              </th>
              <td className={cellClass}>{"𝙱⃞𝚘⃞𝚡⃞𝚎⃞𝚍⃞"}</td>
              <td className={cellClass}>{"Display names that need edges"}</td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>
            {
              "A typewriter font word by word is still the same set of characters, whether you style one word or a whole sentence. Softer mixes of script, bold and decoration live on the "
            }
            <Link href="/fancy-text-generator" className={inlineLink}>
              {"fancy text generator"}
            </Link>
            {"."}
          </p>
        </Prose>
      </Section>
      <Section id="monospace-alphabet" tinted>
        <SectionHeading icon={CaseSensitive}>
          {"Monospace alphabet, letters and numbers"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Unicode has one complete monospace alphabet, added for mathematics, where a fixed-width letter can mean something different from a normal one. Unlike script or Fraktur, this set has no gaps. Every capital, small letter and digit has its own character."
            }
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable caption="Set table" head={["Set", "Characters"]}>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Capitals"}
              </th>
              <td className={cellClass}>{"𝙰𝙱𝙲𝙳𝙴𝙵𝙶𝙷𝙸𝙹𝙺𝙻𝙼𝙽𝙾𝙿𝚀𝚁𝚂𝚃𝚄𝚅𝚆𝚇𝚈𝚉"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Small letters"}
              </th>
              <td className={cellClass}>{"𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Digits"}
              </th>
              <td className={cellClass}>{"𝟶𝟷𝟸𝟹𝟺𝟻𝟼𝟽𝟾𝟿"}</td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>
            {
              "Capitals run from U+1D670 to U+1D689, small letters from U+1D68A to U+1D6A3, and digits from U+1D7F6 to U+1D7FF in the Mathematical Alphanumeric Symbols block. Marks such as commas, letters carrying accents, and the gaps between words keep their ordinary form, because Unicode never assigned them fixed-width partners. That single fact explains most alignment surprises."
            }
          </p>
        </Prose>
      </Section>
      <Section id="why-columns-not-line-up">
        <SectionHeading icon={AlignHorizontalJustifyCenter}>
          {"Why do my columns not line up?"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "A real fixed-width font makes every glyph, including the space, exactly one unit wide. Copy and paste monospace cannot promise that, because the space between words stays an ordinary space. Punctuation also keeps its normal narrow width, so a table built from pasted letters drifts."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Apps add a second problem, because each platform picks its own fallback font for these characters. One app may draw them truly fixed width, while another squeezes them. For exact columns in a document, set the text in a real monospace font instead."
            }
          </p>
        </Prose>
      </Section>
      <Section id="where-it-works" tinted>
        <SectionHeading icon={MessageCircle}>
          {"Where monospace text works"}
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0">
            <Prose>
              <p>
                {
                  "Display names, bios and captions accept these characters almost everywhere, while account handles almost never do. The table below summarises the common places as of December 2026."
                }
              </p>
            </Prose>
          </div>
          <MonospaceImage
            testId="monospace-image-where"
            src="/images/monospace/monospace-code-chat-apps.webp"
            alt="Computer code window and phone chat with monospace text, in burgundy and pink"
          />
        </div>
        <div className="mt-8">
          <StyledTable
            caption="Place table"
            head={["Place", "Works in", "Watch out for"]}
          >
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Instagram"}
              </th>
              <td className={cellClass}>{"Name, bio, captions, comments"}</td>
              <td className={cellClass}>{"The @username stays plain"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"TikTok"}
              </th>
              <td className={cellClass}>{"Nickname, bio, video captions"}</td>
              <td className={cellClass}>
                {"Keep the bio short, letters count double"}
              </td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Discord"}
              </th>
              <td className={cellClass}>
                {"Display name, About Me, server names"}
              </td>
              <td className={cellClass}>
                {"Chat has real code formatting, use that"}
              </td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"X"}
              </th>
              <td className={cellClass}>{"Posts, bio, display name"}</td>
              <td className={cellClass}>
                {"Each letter uses 2 of 280 characters"}
              </td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"WhatsApp"}
              </th>
              <td className={cellClass}>{"About, status, group names"}</td>
              <td className={cellClass}>
                {"Messages look better with built-in formatting"}
              </td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Games"}
              </th>
              <td className={cellClass}>{"Some in-game names"}</td>
              <td className={cellClass}>{"Older games may show boxes"}</td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>
            {
              "For chat apps with native formatting, profile and server styles are collected on the "
            }
            <Link href="/discord-fonts" className={inlineLink}>
              {"Discord fonts page"}
            </Link>
            {
              ". Keep the handle plain and put the styled version in the display name."
            }
          </p>
        </Prose>
      </Section>
      <Section id="discord-whatsapp-monospace">
        <SectionHeading icon={CodeXml}>
          {"Monospace formatting in Discord and WhatsApp"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Chat apps have real monospace formatting, and it beats pasted letters inside messages. In Discord, wrap words in backticks for inline code, or use three backticks for a block. WhatsApp uses three backticks on each side for its monospace style, as of December 2026."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Native formatting stays searchable, copies back as normal letters and reads correctly aloud. It fails in display names, bios and About fields, where no formatting is read. That gap is exactly where typewriter text from this page belongs."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Common failures are simple. An apostrophe typed instead of a backtick does nothing, and a space inside the markers can break the style. If the marks show as plain characters, the field does not support formatting, so paste styled letters instead."
            }
          </p>
        </Prose>
      </Section>
      <Section id="character-limits" tinted>
        <SectionHeading icon={Ruler}>
          {"Character limits and how monospace letters count"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Every monospace letter sits above U+FFFF, so most systems store it as a surrogate pair and count it as two units. A ten letter word therefore costs twenty characters against a limit. X documents a weighted count with the same effect, so a 280 character post fits about 140 monospace letters."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Names feel this first, because a 30 character field holds only 15 styled letters. Test the full name in the platform preview before saving, and shorten the words rather than mixing plain and styled letters. Mixed lines look like a rendering error."
            }
          </p>
        </Prose>
      </Section>
      <Section id="typewriter-font-in-docs">
        <SectionHeading icon={FileText}>
          {"Typewriter font in Word, Google Docs and Google Fonts"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Inside a document you do not need Unicode at all, because real fonts give true fixed width. For a typewriter font in word processors, Courier New is the classic choice and ships with Microsoft Word. A typewriter font in word documents also prints cleanly, which pasted characters often do not."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "For a typewriter font for google docs, open the font menu, choose More fonts and search for Courier Prime or Special Elite. The same route answers typewriter font on google docs questions, because both fonts live in the Google Fonts library. A typewriter font in google docs stays searchable and editable, unlike pasted letters."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "A typewriter font google fonts search leads to the same library, where Courier Prime, Special Elite and Cutive Mono are free to use. Typewriter fonts in word are simpler still, because Courier New is already installed. Pick one typewriter font name and use it for the whole document, so headings and body match."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "People also ask about a typewriter font google search result that leads to a download. Check the licence before commercial use, even when a typewriter font free download looks harmless. The image fonts on this page carry open licences, and each card shows which one applies."
            }
          </p>
        </Prose>
      </Section>
      <Section id="what-is-the-typewriter-font-called" tinted>
        <SectionHeading icon={CaseSensitive}>
          {"What is the typewriter font called?"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Searchers ask what font is typewriter font, what is the typewriter font and what is typewriter font called, and the honest answer is a family, not one name. Courier is the famous one, designed for typewriters in the 1950s. The name of typewriter font styles in documents is usually Courier New, Courier Prime or American Typewriter."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "A courier typewriter font has slab serifs and even spacing, which is why it reads like a typed page. Modern coding fonts such as JetBrains Mono and Fira Code keep the fixed width but drop the typewriter look. Choose Courier for vintage text and a coding font for screens."
            }
          </p>
        </Prose>
      </Section>
      <Section id="monospace-vs-real-font">
        <SectionHeading icon={Scale}>
          {"Monospace text vs a real font"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Copy and paste letters, an installed font and an image font each fit a different job. Picking the wrong one is the usual reason monospace text disappoints."
            }
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Point table"
            head={[
              "Point",
              "Copy and paste monospace",
              "Installed font",
              "Image Fonts on this page",
            ]}
          >
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Form"}
              </th>
              <td className={cellClass}>{"Text characters"}</td>
              <td className={cellClass}>{"A font file you install"}</td>
              <td className={cellClass}>{"A PNG or SVG picture"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Works in social apps"}
              </th>
              <td className={cellClass}>{"Yes"}</td>
              <td className={cellClass}>{"No"}</td>
              <td className={cellClass}>{"Only as an image post"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"True fixed width"}
              </th>
              <td className={cellClass}>{"Not guaranteed"}</td>
              <td className={cellClass}>{"Yes"}</td>
              <td className={cellClass}>{"Yes, baked into the picture"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Searchable text"}
              </th>
              <td className={cellClass}>{"No"}</td>
              <td className={cellClass}>{"Yes"}</td>
              <td className={cellClass}>{"No"}</td>
            </tr>
            <tr className={rowClass}>
              <th scope="row" className={firstCellClass}>
                {"Best for"}
              </th>
              <td className={cellClass}>{"Bios, names, captions"}</td>
              <td className={cellClass}>{"Documents, code, print"}</td>
              <td className={cellClass}>{"Logos, posters, thumbnails"}</td>
            </tr>
          </StyledTable>
        </div>
        <Prose>
          <p>
            {
              "A monospace app on a phone usually swaps letters the same way this page does. The difference here is range, because 155 styles and 24 image fonts sit in one place. For design work, switch to Image Fonts and download the picture."
            }
          </p>
        </Prose>
      </Section>
      <Section id="common-problems" tinted>
        <SectionHeading icon={Wrench}>
          {"Common monospace problems"}
        </SectionHeading>
        <SubHeading>{"Why does monospace text show as boxes?"}</SubHeading>
        <Prose>
          <p>
            {
              "The reader's device has no font covering these code points, so it draws an empty box instead. Older Android phones, smart TVs and some games are the usual cases. Send a PNG from Image Fonts when a name must look right for everyone."
            }
          </p>
        </Prose>
        <SubHeading>{"Why can search not find my monospace name?"}</SubHeading>
        <Prose>
          <p>
            {
              "Search boxes match ordinary spelling, and 𝙼𝚊𝚛𝚢 is a different string from Mary. Some systems fold styled letters back to plain ones, but many skip that step. Leave an unstyled spelling of your name on the profile too."
            }
          </p>
        </Prose>
        <SubHeading>{"Why does my username get rejected?"}</SubHeading>
        <Prose>
          <p>
            {
              "Instagram, TikTok and Discord handles allow only plain letters, digits and limited punctuation. Put the monospace version in your display name or nickname instead. Your handle remains plain, so people can still find you."
            }
          </p>
        </Prose>
        <SubHeading>{"Do screen readers read monospace text?"}</SubHeading>
        <Prose>
          <p>
            {
              "Not as words, because each letter may be announced by its full Unicode name or skipped entirely. Keep names, prices and instructions in plain text. Use monospace for decoration, not for information people must hear."
            }
          </p>
        </Prose>
      </Section>
      <Section id="history">
        <SectionHeading icon={History}>
          {"A short history of fixed-width letters"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Mechanical typewriters spread through offices in the late 1800s, and their fixed carriage step set the letter width. Slab serifs helped narrow letters fill their cell, while wide letters were squeezed to fit. Screenplays still use Courier at 12 point, where one page runs about one minute of film."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Computers inherited the grid because early terminals drew text in fixed cells. Code editors kept it, since aligned columns reveal indentation and structure. That double heritage, office and terminal, is why the style suits both vintage quotes and developer bios."
            }
          </p>
        </Prose>
      </Section>
      <Section id="tips" tinted>
        <SectionHeading icon={Lightbulb}>
          {"Tips for using monospace text well"}
        </SectionHeading>
        <Prose>
          <p>{"A little restraint keeps fixed-width letters readable."}</p>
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
              {"Style a name, a heading or one line, not a whole paragraph."}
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
                "Use monospace for code-like lines, dates, prices and short labels."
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
                "Keep links, hashtags and @mentions in plain text so they keep working."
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
                "Test on a second phone, because fallback fonts change the width."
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
              {"For a smaller, quieter line, the "}
              <Link href="/small-text-generator" className={inlineLink}>
                {"small text generator"}
              </Link>
              {" raises or lowers letters instead."}
            </span>
          </li>
        </ul>
        <Prose>
          <p>
            {
              "Proofread first, then style only the line you want. Editing styled letters later means retyping them, because new keystrokes come out plain. A monospace font generator works best as the last step, after the words are final."
            }
          </p>
        </Prose>
      </Section>
      <Section id="faq" tinted>
        <SectionHeading icon={MessageCircle}>
          {"Frequently asked questions"}
        </SectionHeading>
        <HomeFaqAccordion items={MONOSPACE_FAQ_ITEMS} />
      </Section>
    </div>
  );
}
