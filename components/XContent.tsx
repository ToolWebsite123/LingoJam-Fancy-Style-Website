import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { AtSign, BookOpen, Code, Image as ImageIcon, Layers, LayoutGrid, Lightbulb, MessageCircle, Sparkles, Star, Type, WholeWord, Wrench } from "lucide-react";
import { HomeFaqAccordion, type HomeFaqItem } from "./HomeFaqAccordion";
import { withTableDataLabels } from "./contentTableLabels";

/** X / Twitter Fonts content, implemented 17 Dec 2026 from approved article md. */
export const X_FAQ_ITEMS: readonly HomeFaqItem[] = [
  { question: "What font is twitter using in the app?", answer: "Chirp has been the interface typeface since August 2021, although an unannounced XVF font was spotted on some x.com screens in December 2026. The rollout is unconfirmed, so the honest answer is Chirp, possibly changing." },
  { question: "What is the twitter font called?", answer: "The proprietary interface face is called Chirp, made with Grilli Type. It is not sold or licensed for public download, and the styled alphabets on this page are Unicode characters, not Chirp." },
  { question: "What is the font of twitter posts?", answer: "Posts render in the same interface face as the rest of the app, Chirp since 2021, at the size each reader chose in their own settings. A generator cannot change that; it can only swap the characters you paste." },
  { question: "What is the font on twitter for the logo?", answer: "The current X wordmark is a custom letterform rather than a downloadable typeface. Older bird-era branding used custom lettering too, so logo font downloads claiming to be official are lookalikes at best." },
  { question: "How long can a styled display name be?", answer: "The display name limit is 50 characters, and styled letters may count more than once inside it. Watch the counter in Edit profile while pasting, and shorten frames or symbols first if it overflows." },
  { question: "Will these styles fit inside my username?", answer: "No, the handle field refuses them outright. Move the decoration to the display name, where fonts for twitter profiles actually show." },
  { question: "Do twitter fonts work on mobile and desktop?", answer: "Yes, since the output is ordinary text for either platform. Rendering still differs by device, so a style perfect on desktop can show boxes on an older phone. Safe only cards travel best on old and new phones alike, which makes them the sensible default choice for a display name everywhere. For a wider alphabet choice beyond this page, the fancy text generator holds the full collection in one place." },
  { question: "Is a twitter font generator safe to use?", answer: "A generator that runs in the browser and never asks for your password is safe. This one needs no sign-in and no account access. Leave any font site that asks you to log in to X." },
  { question: "Will styled text hurt my reach?", answer: "No evidence was found that Unicode styles change ranking or risk account restriction. The real costs are readability, search matching and screen reader access, which is why decoration belongs on headlines, not whole posts." },
  { question: "Can Premium replace a font generator?", answer: "Partly, for posts, if the formatting controls reach your account and composer. Premium never formats a display name, bio or handle, so name and bio styling stays a Unicode job either way." },
  { question: "Is LingoJam Online part of X or lingojam.com?", answer: "No. LingoJam Online is an independent site at lingojam.online. It is not part of X, not affiliated with X, and not lingojam.com." },
];
function Section({ id, tinted = false, children }: { id: string; tinted?: boolean; children: ReactNode }) {
  return (<section id={id} className={`scroll-mt-24 ${tinted ? "bg-bg-subtle/60" : ""}`}><div className="home-reveal mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">{children}</div></section>);
}
function SectionHeading({ icon: Icon, children }: { icon: typeof MessageCircle; children: ReactNode }) {
  return (<div className="mb-8 flex items-start gap-4 sm:mb-10"><span aria-hidden="true" className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#800F3A] text-white shadow-[0_10px_20px_-8px_rgba(128,15,58,0.6)]"><Icon className="h-5 w-5" /></span><h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.015em] text-text-main sm:text-[32px]">{children}</h2></div>);
}
function SubHeading({ children }: { children: ReactNode }) { return <h3 className="mt-10 font-display text-lg font-bold text-text-main sm:text-xl">{children}</h3>; }
function Prose({ children }: { children: ReactNode }) { return <div className="mt-4 w-full space-y-4 text-[15px] leading-relaxed text-text-secondary sm:text-base">{children}</div>; }
const inlineLink = "font-semibold text-brand-primary underline decoration-brand-primary/40 underline-offset-4 transition-colors hover:decoration-brand-primary";
const codeClass = "rounded-md bg-bg-subtle px-1.5 py-0.5 font-mono text-[0.9em] font-semibold text-brand-primary";
function XImage({ src, alt, testId }: { src: string; alt: string; testId: string }) {
  return (<figure className="order-2 w-full md:max-w-[340px] lg:max-w-[460px]"><Image data-testid={testId} src={src} alt={alt} width={1200} height={800} loading="lazy" sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 340px, 460px" className="aspect-[16/10] h-auto w-full rounded-3xl border border-border-subtle bg-white object-cover shadow-[var(--shadow-list)]" /></figure>);
}
function StyledTable({ caption, head, children }: { caption: string; head: readonly string[]; children: ReactNode }) {
  return (<div className="content-table-wrap mt-8 overflow-x-auto rounded-3xl border border-border-subtle bg-bg-card shadow-[var(--shadow-list)]"><table className="content-table w-full min-w-[640px] border-collapse text-left text-sm"><caption className="sr-only">{caption}</caption><thead><tr className="bg-[#800F3A] text-white">{head.map((h, i) => (<th key={`${h}-${i}`} scope="col" className="px-5 py-4 font-bold">{h}</th>))}</tr></thead><tbody>{withTableDataLabels(children, head)}</tbody></table></div>);
}
const rowClass = "border-t border-border-subtle transition-colors hover:bg-bg-subtle/70";
const cellClass = "px-5 py-4 align-top leading-relaxed text-text-secondary";
const firstCellClass = "px-5 py-4 align-top font-bold text-text-main";

export function XContent() {
  return (
    <div data-testid="x-content">
<Section id="top">
<SectionHeading icon={AtSign}>{"X Fonts Generator"}</SectionHeading>
<div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10"><div className="order-1 min-w-0 space-y-4">
<Prose><p>{"Twitter fonts give a headline, display name or bio a look the plain composer cannot. Here are 132 alphabets, weighted counters, a thread splitter and 24 picture typefaces for posts, names and bios."}</p></Prose>
<Prose><p><Link href="#tool" className={inlineLink}>{"Jump back to the tool"}</Link></p></Prose>
</div>
<XImage testId="x-image-intro" src="/images/x/twitter-fonts-post-nameplate.webp" alt="Smartphone social post card beside letter bubbles with a Twitter Fonts Building in Public nameplate, in burgundy and pink" />
</div>
</Section>
<Section id="twitter-fonts-generator" tinted>
<SectionHeading icon={Sparkles}>{"Twitter Fonts: Copy and Paste Styles for Posts and Bios"}</SectionHeading>
<Prose><p>{"Enter a headline, name or bio line and the cards repaint it across alphabets. One tap loads samples like "} <code className={codeClass}>{"Building in Public"}</code> {" or "} <code className={codeClass}>{"Hot Take"}</code> {", and each recipe fixes the wording, frame and category together."}</p></Prose>
<Prose><p>{"No app, keyboard or account is involved: the output is plain text for any typing field. The toolbar carries search, sorting, category filters, Decorate and Customize. Searches for fonts on twitter, a twitter font or fonts in twitter usually mean this twitter copy and paste result."}</p></Prose>
</Section>
<Section id="what-are-they">
<SectionHeading icon={Type}>{"What are twitter fonts and how do they work?"}</SectionHeading>
<Prose><p>{"Posts, names and bios get no typeface menu on X. A twitter font changer exchanges plain letters for look-alike Unicode symbols, so "} <code className={codeClass}>{"Ship It"}</code> {" becomes "} <code className={codeClass}>{"𝐒𝐡𝐢𝐩 𝐈𝐭"}</code> {"."}</p></Prose>
<Prose><p>{"The catch hides in the method: styled letters are separate characters, not familiar letters wearing a new typeface. Hashtags, mentions and screen readers may miss the original word, so decorate the headline and keep links, handles and facts plain. A twitter fond search is usually a typo, and twitter text can mean styled words or the post itself."}</p></Prose>
</Section>
<Section id="how-to-use" tinted>
<SectionHeading icon={Layers}>{"How to use this twitter font generator"}</SectionHeading>
<ol className="mt-8 grid gap-4 sm:grid-cols-2">
<li key={1} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"><span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">1</span><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">1</span><p className="relative text-[15px] leading-relaxed text-text-secondary">{"Enter a headline, display name or bio line."}</p></li>
<li key={2} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"><span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">2</span><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">2</span><p className="relative text-[15px] leading-relaxed text-text-secondary">{"Choose a category, adding a frame in Decorate or symbols in Customize."}</p></li>
<li key={3} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"><span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">3</span><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">3</span><p className="relative text-[15px] leading-relaxed text-text-secondary">{"Read the weighted count, then copy one card or use Copy All."}</p></li>
<li key={4} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"><span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">4</span><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">4</span><p className="relative text-[15px] leading-relaxed text-text-secondary">{"Paste into X and preview before publishing."}</p></li>
</ol>
<Prose><p>{"Use a twitter fonts generator result for a short opening line, not a full post: styled paragraphs tire readers and cost double. The same twitter generator cards serve as a text generator twitter users reuse for replies, and change twitter font or twitter font change searches mean this job."}</p></Prose>
</Section>
<Section id="styles-you-can-make">
<SectionHeading icon={WholeWord}>{"Twitter font styles you can make"}</SectionHeading>
<Prose><p>{"Six groups of 22 alphabets fill the grid; Safe only narrows it to 12 plainer choices. Bold leads for timeline headlines, script follows for names and bios."}</p></Prose>
<StyledTable caption="twitter fonts table" head={["Category", "Styles", "Best for", "Example use"]}>
<tr className={rowClass}><td className={firstCellClass}>{"Bold"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"Post headlines, announcements"}</td><td className={cellClass}>{"We just shipped v2"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Script"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"Display names, soft bios"}</td><td className={cellClass}>{"Alex Builds"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Gothic"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"Dark names, attitude lines"}</td><td className={cellClass}>{"Dark Knight"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Aesthetic"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"Bio lines, minimal posts"}</td><td className={cellClass}>{"designer and developer"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Cute"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"Friendly names, replies"}</td><td className={cellClass}>{"hello cuties"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Decorated"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"Launches, framed hooks"}</td><td className={cellClass}>{"Thread: 5 Lessons"}</td></tr>
</StyledTable>
<Prose><p>{"Most searches ask for twitter bold text, so this group mixes serif, sans, italic, spaced and caps forms with star, crown and heart frames. Twitter text generator and twitter font style searches land here too. For heavier options, try the "} <Link href="https://lingojam.online/bold-font-generator" className={inlineLink}>{"bold font generator"}</Link> {"."}</p></Prose>
<Prose><p>{"Slanted twitter italics live inside the bold group. Italics on twitter suit a quoted line, gothic fits darker names, and a nickname twitter profile shows sits in the display name field."}</p></Prose>
<Prose><p>{"Choosing between groups is easier by job than by taste. Twitter fonts in bold sans suit announcements that must survive a fast scroll, script suits a personal name, and aesthetic spacing suits a bio that already carries plain keywords underneath. Decorated frames draw the eye once, then start competing with the words inside them, so save crowns and borders for launches, milestones and pinned posts rather than everyday replies."}</p></Prose>
</Section>
<Section id="where-it-works" tinted>
<SectionHeading icon={LayoutGrid}>{"Where styled text works on X"}</SectionHeading>
<div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10"><div className="order-1 min-w-0 space-y-4">
<Prose><p>{"Twitter fonts paste cleanly into posts, replies, display names, bios and quote posts. A twitter quote keeps the quoted original outside your own count, so style only your comment above it and leave the quoted words untouched."}</p></Prose>
</div>
<XImage testId="x-image-bio" src="/images/x/x-bio-fonts-profile.webp" alt="Smartphone profile bio card beside letter bubbles with a Bio Fonts designer and developer nameplate, in burgundy and pink" />
</div>
<StyledTable caption="twitter fonts table" head={["Field", "Limit", "Styled text", "Watch out for"]}>
<tr className={rowClass}><td className={firstCellClass}>{"Post"}</td><td className={cellClass}>{"280 weighted"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Styled letters usually count as 2"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Display name"}</td><td className={cellClass}>{"50 characters"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Checkmark review after a change"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Username"}</td><td className={cellClass}>{"5 to 15 characters"}</td><td className={cellClass}>{"No"}</td><td className={cellClass}>{"Letters, numbers, underscores only"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Bio"}</td><td className={cellClass}>{"160 characters"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Trust the Edit profile counter"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Reply"}</td><td className={cellClass}>{"280 weighted"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Keep mentions plain"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Quote post"}</td><td className={cellClass}>{"280 weighted"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Quoted post does not count"}</td></tr>
</StyledTable>
<Prose><p>{"The username is the hard wall: only letters, numbers and underscores, so fancy letters are rejected. A twitter name font belongs above the handle, in the display name."}</p></Prose>
<Prose><p>{"Hashtags, mentions and links break when styled, because X recognises plain characters. The panel here warns you, so style around them and paste those tokens plainly."}</p></Prose>
</Section>
<Section id="name-rules">
<SectionHeading icon={AtSign}>{"Name, username, bio and post limits"}</SectionHeading>
<Prose><p>{"A display name holds up to 50 characters, as of December 2026, and can be changed any time through Edit profile. Name fonts for twitter fit here, although how styled letters count inside the 50 is disputed, so trust the counter X shows while you type."}</p></Prose>
<Prose><p>{"A username runs from 5 to 15 characters. Changing it releases the old handle and changes your profile address; followers stay. Use the web route, since app support is inconsistent."}</p></Prose>
<Prose><p>{"The bio holds 160 characters, with the same counting dispute for styled letters. A fully styled bio can run out sooner than its visible length suggests."}</p></Prose>
<Prose><p>{"A standard post holds 280 weighted characters. Plain Latin letters count as 1, most styled letters, CJK characters and emoji count as 2, and a plain link counts as 23 however long it is. That means roughly 140 styled letters fill a whole post, which is why every card here shows its weighted count."}</p></Prose>
<Prose><p>{"Premium long posts are reported up to 25,000 characters as of December 2026, although one X Help page still says 4,000. Mentions only notify inside the first 280 characters."}</p></Prose>
<Prose><p>{"Changing a photo, display name or username temporarily removes the Premium checkmark until revalidation, described as several business days. Rename before a launch, not during one."}</p></Prose>
</Section>
<Section id="native-options" tinted>
<SectionHeading icon={Code}>{"Bold, italic and native X options"}</SectionHeading>
<Prose><p>{"The standard composer has no bold control, and asterisks print as asterisks. Hence the constant twitter bold text and twitter italics searches: standard accounts paste Unicode letters like "} <code className={codeClass}>{"𝐁𝐨𝐥𝐝"}</code> {"."}</p></Prose>
<Prose><p>{"Premium formatting is unsettled: November 2026 paid-account tests found bold and italic in the ordinary composer, while other guides say long posts and Articles only. Do not buy Premium expecting it everywhere."}</p></Prose>
<Prose><p>{"Articles are a separate editor with headings, bold, italic and lists for Premium and Premium+ as of December 2026; Basic is excluded and no official maximum length was found."}</p></Prose>
<Prose><p>{"Native formatting keeps letters plain for search and screen readers. Unicode swaps the characters, which is why it works in names and bios where native formatting never reaches. A font for twitter name field is therefore always a Unicode job, Premium or not. Font size settings change only your own screen, never what followers see."}</p></Prose>
</Section>
<Section id="twitter-own-font">
<SectionHeading icon={BookOpen}>{"What font does Twitter use?"}</SectionHeading>
<Prose><p>{"What font does twitter use is the other half of this search, and the answer changed over time. In August 2021 the apps and web moved to Chirp, a proprietary typeface made with Grilli Type and the first one the company owned outright."}</p></Prose>
<Prose><p>{"Before Chirp the interface mixed SF Pro, Roboto and Segoe UI or Helvetica variants, with Arial fallback. One old font for everyone is an oversimplification."}</p></Prose>
<Prose><p>{"In early December 2026 an unannounced XVF font was spotted on some x.com screens, while Chirp was still seen on others. What font does x use may differ per screen during a quiet rollout."}</p></Prose>
<Prose><p>{"Nobody can download Chirp publicly, and this page does not supply it. Font in twitter means the interface face; fonts for x means paste-ready styles. For a clean post image, Anton, Bebas Neue and Oswald below carry open licences."}</p></Prose>
</Section>
<Section id="symbols-and-ideas" tinted>
<SectionHeading icon={Star}>{"Symbols, ideas and ready-made lines"}</SectionHeading>
<Prose><p>{"The panel under the grid makes ready-made thread hooks, announcements, questions, quote frames, bio lines and name frames, each copying on its own."}</p></Prose>
<Prose><p>{"A twitter tweet creator search wants that starting point. The thread splitter cuts long text into numbered posts fitting the weighted limit, numbering included."}</p></Prose>
<Prose><p>{"Ascii twitter art collapses in a proportional typeface because columns stop lining up. Post it as an image with alt text, or keep one line. Spanish searches such as tweets para twitter, the joined twitterfonts and an x fonts search all point at this same generator."}</p></Prose>
</Section>
<Section id="image-fonts">
<SectionHeading icon={ImageIcon}>{"Image fonts, safety and tool features"}</SectionHeading>
<Prose><p>{"Image Fonts holds 24 display faces, including Black Ops One, Bungee, Anton, Bebas Neue, Oswald Bold, Metal Mania and Pirata One. Pick colour, size and backdrop, then download PNG or SVG for headers and post images."}</p></Prose>
<Prose><p>{"The live preview shows profile and post mocks, weighted counters for post, name and bio, and a username checker that flags problems before X rejects them. The generator runs in your browser and never asks for a password or account access; leave any font site that does. A twitter glitch style sits in the decorated set, although heavy marks show as boxes most often."}</p></Prose>
<Prose><p>{"A practical pattern is one styled element per surface. Twitter fonts can carry the display name while the bio stays plain, or headline the pinned post while replies stay ordinary. When name, bio and every post all shout in different alphabets, none of them reads as the brand, and returning visitors have to decode the profile before they recognise it. Consistency beats novelty here: pick one family, reuse it for a month, and let followers learn the shape of your name at a glance, in replies, quote posts and the following list alike, without pausing to decode it each time."}</p></Prose>
</Section>
<Section id="common-problems" tinted>
<SectionHeading icon={Wrench}>{"Common twitter font problems"}</SectionHeading>
<SubHeading>{"Why do certain styles render as boxes?"}</SubHeading>
<Prose><p>{"A box appears when a device lacks the glyph for a character. Decorated, gothic and glitch forms fail most; choose Safe only and test on another phone."}</p></Prose>
<SubHeading>{"Why was my styled username rejected?"}</SubHeading>
<Prose><p>{"Usernames accept only letters, numbers and underscores, from 5 to 15 characters. Styled letters count as symbols there, so the save fails however good the name looks. Put the styled version in the display name and keep the handle plain."}</p></Prose>
<SubHeading>{"Why did my post run out of space so fast?"}</SubHeading>
<Prose><p>{"Styled letters mostly weigh 2 toward 280, halving how much fits. Spaced forms add a real space between letters, so reserve styling for the headline."}</p></Prose>
<SubHeading>{"Why did my hashtag or mention stop working?"}</SubHeading>
<Prose><p>{"X recognises hashtags, mentions and links by their plain characters. Style the tag itself and it becomes decoration instead of a link, and a styled link also loses its flat count of 23. Keep those tokens plain and style the words around them."}</p></Prose>
<SubHeading>{"Why can search miss my styled words?"}</SubHeading>
<Prose><p>{"Results are mixed. A November 2026 test found a Unicode bold post through plain search, while small caps styles may not fold back to ordinary letters. Never rely on styled words for discovery; put the searchable term in plain text somewhere in the post."}</p></Prose>
<SubHeading>{"Why did my checkmark disappear after renaming?"}</SubHeading>
<Prose><p>{"Changing a display name, photo or username on a Premium account removes the checkmark until X revalidates the profile. The review is described as taking several business days, with no further changes allowed meanwhile. Rename early if a launch is coming."}</p></Prose>
</Section>
<Section id="tips">
<SectionHeading icon={Lightbulb}>{"Tips for readable twitter fonts"}</SectionHeading>
<ul className="mt-6 space-y-3">
<li className="flex gap-3 text-[15px] leading-relaxed text-text-secondary sm:text-base"><span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#800F3A]" /><span>{"Style one line per post, usually the first, and keep facts, prices and links plain."}</span></li>
<li className="flex gap-3 text-[15px] leading-relaxed text-text-secondary sm:text-base"><span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#800F3A]" /><span>{"Prefer bold sans for headlines; it survives small screens better than script or gothic."}</span></li>
<li className="flex gap-3 text-[15px] leading-relaxed text-text-secondary sm:text-base"><span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#800F3A]" /><span>{"Read the styled line aloud once; if you stumble, a screen reader will struggle more."}</span></li>
<li className="flex gap-3 text-[15px] leading-relaxed text-text-secondary sm:text-base"><span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#800F3A]" /><span>{"Keep the display name pronounceable, since people search for the name they remember. Matching "} <Link href="https://lingojam.online/instagram-fonts" className={inlineLink}>{"instagram fonts"}</Link> {" can carry the same look across profiles."}</span></li>
<li className="flex gap-3 text-[15px] leading-relaxed text-text-secondary sm:text-base"><span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#800F3A]" /><span>{"Check the weighted count on the card, not the visible letter count, before copying."}</span></li>
<li className="flex gap-3 text-[15px] leading-relaxed text-text-secondary sm:text-base"><span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#800F3A]" /><span>{"Test a new name style in a draft reply before committing it to your profile."}</span></li>
</ul>
<Prose><p>{"Screen reader tests in 2025 found fake bold skipped by some readers and spelled out by others, so important information belongs in plain text beside the decoration."}</p></Prose>
</Section>
<Section id="faq" tinted>
<SectionHeading icon={MessageCircle}>{"Frequently asked questions"}</SectionHeading>
<HomeFaqAccordion items={X_FAQ_ITEMS} />
</Section>
    </div>
  );
}
