import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Copy,
  Layers,
  Lightbulb,
  MessageCircle,
  Palette,
  Ruler,
  Scale,
  ShieldCheck,
  Sparkles,
  WholeWord,
  Wrench,
} from "lucide-react";
import { HomeFaqAccordion, type HomeFaqItem } from "./HomeFaqAccordion";
import { withTableDataLabels } from "./contentTableLabels";

/** Custom Style Builder content, implemented 17 Dec 2026 from approved Doc/md. */
export const CUSTOM_STYLE_FAQ_ITEMS: readonly HomeFaqItem[] = [
  {
    question: "Are you connected with lingojam.com?",
    answer:
      "No connection exists. This independent website, lingojam.online, publishes its own tools and guides, separate from lingojam.com.",
  },
  {
    question: "Does this page create a TTF or OTF font file?",
    answer:
      "No. It builds custom Unicode text you copy and paste, plus image fonts for pictures. For an installable file, use a glyph editor or handwriting template service and export TTF or OTF.",
  },
  {
    question: "Can I use the result in a logo?",
    answer:
      "You can paste styled text into a design as lettering, but it is not a licensed brand font. For a lasting logo, use a real font file with a licence that covers logo use, then outline the final artwork.",
  },
  {
    question:
      "What is the difference between a custom font generator and this builder?",
    answer:
      "A custom font generator may export a font file, generate styled text, or both, depending on the site. This builder only makes styled text and images. Check the export button before assuming a file will download.",
  },
  {
    question: "How do I make a stylish font creator look for a game name?",
    answer:
      "Start with the Gaming recipe, keep the frame short, and watch the length checker. A stylish font creator result still has to pass the game's own rules, so test before spending on a rename.",
  },
  {
    question: "Can I copy and paste custom fonts into Instagram?",
    answer:
      "Yes, into the name and bio fields, within the 150-character bio limit as of December 2026. The username handle itself stays plain. Preview the line on your phone after pasting.",
  },
  {
    question: "Why do digits look different from letters?",
    answer:
      "Digits follow the Digits setting in the toolbar, not the alphabet, because many styled alphabets have no matching numbers. Choose plain, bold, double-struck, superscript, subscript or circled so numbers sit well beside the letters. Years such as 2026 are the usual test.",
  },
  {
    question: "Is my typed text stored or sent anywhere?",
    answer:
      "Your words stay on your device while you build. Favourite styles live in local browser storage, and clearing browser data deletes them.",
  },
  {
    question: "What does custom font copy paste mean here?",
    answer:
      "It means the custom font copy paste result is plain characters on your clipboard, ready for any text field. Nothing installs, and each receiving app renders those characters using fonts it already has. Appearance therefore shifts a little between phones.",
  },
  {
    question: "Can I build a custom text font for a website?",
    answer:
      "Not as website typography. A website needs a real font file loaded with CSS, usually WOFF2, under a licence that allows web embedding. Styled text can decorate a heading, but body text should stay plain and readable.",
  },
  {
    question: "Which route should a beginner choose?",
    answer:
      "Choose this builder for bios, display names, captions and chat, where copying beats installing. Choose a real font file for logos, documents, print and websites. If you are unsure, ask where the words will live, and let that answer decide.",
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
  icon: typeof Palette;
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
function CustomStyleImage({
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
  children,
}: {
  caption: string;
  head: readonly string[];
  children: ReactNode;
}) {
  return (
    <div className="content-table-wrap mt-8 overflow-x-auto rounded-3xl border border-border-subtle bg-bg-card shadow-[var(--shadow-list)]">
      <table className="content-table w-full min-w-[640px] border-collapse text-left text-sm">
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

export function CustomStyleContent() {
  return (
    <div data-testid="custom-style-content">
      <Section id="custom-style-builder-intro">
        <SectionHeading icon={Palette}>{"Custom Style Builder"}</SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0 space-y-4">
            <Prose>
              <p>
                {
                  "This page builds a custom Unicode style you copy and paste into bios, names and chats, with no install and no sign-up. It does not create an installable TTF or OTF font file, and the guide below shows when that other route is the right one."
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
              {["꧁ 𝓟𝓵𝓪𝔂𝓮𝓻 ꧂", "✦ Dream Big ✦", "♛ Royal Name ♛"].map((x) => (
                <div
                  key={x}
                  className="flex min-h-16 items-center justify-center rounded-3xl border border-border-subtle bg-bg-card px-2 text-base font-bold text-brand-primary shadow-[var(--shadow-list)]"
                >
                  {x}
                </div>
              ))}
            </div>
          </div>
          <CustomStyleImage
            testId="custom-style-image-intro"
            src="/images/custom-style/custom-style-sketchbook.webp"
            alt="Custom style lettering sketchbook with crown frame and Dream Big script, in burgundy and pink"
          />
        </div>
      </Section>
      <Section id="font-maker-online-custom-fonts-copy-and-paste" tinted>
        <SectionHeading icon={Sparkles}>
          {"Font maker online: custom fonts copy and paste"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Type your words once and 144 preset styles appear as cards: 36 base alphabets, each in four treatments — Alphabets plain with nothing added, Framed in royal wings, Symbols between stars, and Spaced with letter spacing. Use the category menu to narrow the grid, or search by style name. TRY samples load Player One, Dream Big, Est. 2026, Shadow Fox, Hello Beautiful and Nova."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Recipes named Royal, Gaming, Aesthetic, Hacker, Cute and Minimal apply a ready-made combination of text, frame and category in one tap. Then make it yours: the Decorate menu wraps every card in a frame, the Customize menu adds symbols, mixes words or styles selected words, and the Case and Digits menus adjust capitalisation and numbers."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Tap the heart on any card to keep it in Favourites, and the Share button copies a link that carries your text and chosen style to another device. Typed text is never sent to a server."
            }
          </p>
        </Prose>
      </Section>
      <Section id="what-is-a-font-maker">
        <SectionHeading icon={Copy}>{"What is a font maker?"}</SectionHeading>
        <Prose>
          <p>
            {
              "The phrase covers two jobs that share a name. One job draws letter shapes and exports a font file for documents, logos and websites. The other job, which this page does, swaps plain letters for styled Unicode characters that travel inside ordinary text."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "A custom font in the first sense is software: outlines, spacing data and layout rules packed into a file. A custom text style in the second sense is characters, so it fits an Instagram bio, a place font files cannot reach. Neither route replaces the other."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Searchers also type custom fonts for ready-made lettering. For a bio, display name or game tag, styled characters are faster; for Word, Photoshop or a stylesheet, you need a real font file."
            }
          </p>
        </Prose>
      </Section>
      <Section id="how-to-use-the-custom-style-builder" tinted>
        <SectionHeading icon={Layers}>
          {"How to use the custom style builder"}
        </SectionHeading>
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
                "Enter the words you want styled in the input field. Every preview updates from that one line of custom text."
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
                "Browse the 144 preset cards, or narrow them with the Alphabets, Framed, Symbols and Spaced categories. The Safe only filter keeps the plainest, most compatible styles."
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
                "Make it yours with the toolbar: Decorate adds a frame to every card, Customize adds symbols or mixes words, and Case and Digits adjust capitalisation and numbers."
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
                "Copy the result, favourite it for later, or copy a share link. Paste it into the destination and check it there before saving a profile."
              }
            </p>
          </li>
        </ol>
        <Prose>
          <p>
            {
              "Font maker free tools differ in what they export, so check the output before you invest time. Here the output is copyable text plus a separate image-fonts tab with 24 fonts for pictures. Nothing here installs on your computer or phone."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "A custom text generator like this one rewards small tests, and a cool font creator online search often lands on the same kind of builder. A font maker copy and paste result is ready the moment you tap Copy. Try a short name first, then a longer bio line, because frames and wide alphabets eat character limits quickly. The platform length checker on the page estimates fit before you paste."
            }
          </p>
        </Prose>
      </Section>
      <Section id="styles-and-layers-you-can-combine">
        <SectionHeading icon={WholeWord}>
          {"Styles and layers you can combine"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Think of a style as stacked layers. The base alphabet sets letter shapes, the frame wraps the line, and symbols decorate the ends."
            }
          </p>
        </Prose>
        <StyledTable
          caption={"Styles and layers you can combine table"}
          head={["Layer", "Choices on this page", "What it changes"]}
        >
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Base alphabet"}</td>
            <td className={cellClass}>{"36 alphabets, 144 presets"}</td>
            <td className={cellClass}>
              {"Letter shapes, such as bold, script, circled or small"}
            </td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Frame"}</td>
            <td className={cellClass}>{"Framed presets + Decorate menu"}</td>
            <td className={cellClass}>
              {"Brackets, wings, crowns and borders around the line"}
            </td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Symbols"}</td>
            <td className={cellClass}>{"Symbol presets + Customize symbols"}</td>
            <td className={cellClass}>
              {"Prefix and suffix marks at both ends"}
            </td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Spacing"}</td>
            <td className={cellClass}>{"Spaced presets"}</td>
            <td className={cellClass}>{"Gaps between letters"}</td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Case"}</td>
            <td className={cellClass}>{"Keep, lower or upper options"}</td>
            <td className={cellClass}>{"Capitalisation before styling"}</td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Word mixing"}</td>
            <td className={cellClass}>{"Mix Words + selected words"}</td>
            <td className={cellClass}>
              {"Different styles inside one line"}
            </td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Digits"}</td>
            <td className={cellClass}>
              {"Plain, bold, super, sub or circled"}
            </td>
            <td className={cellClass}>{"How numbers such as 2026 appear"}</td>
          </tr>
        </StyledTable>
        <Prose>
          <p>
            {
              "A cool font maker result usually comes from restraint: one strong alphabet, one frame, and few extra symbols. Piling on decorations makes letters hard to read and can break in apps with weak font support. The Alphabets category shows your text across all 36 base alphabets so you can spot the cleanest base before decorating."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Want two alphabets in one line? The Customize menu can mix words or style only the words you select, so a bold first name can sit beside a script surname."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "A custom font style also needs a sensible alphabet choice for the destination. Script and mathematical alphabets look rich on new phones but fail first in older games, while bold, circled and small alphabets survive in more places. Frames add width, symbols add counted characters and risk, so the safest build is usually the plainest one that still looks distinct. Favourite a safe version beside the decorated version, then paste the safe one wherever the decorated line breaks."
            }
          </p>
        </Prose>
      </Section>
      <Section id="build-your-own-style-examples-and-recipes" tinted>
        <SectionHeading icon={Palette}>
          {"Build your own style: examples and recipes"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Recipes give a starting point to adjust with the Decorate and Customize menus. Royal suits crowns, Gaming favours bold shapes, and Aesthetic leans on soft symbols and wide spacing."
            }
          </p>
        </Prose>
        <StyledTable
          caption={"Build your own style: examples and recipes table"}
          head={["Goal", "Starting recipe", "Then adjust"]}
        >
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Gaming tag"}</td>
            <td className={cellClass}>{"Gaming"}</td>
            <td className={cellClass}>{"Shorten the frame, test digits"}</td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Soft bio line"}</td>
            <td className={cellClass}>{"Aesthetic or Cute"}</td>
            <td className={cellClass}>{"Fewer symbols, wider spacing"}</td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Formal heading"}</td>
            <td className={cellClass}>{"Royal or Minimal"}</td>
            <td className={cellClass}>{"Remove symbols, keep case"}</td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Username display"}</td>
            <td className={cellClass}>{"Minimal"}</td>
            <td className={cellClass}>{"Check the length checker"}</td>
          </tr>
        </StyledTable>
        <Prose>
          <p>
            {
              "A beautiful font maker result for a bio is often a script alphabet with one small symbol at each end. A stylish font maker look for a clan tag may need heavy letters, a tight frame and circled digits."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "People searching for a small font maker usually want tiny letters for a bio or superscript-style name. Pick a small base alphabet here, then set digits to superscript or subscript so numbers match the height. Test the result at phone size, because tiny styles vanish on small screens."
            }
          </p>
        </Prose>
      </Section>
      <Section id="where-custom-styles-work">
        <SectionHeading icon={Ruler}>
          {"Where custom styles work"}
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0">
            <Prose>
              <p>
                {
                  "Styled characters work where plain text is accepted and the reader's device has glyphs for them. Profiles, captions, channel titles and messages suit it best. A text font maker output cannot change a username handle, because handles follow strict character rules."
                }
              </p>
            </Prose>
          </div>
          <CustomStyleImage
            testId="custom-style-image-where"
            src="/images/custom-style/custom-style-phone-bio.webp"
            alt="Phone profile with Shadow Fox custom style name and Player One speech bubble, in burgundy and pink"
          />
        </div>
        <StyledTable
          caption={"Where custom styles work table"}
          head={["Place", "Styled text", "Watch out for"]}
        >
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Instagram bio and name"}</td>
            <td className={cellClass}>{"Yes"}</td>
            <td className={cellClass}>
              {"Bio limit is 150 characters, as of December 2026"}
            </td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Discord display name"}</td>
            <td className={cellClass}>{"Yes"}</td>
            <td className={cellClass}>
              {"Display name limit is 32 characters, as of December 2026"}
            </td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"X display name"}</td>
            <td className={cellClass}>{"Yes"}</td>
            <td className={cellClass}>
              {"Name limit is 50 characters, as of December 2026"}
            </td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"WhatsApp and TikTok bio"}</td>
            <td className={cellClass}>{"Usually"}</td>
            <td className={cellClass}>
              {"Test on the phone that will read it"}
            </td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Game display names"}</td>
            <td className={cellClass}>{"Sometimes"}</td>
            <td className={cellClass}>
              {"Some games reject or box styled letters"}
            </td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Usernames and handles"}</td>
            <td className={cellClass}>{"No"}</td>
            <td className={cellClass}>
              {"Letters, numbers and a few marks only"}
            </td>
          </tr>
        </StyledTable>
        <Prose>
          <p>
            {
              "The Platform Preview shows eight layouts, including Instagram, Discord, WhatsApp, TikTok, Facebook, Free Fire and X. It approximates spacing and cannot promise acceptance, so paste a short test first when a rename costs money."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {"For platform-ready lines beyond one custom style, the "}{" "}
            <Link href="/instagram-fonts" className={inlineLink}>
              {"Instagram fonts page"}
            </Link>{" "}
            {
              " gathers bio and caption styles. Keep the custom builder for a look that feels personal."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Chat apps deserve a separate test, because a line can survive in a bio yet break inside a message thread on another phone. Send the styled line to yourself first, open it on a second device if you can, and check that brackets and symbols still sit where you placed them. If one layer shifts or vanishes, simplify that layer rather than rebuilding the whole style."
            }
          </p>
        </Prose>
      </Section>
      <Section id="character-limits-and-counting" tinted>
        <SectionHeading icon={Scale}>
          {"Character limits and counting"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Frames, symbols and wide alphabets add characters that count toward limits. A name that looks short can still overflow once brackets and spaces are included. The length checker estimates fit for common platforms, but the receiving field decides."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Many styled letters live beyond the basic Unicode plane, and some systems count each as two units. Shorten the frame first, then spacing, before dropping letters."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Handles are stricter than display names on every major platform. Instagram and X handles allow letters, numbers and limited marks, and Discord usernames use lowercase letters, numbers, underscores and periods, as of December 2026. Use styled text for the visible name or bio; leave the handle plain."
            }
          </p>
        </Prose>
      </Section>
      <Section id="custom-style-vs-a-real-font-file">
        <SectionHeading icon={Wrench}>
          {"Custom style vs a real font file"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "A custom font creator working with real files draws glyphs, sets spacing and kerning, then exports TTF or OTF for installation and WOFF or WOFF2 for websites. That file changes how plain text is drawn, so the underlying words stay searchable and editable. It also needs installing or embedding before anyone sees the design."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "This builder skips the file entirely. Each letter becomes a different Unicode character, so the look travels with copy and paste, but you cannot draw new shapes or fix kerning."
            }
          </p>
        </Prose>
        <StyledTable
          caption={"Custom style vs a real font file table"}
          head={["Question", "Unicode style builder", "Real font file"]}
        >
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Output"}</td>
            <td className={cellClass}>{"Copyable styled text"}</td>
            <td className={cellClass}>{"TTF, OTF, WOFF or WOFF2 file"}</td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Install needed"}</td>
            <td className={cellClass}>{"No"}</td>
            <td className={cellClass}>{"Yes, or web embedding"}</td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Works in bios and chats"}</td>
            <td className={cellClass}>{"Yes"}</td>
            <td className={cellClass}>{"No"}</td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Works in Word and print"}</td>
            <td className={cellClass}>{"Pastes, with limits"}</td>
            <td className={cellClass}>{"Yes, with a licence"}</td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Searchable plain text"}</td>
            <td className={cellClass}>{"No, characters differ"}</td>
            <td className={cellClass}>{"Yes"}</td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Draw your own letters"}</td>
            <td className={cellClass}>{"No"}</td>
            <td className={cellClass}>{"Yes"}</td>
          </tr>
        </StyledTable>
        <Prose>
          <p>
            {
              "Choose a different font creator route when you need a logo, a printed poster, a document font or website typography. Drawing tools and handwriting template services export real files, and an online font creator with glyph editing can refine spacing pair by pair. For a bio or display name, that machinery is slower than copying styled text."
            }
          </p>
        </Prose>
        <StyledTable
          caption={"Custom style vs a real font file table"}
          head={["Route", "Best for", "Output", "Cost shape"]}
        >
          <tr className={rowClass}>
            <td className={firstCellClass}>{"This builder"}</td>
            <td className={cellClass}>{"Bios, names, chat"}</td>
            <td className={cellClass}>{"Styled text"}</td>
            <td className={cellClass}>{"Free, no install"}</td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Handwriting template"}</td>
            <td className={cellClass}>{"Personal letters"}</td>
            <td className={cellClass}>{"TTF or OTF file"}</td>
            <td className={cellClass}>{"Free tier or paid"}</td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"Glyph editor"}</td>
            <td className={cellClass}>{"Logos, print, web"}</td>
            <td className={cellClass}>{"TTF, OTF, WOFF2"}</td>
            <td className={cellClass}>{"Free to professional"}</td>
          </tr>
          <tr className={rowClass}>
            <td className={firstCellClass}>{"AI generator"}</td>
            <td className={cellClass}>{"Fast concepts"}</td>
            <td className={cellClass}>{"Font file, quality varies"}</td>
            <td className={cellClass}>{"Usually paid"}</td>
          </tr>
        </StyledTable>
        <Prose>
          <p>
            {
              "Brand searches need care, because a namecheap font maker or a comic sans font maker search points at separate brands and tools. This site is not affiliated with Namecheap, Microsoft or Comic Sans, and it does not supply their products. Use those names only when you truly want that brand's own service."
            }
          </p>
        </Prose>
      </Section>
      <Section id="licensing-and-commercial-use" tinted>
        <SectionHeading icon={ShieldCheck}>
          {"Licensing and commercial use"}
        </SectionHeading>
        <Prose>
          <p>
            {
              "Free to download does not always mean free for commercial use. A downloaded font carries a licence that may separate desktop, web, app and logo use, and editing the font file itself is often restricted. Read the licence for the exact font before client or product work."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Open licences are clearer: SIL Open Font License fonts can generally be used commercially in logos, print, web and apps, with conditions on redistributing the font itself. Google Fonts families are open source, mostly under that licence, as of December 2026."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "Styled Unicode text from this page is characters, not a font licence. You can paste your custom font copy and paste result into a bio or poster line, but that grants no rights in any underlying font design. If a client needs a brand font, commission or licence a real file instead."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "A font creator free download with no licence page is a warning sign. Keep the licence file beside any font you install for work."
            }
          </p>
        </Prose>
      </Section>
      <Section id="common-custom-style-problems">
        <SectionHeading icon={Lightbulb}>
          {"Common custom style problems"}
        </SectionHeading>
        <SubHeading>{"Why do styled letters show as boxes?"}</SubHeading>
        <Prose>
          <p>
            {
              "Boxes appear when a device or game lacks a drawing for that character. Mathematical and decorated alphabets fail more often than plain bold or small capitals. Remove the frame and symbols first, then try a simpler base alphabet, and test on the target app."
            }
          </p>
        </Prose>
        <SubHeading>{"Why was my styled name rejected?"}</SubHeading>
        <Prose>
          <p>
            {
              "Rejection usually comes from an allowlist, a length limit, or both. Handles reject styled characters outright, while display names may accept them until the counted length overflows. Shorten frames and spacing, and keep a plain fallback name ready."
            }
          </p>
        </Prose>
        <SubHeading>{"Why can search not find my styled text?"}</SubHeading>
        <Prose>
          <p>
            {
              "Search matches characters, and styled letters are different characters from plain ones. A hashtag, price, link or instruction written in styled text may not match a plain search. Keep key facts in plain text and style only the decorative line."
            }
          </p>
        </Prose>
        <SubHeading>
          {"Why does a screen reader read my name strangely?"}
        </SubHeading>
        <Prose>
          <p>
            {
              "Screen readers may announce styled letters by their Unicode names, skip them, or read them plainly, depending on the reader and voice. You cannot control that reading from the builder. Add your actual name in ordinary letters nearby for findability."
            }
          </p>
        </Prose>
      </Section>
      <Section id="tips-for-using-custom-styles-well" tinted>
        <SectionHeading icon={Lightbulb}>
          {"Tips for using custom styles well"}
        </SectionHeading>
        <ul className="mt-8 space-y-4">
          <li key={0} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              {
                "Decorate a brief line rather than a full paragraph. Long styled text tires eyes and breaks search."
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
                "Test the exact destination before a paid rename or a printed run. Previews approximate, devices decide."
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
                "Save two versions: the styled line for display and a plain line for search, recovery and accessibility."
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
                "Change one layer at a time. You will learn which frame or symbol caused a box or overflow."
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
                "Reuse a favourite style across profiles for a recognisable look, and share the link instead of rebuilding."
              }
            </span>
          </li>
        </ul>
        <Prose>
          <p>
            {
              "A fancy font maker look earns its place when it stays readable at a glance, and a "
            }{" "}
            <Link href="/fancy-text-generator" className={inlineLink}>
              {"fancy text generator"}
            </Link>{" "}
            {
              " is faster when ready styles beat building one. If a friend cannot read the name aloud from your screenshot, remove a layer. Readability is the difference between a signature and noise."
            }
          </p>
        </Prose>
        <Prose>
          <p>
            {
              "When you type in font maker tools generally, keep the source words somewhere plain. Short source text copies cleanly and is easier to rebuild after truncation."
            }
          </p>
        </Prose>
      </Section>
      <Section id="frequently-asked-questions" tinted>
        <SectionHeading icon={MessageCircle}>
          {"Frequently asked questions"}
        </SectionHeading>
        <HomeFaqAccordion items={CUSTOM_STYLE_FAQ_ITEMS} />
      </Section>
    </div>
  );
}
