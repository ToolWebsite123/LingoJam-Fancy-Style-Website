import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AtSign,
  Camera,
  CaseSensitive,
  Check,
  Clapperboard,
  Keyboard,
  Layers,
  LayoutGrid,
  Lightbulb,
  MessageCircle,
  Palette,
  Ruler,
  Sparkles,
  Type,
  WholeWord,
  Wrench,
} from "lucide-react";
import { HomeFaqAccordion, type HomeFaqItem } from "./HomeFaqAccordion";
import { withTableDataLabels } from "./contentTableLabels";
import { platformLimit } from "@/lib/platform-limits";

/** Instagram Fonts content, implemented 17 Dec 2026 from approved article md. Copy reproduced exactly; H1 rendered as styled H2. */
export const INSTAGRAM_FAQ_ITEMS: readonly HomeFaqItem[] = [
  { question: "How to change font on instagram, and how to get different fonts on instagram?", answer: "Instagram has no font setting for bios or captions, so paste styled characters instead. Type above, copy a style, then paste it into your bio, Name field or caption. Stories and Reels include built-in text styles." },
  { question: "What is the instagram font used by the app itself?", answer: "The brand typeface is Instagram Sans (2022), which is not downloadable. App text uses SF Pro on iOS or Roboto on Android, and styled bios are Unicode characters." },
  { question: "How to italicize on instagram?", answer: "There is no italic button for bios or captions, and _text_ stays visible. Generate italic Unicode letters here and paste them; in Stories and Reels, use built-in styles first." },
  { question: "How to turn off bold text on instagram?", answer: "Bold-looking profile text is styled characters, so paste the same words in plain letters. If the whole app looks bold, check your phone's accessibility bold text setting." },
  { question: "Can I use styled letters in my username?", answer: "No, the handle field refuses styled characters outright. Keep it plain and typeable, and put the decoration in the display name and bio lines." },
  { question: "Why do some styles show as boxes on other phones?", answer: "That handset lacks glyphs for those code points, most often with combining marks. Pick a Safe-only card for lines everyone must see." },
  { question: "Will styled text hurt my search visibility or accessibility?", answer: "It can, because search matches plain spelling and screen readers may skip styled letters. Keep names, keywords and contacts plain; style decoration only." },
  { question: "How many styles does this page offer?", answer: "There are 144 copy and paste styles in five groups, plus 24 Image Fonts that render PNG or SVG pictures. Pictures cannot go into a text bio." },
  { question: "Is this a real font I can download and install?", answer: "Pasted styles are Unicode code points, so nothing installs. Image Fonts exports artwork in a real typeface, licence shown on each card." },
  { question: "Are you connected to lingojam.com?", answer: "No connection exists. LingoJam Online is a separate project at lingojam.online, built and maintained on its own." },
];

