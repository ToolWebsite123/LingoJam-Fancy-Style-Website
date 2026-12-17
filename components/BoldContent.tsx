import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Asterisk,
  Bold,
  Check,
  Copy,
  Eraser,
  Globe,
  Layers,
  Lightbulb,
  MessageCircle,
  Scale,
  ShieldCheck,
  Sparkles,
  WholeWord,
  Wrench,
} from "lucide-react";
import { HomeFaqAccordion, type HomeFaqItem } from "./HomeFaqAccordion";
import { withTableDataLabels } from "./contentTableLabels";

/**
 * Bold Font Generator page content supplied by Max (17 Dec 2026).
 * Copy is reproduced exactly; only layout, tables, images and internal
 * links are added. The content H1 is rendered as a styled H2 so the
 * page keeps a single H1 (the tool hero).
 */

export const BOLD_FAQ_ITEMS: readonly HomeFaqItem[] = [
  {
    question: "Is bold text a real font?",
    answer:
      "No. The copy-paste results are Unicode characters, not a font file, so nothing is installed. The Image Fonts tab is the exception: it draws your words in real heavy typefaces like Anton or Bebas Neue and saves them as a picture.",
  },
  {
    question: "How can I get bold letters into a phone app?",
    answer:
      "Type your words in the bold font generator, tap Copy under a bold style, then long-press the text field in your app and choose Paste. The same steps work on Android and iPhone.",
  },
  {
    question: "Why does bold text copy and paste keep its weight?",
    answer:
      "The weight is part of each character, so a bold copy and paste moves the bold along with the letters. That holds for a bold font copy and paste into a bio or bold letters copy and paste into a game name. A bold text copy paste only loses its weight in fields that strip symbols, such as an @username.",
  },
  {
    question: "Can I write a bold message in WhatsApp without this tool?",
    answer:
      "Yes. Wrap the words in asterisks, like *see you at 6*, and WhatsApp shows them bold. Use this tool only when you want a bold style in your WhatsApp About or name.",
  },
  {
    question: "Can I bold numbers?",
    answer:
      "Yes, in serif bold, sans bold, double-struck and monospace. Bold italic and bold cursive have no digits, so numbers there stay plain.",
  },
  {
    question: "Which bold style works best for game names?",
    answer:
      "Sans bold reads clearly in small game fonts, and bold Gothic suits clan tags. Check the platform chip first, because games like Free Fire limit name length. For heavier blackletter looks, try the gothic font generator.",
  },
  {
    question: "Does bold text work for Hindi, Arabic or Greek?",
    answer:
      "Greek works, because Unicode includes bold Greek letters. Hindi, Arabic and other scripts have no bold copy-paste versions, so those letters stay unchanged.",
  },
  {
    question: "Can I use bold text commercially?",
    answer:
      "Yes. Bold Unicode letters are part of a public character standard, so ads, product listings and brand posts can use them. The image fonts on this page carry the SIL Open Font License, which also allows commercial use.",
  },
  {
    question: "Is this the lingojam bold text generator?",
    answer:
      "People searching for the lingojam bold text generator often mean the page on lingojam.com. LingoJam Online is a separate, independent site and is not linked to that page.",
  },
  {
    question: "Is the bold font generator free?",
    answer:
      "Yes. All 132 styles and 24 image fonts are free, with no account and no download.",
  },
];

const KINDS = [
  [
    "Unicode bold letters",
    "Separate characters such as 𝐁𝐨𝐥𝐝 or 𝗕𝗼𝗹𝗱",
    "Any text box, even ones with no B button",
  ],
  [
    "An app's own bold",
    "Ctrl+B, a Format menu or symbols like *text*",
    "Only inside that app",
  ],
  [
    "A bold image font",
    "A typeface drawn into a picture",
    "Designs, thumbnails, print",
  ],
] as const;

