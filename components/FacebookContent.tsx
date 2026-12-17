import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { AtSign, BookOpen, Code, Image as ImageIcon, Layers, LayoutGrid, Lightbulb, MessageCircle, Sparkles, Star, ThumbsUp, Type, WholeWord, Wrench } from "lucide-react";
import { HomeFaqAccordion, type HomeFaqItem } from "./HomeFaqAccordion";
import { withTableDataLabels } from "./contentTableLabels";

/** Facebook Fonts content, implemented 17 Dec 2026 from approved article md. */
export const FACEBOOK_FAQ_ITEMS: readonly HomeFaqItem[] = [
  { question: "How to change font on facebook?", answer: "Generate a style above, copy it, and paste it into a post, comment, intro or group name. No option retypes the whole interface for other people." },
  { question: "How to bold on facebook?", answer: "Paste Unicode bold letters such as 𝐁𝐨𝐥𝐝 into the post. Facebook posts have no bold button, and asterisks remain visible." },
  { question: "How to bold text in facebook?", answer: "Open the bold group, copy a card, and paste it as the headline. Keep the rest of the post plain for readability." },
  { question: "How to change a font on facebook?", answer: "Pick the field first, then the style: intro bios and group names accept decoration, while profile names and usernames should stay plain. Paste, preview, then save." },
  { question: "How to change font for facebook?", answer: "A font changer for facebook only changes the characters you paste, never the app itself. Choose a style here and paste it wherever typing is accepted." },
  { question: "How to change font in facebook?", answer: "The steps are the same on phone and computer: type, choose, copy, paste. Check the result on mobile, where most readers will see it." },
  { question: "Can I use a facebook name style in my profile name?", answer: "It is risky, because name standards ban symbols and unusual characters and changes are limited to once every 60 days. Put the style in your intro or nickname instead." },
  { question: "How long can a Facebook bio be?", answer: "The intro bio holds about 101 characters as reported by many guides, and styled letters may count double. Count both ways before saving." },
  { question: "Do these styles work in Messenger?", answer: "Yes, pasted styles work in Messenger messages, and some chats also support native codes like *bold*. Rendering can differ between mobile and desktop." },
  { question: "Is a facebook font generator safe to use?", answer: "A generator should never ask for your Facebook password or login. This page runs in your browser and the result is plain text you paste yourself." },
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
<SectionHeading icon={ThumbsUp}>{"Facebook Fonts"}</SectionHeading>
<div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10"><div className="order-1 min-w-0 space-y-4">
<Prose><p>{"Facebook fonts turn an ordinary post headline, intro line or group title into lettering people notice while scrolling. Here you will find 132 paste-ready alphabets, 24 picture typefaces, a coloured-background post maker and counters for tight fields."}</p></Prose>
<Prose><p><Link href="#tool" className={inlineLink}>{"Back to the generator"}</Link></p></Prose>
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
<Prose><p>{"Decorate frames and Customize symbols add stars, hearts, crowns, flowers and brackets around any style. A facebook writing gif search usually wants animated lettering, which pasted text cannot do; a picture font saved as PNG is the closest honest option."}</p></Prose>
<Prose><p>{"Ready-made post presets on this page build announcement, birthday, sale and question-hook lines from your own words. A sale preset keeps the offer styled and the price plain, and a question preset ends with a comment prompt that invites replies."}</p></Prose>
<Prose><p>{"Spanish searches such as letras para facebook ask for the same styles, and the alphabets here cover Latin letters with accents in most groups. Urdu, Hindi and Arabic scripts lack decorative Unicode alphabets, so emoji frames carry the styling, and the "} <Link href="https://lingojam.online/fancy-text-generator" className={inlineLink}>{"fancy text generator"}</Link> {" holds wider Latin alphabets."}</p></Prose>
<Prose><p>{"Event titles, Marketplace headings and group announcements follow the same rule: decorate the title, keep location, price and date plain, and let readers act without decoding anything. One typo is worth naming: facebook front is almost always a mistyped search for the font tools on this page. The generator above is the destination either way."}</p></Prose>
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
<Prose><p>{"Older devices may lack glyphs for mathematical or decorated alphabets, so missing letters appear as empty squares. Pick a Safe only style, then check the post on a second phone before sharing it widely."}</p></Prose>
<SubHeading>{"Why was my styled profile name rejected?"}</SubHeading>
<Prose><p>{"Name standards ban symbols and unusual characters, and styled letters are unusual characters to the checker. Move the decoration to your intro, nickname or group name and keep the profile name plain."}</p></Prose>
<SubHeading>{"Why did my bio run out of space so fast?"}</SubHeading>
<Prose><p>{"Styled letters can count double in field counters, so a 101 character intro may hold only about 50 styled letters. The dual counters here show both counts before you paste."}</p></Prose>
<SubHeading>{"Why does search not find my styled post?"}</SubHeading>
<Prose><p>{"Search indexes plain letters, while decorated characters carry different codepoints. Put the key words once in plain text in the post or caption so people can find it."}</p></Prose>
<SubHeading>{"Why do asterisks show in my post?"}</SubHeading>
<Prose><p>{"Personal posts have no Markdown formatting, so "} <code className={codeClass}>{"*bold*"}</code> {" stays literal. Paste Unicode bold letters instead, and save the codes for Messenger chats that support them."}</p></Prose>
<SubHeading>{"Why did the coloured background disappear?"}</SubHeading>
<Prose><p>{"The background option is for short text-only posts and drops when the text gets long or media is attached. Shorten the line, or download the big-text PNG from this page and post that image."}</p></Prose>
<Prose><p>{"Group admins get the most from a styled announcement title followed by plain rules, dates and links, because members scan quickly and moderators can still search the thread later. Page owners can rotate one styled headline style each week so regular readers recognise the series at a glance."}</p></Prose>
</Section>
<Section id="tips">
<SectionHeading icon={Lightbulb}>{"Tips for readable Facebook fonts"}</SectionHeading>
<Prose><p>{"Facebook fonts work best one line per post: style that line and let the rest stay plain. A styled hook with a plain body reads faster, searches better and survives screen readers, which may spell out symbol names or skip styled words entirely."}</p></Prose>
<Prose><p>{"Preview on your smallest phone screen, and stick to a single alphabet per post. Cross-posters can reuse them via the "} <Link href="https://lingojam.online/instagram-fonts" className={inlineLink}>{"instagram fonts"}</Link> {" page."}</p></Prose>
<Prose><p>{"For a business Page, keep the Page name plain and searchable, and spend the decoration on post headlines instead."}</p></Prose>
</Section>
<Section id="faq" tinted>
<SectionHeading icon={MessageCircle}>{"Common questions answered"}</SectionHeading>
<HomeFaqAccordion items={FACEBOOK_FAQ_ITEMS} />
</Section>
    </div>
  );
}
