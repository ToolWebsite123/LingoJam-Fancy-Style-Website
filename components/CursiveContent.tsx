import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Copy,
  GraduationCap,
  HeartHandshake,
  ImageIcon,
  Layers,
  Lightbulb,
  MessageCircle,
  PenLine,
  Scale,
  ShieldCheck,
  Sparkles,
  Type,
  WholeWord,
  Wrench,
} from "lucide-react";
import { HomeFaqAccordion, type HomeFaqItem } from "./HomeFaqAccordion";
import { withTableDataLabels } from "./contentTableLabels";

/**
 * Cursive Font Generator page content supplied by Max (17 Dec 2026).
 * Copy is reproduced exactly; only layout, tables, images and internal
 * links are added. The content H1 is rendered as a styled H2 so the
 * page keeps a single H1 (the tool hero).
 */

export const CURSIVE_FAQ_ITEMS: readonly HomeFaqItem[] = [
  {
    question: "Is this a real cursive font I can download?",
    answer:
      "The copy-paste styles are Unicode characters, not font files. For a downloadable look, switch to Image Fonts, which saves your words as a PNG in a real handwriting font.",
  },
  {
    question: "What is the font for cursive called?",
    answer:
      "The copy-paste letters come from Unicode's Mathematical Script and Bold Script alphabets. Popular installable cursive fonts include Dancing Script, Great Vibes and Pacifico.",
  },
  {
    question: "How do you write in cursive on a phone keyboard?",
    answer:
      "Phone keyboards type plain letters only. Write the word in the cursive font generator, copy the script style, and paste it where you need it.",
  },
  {
    question: "How does cursive font copy and paste work?",
    answer:
      "Cursive copy and paste works like copying any other text: each script letter is a single Unicode character, so its shape travels with it. A cursive font copy paste only fails when the app you paste into has no glyph for that character.",
  },
  {
    question: "Is cursive the same as calligraphy or italic?",
    answer:
      "No. Cursive is joined-up handwriting, calligraphy is decorative lettering drawn stroke by stroke, and italic is a slanted, semi-joined hand that grew out of Renaissance chancery writing.",
  },
  {
    question: "Can I use cursive text for a tattoo?",
    answer:
      "You can preview ideas with the Tattoo recipe, but take an Image Fonts PNG to your artist rather than pasted text, and check every letter before the stencil goes on.",
  },
  {
    question: "Can I edit cursive text after pasting?",
    answer:
      "You can delete or move script letters like any other text. New letters you type will be plain, though, so change the word here and paste it again.",
  },
  {
    question: "Does it work with Russian or other Cyrillic names?",
    answer:
      "No. Unicode only has script versions of the 26 basic Latin letters, so Cyrillic, Arabic and other alphabets stay in their normal shape. For a Cyrillic name in cursive, use a real script font in a design app instead.",
  },
  {
    question: "Do cursive fonts affect SEO?",
    answer:
      "Google and app search boxes read script letters as different symbols, so a keyword written in cursive is unlikely to rank or be found. Keep page titles, product names and hashtags in normal text.",
  },
  {
    question: "Is this the same cursive generator as lingojam.com?",
    answer:
      "No. Our cursive tool belongs to LingoJam Online, which runs on its own and has no tie to lingojam.com.",
  },
  {
    question: "Is the cursive font generator free?",
    answer:
      "Yes. All 128 copy-paste styles and the 24 image fonts are free to use, and there is no sign-up.",
  },
];

const WHAT_YOU_WANT = [
  ["Cursive in a bio, name or post", "Unicode script letters (𝒞𝓊𝓇𝓈𝒾𝓋ℯ)", "Any app that accepts plain text"],
  ["Cursive in a logo, card or tattoo stencil", "A real font drawn as an image", "Print and design files"],
  ["Cursive written by hand", "A school handwriting style", "Paper, practice sheets"],
] as const;

const STEPS = [
  "Write your text in the box, or tap a TRY sample such as Love, Olivia or Happy Birthday.",
  "Pick a RECIPE (Wedding Invite, Tattoo, Signature, Instagram Bio, Logo or Thank You Note) to see styles chosen for that job.",
  'Tap a platform chip, such as Instagram or Free Fire, to check fit; a "Too long" note appears when the name exceeds that field.',
  "Filter the results by typing a style name, choosing a category, or switching between Popular and alphabetical order.",
  "Add hearts, stars or frames with Decorate, or build your own mix with Customize.",
  "Copy one style, or Copy All, then check the Platform Preview before the final copy paste.",
] as const;

