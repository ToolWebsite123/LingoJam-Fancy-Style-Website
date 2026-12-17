import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { AtSign, BookOpen, Code, Image as ImageIcon, Layers, LayoutGrid, Lightbulb, MessageCircle, Sparkles, Star, ThumbsUp, Type, WholeWord, Wrench } from "lucide-react";
import { HomeFaqAccordion, type HomeFaqItem } from "./HomeFaqAccordion";
import { withTableDataLabels } from "./contentTableLabels";

/** Facebook Fonts content, implemented 17 Dec 2026 from approved article md. */
export const FACEBOOK_FAQ_ITEMS: readonly HomeFaqItem[] = [
  { question: "How to change font on facebook?", answer: "Copy a card above and paste it into a post, comment, intro or group title. No setting retypes your whole profile, so the pasted characters are the change." },
  { question: "How to bold on facebook?", answer: "Copy letters that are bold by construction, such as 𝐁𝐨𝐥𝐝. Personal posts have no bold button, and typed asterisks stay visible." },
  { question: "How to bold text in facebook?", answer: "Open the bold category, copy a card that stays readable small, and paste it as the first line with plain text underneath." },
  { question: "How to change a font on facebook?", answer: "Choose the destination first: intros and group names welcome decoration, profile names and usernames stay plain. Paste, preview on mobile, then save." },
  { question: "How to change font for facebook?", answer: "A font changer for facebook swaps pasted characters and never touches the app itself. Copy a style into any field that accepts typing." },
  { question: "How to change font in facebook?", answer: "Type, choose, copy, paste, on phone or computer. Judge the result on a phone, where nearly every reader will see it." },
  { question: "Can I use a facebook name style in my profile name?", answer: "Expect a refusal: name rules reject symbols, and changes are spaced 60 days apart. Use the intro or nickname instead." },
  { question: "How long can a Facebook bio be?", answer: "Guides report about 101 characters, with styled letters often counting double. Check both totals in the counters here before saving." },
  { question: "Do these styles work in Messenger?", answer: "Yes, pasted alphabets work in Messenger, and some chats accept codes such as *bold*. Rendering differs slightly between app and desktop." },
  { question: "Is a facebook font generator safe to use?", answer: "Safe tools ask only for your wording, never a password or login code. This page runs in your browser and hands you plain text." },
  { question: "Is LingoJam Online part of Facebook or lingojam.com?", answer: "No. LingoJam Online is an independent site, not part of Meta or Facebook, and not lingojam.com. Facebook is a trademark of Meta, and this tool is not affiliated with or endorsed by Meta." },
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
function FacebookImage({ src, alt, testId }: { src: string; alt: string; testId: string }) {
  return (<figure className="order-2 w-full md:max-w-[340px] lg:max-w-[460px]"><Image data-testid={testId} src={src} alt={alt} width={1200} height={800} loading="lazy" sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 340px, 460px" className="aspect-[16/10] h-auto w-full rounded-3xl border border-border-subtle bg-white object-cover shadow-[var(--shadow-list)]" /></figure>);
}
function StyledTable({ caption, head, children }: { caption: string; head: readonly string[]; children: ReactNode }) {
  return (<div className="content-table-wrap mt-8 overflow-x-auto rounded-3xl border border-border-subtle bg-bg-card shadow-[var(--shadow-list)]"><table className="content-table w-full min-w-[640px] border-collapse text-left text-sm"><caption className="sr-only">{caption}</caption><thead><tr className="bg-[#800F3A] text-white">{head.map((h, i) => (<th key={`${h}-${i}`} scope="col" className="px-5 py-4 font-bold">{h}</th>))}</tr></thead><tbody>{withTableDataLabels(children, head)}</tbody></table></div>);
}
const rowClass = "border-t border-border-subtle transition-colors hover:bg-bg-subtle/70";
const cellClass = "px-5 py-4 align-top leading-relaxed text-text-secondary";
const firstCellClass = "px-5 py-4 align-top font-bold text-text-main";

export function FacebookContent() {
  return (
    <div data-testid="facebook-content">
<Section id="top">
<SectionHeading icon={ThumbsUp}>{"Facebook Fonts Generator"}</SectionHeading>
<div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10"><div className="order-1 min-w-0 space-y-4">
<Prose><p>{"Facebook fonts turn an ordinary post headline, intro line or group title into lettering people notice while scrolling. Here you will find 132 paste-ready alphabets, 24 picture typefaces, a coloured-background post maker and counters for tight fields."}</p></Prose>
<Prose><p><Link href="#tool" className={inlineLink}>{"Jump back to the tool"}</Link></p></Prose>
</div>
<FacebookImage testId="facebook-image-intro" src="/images/facebook/facebook-fonts-post-nameplate.webp" alt="Smartphone social post card beside letter bubbles with a Facebook Fonts Big Announcement nameplate, in burgundy and pink" />
</div>
</Section>
<Section id="facebook-fonts-generator" tinted>
<SectionHeading icon={Sparkles}>{"Facebook Fonts: Copy and Paste Styles for Posts and Bios"}</SectionHeading>
<Prose><p>{"Type a headline, greeting or short bio and every card redraws with your words in a different alphabet. Samples such as "} <code className={codeClass}>{"Big Announcement"}</code> {", "} <code className={codeClass}>{"Happy Birthday"}</code> {" and "} <code className={codeClass}>{"Weekend Sale Live"}</code> {" load with one tap, while recipes preset wording, frame and category for announcements, birthdays, sales, group names, cute bios and gothic names."}</p></Prose>
<Prose><p>{"Facebook fonts made here ask for no app, keyboard or sign-in, since the output is ordinary text that pastes into any typing field. Search, sorting and category filters line the toolbar, with Decorate and Customize beside them for frames and symbols. People who search for fb fonts, a facebook stylish font or fonts for facebook are usually looking for exactly this facebook copy paste result."}</p></Prose>
</Section>
<Section id="what-are-they">
<SectionHeading icon={Type}>{"What are Facebook fonts and how do they work?"}</SectionHeading>
<Prose><p>{"Posts, comments and bios offer no typeface menu, and nothing in settings alters what readers see. A facebook font changer sidesteps that limit by exchanging ordinary letters for look-alike Unicode symbols, turning "} <code className={codeClass}>{"Sale"}</code> {" into "} <code className={codeClass}>{"𝐒𝐚𝐥𝐞"}</code> {" or "} <code className={codeClass}>{"𝓢𝓪𝓵𝓮"}</code> {"."}</p></Prose>
<Prose><p>{"Facebook fonts are a character swap, and that swap is also the catch. The styled letters are different characters, not the same letters in a new typeface, so search, hashtags and screen readers may not treat them as the original word. Keep decoration to the headline; contact details and prices remain plain."}</p></Prose>
<Prose><p>{"Two searches cause confusion here. A facebook site font or facebook lettertype search usually asks which typeface Facebook itself uses, while font online facebook and tex facebook searches usually want styled text to paste. Both answers are on this page: the interface font is explained below, and the generator above makes the paste-ready styles."}</p></Prose>
</Section>
<Section id="how-to-use" tinted>
<SectionHeading icon={Layers}>{"How to use this facebook font generator"}</SectionHeading>
<ol className="mt-8 grid gap-4 sm:grid-cols-2">
<li key={1} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"><span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">1</span><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">1</span><p className="relative text-[15px] leading-relaxed text-text-secondary">{"Type your post headline, bio line, Page name or group name into the box."}</p></li>
<li key={2} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"><span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">2</span><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">2</span><p className="relative text-[15px] leading-relaxed text-text-secondary">{"Pick a category, or open Decorate for a frame and Customize for extra symbols."}</p></li>
<li key={3} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"><span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">3</span><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">3</span><p className="relative text-[15px] leading-relaxed text-text-secondary">{"Copy a single card, or grab several alphabets together with Copy All."}</p></li>
<li key={4} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"><span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">4</span><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">4</span><p className="relative text-[15px] leading-relaxed text-text-secondary">{"Paste into Facebook, check the preview on your phone, and post only when it reads clearly."}</p></li>
</ol>
<Prose><p>{"A font maker for facebook result works best as a short opening line rather than a whole paragraph. Long styled paragraphs tire the eyes, break find-in-page, and can hide the one detail a reader needed. Style the first line, then write the rest normally."}</p></Prose>
<Prose><p>{"The same facebook text generator cards double as a facebook text style generator for event titles, birthday wishes and sale headings. A facebook text formatter search means the same job, and fonts generator for facebook is simply the words in a different order."}</p></Prose>
</Section>
<Section id="styles-you-can-make">
<SectionHeading icon={WholeWord}>{"Facebook font styles you can make"}</SectionHeading>
<Prose><p>{"The grid holds six sets of 22 alphabets, and Safe only filters down to 12 plainer options. Heavy bold cards come first for feed headlines, followed by script for warmer greetings."}</p></Prose>
<StyledTable caption="facebook table" head={["Category", "Styles", "Best for", "Example use"]}>
<tr className={rowClass}><td className={firstCellClass}>{"Bold"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"Post headlines, sale posts"}</td><td className={cellClass}>{"Weekend Sale Live"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Script"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"Birthday wishes, greetings"}</td><td className={cellClass}>{"Happy Birthday"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Aesthetic"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"Intro bios, soft posts"}</td><td className={cellClass}>{"soft heart, loud dreams"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Cute"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"Nicknames, friendly posts"}</td><td className={cellClass}>{"Good Morning Friends"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Gothic"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"Group names, attitude lines"}</td><td className={cellClass}>{"Dark Knight"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Decorated"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"Announcements, festivals"}</td><td className={cellClass}>{"Big Announcement"}</td></tr>
</StyledTable>
<Prose><p>{"Bold text for facebook draws the most searches, so this facebook bold text generator row offers serif, sans, italic, spaced and caps versions, plus star, crown and heart frames. Queries like bold text generator for facebook, bold facebook text and bolding text on facebook all land on these cards, where a bold facebook headline takes one copy."}</p></Prose>
<Prose><p>{"Slanted italic alphabets live inside the bold group, so no separate page is needed. Script and cursive styles suit a facebook name style shown in an intro or nickname area, while gothic styles fit group titles that want a darker mood."}</p></Prose>
</Section>
<Section id="where-it-works" tinted>
<SectionHeading icon={LayoutGrid}>{"Where styled text works on Facebook"}</SectionHeading>
<div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10"><div className="order-1 min-w-0 space-y-4">
<Prose><p>{"Facebook fonts paste cleanly into posts, comments, intro bios, Page descriptions, group names, event titles and Messenger messages. A facebook story text line also accepts pasted styles, although Stories already have their own native text styles and colours."}</p></Prose>
</div>
<FacebookImage testId="facebook-image-group" src="/images/facebook/facebook-group-fonts-list.webp" alt="Smartphone group list beside letter bubbles with a Group Fonts Weekend Sale Live nameplate, in burgundy and pink" />
</div>
<StyledTable caption="facebook table" head={["Field", "Styled text", "Watch out for"]}>
<tr className={rowClass}><td className={firstCellClass}>{"Post or comment"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Keep the searchable facts plain"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Intro bio"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"About 101 characters, styled letters may count double"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Page name"}</td><td className={cellClass}>{"Sometimes"}</td><td className={cellClass}>{"Must reflect the Page, no slogans or symbols overload"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Group name"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Reported 75 character limit"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Profile name"}</td><td className={cellClass}>{"Risky"}</td><td className={cellClass}>{"Name standards ban symbols and unusual characters"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Username"}</td><td className={cellClass}>{"No"}</td><td className={cellClass}>{"Letters, numbers and periods only"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Messenger"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Native codes also work in some chats"}</td></tr>
</StyledTable>
<Prose><p>{"A facebook profile name style text search is the dangerous one. Facebook name standards, as of December 2026, ask for the name you use in everyday life and ban symbols, numbers, unusual capitalization, repeated characters and titles. Styled letters count as unusual characters, so a decorated profile name can be refused at save time or flagged later."}</p></Prose>
<Prose><p>{"The safer home for a facebook stylish name maker result is the intro bio, a nickname under other names, or a Page or group title. Your profile name stays findable, and the decoration still shows where friends actually look."}</p></Prose>
</Section>
<Section id="name-rules">
<SectionHeading icon={AtSign}>{"Name, username, bio and Page rules"}</SectionHeading>
<Prose><p>{"A profile name can be changed once every 60 days through Accounts Center, so a rejected experiment is not a small mistake. Keep the everyday name plain, with normal capitalization and one language's characters."}</p></Prose>
<Prose><p>{"A username is stricter and simpler: at least five characters, using only letters, numbers and periods, with no fancy letters at all. Periods and capital letters do not make a username unique, so "} <code className={codeClass}>{"ali.khan"}</code> {" and "} <code className={codeClass}>{"AliKhan"}</code> {" collide."}</p></Prose>
<Prose><p>{"The intro bio under your name holds about 101 characters, a widely reported figure that Meta does not publish as an official number. Mathematical letters may register as two units, so counters here display visible characters beside UTF-16 units."}</p></Prose>
<Prose><p>{"Page names must accurately reflect the Page and avoid unnecessary punctuation, all-caps shouting, slogans and words like official. Page renames go through review lasting up to three days, followed by a seven-day lock, as of December 2026."}</p></Prose>
<Prose><p>{"Group names accept styled text and symbols more freely, with a reported 75 character limit and a reported 28-day wait between renames. Neither figure is published in the Help Center, so treat both as reported, not guaranteed."}</p></Prose>
</Section>
<Section id="native-options" tinted>
<SectionHeading icon={Code}>{"Bold, italic and native Facebook options"}</SectionHeading>
<Prose><p>{"There is no bold button in a personal post, comment or bio, and asterisks show literally instead of formatting the words. That missing button is why how to bold on facebook and how to bold text in facebook are searched so often: the honest answer is to paste Unicode bold letters like "} <code className={codeClass}>{"𝐁𝐨𝐥𝐝"}</code> {"."}</p></Prose>
<Prose><p>{"Short text-only posts can use a coloured background, which drops away when the text grows past roughly 130 characters or when media or a link is added. The big-text maker on this page recreates that look as a downloadable PNG with 12 backgrounds, for posts where the native option is missing or too plain."}</p></Prose>
<Prose><p>{"Stories have a native font selector with styles, colours and sizes, so facebook story text rarely needs a generator. Messenger is different again: codes such as "} <code className={codeClass}>{"*bold*"}</code> {", "} <code className={codeClass}>{"_italic_"}</code> {" and "} <code className={codeClass}>{"~strike~"}</code> {" format messages in some chats, although rendering differs between mobile and desktop."}</p></Prose>
<Prose><p>{"Facebook text formatting therefore has three layers. Native options cover Stories, coloured backgrounds and some Messenger chats, Unicode styles cover everything you can paste into, and the interface font itself cannot be changed by any generator."}</p></Prose>
</Section>
<Section id="facebook-own-font">
<SectionHeading icon={BookOpen}>{"What font does Facebook use?"}</SectionHeading>
<Prose><p>{"The feed uses your device's system font stack: SF Pro on iOS, Roboto on Android, and Segoe UI with Helvetica and Arial fallbacks on the web. That is why the same post looks slightly different on two phones."}</p></Prose>
<Prose><p>{"The logo wordmark began as a modified Klavika Bold, and the current wordmark is reported to use a proprietary design often called Facebook Sans. It is not a free download, and no generator here gives you that file."}</p></Prose>
<Prose><p>{"A facebook font style search sometimes means this brand question and sometimes means paste-ready styles. If you want a similar clean look for a post image, the picture fonts below include Bebas Neue, Anton and Oswald, which are free to use under their open licences."}</p></Prose>
</Section>
<Section id="symbols-and-ideas" tinted>
<SectionHeading icon={Star}>{"Symbols, ideas and ready-made lines"}</SectionHeading>
<Prose><p>{"Treat decoration as seasoning, not the meal. One crown over a birthday name draws the eye, while symbols on every word turn a message into a puzzle. Decorate frames and the Customize picker add that single accent, then stop."}</p></Prose>
<Prose><p>{"Three patterns cover most posts. Style an event name and leave date and venue plain underneath. Put script on a birthday name and write the message normally below. Decorate a product line only, since fancy digits make prices easy to misread."}</p></Prose>
<Prose><p>{"A facebook writing gif search points at moving letters, and pasted characters never move. Export a picture font as a PNG and animate that instead, or accept a still image with strong lettering."}</p></Prose>
<Prose><p>{"A letras para facebook search asks for these same Latin alphabets, and most groups keep accents such as á or ñ. Urdu, Hindi and Arabic have no decorative Unicode alphabets, so emoji frames carry the styling there. The "} <Link href="https://lingojam.online/fancy-text-generator" className={inlineLink}>{"fancy text generator"}</Link> {" carries a wider Latin set when an accent goes missing."}</p></Prose>
<Prose><p>{"Group titles and Marketplace headings are tapped while scanning a list, so a decorated title needs a plain location and date beside it. A facebook front search is usually one mistyped letter, and the tools above are the destination."}</p></Prose>
</Section>
<Section id="image-fonts">
<SectionHeading icon={ImageIcon}>{"Image fonts, safety and tool features"}</SectionHeading>
<Prose><p>{"Twenty-four display and script faces wait in the Image Fonts tab, among them Great Vibes, Dancing Script, Pacifico, Playfair Display, Cinzel, Bebas Neue, Anton, Oswald, Bangers and Luckiest Guy. Downloads come as PNG or SVG after choosing colour, size and backdrop."}</p></Prose>
<Prose><p>{"Artwork lettering fits cover photos, birthday greetings and sale posters, where wording forms part of the design. It cannot be searched, copied or read by screen readers, so repeat the important words in the caption as plain facebook text."}</p></Prose>
<Prose><p>{"The big-text background maker covers the square announcement format, while image fonts cover banners and greetings. Between them, most facebook text jobs that need real typography are handled without opening a design app."}</p></Prose>
</Section>
<Section id="common-problems" tinted>
<SectionHeading icon={Wrench}>{"Common Facebook font problems"}</SectionHeading>
<SubHeading>{"Why do some styles show as boxes on a phone?"}</SubHeading>
<Prose><p>{"That handset has no drawing for those letters, so it prints a hollow square instead. Mathematical alphabets fail most on older Android builds. Turn Safe only on and check a plainer card on a cheaper phone first."}</p></Prose>
<SubHeading>{"Why was my styled profile name rejected?"}</SubHeading>
<Prose><p>{"The checker reads styled letters as symbols, which the name rules refuse. Keep the profile name in ordinary letters and move the fancy version into the intro line, where nobody checks it."}</p></Prose>
<SubHeading>{"Why did my bio run out of space so fast?"}</SubHeading>
<Prose><p>{"Each decorated character can count as two units, so a 101 character intro may hold only about 50 styled letters. The counters here show both totals. Trim decoration before wording, since one frame can cost several letters."}</p></Prose>
<SubHeading>{"Why does search not find my styled post?"}</SubHeading>
<Prose><p>{"A mathematical 𝐒 is not the letter S to a search box, and styled hashtags fail the same way. Repeat the key words once in ordinary text and keep the decorated headline."}</p></Prose>
<SubHeading>{"Why do asterisks show in my post?"}</SubHeading>
<Prose><p>{"Personal posts ignore Markdown, so "} <code className={codeClass}>{"*bold*"}</code> {" publishes exactly as typed. Paste letters that are already bold in Unicode, and save asterisk codes for Messenger chats that honour them."}</p></Prose>
<SubHeading>{"Why did the coloured background disappear?"}</SubHeading>
<Prose><p>{"That backdrop belongs to short text-only posts and vanishes when wording grows or a photo joins. Cut the line to a headline, or share the big-text PNG from this page instead."}</p></Prose>
<Prose><p>{"Admins gain from one recognisable styled title above plain rules and dates: members spot the thread, and moderators can still search it later."}</p></Prose>
</Section>
<Section id="tips">
<SectionHeading icon={Lightbulb}>{"Tips for readable Facebook fonts"}</SectionHeading>
<Prose><p>{"Judge the preview at phone size, at arm's length. If the styled line needs a second look, that alphabet is too ornate for a feed, however pretty it looks enlarged."}</p></Prose>
<Prose><p>{"Give decoration one job per post. Facebook fonts earn their keep on the hook line, while prices, dates and instructions stay plain. That split protects accessibility, search and readability together, since assistive tools might read symbol labels aloud or pass over styled words."}</p></Prose>
<Prose><p>{"Business Pages should protect search first: a plain Page name customers can type beats a decorated one nobody finds. Reposting an announcement? Carry it across via the "} <Link href="https://lingojam.online/instagram-fonts" className={inlineLink}>{"instagram fonts"}</Link> {" page."}</p></Prose>
</Section>
<Section id="faq" tinted>
<SectionHeading icon={MessageCircle}>{"Frequently asked questions"}</SectionHeading>
<HomeFaqAccordion items={FACEBOOK_FAQ_ITEMS} />
</Section>
    </div>
  );
}
