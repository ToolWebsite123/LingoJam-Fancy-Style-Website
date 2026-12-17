import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Camera,
  Check,
  Copy,
  Gamepad2,
  Heart,
  ImageIcon,
  Layers,
  Lightbulb,
  ListChecks,
  MessageCircle,
  Play,
  Scale,
  ShieldCheck,
  Sparkles,
  Type,
  WholeWord,
} from "lucide-react";
import { HomeFaqAccordion, type HomeFaqItem } from "./HomeFaqAccordion";
import { withTableDataLabels } from "./contentTableLabels";

/**
 * Fancy Text Generator page content supplied by Max (16 Dec 2026).
 * Copy is reproduced exactly; only layout, tables, images and internal
 * links are added. The content H1 is rendered as a styled H2 so the
 * page keeps a single H1 (the tool hero).
 */

export const FANCY_FAQ_ITEMS: readonly HomeFaqItem[] = [
  {
    question: "Is fancy text a font?",
    answer:
      "No. It is a set of Unicode characters that look like styled letters, which is why it copies and pastes where fonts cannot.",
  },
  {
    question: "How many styles does this fancy text generator have?",
    answer:
      "It shows 1,626 copy-paste styles plus 24 image fonts, and the category menu lets you narrow them down quickly.",
  },
  {
    question:
      "Is this the same as the LingoJam fancy text generator on lingojam.com?",
    answer:
      "No. This page is part of LingoJam Online, an independent site of free text tools, and is not connected to lingojam.com.",
  },
  {
    question: "How do you write fancy alphabet letters on a phone?",
    answer:
      "Write the word in this page's input, tap copy on the look you want, then drop it into your app. For single letters, take them one by one from the Fancy Alphabet section.",
  },
  {
    question: "Can I put cool fonts copy and paste styles in my Instagram bio?",
    answer:
      "Yes. Paste them into the bio or name field, but keep your @username plain, since it accepts only letters, numbers, periods and underscores.",
  },
  {
    question: "Why does upside-down text look odd in some apps?",
    answer:
      "Flipped text uses characters from many different blocks, and some apps or fonts draw a few of them at a different size or baseline. Try a shorter phrase, or check the preview before you post.",
  },
  {
    question: "Can I use fancy text in Word, Google Docs or PowerPoint?",
    answer:
      "Yes, it pastes like normal text. Spell check, search and the font menu treat it as symbols, though, so use it for a heading or a name, not for paragraphs.",
  },
  {
    question: "How is this different from the cursive text generator?",
    answer:
      "The cursive page focuses only on handwriting styles with more variations of each. This page covers every family at once, from script and bold to bubble, glitch and full width.",
  },
  {
    question: "How do I make bold text in a Facebook or LinkedIn post?",
    answer:
      "Regular posts on both sites usually have no bold button, so copy the bold style from this page and paste it over the plain words. Keep names, keywords and links plain, since search on both sites matches normal letters.",
  },
  {
    question: "Does it work on iPhone, Android and computers?",
    answer:
      "Yes. The generator runs in any modern browser, and the copied text works in apps on all three, as long as the device has glyphs for the style you pick.",
  },
];

const STEPS = [
  "Write your name or message in the input box, or tap one of the TRY ideas such as Shadow King or Gaming Name to test a sample.",
  "Pick a platform chip (Instagram, Discord, WhatsApp, Free Fire, PUBG / BGMI or Roblox) to see which results fit that app's name field.",
  "Narrow the list with the style search, the category menu or the sort order (Popular or A to Z).",
  "Use Decorate or Customize if you want symbols, frames or your own mix around the letters.",
  "Press copy on one style, or Copy All to grab every result at once.",
  "Check the Platform Preview, which shows the text inside mock Instagram, TikTok, Discord, WhatsApp, Facebook, Free Fire and X layouts before you paste it for real.",
] as const;