const STEPS = [
  "Start with your own headline, or use a ready-made TRY line like Breaking News, Sale 50% Off or New Video.",
  "Pick a platform chip (Free Fire, PUBG / BGMI, Roblox, Discord, WhatsApp or Instagram) to check whether the name fits that field.",
  "Find a look with the style search, the category list or the Popular and A to Z order.",
  "Use Decorate for symbols around the words, or Customize to build a mix of your own.",
  "Copy one style, or press Copy All to grab every result for testing.",
  "Open Platform Preview to see the bold line inside an Instagram bio, a Discord profile, a TikTok bio or an X profile, then paste it anywhere you like.",
] as const;

const STYLES = [
  ["Bold (serif)", "𝐁𝐨𝐥𝐝 𝐓𝐞𝐱𝐭", "LinkedIn posts, formal headings"],
  ["Bold Sans", "𝗕𝗼𝗹𝗱 𝗧𝗲𝘅𝘁", "Bios, display names, small screens"],
  ["Bold Italic", "𝑩𝒐𝒍𝒅 𝑻𝒆𝒙𝒕", "Quotes, a single slanted phrase"],
  ["Sans Bold Italic", "𝘽𝙤𝙡𝙙 𝙏𝙚𝙭𝙩", "Sports, gaming, fast headlines"],
  ["Bold Gothic", "𝕭𝖔𝖑𝖉 𝕿𝖊𝖝𝖙", "Clan tags, metal or tattoo looks"],
  ["Bold Cursive", "𝓑𝓸𝓵𝓭 𝓣𝓮𝔁𝓽", "Names with a handwritten feel"],
  ["Spaced Bold", "𝐁 𝐨 𝐥 𝐝", "Short aesthetic headers"],
  ["Bold Caps and Bold Sans Caps", "𝐁𝐎𝐋𝐃", "Announcements, sale banners"],
] as const;

const ALPHABET_SETS = [
  [
    "Bold serif capitals",
    "𝐀 𝐁 𝐂 𝐃 𝐄 𝐅 𝐆 𝐇 𝐈 𝐉 𝐊 𝐋 𝐌 𝐍 𝐎 𝐏 𝐐 𝐑 𝐒 𝐓 𝐔 𝐕 𝐖 𝐗 𝐘 𝐙",
  ],
  [
    "Bold serif small letters",
    "𝐚 𝐛 𝐜 𝐝 𝐞 𝐟 𝐠 𝐡 𝐢 𝐣 𝐤 𝐥 𝐦 𝐧 𝐨 𝐩 𝐪 𝐫 𝐬 𝐭 𝐮 𝐯 𝐰 𝐱 𝐲 𝐳",
  ],
  [
    "Bold sans capitals",
    "𝗔 𝗕 𝗖 𝗗 𝗘 𝗙 𝗚 𝗛 𝗜 𝗝 𝗞 𝗟 𝗠 𝗡 𝗢 𝗣 𝗤 𝗥 𝗦 𝗧 𝗨 𝗩 𝗪 𝗫 𝗬 𝗭",
  ],
  ["Bold numbers (serif)", "𝟎 𝟏 𝟐 𝟑 𝟒 𝟓 𝟔 𝟕 𝟖 𝟗"],
  ["Bold numbers (sans)", "𝟬 𝟭 𝟮 𝟯 𝟰 𝟱 𝟲 𝟳 𝟴 𝟵"],
] as const;

const APPS = [
  [
    "Microsoft Word",
    "Select the words and press Ctrl+B (Cmd+B on a Mac)",
    "Ctrl+B again, or Ctrl+Spacebar to clear character formatting",
  ],
  [
    "Google Docs",
    "Ctrl+B or Cmd+B",
    "Ctrl+B again, or Ctrl+\\ to clear formatting",
  ],
  [
    "WhatsApp",
    "Wrap the words in one asterisk: *text*",
    "Delete the asterisks",
  ],
  [
    "Discord",
    "Two asterisks on each side: **text**; three for bold italic",
    "Delete the asterisks",
  ],
  [
    "Telegram",
    "Ctrl+B or Cmd+B on desktop, or the formatting menu after selecting text on a phone",
    "Select the text and turn Bold off",
  ],
  [
    "YouTube comments and descriptions",
    "One asterisk on each side: *text*",
    "Delete the asterisks",
  ],
  [
    "X",
    "A Bold button exists only for Premium long posts",
    "Unicode bold has to be retyped",
  ],
  [
    "Instagram, LinkedIn posts, TikTok, Facebook posts",
    "No bold option, so paste Unicode bold",
    "Retype the words in normal letters",
  ],
] as const;

