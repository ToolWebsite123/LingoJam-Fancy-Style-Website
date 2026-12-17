import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CaseSensitive,
  Check,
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

/** Small Caps Generator content, implemented 17 Dec 2026 from approved Doc/md. */
export const SMALL_CAPS_FAQ_ITEMS: readonly HomeFaqItem[] = [
  { question: "What is small caps used for?", answer: "Headings, names, bios, channel labels and acronyms that should look formal without shouting. In print it also marks opening words and speaker names. Online it gives a clean, engraved look in one paste." },
  { question: "Is this site connected to lingojam.com?", answer: "No, this is LingoJam Online, an independent project at lingojam.online, separate from lingojam.com. Every tool and page here is our own work." },
  { question: "Do I need to install a small caps font?", answer: "A small caps font generator copy and paste result needs no install, because the letters are Unicode characters. Image fonts download as PNG or SVG under the Open Font License." },
  { question: "Why do numbers stay the same size?", answer: "Unicode never encoded small capital digits, so numbers keep their normal height. Superscript or subscript variants can shrink a year visually. Check support before using them in a game name." },
  { question: "Can I use small caps in a username?", answer: "Handles accept plain letters, digits, periods and underscores, so styled letters usually fail there. Use display names, nicknames and bios instead, keeping the handle searchable." },
  { question: "How do I type small caps on my phone?", answer: "Generate the text here, copy a style, then long-press and paste in the destination app. There is no phone keyboard setting for true small capitals. Save favorites so repeat names take seconds." },
  { question: "Are small caps uppercase or lowercase?", answer: "Technically lowercase, since Unicode classifies all 25 letters as Ll. Visually they are capital shapes at lowercase height. That mix explains odd behaviour in case converters and filters." },
  { question: "Is my typed text saved anywhere?", answer: "The conversion happens locally in your browser. Favorites and recent entries live in that browser's storage until you clear site data, and no account is created." },
  { question: "What is the difference between small caps and tiny text?", answer: "Small caps sit on the baseline like normal words, only shorter. Tiny superscript text floats above the line and subscript drops below it. Choose small caps for names that must stay readable." },
  { question: "Can a small caps gen tool make bold letters?", answer: "A small caps gen tool cannot add true bold weight, because no bold small capital set exists. Frames, spacing and image fonts create emphasis instead. For heavy text, use a bold style page." },
  { question: "Are Discord markdown headings small caps?", answer: "No. Discord headings and subtext are message formatting, not small caps, and they do not work in names. Paste Unicode letters for a small-looking channel or display name." },
];