const STYLES = [
  ["Cursive Script", "𝒞𝓊𝓇𝓈𝒾𝓋ℯ 𝒯ℯ𝓍𝓉", "Names, soft bios, quotes"],
  ["Bold Cursive", "𝓒𝓾𝓻𝓼𝓲𝓿𝓮 𝓣𝓮𝔁𝓽", "Display names, dark backgrounds"],
  ["Cursive Caps", "𝒞𝒰𝑅𝒮𝐼𝒱𝐸", "Short headings and initials"],
  ["Spaced Script", "𝒞 𝓊 𝓇 𝓈 𝒾 𝓋 ℯ", "Airy, aesthetic bios"],
  ["Calligraphy Swash and Ornate Script", "Script with flourishes", "Wedding and event text"],
  ["Curvy Aesthetic and Small Caps Cursive Mix", "Script mixed with other letters", "Playful captions"],
] as const;

const USES = [
  ["Wedding invitations:", "use script for the couple's names only, and set the date, time and venue in a plain font so guests can read them."],
  ["Tattoos:", "check the spelling of any cursive lettering three times, on the design, the stencil and the skin, and ask your artist about size, because fine script blurs as the ink settles."],
  ["Digital signatures:", "a cursive name is fine for an email sign-off; for a stylish handwriting look in a signature image, use Image Fonts and download the PNG."],
  ["Logos and branding:", "copy-paste letters cannot be resized like a real font, so export a PNG from Image Fonts for anything printed."],
  ["Social media content:", "one cursive line in an Instagram bio or caption, such as your name or a short tagline, stands out more than a whole bio in script."],
  ["Thank-you notes:", "a short cursive greeting in a message feels personal without making the rest hard to read."],
  ["Classroom practice:", "teachers can paste a script name onto a handout as a model, then let pupils trace it by hand."],
] as const;

const ALPHABET_SETS = [
  ["Script capitals", "𝒜 ℬ 𝒞 𝒟 ℰ ℱ 𝒢 ℋ ℐ 𝒥 𝒦 ℒ ℳ 𝒩 𝒪 𝒫 𝒬 ℛ 𝒮 𝒯 𝒰 𝒱 𝒲 𝒳 𝒴 𝒵"],
  ["Script small letters", "𝒶 𝒷 𝒸 𝒹 ℯ 𝒻 ℊ 𝒽 𝒾 𝒿 𝓀 𝓁 𝓂 𝓃 ℴ 𝓅 𝓆 𝓇 𝓈 𝓉 𝓊 𝓋 𝓌 𝓍 𝓎 𝓏"],
  ["Bold script capitals", "𝓐 𝓑 𝓒 𝓓 𝓔 𝓕 𝓖 𝓗 𝓘 𝓙 𝓚 𝓛 𝓜 𝓝 𝓞 𝓟 𝓠 𝓡 𝓢 𝓣 𝓤 𝓥 𝓦 𝓧 𝓨 𝓩"],
  ["Bold script small letters", "𝓪 𝓫 𝓬 𝓭 𝓮 𝓯 𝓰 𝓱 𝓲 𝓳 𝓴 𝓵 𝓶 𝓷 𝓸 𝓹 𝓺 𝓻 𝓼 𝓽 𝓾 𝓿 𝔀 𝔁 𝔂 𝔃"],
] as const;

const PLATFORMS = [
  ["Instagram", "Name, bio, captions, comments", "@username", "The name can be changed only twice in 14 days, so test before saving"],
  ["TikTok", "Nickname, bio, video captions", "@username", "Keep the bio under 80 characters, spaces included"],
  ["Discord", "Display name, About Me, server and channel names", "Nothing major", "Some older phones show boxes"],
  ["X", "Posts, bio, display name", "@handle", "Each script letter counts as 2 toward the limit"],
  ["Facebook", "Posts, comments, business Page names", "Your personal profile name", "Facebook blocks symbols in real names"],
  ["Word and Google Docs", "Headings, names", "Spell check and search", "Text is treated as symbols"],
  ["Sign-up forms", "Some display fields", "Fields that normalize text", "Script may be saved back as plain letters"],
] as const;

const VS_REAL_FONT = [
  ["Form it takes", "Text characters", "A font file you install", "A PNG picture"],
  ["Works in social apps", "Yes", "No", "Only as an image post"],
  ["Resize without blur", "Follows the app's text size", "Yes", "Best at the downloaded size"],
  ["Searchable text", "No", "Yes", "No"],
  ["Best for", "Bios, names, captions", "Documents, websites, design", "Logos, cards, stencils"],
] as const;