const CATEGORIES = [
  ["Bold and italic", "𝗙𝗮𝗻𝗰𝘆 𝘍𝘢𝘯𝘤𝘺", "Emphasis in posts, headlines", "Italic h uses a separate code point, so a few tools break it"],
  ["Script and cursive", "𝓕𝓪𝓷𝓬𝔂", "Names, aesthetic bios", "Thin strokes blur at small sizes"],
  ["Gothic (Fraktur)", "𝔉𝔞𝔫𝔠𝔶", "Gaming tags, dark themes", "Some capitals look alike"],
  ["Double-struck", "𝔽𝕒𝕟𝕔𝕪", "Logos, titles", "Tiring to read in long lines"],
  ["Circled and squared", "Ⓕⓐⓝⓒⓨ 🅵🅰🅽🅲🆈", "Playful headers", "Filled squares exist only in capitals"],
  ["Small caps and tiny", "ꜰᴀɴᴄʏ ᶠᵃⁿᶜʸ", "Clean, minimal names", "Unicode has no small capital x"],
  ["Monospace and full width", "𝙵𝚊𝚗𝚌𝚢 Ｆａｎｃｙ", "Typewriter and vaporwave looks", "Takes more room in a name field"],
  ["Lines (underline, strikethrough)", "F̲a̲n̲c̲y̲ F̶a̶n̶c̶y̶", "Jokes, corrections", "Some apps drop the combining lines"],
  ["Glitch (zalgo)", "F̷̢a̸n̵c̶y̴", "Horror and meme posts", "Many fields trim or block it"],
] as const;

const IDEAS = [
  { icon: Camera, text: "Display names and bios on Instagram, TikTok, X and Discord" },
  { icon: Play, text: "Headlines and captions inside short videos, Reels and Shorts" },
  { icon: Play, text: "YouTube channel names and video titles, kept short" },
  { icon: Heart, text: "Birthday wishes, event titles and greetings in chat" },
  { icon: Sparkles, text: "Text for greeting cards, stickers and printed name tags" },
  { icon: Gamepad2, text: "Forum signatures, clan tags and server role names" },
] as const;

const EXAMPLES = [
  ["Hello", "𝓗𝓮𝓵𝓵𝓸", "Bold script"],
  ["Love", "𝕷𝖔𝖛𝖊", "Bold Fraktur"],
  ["Good vibes", "ɢᴏᴏᴅ ᴠɪʙᴇꜱ", "Small caps"],
  ["Happy Birthday", "𝐇𝐚𝐩𝐩𝐲 𝐁𝐢𝐫𝐭𝐡𝐝𝐚𝐲", "Bold serif"],
  ["Best friends", "Ⓑⓔⓢⓣ ⓕⓡⓘⓔⓝⓓⓢ", "Circled"],
  ["Aesthetic", "ａｅｓｔｈｅｔｉｃ", "Full width"],
] as const;

const PLATFORMS = [
  ["Instagram", "Display name, bio, captions, comments", "@username", "Bio limit is 150 characters"],
  ["TikTok", "Display name, bio, captions", "@username", "Bio limit is 80 characters"],
  ["X", "Posts, bio, display name", "@handle", "Styled letters count as 2 toward the 280 limit"],
  ["Discord", "Display names, server and channel names", "Some older phones", "The mobile app can show boxes for some styles; chat also has its own bold and strikethrough shortcuts"],
  ["LinkedIn", "Posts, comments, About", "Best avoided in your headline", "Search does not match styled keywords"],
  ["WhatsApp", "Messages, status, profile name", "Nothing major", "It also has built-in bold, italic and strikethrough (asterisks, underscores, tildes)"],
  ["Facebook", "Posts, comments, Page names", "Personal profile name", "Name rules reject symbols and mixed scripts"],
  ["Xbox and other games", "Many in-game nicknames", "Fields that allow plain letters only", "An Xbox gamertag holds at most 12 characters"],
] as const;