function Section({ id, tinted = false, children }: { id: string; tinted?: boolean; children: ReactNode }) {
  return (
    <section id={id} className={`scroll-mt-24 ${tinted ? "bg-bg-subtle/60" : ""}`}>
      <div className="home-reveal mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">{children}</div>
    </section>
  );
}
function SectionHeading({ icon: Icon, children }: { icon: typeof CaseSensitive; children: ReactNode }) {
  return (
    <div className="mb-8 flex items-start gap-4 sm:mb-10">
      <span aria-hidden="true" className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#800F3A] text-white shadow-[0_10px_20px_-8px_rgba(128,15,58,0.6)]">
        <Icon className="h-5 w-5" />
      </span>
      <h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.015em] text-text-main sm:text-[32px]">{children}</h2>
    </div>
  );
}
function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className="mt-10 font-display text-lg font-bold text-text-main sm:text-xl">{children}</h3>;
}
function Prose({ children }: { children: ReactNode }) {
  return <div className="mt-4 w-full space-y-4 text-[15px] leading-relaxed text-text-secondary sm:text-base">{children}</div>;
}
const inlineLink = "font-semibold text-brand-primary underline decoration-brand-primary/40 underline-offset-4 transition-colors hover:decoration-brand-primary";
function SmallCapsImage({ src, alt, testId }: { src: string; alt: string; testId: string }) {
  return (
    <figure className="order-2 w-full md:max-w-[340px] lg:max-w-[460px]">
      <Image data-testid={testId} src={src} alt={alt} width={1200} height={800} loading="lazy" sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 340px, 460px" className="aspect-[16/10] h-auto w-full rounded-3xl border border-border-subtle bg-white object-cover shadow-[var(--shadow-list)]" />
    </figure>
  );
}
function StyledTable({ caption, head, children }: { caption: string; head: readonly string[]; children: ReactNode }) {
  return (
    <div className="content-table-wrap mt-8 overflow-x-auto rounded-3xl border border-border-subtle bg-bg-card shadow-[var(--shadow-list)]">
      <table className="content-table w-full min-w-[640px] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead><tr className="bg-[#800F3A] text-white">{head.map((h, i) => (<th key={`${h}-${i}`} scope="col" className="px-5 py-4 font-bold">{h}</th>))}</tr></thead>
        <tbody>{withTableDataLabels(children, head)}</tbody>
      </table>
    </div>
  );
}
const rowClass = "border-t border-border-subtle transition-colors hover:bg-bg-subtle/70";
const cellClass = "px-5 py-4 align-top leading-relaxed text-text-secondary";
const firstCellClass = "px-5 py-4 align-top font-bold text-text-main";

export function SmallCapsContent() {
  return (
    <div data-testid="small-caps-content">
      <Section id="small-caps-generator-intro">
        <SectionHeading icon={CaseSensitive}>{"Small Caps Generator"}</SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0 space-y-4">
            <Prose><p>{"A small caps generator turns ordinary words into neat capital-shaped letters at lowercase height, like ʜᴇʟʟᴏ ᴡᴏʀʟᴅ, ready for a name, bio or heading. Inside are 128 styles and 24 image fonts, with the missing X and plain digits explained."}</p></Prose>
            <Prose><p><Link href="#tool" className={inlineLink}>{"Jump back to the tool"}</Link></p></Prose>
            <div aria-hidden="true" className="grid grid-cols-3 gap-3 text-center">
              {["ʜᴇʟʟᴏ", "ᴍɪɴɪᴍᴀʟ ʙɪᴏ", "ʀᴏʏᴀʟ ɴᴀᴍᴇ"].map((x) => (
                <div key={x} className="flex min-h-16 items-center justify-center rounded-3xl border border-border-subtle bg-bg-card px-2 text-base font-bold text-brand-primary shadow-[var(--shadow-list)]">{x}</div>
              ))}
            </div>
          </div>
          <SmallCapsImage testId="small-caps-image-intro" src="/images/small-caps/small-caps-alphabet-chart.webp" alt="Small caps alphabet letters with an open book and magnifying glass, in burgundy and pink" />
        </div>
      </Section>
      <Section id="small-caps-generator-small-caps-font-copy-and-paste" tinted>
        <SectionHeading icon={Sparkles}>{"Small Caps Generator: Small Caps Font Copy and Paste"}</SectionHeading>
        <Prose><p>{"Type once and every style updates together. The 128 styles sit in Classic (40), Decorated (52) and Framed (36) groups, with a Safe-only switch narrowing the grid to 6."}</p></Prose>
        <Prose><p>{"TRY samples load Minimal Bio, Design Studio, Royal Name, Est. 2026, Chapter One and Location. RECIPES such as Logo, Instagram Bio, Heading, Discord Channel and Wedding apply a ready-made look in one tap."}</p></Prose>
        <Prose><p>{"One honest limit belongs up front: Unicode has 25 true small capital letters, and X is missing. The letter x stays plain because no small capital X exists, while q uses the true ꞯ on this page. Anyone promising a perfect 26-letter set is hiding that gap."}</p></Prose>
      </Section>
      <Section id="what-is-small-caps-text">
        <SectionHeading icon={Copy}>{"What is small caps text?"}</SectionHeading>
        <Prose><p>{"What is small caps? Unlike full caps, small caps use capital shapes near lowercase height instead of towering over the line. Printers have used the effect for headings, acronyms and opening words for centuries. On social apps the same look is faked with special Unicode characters."}</p></Prose>
        <Prose><p>{"Those characters are not a font file, whatever a small caps font label suggests. Each letter is swapped for a different character, such as ʜ for h, so the style travels with plain text. That is why a small caps copy and paste result keeps its shape inside another app."}</p></Prose>
        <Prose><p>{"All 25 dedicated letters have Unicode category Ll, meaning lowercase letter, despite their capital shape. Software treats ʜᴇʟʟᴏ as lowercase text, not shouting."}</p></Prose>
        <Prose><p>{"People also search for a small cap generator, a small cap text generator or a small cap font generator when they mean the same swap. The singular wording changes nothing about the output."}</p></Prose>
      </Section>
      <Section id="how-to-use-the-small-caps-generator" tinted>
        <SectionHeading icon={Layers}>{"How to use the small caps generator"}</SectionHeading>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2">
          <li key={0} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]">
            <span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">1</span>
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">1</span>
            <p className="relative text-[15px] leading-relaxed text-text-secondary">{"Type or paste your name, bio line or heading into the box. Every style updates as you type."}</p>
          </li>
          <li key={1} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]">
            <span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">2</span>
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">2</span>
            <p className="relative text-[15px] leading-relaxed text-text-secondary">{"Pick a group, or turn on Safe only if the destination app is old or strict. Compare Classic, Decorated and Framed results."}</p>
          </li>
          <li key={2} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]">
            <span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">3</span>
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">3</span>
            <p className="relative text-[15px] leading-relaxed text-text-secondary">{"Use small caps generator copy and paste by tapping Copy, or Copy All for several options. Share sends a style to another app."}</p>
          </li>
          <li key={3} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]">
            <span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">4</span>
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">4</span>
            <p className="relative text-[15px] leading-relaxed text-text-secondary">{"Paste into the destination field, then check the result on that device. Test words with q, f and s before saving a name."}</p>
          </li>
        </ol>
        <Prose><p>{"Small caps generator output should be previewed where it will live, because each app draws these characters differently. Platform Preview shows eight layouts, and a name-limit checker estimates fit for six platforms."}</p></Prose>
        <Prose><p>{"Decorate adds frames plus digit and case controls. Customize adjusts size, order and view, while Favorites keeps styles you reuse."}</p></Prose>
      </Section>
      <Section id="small-caps-styles-you-can-make">
        <SectionHeading icon={WholeWord}>{"Small caps styles you can make"}</SectionHeading>
        <Prose><p>{"The core choice is capitalization mode. The all small caps generator mode converts every letter, giving ʜᴇʟʟᴏ ᴡᴏʀʟᴅ with digits plain. The Small Caps style keeps initial capitals full size, the classic typographic pattern."}</p></Prose>
        <StyledTable caption="Small caps styles you can make table" head={["Style", "Example", "Best for"]}>
          <tr className={rowClass}><td className={firstCellClass}>{"All Small Caps"}</td><td className={cellClass}>{"ʜᴇʟʟᴏ ᴡᴏʀʟᴅ"}</td><td className={cellClass}>{"Uniform names and labels"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Small Caps"}</td><td className={cellClass}>{"Hᴇʟʟᴏ Wᴏʀʟᴅ"}</td><td className={cellClass}>{"Headings with tall initials"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Spaced variants"}</td><td className={cellClass}>{"ʜ ᴇ ʟ ʟ ᴏ"}</td><td className={cellClass}>{"Wide, airy bios"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Superscript digits"}</td><td className={cellClass}>{"ʜᴇʟʟᴏ ²⁰²⁶"}</td><td className={cellClass}>{"Dates that sit smaller"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Subscript digits"}</td><td className={cellClass}>{"ʜᴇʟʟᴏ ₂₀₂₆"}</td><td className={cellClass}>{"Quiet year tags"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Decorated and Framed"}</td><td className={cellClass}>{"✦ ʜᴇʟʟᴏ ✦"}</td><td className={cellClass}>{"Royal names and channels"}</td></tr>
        </StyledTable>
        <Prose><p>{"Modes matter beyond this page: keep capitals, all small, title or word initial and sentence initial are the four patterns generators offer. Headings suit tall initials, while usernames read cleaner fully uniform."}</p></Prose>
        <Prose><p>{"A bold small caps generator or small caps bold font generator cannot add true weight, since no bold partner set exists. For heavy letters, use the "} <Link href="/bold-font-generator" className={inlineLink}>{"bold font generator"}</Link> {"."}</p></Prose>
        <Prose><p>{"A small caps fonts generator page can mix stars, lines and brackets around letters. Those decorations add characters, so keep them out of tight game nicknames."}</p></Prose>
      </Section>
      <Section id="small-caps-alphabet-letters-and-numbers" tinted>
        <SectionHeading icon={CaseSensitive}>{"Small caps alphabet, letters and numbers"}</SectionHeading>
        <Prose><p>{"Tap a letter to copy it from the chart below, as a small caps letter generator and small caps letters generator in one. The smallcaps alphabet runs ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘꞯʀꜱᴛᴜᴠᴡxʏᴢ, and c, o, s, v, w and z barely change."}</p></Prose>
        <StyledTable caption="Small caps alphabet, letters and numbers table" head={["Letter", "Small capital", "Code point", "Letter", "Small capital", "Code point"]}>
          <tr className={rowClass}><td className={firstCellClass}>{"A"}</td><td className={cellClass}>{"ᴀ"}</td><td className={cellClass}>{"U+1D00"}</td><td className={cellClass}>{"N"}</td><td className={cellClass}>{"ɴ"}</td><td className={cellClass}>{"U+0274"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"B"}</td><td className={cellClass}>{"ʙ"}</td><td className={cellClass}>{"U+0299"}</td><td className={cellClass}>{"O"}</td><td className={cellClass}>{"ᴏ"}</td><td className={cellClass}>{"U+1D0F"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"C"}</td><td className={cellClass}>{"ᴄ"}</td><td className={cellClass}>{"U+1D04"}</td><td className={cellClass}>{"P"}</td><td className={cellClass}>{"ᴘ"}</td><td className={cellClass}>{"U+1D18"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"D"}</td><td className={cellClass}>{"ᴅ"}</td><td className={cellClass}>{"U+1D05"}</td><td className={cellClass}>{"Q"}</td><td className={cellClass}>{"ꞯ"}</td><td className={cellClass}>{"U+A7AF"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"E"}</td><td className={cellClass}>{"ᴇ"}</td><td className={cellClass}>{"U+1D07"}</td><td className={cellClass}>{"R"}</td><td className={cellClass}>{"ʀ"}</td><td className={cellClass}>{"U+0280"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"F"}</td><td className={cellClass}>{"ꜰ"}</td><td className={cellClass}>{"U+A730"}</td><td className={cellClass}>{"S"}</td><td className={cellClass}>{"ꜱ"}</td><td className={cellClass}>{"U+A731"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"G"}</td><td className={cellClass}>{"ɢ"}</td><td className={cellClass}>{"U+0262"}</td><td className={cellClass}>{"T"}</td><td className={cellClass}>{"ᴛ"}</td><td className={cellClass}>{"U+1D1B"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"H"}</td><td className={cellClass}>{"ʜ"}</td><td className={cellClass}>{"U+029C"}</td><td className={cellClass}>{"U"}</td><td className={cellClass}>{"ᴜ"}</td><td className={cellClass}>{"U+1D1C"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"I"}</td><td className={cellClass}>{"ɪ"}</td><td className={cellClass}>{"U+026A"}</td><td className={cellClass}>{"V"}</td><td className={cellClass}>{"ᴠ"}</td><td className={cellClass}>{"U+1D20"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"J"}</td><td className={cellClass}>{"ᴊ"}</td><td className={cellClass}>{"U+1D0A"}</td><td className={cellClass}>{"W"}</td><td className={cellClass}>{"ᴡ"}</td><td className={cellClass}>{"U+1D21"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"K"}</td><td className={cellClass}>{"ᴋ"}</td><td className={cellClass}>{"U+1D0B"}</td><td className={cellClass}>{"X"}</td><td className={cellClass}>{"x"}</td><td className={cellClass}>{"U+0078"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"L"}</td><td className={cellClass}>{"ʟ"}</td><td className={cellClass}>{"U+029F"}</td><td className={cellClass}>{"Y"}</td><td className={cellClass}>{"ʏ"}</td><td className={cellClass}>{"U+028F"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"M"}</td><td className={cellClass}>{"ᴍ"}</td><td className={cellClass}>{"U+1D0D"}</td><td className={cellClass}>{"Z"}</td><td className={cellClass}>{"ᴢ"}</td><td className={cellClass}>{"U+1D22"}</td></tr>
        </StyledTable>
        <Prose><p>{"The letters sit in three Unicode blocks: IPA Extensions, Phonetic Extensions and Latin Extended-D. Most were added for phonetic transcription, where ʙ and ʀ mark real sounds."}</p></Prose>
        <Prose><p>{"There are no small caps numbers in Unicode, so 0 to 9 stay full size. Superscript and subscript variants shrink dates visually, with their own support limits."}</p></Prose>
      </Section>
      <Section id="why-do-q-and-x-look-different">
        <SectionHeading icon={ShieldCheck}>{"Why do Q and X look different?"}</SectionHeading>
        <Prose><p>{"No small capital X exists in Unicode, as of December 2026. Plain x already has a capital shape at lowercase height, so it stays unchanged."}</p></Prose>
        <Prose><p>{"Q has the opposite problem, because two characters compete. The true small capital Q is ꞯ (U+A7AF), added in Unicode 11.0 in 2018 for Japanese transcription. Older tools substitute ǫ, an o with a hook, because more device fonts can draw it."}</p></Prose>
        <Prose><p>{"That substitute is not a small capital, and search may treat it as an o. This page uses true ꞯ, so test q, ꜰ and ꜱ on the target phone first."}</p></Prose>
        <Prose><p>{"Some generators use Cyrillic ғ for f and plain s instead. That variant renders on older phones, but filters may read ғ as another language's letter."}</p></Prose>
      </Section>
      <Section id="where-small-caps-works" tinted>
        <SectionHeading icon={Ruler}>{"Where small caps works"}</SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0"><Prose><p>{"Small caps paste cleanly into display names, bios, captions, channel names and messages on most platforms. The split to remember is display name versus @handle: handles are allowlists limited to plain letters, digits and a few marks. A unicode small caps generator result belongs in the visible name, never the searchable handle."}</p></Prose></div>
          <SmallCapsImage testId="small-caps-image-bio" src="/images/small-caps/small-caps-name-phone-bio.webp" alt="Phone profile with a small caps minimal bio and royal name, in burgundy and pink" />
        </div>
        <StyledTable caption="Where small caps works table" head={["Place", "Works?", "Note"]}>
          <tr className={rowClass}><td className={firstCellClass}>{"Instagram Name and bio"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Bio limit is 150 characters"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Instagram @username"}</td><td className={cellClass}>{"No"}</td><td className={cellClass}>{"Letters, numbers, periods, underscores only"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Discord display name"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"1 to 32 characters, special characters allowed"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Discord @username"}</td><td className={cellClass}>{"No"}</td><td className={cellClass}>{"Lowercase a-z, 0-9, period, underscore only"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"X name and bio"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Name 50, bio 160 characters, as reported"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Game nickname"}</td><td className={cellClass}>{"Sometimes"}</td><td className={cellClass}>{"Check the rename screen first"}</td></tr>
        </StyledTable>
        <Prose><p>{"A small caps name generator result suits Free Fire, PUBG and clan tags when accepted. Other players may see boxes, so keep a plain fallback before spending a rename card."}</p></Prose>
        <Prose><p>{"For bio lines, the "} <Link href="/instagram-fonts" className={inlineLink}>{"Instagram fonts page"}</Link> {" gathers layout-ready styles. Pair one styled line with plain text."}</p></Prose>
        <Prose><p>{"Discord markdown headings and grey subtext are not small caps and do not render in names. A channel called ʀᴜʟᴇꜱ needs pasted Unicode letters."}</p></Prose>
      </Section>
      <Section id="character-limits-and-how-small-caps-count">
        <SectionHeading icon={Scale}>{"Character limits and how small caps count"}</SectionHeading>
        <Prose><p>{"Length counting is friendly here: each small capital is one character, so ʜᴇʟʟᴏ counts as five. There is no UTF-16 doubling of the kind mathematical bold letters cause. A 12-character game name therefore fits the same letters it would in plain text, decorations aside."}</p></Prose>
        <StyledTable caption="Character limits and how small caps count table" head={["Field", "Limit", "Source status"]}>
          <tr className={rowClass}><td className={firstCellClass}>{"Instagram bio"}</td><td className={cellClass}>{"150 characters"}</td><td className={cellClass}>{"Official, as of December 2026"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Discord display name"}</td><td className={cellClass}>{"32 characters"}</td><td className={cellClass}>{"Official, as of December 2026"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"X display name"}</td><td className={cellClass}>{"50 characters"}</td><td className={cellClass}>{"Reported, as of December 2026"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Free Fire nickname"}</td><td className={cellClass}>{"12 characters"}</td><td className={cellClass}>{"Reported, not publisher-published"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"PUBG nickname"}</td><td className={cellClass}>{"14 characters"}</td><td className={cellClass}>{"Reported, guides conflict"}</td></tr>
        </StyledTable>
        <Prose><p>{"Bytes differ: small capitals take two or three UTF-8 bytes each instead of one. A short-looking rejected name may have hit a byte limit or allowlist."}</p></Prose>
        <Prose><p>{"The name-limit checker estimates fit for six platforms. Treat it as a planning aid; the destination field has the final say."}</p></Prose>
      </Section>
      <Section id="small-caps-vs-a-real-font" tinted>
        <SectionHeading icon={Wrench}>{"Small caps vs a real font"}</SectionHeading>
        <Prose><p>{"A real font draws small caps as a feature of ordinary letters, so CSS text stays searchable. Copied Unicode letters trade that safety for portability."}</p></Prose>
        <StyledTable caption="Small caps vs a real font table" head={["Option", "What it is", "Searchable?", "Best for"]}>
          <tr className={rowClass}><td className={firstCellClass}>{"Unicode small caps"}</td><td className={cellClass}>{"Different characters"}</td><td className={cellClass}>{"Often no"}</td><td className={cellClass}>{"Names, bios, chats"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"CSS small-caps"}</td><td className={cellClass}>{"Font feature, smcp"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Websites you control"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Word or Docs setting"}</td><td className={cellClass}>{"Character formatting"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Documents"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"ALL CAPS"}</td><td className={cellClass}>{"Full-height capitals"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Short warnings"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Superscript tiny text"}</td><td className={cellClass}>{"Raised modifier letters"}</td><td className={cellClass}>{"Often no"}</td><td className={cellClass}>{"Footnote-style tags"}</td></tr>
        </StyledTable>
        <Prose><p>{"Word uses Ctrl+Shift+K or the Font dialog. Google Docs has a native option as of December 2026 under Format, Text, Capitalization. Formatting vanishes in plain bio fields, where Unicode letters earn their keep."}</p></Prose>
        <Prose><p>{"Fake small caps are full capitals scaled down, leaving thin stems and tight spacing. Browsers synthesize that version when a font lacks the real feature."}</p></Prose>
        <Prose><p>{"Image fonts cover design: 24 fonts including Cinzel, Marcellus, Playfair Display, Bebas Neue and IM Fell English, as PNG or SVG on transparent, white, cream or dark backgrounds. They render as typed, so type capitals for a caps look."}</p></Prose>
        <Prose><p>{"Small caps handwriting is a mismatch: these are printed shapes, not handwriting. A serif image font gets closer to an elegant label."}</p></Prose>
      </Section>
      <Section id="common-small-caps-problems">
        <SectionHeading icon={Lightbulb}>{"Common small caps problems"}</SectionHeading>
        <SubHeading>{"Why do some letters show as boxes?"}</SubHeading>
        <Prose><p>{"Boxes mean the viewing device lacks a font for that character, not that your text is broken. The newest letters, ꞯ, ꜰ and ꜱ, break first on older phones. Switch to Safe only styles, or drop decorations, when a name must render everywhere."}</p></Prose>
        <SubHeading>{"Why can search miss a styled name?"}</SubHeading>
        <Prose><p>{"Normalization does not fold these letters back to plain A-Z, because they have no compatibility decomposition. A search for hello may miss ʜᴇʟʟᴏ entirely. Keep the searchable handle and one plain keyword line in normal letters."}</p></Prose>
        <SubHeading>{"Why does my name get rejected?"}</SubHeading>
        <Prose><p>{"Most rejections come from allowlists, byte limits or a game build that strips special characters. Handles reject small capitals by design, since ᴅ is not the letter d. Move the styled text to the display name and shorten decorations before retrying."}</p></Prose>
        <SubHeading>{"What do screen readers do with small caps text?"}</SubHeading>
        <Prose><p>{"Readers may announce character names such as latin letter small capital h, read the plain letter, or skip characters. Behaviour depends on the reader, voice and verbosity settings. Never hide essential information in styled letters alone."}</p></Prose>
        <Prose><p>{"Common mistakes include pasting formatted Word text into a bio and losing the effect. These accessibility and search caveats, plus accent behaviour, are additional details to check with the exact final string."}</p></Prose>
      </Section>
      <Section id="tips-for-using-small-caps-well" tinted>
        <SectionHeading icon={Lightbulb}>{"Tips for using small caps well"}</SectionHeading>
        <ul className="mt-8 space-y-4">
          <li key={0} className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"><Check className="h-3.5 w-3.5" /></span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">{"Choose words that show the change. Letters like ʙ, ɢ, ʜ and ᴛ read clearly, while zoo or wow barely differ from plain text."}</span>
          </li>
          <li key={1} className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"><Check className="h-3.5 w-3.5" /></span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">{"Avoid x-heavy and q-heavy names when the audience uses older devices. One plain x can make a polished name look unfinished."}</span>
          </li>
          <li key={2} className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"><Check className="h-3.5 w-3.5" /></span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">{"Keep decorations out of tight fields. Frames and stars spend characters that a 12-character nickname cannot spare."}</span>
          </li>
          <li key={3} className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"><Check className="h-3.5 w-3.5" /></span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">{"Pair one styled line with plain text for search, screen readers and copy-paste into other apps."}</span>
          </li>
          <li key={4} className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"><Check className="h-3.5 w-3.5" /></span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">{"Prefer another style when contrast matters more than elegance. Bold letters shout, superscript floats, and small caps whisper. Browse the "} <Link href="/fancy-text-generator" className={inlineLink}>{"fancy text generator"}</Link> {" for other alphabets."}</span>
          </li>
        </ul>
        <Prose><p>{"Examples to try include ᴍɪɴɪᴍᴀʟ ʙɪᴏ for a profile, ᴄʜᴀᴘᴛᴇʀ ᴏɴᴇ for a book heading, ʀᴏʏᴀʟ ɴᴀᴍᴇ for a clan tag and ᴅᴇꜱɪɢɴ ꜱᴛᴜᴅɪᴏ for a shop label. Compare the same words across modes in a small caps text generator session, then screenshot finalists at real size."}</p></Prose>
        <Prose><p>{"Conversion happens in your browser, favorites and recent texts stay in browser storage, and no sign-up is needed. Styles do not sync between devices."}</p></Prose>
      </Section>
      <Section id="frequently-asked-questions" tinted>
        <SectionHeading icon={MessageCircle}>{"Frequently asked questions"}</SectionHeading>
        <HomeFaqAccordion items={SMALL_CAPS_FAQ_ITEMS} />
      </Section>
    </div>
  );
}