const PROBLEMS = [
  [
    "Why do some cursive letters look different from the rest?",
    "Those are the eight capitals and three small letters stored in the older Letterlike Symbols block. Switch to bold script, which has no gaps, if the mismatch bothers you.",
  ],
  [
    "Why does my cursive name show as boxes?",
    "The viewer's device lacks a glyph for that character and draws an empty box instead. Older phones are the usual cause, so test on a second device before you save a profile.",
  ],
  [
    "Why won't Instagram paste my cursive text?",
    "Sometimes the app's paste menu refuses styled text. Paste it into your Notes app first, copy it again from there, and then paste it into Instagram.",
  ],
  [
    "Why can't people find my cursive name in search?",
    "Search tools look for ordinary letters, and to a computer 𝒮𝒶𝓇𝒶𝒽 has nothing in common with Sarah. Add your name in normal letters too, for example in the bio, so friends can still find you.",
  ],
  [
    "Why did a website turn my cursive back into normal letters?",
    "Some sign-up forms apply Unicode normalization (NFKC), which folds font variants back to plain letters on save. This is the site's rule, so use plain text there.",
  ],
  [
    "Why do some letters in my name stay plain?",
    "Unicode only styles the 26 basic Latin letters. Accented letters, digits and non-Latin scripts come through unchanged.",
  ],
] as const;