const PLACES = [
  [
    "Instagram",
    "Display name, bio, captions, comments, DMs",
    "Your @handle stays plain; Instagram limits it to a-z, 0-9, dots and underscores",
  ],
  [
    "LinkedIn",
    "Posts, comments, About section",
    "Keep the headline plain, since recruiters search it",
  ],
  [
    "X",
    "Posts, replies, bio, display name",
    "Every bold letter uses 2 of your 280 characters",
  ],
  [
    "Facebook",
    "Posts, comments, group posts",
    "Personal profile names reject symbols",
  ],
  [
    "WhatsApp and Discord",
    "Messages, About, server names",
    "The built-in asterisk bold is simpler in chats",
  ],
  [
    "Free Fire, PUBG, Roblox",
    "Depends on the game field",
    "Check fit with the platform chip first",
  ],
  [
    "Email and sign-up forms",
    "Message body",
    "Never bold an email address or a username field",
  ],
] as const;

const PROBLEMS = [
  [
    "Why does my bold text show as boxes?",
    "The reader's device has no font with that character, so it draws an empty box. Older Android phones are the usual cause. Serif bold and sans bold are widely supported, so try those before decorated styles.",
  ],
  [
    "Can screen readers read bold Unicode?",
    "Not well. In tests by accessibility consultant Adrian Roselli, NVDA, Narrator and VoiceOver skipped bold Unicode words, while JAWS read each letter's full technical name. Keep names, prices and instructions in plain text.",
  ],
  [
    "Why can't people find my bold name in search?",
    "App search matches the plain letters people type. A bold name shares no characters with the normal spelling, so add your name in regular letters somewhere on the profile.",
  ],
  [
    "Why did a form reject my bold email address?",
    "Email addresses and usernames must use standard characters. A bold address will bounce or fail checks, even when it looks correct on screen.",
  ],
  [
    "Why are some letters in my bold text not bold?",
    "Only the basic Latin letters A to Z, the digits and Greek have bold versions. Accented letters, other alphabets and punctuation stay as typed.",
  ],
] as const;