const CHECKS = [
  "Keep your real name, brand or job title plain somewhere, so people can find you in search.",
  "Count characters after pasting, because many styled letters count as two.",
  "Use styled text for a word or short line, since screen readers often spell each symbol out by name.",
  "Look at your profile from a second phone, especially an older one, to spot boxes.",
  "Leave hashtags, @mentions and links plain, or they may stop working.",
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

function FancyImage({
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

export function FancyContent() {
  return (
    <div data-testid="fancy-content">
      {/* Intro — content H1 rendered as styled H2 (single H1 stays in hero) */}
      <Section id="fancy-text-generator-intro">
        <SectionHeading icon={Type}>
          Fancy Text Generator: Cool Fonts and Cute Fonts to Copy and Paste
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-2 min-w-0 md:order-1">
            <Prose>
              <p>
                This fancy text generator turns one line of plain typing into
            1,626 copy-paste styles, from bold and cursive to bubble, gothic
            and glitch. Each result is ordinary text, so it pastes into an
            Instagram bio, a Discord name, a game tag or a chat. There is no
            sign-up, and 24 image fonts are there for looks that text alone
            cannot make.
          </p>
          <p>
            <Link href="#style-categories" className={inlineLink}>
              Jump to the style categories
            </Link>{" "}
            to see which family fits your post before you start typing.
              </p>
            </Prose>
            <div
              aria-hidden="true"
              className="mt-6 grid grid-cols-3 gap-3 text-center"
            >
              {["𝓕𝓪𝓷𝓬𝔂", "𝔉𝔞𝔫𝔠𝔶", "Ⓕⓐⓝⓒⓨ"].map((sample) => (
                <div
                  key={sample}
                  className="flex min-h-16 items-center justify-center rounded-3xl border border-border-subtle bg-bg-card px-2 text-lg font-bold text-brand-primary shadow-[var(--shadow-list)]"
                >
                  {sample}
                </div>
              ))}
            </div>
          </div>
          <FancyImage
            testId="fancy-image-copy-paste"
            src="/images/fancy/fancy-copy-paste-fonts.webp"
            alt="Copy and paste fancy fonts on a clipboard surrounded by script, gothic, bubble and fancy lettering cards in burgundy and pink"
          />
        </div>
      </Section>

      <Section id="what-is-a-fancy-text-generator" tinted>
        <SectionHeading icon={Sparkles}>
          What is a fancy text generator?
        </SectionHeading>
        <Prose>
          <p>
            A fancy text maker swaps each letter you write for a lookalike
            symbol from the Unicode character set. The letter a becomes 𝓪, 𝕒
            or ⓐ, depending on the family you choose. Because the result is
            made of characters rather than a typeface, the shape travels with
            it when you paste.
          </p>
        </Prose>
      </Section>

      <Section id="what-is-unicode">
        <SectionHeading icon={WholeWord}>What is Unicode?</SectionHeading>
        <Prose>
          <p>
            Unicode is the standard that gives every letter, symbol and emoji
            its own number, so all devices agree on what a character is. Most
            cool letters come from a few of its blocks. Mathematical
            Alphanumeric Symbols holds the bold, italic, script, Fraktur,
            double-struck and monospace alphabets; Enclosed Alphanumerics
            holds the circled and squared ones; and combining marks add
            lines, dots and glitch effects on top of normal letters.
          </p>
          <p>
            Only the 26 basic Latin letters have styled twins in every family.
            Digits exist only in bold, double-struck, sans-serif and
            monospace, so numbers stay plain in italic, script and Fraktur
            styles; punctuation, emojis and accented letters such as é or ñ
            come through unchanged too.
          </p>
        </Prose>
      </Section>

      <Section id="how-to-use" tinted>
        <SectionHeading icon={Copy}>
          How to use the fancy text generator
        </SectionHeading>
        <Prose>
          <p>
            The tool on this page has a few extras beyond a plain list of
            styles. This is the quickest route from a blank box to a finished
            line:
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
            The input takes up to 1,000 characters, which covers a long
            caption. Styled letters are best kept to short pieces, though,
            for reasons covered further down.
          </p>
        </Prose>
      </Section>

      <Section id="style-categories">
        <SectionHeading icon={Layers}>
          Fancy text style categories
        </SectionHeading>
        <Prose>
          <p>
            Every style on the page belongs to one of a handful of families,
            and the elements of fancy typography repeat across them: serif
            flourishes, heavy contrast, loops and borrowed glyphs. The family
            tells you more about where a style will work than its name does:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Fancy text style categories"
            head={["Style family", "Example", "Best for", "Watch out for"]}
          >
            {CATEGORIES.map(([family, example, best, watch]) => (
              <tr key={family} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {family}
                </th>
                <td className={sampleCellClass}>{example}</td>
                <td className={cellClass}>{best}</td>
                <td className={cellClass}>{watch}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            Enclosed and boxed styles, the circled and squared letters,
            display well on phones but can look patchy on older computers.
            Overlays and accents, the combining marks behind underline,
            strikethrough and glitch text, vary the most from one app to the
            next, so preview those before posting.
          </p>
          <p>
            Three simpler families leave the letters themselves alone. Case
            and order styles only change capitals or reverse the word,
            separators put a dot, star or heart between letters, and
            decorated frames wrap the word in symbols; because the letters
            stay plain, these paste almost anywhere.
          </p>
          <p>
            Some styles borrow lookalike letters from Greek, Cyrillic or
            Cherokee. They only look Latin and do not translate anything, so
            never use them in links, email addresses or the name an account
            is known by.
          </p>
        </Prose>
      </Section>

      <Section id="cool-cute-fonts" tinted>
        <SectionHeading icon={Heart}>
          Cool fonts, cute fonts and fancy letters
        </SectionHeading>
        <Prose>
          <p>
            People search for the same tool under many names, and each one
            leans toward a different set of styles. Cool fonts usually means
            bold, gothic, glitch and gaming tags, while cute fonts copy and
            paste best as bubble letters, small caps and script with hearts
            or flowers around them. Fancy letters, cute letters and fancy
            words mostly mean script and Fraktur, the looks that resemble
            wedding invitations or old book titles.
          </p>
          <p>
            For a softer, handwritten look with more variations, the{" "}
            <Link href="/cursive-font-generator" className={inlineLink}>
              cursive text generator
            </Link>{" "}
            goes deeper into script styles.
          </p>
        </Prose>
      </Section>

      <Section id="freaky-font">
        <SectionHeading icon={Sparkles}>The freaky font trend</SectionHeading>
        <Prose>
          <p>
            The cursive 𝓯𝓻𝓮𝓪𝓴𝔂 look that spread through meme pages is a bold
            script Unicode style, not a separate font. It grew out of the
            ironic &quot;freaky&quot; meme wave on Instagram and X that
            started in late 2023, and people still ask for a freaky font by
            name. Any bold cursive style on this page produces it.
          </p>
        </Prose>
      </Section>

      <Section id="ideas" tinted>
        <SectionHeading icon={Lightbulb}>
          Ideas for using fancy text
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-2 min-w-0 md:order-1">
            <Prose>
              <p>
                Bios are the obvious use, but the same styled words work in
                plenty of other places:
              </p>
            </Prose>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {IDEAS.map(({ icon: Icon, text }) => (
            <li
              key={text}
              className="flex items-start gap-3 rounded-3xl border border-border-subtle bg-bg-card p-5 shadow-[var(--shadow-list)]"
            >
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-bg-subtle text-brand-primary"
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-[15px] leading-relaxed text-text-secondary">
                {text}
              </span>
            </li>
          ))}
            </ul>
          </div>
          <FancyImage
            testId="fancy-image-bio-gaming"
            src="/images/fancy/cute-fonts-bio-gaming.webp"
            alt="Cute fancy fonts in a phone bio and a gaming name on a laptop screen in burgundy and pink"
          />
        </div>
      </Section>

      <Section id="examples">
        <SectionHeading icon={Copy}>Copy and paste examples</SectionHeading>
        <Prose>
          <p>
            A few everyday words show how much one style changes the mood:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Copy and paste examples"
            head={["Plain text", "Fancy version", "Style"]}
            minWidth="min-w-[560px]"
          >
            {EXAMPLES.map(([plain, fancy, style]) => (
              <tr key={plain} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {plain}
                </th>
                <td className={sampleCellClass}>{fancy}</td>
                <td className={cellClass}>{style}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
      </Section>

      <Section id="fancy-letters-a-to-z" tinted>
        <SectionHeading icon={Type}>Fancy letters from A to Z</SectionHeading>
        <Prose>
          <p>
            The Fancy Alphabet section near the bottom of the tool lists every
            capital and small letter in the chosen style, ready to copy one
            at a time. This is the easiest way to build a single decorative
            initial, a monogram or a name with mixed styles.
          </p>
          <p>
            If you want to know how to write fancy letters on a phone
            keyboard, the alphabet is the shortcut: copy the letters you
            need, paste them in order, and check spacing before you save.
            Handwritten lettering is a different skill, but the same alphabet
            works as a reference sheet for practising each shape.
          </p>
        </Prose>
      </Section>

      <Section id="image-fonts">
        <SectionHeading icon={ImageIcon}>
          Image fonts for looks text cannot make
        </SectionHeading>
        <Prose>
          <p>
            Fancy text generator output is limited to the alphabets that
            someone added to Unicode, so many display looks, such as neon,
            graffiti or 3D lettering, cannot exist as copy-paste text. The
            Image Fonts (PNG) tab fills that gap with 24 real display fonts
            that render your words as a downloadable picture.
          </p>
          <p>
            Use image fonts for thumbnails, story covers, posters and profile
            banners. They cannot go into a username or bio, because those
            fields accept text only.
          </p>
        </Prose>
      </Section>

      <Section id="platform-compatibility" tinted>
        <SectionHeading icon={ShieldCheck}>
          Where fancy text works: platform compatibility at a glance
        </SectionHeading>
        <Prose>
          <p>
            Most apps accept styled text in names, bios and posts, but each
            has its own limits. These compatibility notes cover the places
            people ask about most:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Where fancy text works: platform compatibility at a glance"
            head={["Platform", "Works in", "Does not work in", "Note"]}
            minWidth="min-w-[820px]"
          >
            {PLATFORMS.map(([platform, works, notWorks, note]) => (
              <tr key={platform} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {platform}
                </th>
                <td className={cellClass}>{works}</td>
                <td className={cellClass}>{notWorks}</td>
                <td className={cellClass}>{note}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            The{" "}
            <Link href="/instagram-fonts" className={inlineLink}>
              Instagram fonts page
            </Link>{" "}
            groups the styles that look best in a bio, caption or display
            name.
          </p>
        </Prose>
      </Section>

      <Section id="fancy-text-or-real-font">
        <SectionHeading icon={Scale}>Fancy text or a real font?</SectionHeading>
        <Prose>
          <p>
            A real font is a file of letter drawings that a program applies
            to normal text, which is why you cannot paste a typeface into an
            app. Fancy text is the opposite: the letters themselves are
            different characters, so they keep their shape anywhere text can
            go. The trade-off is that apps, search engines and screen readers
            see them as symbols rather than words.
          </p>
          <p>
            For documents, slides and print designs, an installed font gives
            you full control and clean, searchable text. For bios, nicknames
            and social posts, where you cannot choose a font at all,
            copy-paste styles are the only option.
          </p>
        </Prose>
      </Section>

      <Section id="how-to-choose" tinted>
        <SectionHeading icon={Lightbulb}>
          How to choose the right fancy font
        </SectionHeading>
        <Prose>
          <p>
            Start with the mood you want. Bold and double-struck read as
            confident, script and cute styles read as soft or romantic, and
            gothic or glitch styles read as edgy. Then check the length:
            short names suit almost any style, while a full caption is easier
            to read in bold or small caps.
          </p>
          <p>
            Fancy text generator users on forums mostly ask for the same
            thing: readable styles that do not break. Bold sans, typewriter
            (monospace) and simple cursive are the safest picks; italic suits
            quotes, strikethrough suits jokey corrections, and monospace
            suits clan tags. For formal work such as a CV, a business email
            or a company slide, skip decorative styles altogether.
          </p>
          <p>
            Finally, match the style to the place. Gaming tags benefit from
            the platform chips, which show what fits; social bios suit script
            and bubble; and anything people need to search for, such as your
            real name or business, should stay plain. Server and channel
            names have their own picks on the{" "}
            <Link href="/discord-fonts" className={inlineLink}>
              Discord fonts page
            </Link>
            .
          </p>
        </Prose>
      </Section>

      <Section id="check-before-you-paste">
        <SectionHeading icon={ListChecks}>
          Check this before you paste
        </SectionHeading>
        <Prose>
          <p>A few quick checks save a lot of trouble later:</p>
        </Prose>
        <ul className="mt-8 space-y-3">
          {CHECKS.map((check) => (
            <li key={check} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
              >
                <Check className="h-3.5 w-3.5" />
              </span>
              <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
                {check}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="faq" tinted>
        <SectionHeading icon={MessageCircle}>
          Frequently asked questions
        </SectionHeading>
        <HomeFaqAccordion items={FANCY_FAQ_ITEMS} />
      </Section>
    </div>
  );
}