const TIPS = [
  "Maintain readability: style a name, a heading or one line, not a whole paragraph.",
  "Use bold script on small screens and dark backgrounds.",
  "Keep links, prices, dates and hashtags in plain text.",
  "Accessibility note: some screen readers announce each script letter by its symbol name or skip it, so never put key details only in cursive.",
  "Write and proofread your caption first, then run only the one line you want through the cursive font generator.",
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

function CursiveImage({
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

export function CursiveContent() {
  return (
    <div data-testid="cursive-content">
      {/* Intro — content H1 rendered as styled H2 (single H1 stays in hero) */}
      <Section id="cursive-font-generator-intro">
        <SectionHeading icon={PenLine}>
          Cursive Font Generator: Copy and Paste Cursive Text and Letters
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0">
            <Prose>
              <p>
                This cursive font generator turns plain words into 128 script
                styles you can copy and paste, from light handwriting to bold
                calligraphy. Write a name, a quote or a short line once to
                generate cursive in every style as you type. Need a real
                handwriting look for print instead? The Image Fonts tab draws
                your words in 24 downloadable PNG fonts.
              </p>
              <p>
                <Link href="#cursive-alphabet-heading" className={inlineLink}>
                  Jump to the full cursive alphabet
                </Link>{" "}
                if you only need a single letter.
              </p>
            </Prose>
            <div
              aria-hidden="true"
              className="mt-6 grid grid-cols-3 gap-3 text-center"
            >
              {["𝒞𝓊𝓇𝓈𝒾𝓋ℯ", "𝓒𝓾𝓻𝓼𝓲𝓿𝓮", "𝒮𝒸𝓇𝒾𝓅𝓉"].map((sample) => (
                <div
                  key={sample}
                  className="flex min-h-16 items-center justify-center rounded-3xl border border-border-subtle bg-bg-card px-2 text-lg font-bold text-brand-primary shadow-[var(--shadow-list)]"
                >
                  {sample}
                </div>
              ))}
            </div>
          </div>
          <CursiveImage
            testId="cursive-image-bio"
            src="/images/cursive/cursive-name-instagram-bio.webp"
            alt="Cursive name Amelia in script lettering on a phone profile bio with hearts, in burgundy and pink"
          />
        </div>
      </Section>

      <Section id="what-is-a-cursive-font-generator" tinted>
        <SectionHeading icon={Sparkles}>
          What is a cursive font generator?
        </SectionHeading>
        <Prose>
          <p>
            Cursive is actually just joined-up handwriting, where the letters
            connect so the pen rarely lifts. Online, though, people mean three
            different things by &quot;cursive text&quot;, and each needs a
            different tool:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="What is a cursive font generator?"
            head={["What you want", "What it really is", "Where it works"]}
          >
            {WHAT_YOU_WANT.map(([want, really, works]) => (
              <tr key={want} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {want}
                </th>
                <td className={cellClass}>{really}</td>
                <td className={cellClass}>{works}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            Cursive and script mean the same thing on this page.
          </p>
          <p>
            A cursive text generator handles the first job. Behind the scenes,
            every letter you type is matched to its partner in Unicode&apos;s
            Mathematical Script alphabet, and that partner is what you copy,
            so the curly shape survives the paste. The Image Fonts tab covers
            the second job, and the alphabet section below helps with the
            third.
          </p>
          <p>
            You will also see this kind of tool called a cursive writing
            generator, a cursive name generator, a script font generator or a
            cursive fonts generator. Some people say cursive translator,
            cursive maker or cursive writer, but nothing is translated: the
            letters are simply replaced.
          </p>
        </Prose>
      </Section>

      <Section id="how-to-use">
        <SectionHeading icon={Copy}>
          How to use the cursive font generator
        </SectionHeading>
        <Prose>
          <p>
            To make cursive text, follow three simple steps: enter your text,
            pick a style and copy it. Results are made instantly as you type,
            so you get the look of handwriting on any name or line and can
            create cursive writing without an account.
          </p>
          <p>
            The tool also has a few shortcuts that most script generators do
            not offer:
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
            Switch to Image Fonts (PNG) when you need handwritten text on a
            card, a logo or a tattoo stencil rather than in an app. It draws
            your words in classic handwriting, calligraphy and signature
            fonts.
          </p>
        </Prose>
      </Section>

      <Section id="cursive-styles" tinted>
        <SectionHeading icon={Layers}>Cursive styles you can make</SectionHeading>
        <Prose>
          <p>
            Every style on the page falls into a few families. Short names
            suit all of them; longer captions read best in the plain script or
            bold script:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Cursive styles you can make"
            head={["Style", "Example", "Best for"]}
          >
            {STYLES.map(([style, example, best]) => (
              <tr key={style} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {style}
                </th>
                <td className={sampleCellClass}>{example}</td>
                <td className={cellClass}>{best}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            Fancy cursive letters mixed with gothic, bubble or other looks
            live on the{" "}
            <Link href="/fancy-text-generator" className={inlineLink}>
              fancy text generator
            </Link>
            , which covers every style family at once.
          </p>
        </Prose>
      </Section>

      <Section id="light-or-bold-script">
        <SectionHeading icon={Scale}>Light script or bold script?</SectionHeading>
        <Prose>
          <p>
            The light script alphabet has gaps. Capitals B, E, F, H, I, L, M
            and R, and small e, g and o, were added to Unicode years earlier
            in the Letterlike Symbols block, so some phones draw them from a
            different font and they look heavier or thinner than their
            neighbours. The bold script alphabet sits in one block with no
            gaps, which is why it renders evenly and suits names best.
          </p>
          <p>
            Pick one weight per line. Light and bold script side by side look
            like a rendering error rather than a design choice.
          </p>
        </Prose>
      </Section>

      <Section id="cursive-for-weddings-tattoos-signatures-logos" tinted>
        <SectionHeading icon={HeartHandshake}>
          Cursive for weddings, tattoos, signatures and logos
        </SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0">
            <Prose>
              <p>
                The RECIPES row in the cursive font generator exists because
                each job has its own rules:
              </p>
            </Prose>
            <ul className="mt-6 space-y-3">
              {USES.map(([lead, rest]) => (
                <li
                  key={lead}
                  className="flex items-start gap-3 rounded-3xl border border-border-subtle bg-bg-card p-5 shadow-[var(--shadow-list)]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[15px] leading-relaxed text-text-secondary">
                    <strong className="font-bold text-text-main">{lead}</strong>{" "}
                    {rest}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <CursiveImage
            testId="cursive-image-wedding"
            src="/images/cursive/cursive-wedding-invitation.webp"
            alt="Wedding invitation with Our Wedding in cursive calligraphy, burgundy and pink roses, a quill and ink pot"
          />
        </div>
      </Section>

      <Section id="cursive-alphabet">
        <SectionHeading icon={WholeWord}>
          Cursive alphabet: every letter from A to Z
        </SectionHeading>
        <Prose>
          <p>
            Cursive letters are easiest to copy one at a time from the
            alphabet section at the bottom of the tool, which shows each
            glyph with its Unicode code point. These are the two main cursive
            alphabet fonts in Unicode:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Cursive alphabet: every letter from A to Z"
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
            Unicode has no script digits, so numbers in a date or a year stay
            plain unless you take styled digits from the Numbers row of the
            alphabet section. Accented letters such as é and ñ also stay in
            their normal shape.
          </p>
        </Prose>
      </Section>

      <Section id="learning-cursive-by-hand" tinted>
        <SectionHeading icon={GraduationCap}>
          Learning to write letters in cursive by hand
        </SectionHeading>
        <Prose>
          <p>
            Many searches, such as how to write b in cursive, how to write v
            in cursive or how do you write y in cursive, come from people
            learning handwriting rather than looking for copy-paste text. The
            same goes for a capital i in cursive or a lowercase cursive n, two
            letters that confuse many beginners.
          </p>
          <p>
            The history behind cursive writing in US schools runs through
            teaching styles such as Spencerian, Palmer, Zaner-Bloser and
            D&apos;Nealian, and capitals like I, Q and Z look noticeably
            different from one style to the next. If you want to know how to
            make cursive letters by hand, the script alphabet above is a good
            shape reference, but it does not show stroke order, so pair it
            with printed practice sheets in the style your school uses. Short
            words make good practice, too: writing &quot;the&quot; in cursive
            joins t, h and e without lifting the pen, and &quot;is&quot; in
            cursive practises the link from i to s.
          </p>
          <p>
            Cursive is important again in many schools, so that children can
            read documents written in it as well as write it. New Jersey
            signed a law in January 2026 requiring cursive in grades three to
            five from the 2026-27 school year, Pennsylvania passed its own
            requirement the following month, and more than half of US states
            now require or encourage it.
          </p>
        </Prose>
      </Section>

      <Section id="where-cursive-text-works">
        <SectionHeading icon={ShieldCheck}>Where cursive text works</SectionHeading>
        <Prose>
          <p>
            Platform compatibility comes down to one rule: most apps accept
            script letters in names, bios and posts, but the account handle
            almost never does. This table covers the common places:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Where cursive text works"
            head={["App", "Cursive works in", "Stays plain in", "Tip"]}
            minWidth="min-w-[820px]"
          >
            {PLATFORMS.map(([app, works, plain, tip]) => (
              <tr key={app} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {app}
                </th>
                <td className={cellClass}>{works}</td>
                <td className={cellClass}>{plain}</td>
                <td className={cellClass}>{tip}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            Instagram&apos;s own Stories and Reels editor also has a built-in
            cursive style called Signature, so for story text you may not need
            to paste anything. For bios and names, the{" "}
            <Link href="/instagram-fonts" className={inlineLink}>
              Instagram fonts page
            </Link>{" "}
            gathers the styles that suit that app best.
          </p>
        </Prose>
      </Section>

      <Section id="cursive-text-vs-real-font" tinted>
        <SectionHeading icon={ImageIcon}>
          Cursive text vs a real cursive font
        </SectionHeading>
        <Prose>
          <p>
            Copy-paste cursive, a downloaded font and an image font each fit a
            different job:
          </p>
        </Prose>
        <div className="mt-8">
          <StyledTable
            caption="Cursive text vs a real cursive font"
            head={[
              "Point",
              "Copy-paste cursive",
              "Installed font (for example Dancing Script)",
              "Image Fonts (PNG) on this page",
            ]}
            minWidth="min-w-[820px]"
          >
            {VS_REAL_FONT.map(([point, copyPaste, installed, image]) => (
              <tr key={point} className={rowClass}>
                <th scope="row" className={firstCellClass}>
                  {point}
                </th>
                <td className={cellClass}>{copyPaste}</td>
                <td className={cellClass}>{installed}</td>
                <td className={cellClass}>{image}</td>
              </tr>
            ))}
          </StyledTable>
        </div>
        <Prose>
          <p className="mt-6">
            Free script fonts such as Dancing Script, Great Vibes and Pacifico
            use the SIL Open Font License, which allows commercial use. They
            only work inside programs where you can choose a font, which is
            why copy-paste cursive exists for social apps. Cursive fonts copy
            and paste as Unicode characters, while an installed font stays
            inside the program that uses it.
          </p>
          <p>
            Cursive font generator output is the right pick for anywhere you
            type, while a font file is the right pick for anywhere you design.
          </p>
        </Prose>
      </Section>

      <Section id="common-cursive-problems">
        <SectionHeading icon={Wrench}>
          Common cursive problems and fixes
        </SectionHeading>
        <Prose>
          <p>
            These questions come up again and again in help forums and comment
            threads:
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

      <Section id="tips-for-using-cursive" tinted>
        <SectionHeading icon={Lightbulb}>
          Tips for using cursive text well
        </SectionHeading>
        <Prose>
          <p>A little restraint keeps script readable:</p>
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
          <li className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"
            >
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">
              For a stronger look without script, the{" "}
              <Link href="/bold-font-generator" className={inlineLink}>
                bold text generator
              </Link>{" "}
              is easier to read in long lines.
            </span>
          </li>
        </ul>
      </Section>

      <Section id="faq">
        <SectionHeading icon={MessageCircle}>
          Frequently asked questions
        </SectionHeading>
        <HomeFaqAccordion items={CURSIVE_FAQ_ITEMS} />
      </Section>
    </div>
  );
}