function Section({ id, tinted = false, children }: { id: string; tinted?: boolean; children: ReactNode }) {
  return (
    <section id={id} className={`scroll-mt-24 ${tinted ? "bg-bg-subtle/60" : ""}`}>
      <div className="home-reveal mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">{children}</div>
    </section>
  );
}
function SectionHeading({ icon: Icon, children }: { icon: typeof Camera; children: ReactNode }) {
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
const codeClass = "rounded-md bg-bg-subtle px-1.5 py-0.5 font-mono text-[0.9em] font-semibold text-brand-primary";
function InstagramImage({ src, alt, testId }: { src: string; alt: string; testId: string }) {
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

export function InstagramContent() {
  return (
    <div data-testid="instagram-content">
      <Section id="top">
        <SectionHeading icon={Camera}>{"Styled text for Instagram"}</SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0 space-y-4">
            <Prose><p>{"Instagram fonts turn a plain profile line into script, bold, bubble or small caps lettering that you paste into a bio, name or caption. This page holds 144 copy and paste styles, plus 24 image fonts for graphics, and explains limits, the username rule and boxes."}</p></Prose>
            <Prose><p><Link href="#tool" className={inlineLink}>{"Jump back to the tool"}</Link></p></Prose>
          </div>
          <InstagramImage testId="instagram-image-intro" src="/images/instagram/instagram-bio-script-phone.webp" alt="Phone showing an Instagram profile with a script with love bio line, Follow and Message buttons, in burgundy and pink" />
        </div>
      </Section>
      <Section id="instagram-fonts-generator-copy-and-paste" tinted>
        <SectionHeading icon={Sparkles}>{"Styles you can copy and paste"}</SectionHeading>
        <Prose><p>{"Enter your line once; all cards refresh together. Groups are Aesthetic (28), Script (25), Bold (28), Cute (28) and Decorated (35). Safe-only, inside the Category menu, narrows the grid to 15 widely supported styles."}</p></Prose>
        <Prose><p>{"TRY chips load samples such as Digital Creator and dm for collabs. RECIPES such as Bio Heading, Cute Name and Caption Hook apply a ready-made style, frame and category. You can also search styles by name, sort them A to Z or by popularity, save favourites, compare cards and copy the whole filtered set at once for testing."}</p></Prose>
      </Section>
      <Section id="what-are-styled-letters">
        <SectionHeading icon={Type}>{"What are styled letters on Instagram?"}</SectionHeading>
        <Prose><p>{"Instagram fonts are not font files at all, because Instagram gives you no way to install a typeface into a bio or caption. Each ordinary letter is swapped for a lookalike Unicode character, such as 𝐀 for A or 𝒜 for a script A. The shape travels inside the text itself, which is why it survives pasting into another app."}</p></Prose>
        <Prose><p>{"That swap is the trick behind every styled profile line: one chosen style is a single alphabet swap, applied letter by letter."}</p></Prose>
        <Prose><p>{"Most come from the Mathematical Alphanumeric Symbols block, added for maths notation: bold, italic, script, Fraktur, double-struck and monospace. Others borrow circled letters, small capitals, superscript and fullwidth forms. Styled instagram text stays selectable, but each phone draws it with its own fallback font, so weight and spacing vary."}</p></Prose>
        <Prose><p>{"The best instagrammable fonts stay readable at small sizes on most phones. Bold, italic, small caps, monospace and fullwidth meet that test. Decorated combining-mark styles look richer but risk boxes or broken joining."}</p></Prose>
      </Section>
      <Section id="how-to-use" tinted>
        <SectionHeading icon={Layers}>{"How to use the Instagram font generator"}</SectionHeading>
        <Prose><p>{"This page needs no special keyboard. The swap happens as you type, on Android, iPhone or desktop."}</p></Prose>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2">
          <li key={0} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]">
            <span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">1</span>
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">1</span>
            <p className="relative text-[15px] leading-relaxed text-text-secondary">{"Type a name, bio line or caption hook into the input box."}</p>
          </li>
          <li key={1} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]">
            <span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">2</span>
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">2</span>
            <p className="relative text-[15px] leading-relaxed text-text-secondary">{"Choose a group, or enable Safe-only when the line must render everywhere."}</p>
          </li>
          <li key={2} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]">
            <span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">3</span>
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">3</span>
            <p className="relative text-[15px] leading-relaxed text-text-secondary">{"Tap Copy on the style you like, then paste it into Instagram."}</p>
          </li>
          <li key={3} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]">
            <span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">4</span>
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">4</span>
            <p className="relative text-[15px] leading-relaxed text-text-secondary">{"Check the result on your profile, and on a second phone if the line matters."}</p>
          </li>
        </ol>
        <Prose><p>{"Styled text needs no phone-settings change. The output is plain characters, so your account and app font stay untouched."}</p></Prose>
        <Prose><p>{"Finish your wording first, then style it, because later edits come out as plain letters beside styled ones. Keep a plain copy of your bio in your notes for quick restyling. This habit saves rebuilding a line from scratch."}</p></Prose>
        <Prose><p>{"Decorate adds one of 31 frames, from hearts to corner brackets. Customize offers symbols, mixed styles for selected words, digit styles and case controls."}</p></Prose>
      </Section>
      <Section id="styles-you-can-make">
        <SectionHeading icon={WholeWord}>{"Styles you can make for Instagram"}</SectionHeading>
        <Prose><p>{"The 144 instagram fonts here range from quiet small caps to framed lines. Longer bio lines read best in bold, small caps or spaced aesthetic styles."}</p></Prose>
        <StyledTable caption="Styles you can make for Instagram table" head={["Family", "Example", "Best for"]}>
          <tr className={rowClass}><td className={firstCellClass}>{"Script"}</td><td className={cellClass}>{"𝒮𝒸𝓇𝒾𝓅𝓉 𝓁𝑒𝓉𝓉𝑒𝓇𝓈"}</td><td className={cellClass}>{"Names, soft bio lines"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Bold"}</td><td className={cellClass}>{"𝐁𝐨𝐥𝐝 𝐥𝐞𝐭𝐭𝐞𝐫𝐬"}</td><td className={cellClass}>{"Headings, attitude lines"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Italic"}</td><td className={cellClass}>{"𝐼𝑡𝑎𝑙𝑖𝑐 𝑙𝑒𝑡𝑡𝑒𝑟𝑠"}</td><td className={cellClass}>{"Quotes, gentle emphasis"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Gothic"}</td><td className={cellClass}>{"𝔊𝔬𝔱𝔥𝔦𝔠 𝔩𝔢𝔱𝔱𝔢𝔯𝔰"}</td><td className={cellClass}>{"Dark aesthetic profiles"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Bubble"}</td><td className={cellClass}>{"Ⓑⓤⓑⓑⓛⓔ ⓛⓔⓣⓣⓔⓡⓢ"}</td><td className={cellClass}>{"Cute names, highlight covers"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Small Caps"}</td><td className={cellClass}>{"ꜱᴍᴀʟʟ ᴄᴀᴘꜱ"}</td><td className={cellClass}>{"Minimal bios, labels"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Monospace"}</td><td className={cellClass}>{"𝙼𝚘𝚗𝚘𝚜𝚙𝚊𝚌𝚎"}</td><td className={cellClass}>{"Creator and tech profiles"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Double-Struck"}</td><td className={cellClass}>{"𝔻𝕠𝕦𝕓𝕝𝕖 𝕝𝕖𝕥𝕥𝕖𝕣𝕤"}</td><td className={cellClass}>{"Outline headings"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Tiny"}</td><td className={cellClass}>{"ˢᵘᵖᵉʳˢᶜʳⁱᵖᵗ"}</td><td className={cellClass}>{"Small second lines"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Decorated"}</td><td className={cellClass}>{"★彡[ꜰʀᴀᴍᴇᴅ]彡★"}</td><td className={cellClass}>{"Caption hooks, announcements"}</td></tr>
        </StyledTable>
        <Prose><p>{"Script and gothic are usually the first looks people try.  Readability should still win for anything important, because an unreadable name cannot be searched or remembered."}</p></Prose>
        <Prose><p>{"Risky styles carry a warning badge. Squared, negative circled, regional indicator, zalgo and combining underline or strikethrough styles can collapse into boxes on older phones."}</p></Prose>
      </Section>
      <Section id="instagram-letters-alphabet" tinted>
        <SectionHeading icon={CaseSensitive}>{"Instagram letters, alphabet and numbers"}</SectionHeading>
        <Prose><p>{"Styled instagram letters come from several Unicode sets, and none covers everything. Bold is most complete; script and italic have gaps other blocks fill, so a few letters look different."}</p></Prose>
        <StyledTable caption="Instagram letters, alphabet and numbers table" head={["Set", "Characters"]}>
          <tr className={rowClass}><td className={firstCellClass}>{"Bold capitals"}</td><td className={cellClass}>{"𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Bold small letters"}</td><td className={cellClass}>{"𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Bold digits"}</td><td className={cellClass}>{"𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗𝟎"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Script capitals"}</td><td className={cellClass}>{"𝒜ℬ𝒞𝒟ℰℱ𝒢ℋℐ𝒥𝒦ℒℳ𝒩𝒪𝒫𝒬ℛ𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Small caps"}</td><td className={cellClass}>{"ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ"}</td></tr>
        </StyledTable>
        <Prose><p>{"Script capitals such as ℬ, ℰ and ℋ are older letterlike symbols. Italic small h is ℎ, borrowed from physics notation. Small caps has no true x, so x stays plain, and this tool writes q as ǫ, a look-alike substitute, because the true small capital ꞯ is missing from many phone fonts."}</p></Prose>
        <Prose><p>{"Digits exist mainly in bold, double-struck, monospace and fullwidth sets. Script, italic and small caps keep ordinary digits, though Customize can force bold or double-struck digits. Accented letters and non-Latin scripts such as Urdu or Hindi have no styled partners and stay plain."}</p></Prose>
      </Section>
      <Section id="where-it-works">
        <SectionHeading icon={LayoutGrid}>{"Where styled text works on Instagram"}</SectionHeading>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="order-1 min-w-0 space-y-4">
            <Prose><p>{"Almost every field accepts styled characters. The username is the exception, and hashtags and mentions work only in plain text, as of December 2026."}</p></Prose>
          </div>
          <InstagramImage testId="instagram-image-caption" src="/images/instagram/instagram-caption-styled-post.webp" alt="Cute caption ideas lettering beside a phone post with a styled soft heart, big dreams caption, in burgundy and pink" />
        </div>
        <StyledTable caption="Where styled text works on Instagram table" head={["Field", "Allowed?", "Note"]}>
          <tr className={rowClass}><td className={firstCellClass}>{"Bio"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{`${platformLimit("instagramBio")} character limit, styled letters may count double`}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Name field"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Keep a plain, searchable version of your name"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Username"}</td><td className={cellClass}>{"No"}</td><td className={cellClass}>{"Letters, numbers, periods and underscores only"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Captions"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Keep hashtags and @mentions plain"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Comments"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Long styled comments are hard to read"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Stories and Reels text"}</td><td className={cellClass}>{"Yes, by paste"}</td><td className={cellClass}>{"Built-in text styles are usually cleaner"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Direct messages"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"The other phone decides how it renders"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Notes"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Very short field, one styled line is enough"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Highlight names"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Short labels only, test the width"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Hashtags"}</td><td className={cellClass}>{"No"}</td><td className={cellClass}>{"A styled hashtag is not a working hashtag"}</td></tr>
        </StyledTable>
        <Prose><p>{"Symbols can sit beside styled words as decoration, never as information. The "} <Link href="https://www.lingojam.online/fancy-symbols" className={inlineLink}>{"fancy symbols collection"}</Link> {" gathers hearts, stars and dividers. One or two per line is plenty, since each spends character budget."}</p></Prose>
      </Section>
      <Section id="character-limits" tinted>
        <SectionHeading icon={Ruler}>{"Character limits and how styled letters count"}</SectionHeading>
        <Prose><p>{"Styled text feels free until a short field runs out. The 150 character bio limit is official in "} <a href="https://help.instagram.com/728994388226960/computer-help?cms_platform=www" target="_blank" rel="noopener noreferrer" className={inlineLink}>{"Instagram's Help Centre"}</a> {". Other limits are reported by testing, not published, so check in the app."}</p></Prose>
        <StyledTable caption="Character limits and how styled letters count table" head={["Field", "Limit", "Status as of December 2026"]}>
          <tr className={rowClass}><td className={firstCellClass}>{"Bio"}</td><td className={cellClass}>{`${platformLimit("instagramBio")} characters`}</td><td className={cellClass}>{"Official, Instagram Help Centre"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Name"}</td><td className={cellClass}>{`${platformLimit("instagramName")} characters`}</td><td className={cellClass}>{"Reported by testing, not published; older guides say 64"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Username"}</td><td className={cellClass}>{`${platformLimit("instagramUsername")} characters`}</td><td className={cellClass}>{"Reported and form-tested, not published"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Caption"}</td><td className={cellClass}>{"2,200 characters"}</td><td className={cellClass}>{"Meta developer documentation"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Caption preview"}</td><td className={cellClass}>{"About 125 characters"}</td><td className={cellClass}>{"Observed before the \"more\" cut, not official"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Hashtags"}</td><td className={cellClass}>{"5 per post advised"}</td><td className={cellClass}>{"Reported since December 2025; Meta API docs still say 30"}</td></tr>
        </StyledTable>
        <Prose><p>{"Counting is the hidden trap. Many styled letters live beyond U+FFFF, meaning systems store each as two UTF-16 units, and combining marks add one more. Whether Instagram's counter charges double is not officially published, and tools disagree, so leave headroom and trust the in-app counter."}</p></Prose>
        <Prose><p>{"Small caps and fullwidth usually cost one unit each, stretching a tight bio further than script. Hashtags need caution too: December 2026 sources report five per post, while Meta developer pages still say thirty, so five plain hashtags is safer."}</p></Prose>
      </Section>
      <Section id="name-vs-username">
        <SectionHeading icon={AtSign}>{"Name field versus username"}</SectionHeading>
        <Prose><p>{"Only one of your two name fields can be styled. The Name field accepts styled characters freely. The username @handle accepts only plain letters, numbers, periods and underscores, never a period at the start, end or doubled."}</p></Prose>
        <Prose><p>{"So styled text belongs in the bio and Name field, never the handle. The username stays a plain, typeable address."}</p></Prose>
        <Prose><p>{"Search matches usernames, profile names, bios, captions and hashtags in ordinary spelling. A fully styled Name field can hide you, so keep part of it plain. A styled first line for mood above plain keywords for discovery works well, and the "} <Link href="https://www.lingojam.online/bio-builder" className={inlineLink}>{"Instagram bio builder"}</Link> {" helps assemble that shape."}</p></Prose>
        <Prose><p>{"VoiceOver and TalkBack can read styled letters as Unicode names, spell them, or pass over them. Keep contact details, prices and instructions plain."}</p></Prose>
        <Prose><p>{"A shop profile shows the pattern clearly. Put the shop name in script, then write the city, opening hours and ordering details in ordinary letters underneath. A photographer can style a tagline while leaving the booking email and location searchable. The decoration sets the mood, and the plain lines do the work of being found, read aloud and acted on."}</p></Prose>
      </Section>
      <Section id="stories-reels-captions" tinted>
        <SectionHeading icon={Clapperboard}>{"Stories, Reels and captions"}</SectionHeading>
        <Prose><p>{"Stories and Reels include built-in text styles, which usually beat pasted letters inside video. Built-in text stays crisp and never turns into boxes. Paste styled text only for a look the app lacks."}</p></Prose>
        <Prose><p>{"Captions have no formatting controls, so styled text makes the first line stand out. Put the hook first, within roughly 125 characters before the \"more\" cut. Caption line breaks sometimes collapse; an invisible U+2800 separator on the blank line can hold the gap, but preview the published post."}</p></Prose>
        <Prose><p>{"For graphics, the 24 Image Fonts turn words into PNG or SVG artwork set in a real typeface, such as Great Vibes or Pacifico. Pictures cannot be searched, so bios and captions belong in copy and paste styles."}</p></Prose>
        <Prose><p>{"Typing "} <code className={codeClass}>{"*text*"}</code> {" or "} <code className={codeClass}>{"_text_"}</code> {" does not bold or italicise a caption; the marks simply appear. Styled Unicode letters are the workaround."}</p></Prose>
        <Prose><p>{"A caption structure that holds up is a styled hook, plain detail, then plain hashtags. The hook earns the tap on \"more\", the middle carries prices, dates or instructions in readable text, and the hashtags stay clickable. Styling every line flattens the contrast, slows reading and wastes characters that could carry useful information."}</p></Prose>
      </Section>
      <Section id="styled-vs-real-font">
        <SectionHeading icon={Palette}>{"Styled letters versus a real font"}</SectionHeading>
        <Prose><p>{"The interface typeface is a separate question, with three layers, starting with Instagram Sans, the proprietary brand typeface reported in 2022 that you cannot download."}</p></Prose>
        <Prose><p>{"Interface text mostly uses your phone's system font, SF Pro on iOS and Roboto on Android. Stories and Reels add built-in text styles that change over time. No generator can change any of those layers."}</p></Prose>
        <StyledTable caption="Styled letters versus a real font table" head={["Point", "Pasted styles", "Installed typeface", "Image Fonts here"]}>
          <tr className={rowClass}><td className={firstCellClass}>{"Form"}</td><td className={cellClass}>{"Characters"}</td><td className={cellClass}>{"A device font file"}</td><td className={cellClass}>{"PNG or SVG artwork"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Works in a bio"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"No"}</td><td className={cellClass}>{"No, pictures do not fit text fields"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Works in graphics"}</td><td className={cellClass}>{"No"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Yes"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Searchable"}</td><td className={cellClass}>{"Poorly"}</td><td className={cellClass}>{"Yes, in documents"}</td><td className={cellClass}>{"No"}</td></tr>
          <tr className={rowClass}><td className={firstCellClass}>{"Read by screen readers"}</td><td className={cellClass}>{"Unreliably"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"No"}</td></tr>
        </StyledTable>
        <Prose><p>{"A real font wins where you control the canvas, such as posters and edited video; Edits even imports fonts for Reels. For bios and captions, characters are the only route, and broader mixes sit in the "} <Link href="https://www.lingojam.online/fancy-text-generator" className={inlineLink}>{"fancy text generator"}</Link> {"."}</p></Prose>
      </Section>
      <Section id="common-problems" tinted>
        <SectionHeading icon={Wrench}>{"Common problems with styled Instagram text"}</SectionHeading>
        <SubHeading>{"Why do boxes replace my styled letters?"}</SubHeading>
        <Prose><p>{"The reader's phone lacks those characters, so it draws a box. Older Android phones and combining marks are the usual cause; switch to Safe-only."}</p></Prose>
        <SubHeading>{"Why does search miss my profile?"}</SubHeading>
        <Prose><p>{"Search expects plain spelling, while styled glyphs are separate code points. Keep your real name or main keyword plain somewhere on the profile."}</p></Prose>
        <SubHeading>{"Why was my username rejected?"}</SubHeading>
        <Prose><p>{`Handles allow plain letters, numbers, periods and underscores, to a reported ${platformLimit("instagramUsername")} characters. Style the Name field instead and keep the handle typeable.`}</p></Prose>
        <SubHeading>{"Why did my caption line breaks disappear?"}</SubHeading>
        <Prose><p>{"Instagram sometimes strips empty caption lines. An invisible separator can hold the gap, without guarantee; a symbol divider survives more reliably."}</p></Prose>
        <SubHeading>{"Can I make my bio text blue or coloured?"}</SubHeading>
        <Prose><p>{"No, because Unicode characters carry shape, not colour. Colour belongs in graphics, where Image Fonts gives full control."}</p></Prose>
        <SubHeading>{"Why does my bio not fit even though it looks short?"}</SubHeading>
        <Prose><p>{"Styled letters can count double, and frames and symbols spend characters too. Trim words, drop the frame, or use small caps."}</p></Prose>
      </Section>
      <Section id="generator-vs-keyboard">
        <SectionHeading icon={Keyboard}>{"Generator, keyboard app or built-in styles?"}</SectionHeading>
        <Prose><p>{"Keyboard apps promise styled typing inside every app, but they replace your system keyboard and can see everything you type. Privacy is the deciding point, because that access can cover banking and work messages too. A generator page asks for no keyboard permission, because you copy only the finished line."}</p></Prose>
        <Prose><p>{"Built-in Story and Reel text sits at the other extreme, with no copying at all. It is the right choice inside video, while a generator covers bios, names and captions where the app offers nothing. Choosing by field, rather than by habit, keeps each line clean."}</p></Prose>
      </Section>
      <Section id="tips" tinted>
        <SectionHeading icon={Lightbulb}>{"Tips for using styled text well"}</SectionHeading>
        <Prose><p>{"Restraint keeps profiles readable, findable and safe on older phones."}</p></Prose>
        <ul className="mt-6 space-y-3">
          <li key={0} className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"><Check className="h-3.5 w-3.5" /></span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">{"Style one line for mood; keep names, keywords and contacts plain."}</span>
          </li>
          <li key={1} className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"><Check className="h-3.5 w-3.5" /></span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">{"Use Safe-only styles for anything customers must read."}</span>
          </li>
          <li key={2} className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"><Check className="h-3.5 w-3.5" /></span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">{"Keep hashtags, @mentions and links plain so they work."}</span>
          </li>
          <li key={3} className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"><Check className="h-3.5 w-3.5" /></span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">{"Test on a second phone, ideally an older Android."}</span>
          </li>
          <li key={4} className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#800F3A] text-white"><Check className="h-3.5 w-3.5" /></span>
            <span className="text-[15px] leading-relaxed text-text-secondary sm:text-base">{"Save your plain bio text for quick restyling."}</span>
          </li>
        </ul>
        <Prose><p>{"Proofread before styling, because fixing a typo means regenerating the line. The instagram fonts copy and paste routine works best last."}</p></Prose>
      </Section>
      <Section id="faq">
        <SectionHeading icon={MessageCircle}>{"Frequently asked questions"}</SectionHeading>
        <HomeFaqAccordion items={INSTAGRAM_FAQ_ITEMS} />
      </Section>
    </div>
  );
}