const TIPS = [
  "Put only the text in bold that matters, such as a price, a date or a call to action, and leave the rest plain.",
  "Use words in bold for short headings inside a long caption, so readers can scan it.",
  "Keep hashtags, links and @mentions plain, or they stop working.",
  "Bold is for importance, like a deadline or a warning; use italic for softer emphasis.",
  "Do not ignore mobile optimization: gothic and cursive bold get hard to read on a small screen, so check the post on a phone.",
  "Short bold phrases help scanning, while whole bold paragraphs affect readability and look like shouting.",
  "For business and other professional applications, such as a report or an email, bold the deadline and the next step only.",
  "On LinkedIn, place the bolded words near the top, before the \"see more\" cut.",
  "Proofread first, then run the key phrase through the bold font generator; editing bold letters later means retyping them.",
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
  icon: typeof Bold;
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

function BoldImage({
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

export function BoldContent() {
  return (
    <div data-testid="bold-content">
      {/* Intro — content H1 rendered as styled H2 (single H1 stays in hero) */}
      <Section id="bold-font-generator-intro">
        <SectionHeading icon={Bold}>
          Bold Font Generator: Bold Text and Letters to Copy and Paste
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0">
            <Prose>
              <p>
                This bold font generator turns plain typing into 132
                copy-paste styles, led by serif bold, sans bold and bold
                italic. Type a headline, a name or a sale line once and every
                bold version appears below it, ready for a bio, a caption or a
                game tag. For thumbnails, posters and logos, the Image Fonts
                tab draws the same words in 24 heavy fonts you can save as PNG
                or SVG.
              </p>
              <p>
                <Link href="#bold-alphabet" className={inlineLink}>
                  Jump to the bold alphabet and numbers
                </Link>{" "}
                if you only need one character.
              </p>
            </Prose>
            <div
              aria-hidden="true"
              className="mt-6 grid grid-cols-3 gap-3 text-center"
            >
              {["𝐁𝐨𝐥𝐝", "𝗕𝗼𝗹𝗱", "𝑩𝒐𝒍𝒅"].map((sample) => (
                <div
                  key={sample}
                  className="flex min-h-16 items-center justify-center rounded-3xl border border-border-subtle bg-bg-card px-2 text-lg font-bold text-brand-primary shadow-[var(--shadow-list)]"
                >
                  {sample}
                </div>
              ))}
            </div>
          </div>
          <BoldImage
            testId="bold-image-sale"
            src="/images/bold/bold-sale-megaphone-announcement.webp"
            alt="Big Sale 50 percent off in heavy burgundy bold lettering with a megaphone and shopping bag, in burgundy and pink"
          />
        </div>
      </Section>

      <Section id="what-is-a-bold-font-generator" tinted>
        <SectionHeading icon={Sparkles}>
          What is a bold font generator?
        </SectionHeading>
        <Prose>
          <p>
            As a quick introduction, the word &quot;bold&quot; covers three
            different tools, and picking the wrong one is the usual reason
            bold text fails:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="What is a bold font generator?"
            head={["Kind of bold", "How it is made", "Where it shows up"]}
          >
            {KINDS.map(([kind, made, where]) => (
              <tr key={kind} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {kind}
                </th>
                <td className={cellClass}>{made}</td>
                <td className={cellClass}>{where}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            A bold text generator makes the first kind. Under the hood, each
            letter you type is exchanged for a heavier twin from
            Unicode&apos;s Mathematical Alphanumeric Symbols block, so the
            bold travels with the text into apps that have no formatting at
            all.
          </p>
          <p>
            This technology comes from mathematics. The block was made for
            formulas, where a bold x and a plain x stand for different
            things, and people later found it worked for bold posts too.
          </p>
          <p>
            Searchers use a long list of labels for this one tool: bold
            generator, bold letter generator, bold letters generator, text
            bold generator, font bold generator, bold text maker or bold word
            generator. They all do this one job. There is no bold text font
            to install, which is also why the result is called boldface
            letters rather than a bold typeface. Real bold fonts and heavy
            bold lettering for print are what the Image Fonts tab is for.
          </p>
        </Prose>
      </Section>

      <Section id="how-to-use">
        <SectionHeading icon={Copy}>
          How to use the bold font generator
        </SectionHeading>
        <Prose>
          <p>
            To make text bold here, type it, watch it convert as you go, then
            pick a style and copy it. One feature most generators don&apos;t
            have is a fit check for game and app names. The tool adds a few
            helpers for real posts:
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
            The Image Fonts (PNG) tab works differently. Choose a colour, a
            size from the slider and a transparent, white, cream or dark
            background, then download a PNG or SVG, or copy the image
            straight into a design app.
          </p>
        </Prose>
      </Section>

      <Section id="bold-styles" tinted>
        <SectionHeading icon={Layers}>Bold text styles you can make</SectionHeading>
        <Prose>
          <p>
            The bold font generator lists 16 bold styles first, before
            related styles such as double-struck and bubble letters. These
            are the ones people use most:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Bold text styles you can make"
            head={["Style", "Looks like", "Good for"]}
          >
            {STYLES.map(([style, looks, good]) => (
              <tr key={style} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {style}
                </th>
                <td className={sampleCellClass}>{looks}</td>
                <td className={cellClass}>{good}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            Searching for a bold letter font or a bold letters font usually
            leads to these same Unicode sets, which need no download. This
            page also works as a bold italic font generator: the bold italic
            font sits in its own Unicode set, so bold italicized words are
            not a mix of two styles. If you need bold and italic text side by
            side, copy each part separately. The{" "}
            <Link href="/gothic-font-generator" className={inlineLink}>
              bold Gothic
            </Link>{" "}
            style is the bold Fraktur font copy and paste users ask for, and
            the Sans Bold style is what Unicode calls mathematical bold
            sans-serif.
          </p>
        </Prose>
      </Section>

      <Section id="serif-or-sans-bold">
        <SectionHeading icon={Scale}>Serif bold or sans bold?</SectionHeading>
        <Prose>
          <p>
            Serif bold has small strokes at the ends of each letter and reads
            like a newspaper heading. Sans bold is plainer and closer to the
            bold that most apps use in their own menus, so it blends into a
            bio. When a style has to stay readable at a small size, such as a
            game nickname, sans bold is usually the safer pick.
          </p>
        </Prose>
      </Section>

      <Section id="bold-alphabet" tinted>
        <SectionHeading icon={WholeWord}>
          Bold alphabet, letters and numbers
        </SectionHeading>
        <Prose>
          <p>
            The bottom of the tool lists every bold letter with its U+ code,
            in Bold Serif, Bold Sans and Numbers tabs. Here are the main bold
            alphabet letters:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Bold alphabet, letters and numbers"
            head={["Set", "Characters"]}
            minWidth="min-w-[640px]"
          >
            {ALPHABET_SETS.map(([set, characters]) => (
              <tr key={set} className={rowClass}>
                <th scope="row" className={`${firstCellClass} whitespace-nowrap`}>
                  {set}
                </th>
                <td className="px-5 py-4 align-top text-lg leading-relaxed font-bold text-brand-primary">
                  {characters}
                </td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            Three details catch people out. The bold italic sets have no
            digits, so a price typed in bold italic keeps plain numbers.
            Punctuation such as commas, question marks and @ has no bold
            version and stays as typed. Greek, on the other hand, does have
            bold forms in the same block (𝚨 𝚩 𝚪 for capital alpha, beta and
            gamma), even though some generators say it does not.
          </p>
        </Prose>
      </Section>

      <Section id="how-to-bold-text-in-any-app">
        <SectionHeading icon={Asterisk}>
          How to bold text in any app
        </SectionHeading>
        <Prose>
          <p>
            How do you bold text when an app already has formatting? The
            difference between this tool and WhatsApp&apos;s or
            Discord&apos;s built-in bold is reach: built-in bold only shows
            inside that one app. Use the app&apos;s own method first, because
            it keeps the words searchable and readable for screen readers.
            This table shows how to make text bold, and how to remove it, in
            common apps:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="How to bold text in any app"
            head={["App", "How to bold text", "How to remove bold"]}
            minWidth="min-w-[820px]"
          >
            {APPS.map(([app, how, remove]) => (
              <tr key={app} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {app}
                </th>
                <td className={cellClass}>{how}</td>
                <td className={cellClass}>{remove}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            So how to bold in text depends on where you are typing, whether
            you ask how to make bold text or how do I bold text in a chat.
            Inside a document, bolding a text is a shortcut away: select it
            and bold the word with Ctrl+B, or pick a heavier font such as
            Arial Black to make the text bolder. In a bio or a post with no
            bold button, change the text to bold here and copy and paste bold
            letters instead.
          </p>
        </Prose>
        <h3 className="mt-10 font-display text-lg font-bold text-text-main sm:text-xl">
          Why do asterisks show instead of bold?
        </h3>
        <Prose>
          <p className="mt-3">
            Asterisk formatting only works in apps that read it, such as
            WhatsApp, Discord and YouTube. Instagram, LinkedIn and Messenger
            show the stars as they are. This often happens with text drafted
            in ChatGPT or Notion, where bold is written as **text**. Remove
            the stars, run those words through the bold text generator, and
            paste the bold version in their place.
          </p>
        </Prose>
        <h3 className="mt-10 flex items-center gap-2 font-display text-lg font-bold text-text-main sm:text-xl">
          <Eraser aria-hidden="true" className="h-5 w-5 text-brand-primary" />
          How to unbold text or remove bold
        </h3>
        <Prose>
          <p className="mt-3">
            In Word and Google Docs, unbold text with the same shortcut you
            used to add it. Copy-paste bold is different, because each letter
            is a separate character with no formatting to switch off. To get
            no bold letters back, retype the words or paste them into a tool
            that applies Unicode NFKC normalization, which folds bold
            characters back to plain ones.
          </p>
        </Prose>
      </Section>

      <Section id="where-bold-text-works" tinted>
        <SectionHeading icon={ShieldCheck}>Where bold text works</SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0">
            <Prose>
              <p>
                Bold characters paste into almost any text field, but names
                and handles follow stricter rules:
              </p>
            </Prose>
            <div
              aria-hidden="true"
              className="mt-6 grid grid-cols-2 gap-3 text-center"
            >
              {["𝗡𝗲𝘄 𝘃𝗶𝗱𝗲𝗼", "𝐒𝐚𝐥𝐞"].map((sample) => (
                <div
                  key={sample}
                  className="flex min-h-16 items-center justify-center rounded-3xl border border-border-subtle bg-bg-card px-2 text-lg font-bold text-brand-primary shadow-[var(--shadow-list)]"
                >
                  {sample}
                </div>
              ))}
            </div>
          </div>
          <BoldImage
            testId="bold-image-social"
            src="/images/bold/bold-love-this-social-post.webp"
            alt="Love This in bold burgundy lettering beside a phone social post with hearts and a thumbs up, in burgundy and pink"
          />
        </div>
        <div className="mt-8">
          <StyledTable
            caption="Where bold text works"
            head={["Place", "Bold allowed", "Watch out for"]}
            minWidth="min-w-[820px]"
          >
            {PLACES.map(([place, allowed, watch]) => (
              <tr key={place} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {place}
                </th>
                <td className={cellClass}>{allowed}</td>
                <td className={cellClass}>{watch}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
      </Section>

      <Section id="unicode-bold-vs-website">
        <SectionHeading icon={Globe}>
          Unicode bold vs bold on a website
        </SectionHeading>
        <Prose>
          <p>
            Bold font generator output belongs in posts, bios and names, not
            in the HTML of your own website. Do not paste bold Unicode into
            your pages. Search engines read 𝐬𝐡𝐨𝐞𝐬 as different characters
            from shoes, so the keyword is lost. Use the HTML strong or b tag,
            or a CSS font weight, which shows bold while keeping normal
            letters underneath.
          </p>
          <p>
            The usual bold keywords SEO advice comes from Google&apos;s John
            Mueller, who said that bolding key points in a paragraph helps a
            little, because it signals what matters on the page. He also said
            the effect is relative: when everything is bold, nothing stands
            out.
          </p>
        </Prose>
      </Section>

      <Section id="common-bold-problems" tinted>
        <SectionHeading icon={Wrench}>Common bold text problems</SectionHeading>
        <Prose>
          <p>Forum threads about bold text keep raising the same five questions:</p>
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

      <Section id="tips-for-using-bold">
        <SectionHeading icon={Lightbulb}>
          Tips for using bold words well
        </SectionHeading>
        <Prose>
          <p>Bold works by contrast, and these tips avoid the mistakes that kill its impact:</p>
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
        <Prose>
          <p className="mt-6">
            A few worked examples: &quot;Sale ends 𝐒𝐮𝐧𝐝𝐚𝐲&quot; in a
            caption, &quot;𝗡𝗲𝘄 𝘃𝗶𝗱𝗲𝗼 every Friday&quot; in a bio, and
            &quot;𝗥𝘂𝗹𝗲 𝟭: be kind&quot; at the top of a group post. Each one
            bolds a single key phrase.
          </p>
          <p>
            For a quieter emphasis, the{" "}
            <Link href="/italic-font-generator" className={inlineLink}>
              italic font generator
            </Link>{" "}
            gives a slanted style without the weight.
          </p>
        </Prose>
      </Section>

      <Section id="faq" tinted>
        <SectionHeading icon={MessageCircle}>
          Frequently asked questions
        </SectionHeading>
        <HomeFaqAccordion items={BOLD_FAQ_ITEMS} />
      </Section>
    </div>
  );
}
