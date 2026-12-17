import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { AtSign, Code, Image as ImageIcon, Layers, LayoutGrid, Lightbulb, MessageCircle, Sparkles, Star, Type, WholeWord, Wrench } from "lucide-react";
import { HomeFaqAccordion, type HomeFaqItem } from "./HomeFaqAccordion";
import { withTableDataLabels } from "./contentTableLabels";

/** WhatsApp Fonts content, implemented 17 Dec 2026 from approved article md. */
export const WHATSAPP_FAQ_ITEMS: readonly HomeFaqItem[] = [
  { question: "How to write superscript in whatsapp?", answer: "Copy superscript letters from the small styles here and paste them into the chat, because WhatsApp has no superscript button. For maths notes, write the base number plainly and raise only the exponent, such as x\u00b2, so the line stays readable." },
  { question: "How to write subscript in whatsapp?", answer: "Subscript works the same way, with lowered Unicode letters pasted after a plain base, such as H\u2082O. Only some letters and digits have subscript forms, so short formulas work better than whole subscript sentences." },
  { question: "How to type superscript in whatsapp?", answer: "There is nothing to type on the keyboard itself, since the raised characters come from Unicode rather than a formatting code. Generate the raised text here, copy it, and paste it where the message or status is being written." },
  { question: "How do I make bold letters in whatsapp?", answer: "Inside a chat, wrap words in asterisks like *hello* and WhatsApp renders bold letters in whatsapp messages instantly. For a name or group title, copy a bold alphabet card instead, because codes stay literal in those fields." },
  { question: "What is whatsapp bold text used for?", answer: "Whatsapp bold text highlights headings, prices, dates and the one line nobody should miss in a group announcement. Native asterisks are best in chats, while bold Unicode suits titles where codes do not render." },
  { question: "Can I change the font size instead of the style?", answer: "Font size is a setting on your own phone, under chat settings on Android or system text size on iPhone, and it changes nothing for other people. Styled characters travel inside the message, so every recipient sees the same shapes." },
  { question: "Is there an underline or blue text code?", answer: "No native underline or colour code exists in WhatsApp chats as of December 2026. Combining underline characters and blue emoji letters exist as Unicode tricks, but they break search and often render unevenly, so use them sparingly." },
  { question: "Which style is safest for a profile name?", answer: "Choose a Safe only alphabet, keep the name near 12 styled letters, and add at most one symbol pair. That combination fits the 25 character field and displays across nearly every handset." },
  { question: "Why do a few letters remain unstyled in a card?", answer: "Some alphabets lack a styled form for every letter, digit or punctuation mark, so those characters pass through unchanged. Script capitals and small caps are common gaps, and a different category usually fills the missing shape." },
  { question: "Is this generator free, and is my text stored?", answer: "The tool is free, needs no sign-up, and typed text is converted in the browser rather than sent to a server. Favourites and recent texts stay in local browser storage on your own device." },
  { question: "Is LingoJam Online part of WhatsApp or lingojam.com?", answer: "No. LingoJam Online runs separately at lingojam.online, with no link to WhatsApp, Meta or lingojam.com. WhatsApp belongs to its respective owner; this page simply prepares text for you to paste." },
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
function WhatsAppImage({ src, alt, testId }: { src: string; alt: string; testId: string }) {
  return (<figure className="order-2 w-full md:max-w-[340px] lg:max-w-[460px]"><Image data-testid={testId} src={src} alt={alt} width={1200} height={800} loading="lazy" sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 340px, 460px" className="aspect-[16/10] h-auto w-full rounded-3xl border border-border-subtle bg-white object-cover shadow-[var(--shadow-list)]" /></figure>);
}
function StyledTable({ caption, head, children }: { caption: string; head: readonly string[]; children: ReactNode }) {
  return (<div className="content-table-wrap mt-8 overflow-x-auto rounded-3xl border border-border-subtle bg-bg-card shadow-[var(--shadow-list)]"><table className="content-table w-full min-w-[640px] border-collapse text-left text-sm"><caption className="sr-only">{caption}</caption><thead><tr className="bg-[#800F3A] text-white">{head.map((h, i) => (<th key={`${h}-${i}`} scope="col" className="px-5 py-4 font-bold">{h}</th>))}</tr></thead><tbody>{withTableDataLabels(children, head)}</tbody></table></div>);
}
const rowClass = "border-t border-border-subtle transition-colors hover:bg-bg-subtle/70";
const cellClass = "px-5 py-4 align-top leading-relaxed text-text-secondary";
const firstCellClass = "px-5 py-4 align-top font-bold text-text-main";

export function WhatsAppContent() {
  return (
    <div data-testid="whatsapp-content">
<Section id="top">
<SectionHeading icon={MessageCircle}>{"WhatsApp Fonts"}</SectionHeading>
<div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10"><div className="order-1 min-w-0 space-y-4">
<Prose><p>{"A whatsapp font generator turns a profile name, About line, status or group title into lettering that stands out in a long chat list. Here you get 132 alphabets ready to copy, 24 picture fonts for status artwork, and a plain explanation of the formatting codes WhatsApp already understands."}</p></Prose>
<Prose><p><Link href="#tool" className={inlineLink}>{"Jump back to the tool"}</Link></p></Prose>
<div aria-hidden="true" className="grid grid-cols-3 gap-3 text-center">{["\u{1D420}\u{1D428}\u{1D428}\u{1D41D} \u{1D40C}\u{1D428}\u{1D42B}\u{1D427}\u{1D422}\u{1D427}\u{1D420}", "\u{1D4A2}\u{1D4AA}\u{1D4AA}\u{1D4B9} \u{1D4A8}\u{1D4AA}\u{1D4BB}\u{1D4A9}\u{1D4BE}\u{1D4A9}\u{1D4BC}", "\u24BC\u24DE\u24DE\u24D3 \u24DC\u24DE\u24E1\u24DD\u24D8\u24DD\u24D6"].map((x) => (<div key={x} className="flex min-h-16 items-center justify-center rounded-3xl border border-border-subtle bg-bg-card px-2 text-base font-bold text-brand-primary shadow-[var(--shadow-list)]">{x}</div>))}</div>
</div>
<WhatsAppImage testId="whatsapp-image-intro" src="/images/whatsapp/whatsapp-fonts-profile-nameplate.webp" alt="Smartphone chat profile beside letter speech bubbles with a WhatsApp Fonts Good Morning nameplate, in burgundy and pink" />
</div>
</Section>
<Section id="whatsapp-font-generator" tinted>
<SectionHeading icon={Sparkles}>{"WhatsApp Font Generator: Copy and Paste Stylish Text"}</SectionHeading>
<Prose><p>{"Enter a name, greeting or short line and each card redraws with the same words in a new alphabet. Bold, script, aesthetic, cute, gothic and decorated groups share the grid, and one-tap samples include "} <code className={codeClass}>{"Good Morning"}</code> {", "} <code className={codeClass}>{"Family Group"}</code> {" and "} <code className={codeClass}>{"Busy Right Now"}</code> {"."}</p></Prose>
<Prose><p>{"This whatsapp font generator also has recipes that set the words, decoration and category together for a profile name, About line, status text, group name, birthday wish or gothic name. Search, sort, category filters, Decorate frames and Customize symbols sit above the grid, so a plain line can gain hearts, stars or brackets before copying. Searches for a font generator for whatsapp, a whatsapp fonts generator, a whatsapp font style generator and lingojam fonts for whatsapp all describe this same copy and paste job, and a whatsapp stylish name is the most common result people take away."}</p></Prose>
</Section>
<Section id="what-is-it">
<SectionHeading icon={Type}>{"What is a WhatsApp font generator and how does it work?"}</SectionHeading>
<Prose><p>{"WhatsApp does not offer a font picker for names or messages, and there is no setting that changes the typeface other people see. A generator works around that by replacing each plain letter with a similar-looking Unicode symbol, so the result remains text and needs no install, keyboard app or account."}</p></Prose>
<Prose><p>{"Two different systems get mixed up under one label. Unicode styles travel anywhere text is accepted, including names and group titles, while built-in codes such as "} <code className={codeClass}>{"*bold*"}</code> {" only render inside chat messages and captions."}</p></Prose>
</Section>
<Section id="how-to-use" tinted>
<SectionHeading icon={Layers}>{"How to use this whatsapp font generator"}</SectionHeading>
<ol className="mt-8 grid gap-4 sm:grid-cols-2">
<li key={0} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"><span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">1</span><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">1</span><p className="relative text-[15px] leading-relaxed text-text-secondary">{"Type your name, About line, status words or group title into the box."}</p></li>
<li key={1} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"><span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">2</span><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">2</span><p className="relative text-[15px] leading-relaxed text-text-secondary">{"Choose a category, or open Decorate to add a frame and Customize to add symbols."}</p></li>
<li key={2} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"><span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">3</span><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">3</span><p className="relative text-[15px] leading-relaxed text-text-secondary">{"Tap copy on the card you like, or use Copy All to take several styles at once."}</p></li>
<li key={3} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"><span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">4</span><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">4</span><p className="relative text-[15px] leading-relaxed text-text-secondary">{"Paste into WhatsApp, check the preview, and send or save only when it reads clearly."}</p></li>
</ol>
<Prose><p>{"A whatsapp name font generator result belongs in the profile name field, while a longer greeting fits a chat or status better. Message the result to your own number as a trial, then judge it on the smallest screen you own."}</p></Prose>
<Prose><p>{"The same whatsapp font generator cards work as a stylish font generator for whatsapp greetings, festival wishes and announcement headings. Keep prices, dates, addresses and phone numbers in plain letters underneath, because styled digits are harder to search and copy correctly."}</p></Prose>
</Section>
<Section id="styles-you-can-make">
<SectionHeading icon={WholeWord}>{"WhatsApp font styles you can make"}</SectionHeading>
<Prose><p>{"The 132 styles split into six groups of 22, plus a Safe only filter with 12 plainer alphabets. Bold leads the grid because chat lists reward weight, and script follows for names and greetings that should feel personal."}</p></Prose>
<StyledTable caption="whatsapp table" head={["Category", "Styles", "Best for", "Example use"]}>
<tr className={rowClass}><td className={firstCellClass}>{"Bold"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"Group names, headings"}</td><td className={cellClass}>{"Family Group"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Script"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"Profile names, wishes"}</td><td className={cellClass}>{"Good Morning"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Aesthetic"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"About lines, status"}</td><td className={cellClass}>{"Available"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Cute"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"Nicknames, greetings"}</td><td className={cellClass}>{"Happy Birthday"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Gothic"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"Attitude names"}</td><td className={cellClass}>{"Dark Knight"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Decorated"}</td><td className={cellClass}>{"22"}</td><td className={cellClass}>{"Announcements, festivals"}</td><td className={cellClass}>{"Weekend Plan"}</td></tr>
</StyledTable>
<Prose><p>{"Bold text for whatsapp is the most searched look, and the first cards cover it several ways: serif bold, sans bold, spaced bold and caps, then framed versions with stars, crowns and hearts. Searches worded as text bold whatsapp, bold writing on whatsapp or bold text on whatsapp all point at this same row of cards."}</p></Prose>
<Prose><p>{"Italic sits inside the bold group here, which covers an italic font for whatsapp, an italic font on whatsapp and an italic font in whatsapp without a separate page. A whatsapp italic font generator search is really asking for those slanted alphabets, and they pair well with a short About line."}</p></Prose>
<Prose><p>{"Small lettering lives in the aesthetic and decorated groups, where whatsapp small text styles shrink a line without changing its meaning. For a dedicated tiny alphabet, the "} <Link href="https://lingojam.online/small-text-generator" className={inlineLink}>{"small text generator"}</Link> {" goes further than this page does."}</p></Prose>
</Section>
<Section id="formatting-codes" tinted>
<SectionHeading icon={Code}>{"Built-in WhatsApp formatting codes"}</SectionHeading>
<Prose><p>{"WhatsApp font generator copy and paste styles are only half the story, because chats already understand eight formatting codes as of December 2026. These codes keep the original letters, so search, translation and screen readers still work on the message."}</p></Prose>
<StyledTable caption="whatsapp table" head={["Effect", "Type this", "Notes"]}>
<tr className={rowClass}><td className={firstCellClass}>{"Bold"}</td><td className={cellClass}><code className={codeClass}>{"*text*"}</code></td><td className={cellClass}>{"Symbols must touch the words"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Italic"}</td><td className={cellClass}><code className={codeClass}>{"_text_"}</code></td><td className={cellClass}>{"Combine as "} <code className={codeClass}>{"*_text_*"}</code> {" for both"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Strikethrough"}</td><td className={cellClass}><code className={codeClass}>{"~text~"}</code></td><td className={cellClass}>{"One tilde on each side"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Monospace"}</td><td className={cellClass}><code className={codeClass}>{" "}</code> <code className={codeClass}>{"text"}</code> <code className={codeClass}>{" "}</code></td><td className={cellClass}>{"Three backticks, contents stay literal"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Inline code"}</td><td className={cellClass}><code className={codeClass}>{""}</code> <code className={codeClass}>{" "}</code> {"text"} <code className={codeClass}>{" "}</code> <code className={codeClass}>{""}</code></td><td className={cellClass}>{"One backtick, added in 2024"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Bulleted list"}</td><td className={cellClass}><code className={codeClass}>{"- text"}</code></td><td className={cellClass}>{"At the start of a line"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Numbered list"}</td><td className={cellClass}><code className={codeClass}>{"1. text"}</code></td><td className={cellClass}>{"At the start of a line"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Quote"}</td><td className={cellClass}><code className={codeClass}>{"> text"}</code></td><td className={cellClass}>{"At the start of a line"}</td></tr>
</StyledTable>
<Prose><p>{"The official "} <Link href="https://faq.whatsapp.com/539178204879377/" className={inlineLink}>{"WhatsApp formatting help"}</Link> {" lists the same syntax, and the list, quote and inline code options arrived in February 2024. There is no native underline and no coloured text code, whatever a forwarded message claims."}</p></Prose>
<Prose><p>{"Native codes do not render in a profile name, About line, status text or group name, where the symbols simply show. Those fields are exactly where Unicode whatsapp fancy text earns its place, while chats are better served by the codes above."}</p></Prose>
</Section>
<Section id="where-it-works">
<SectionHeading icon={LayoutGrid}>{"Where styled text works on WhatsApp"}</SectionHeading>
<div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10"><div className="order-1 min-w-0 space-y-4">
<Prose><p>{"Almost every text field accepts pasted Unicode, but each field has its own limit and audience. The table below uses official limits where WhatsApp publishes them, as of December 2026, and marks reported figures honestly."}</p></Prose>
</div>
<WhatsAppImage testId="whatsapp-image-status" src="/images/whatsapp/whatsapp-status-fonts-group.webp" alt="Smartphone group chat list with status rings beside chat bubbles and a Status Fonts Family Group nameplate, in burgundy and pink" />
</div>
<StyledTable caption="whatsapp table" head={["Field", "Limit", "Styled text", "Watch out"]}>
<tr className={rowClass}><td className={firstCellClass}>{"Profile name"}</td><td className={cellClass}>{"25 characters"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"People who saved you see their saved name"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"About"}</td><td className={cellClass}>{"Emoji plus 50 characters, timed"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Older builds still show a 139 character field"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Text status"}</td><td className={cellClass}>{"700 characters, reported"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Disappears after 24 hours"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Status caption"}</td><td className={cellClass}>{"1,024 characters, reported"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Caption editable for 15 minutes"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Group name"}</td><td className={cellClass}>{"100 characters"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Admins may control who can edit"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Group description"}</td><td className={cellClass}>{"2,048 characters"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Keep rules and links plain"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Community name"}</td><td className={cellClass}>{"100 characters"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Up to 100 groups plus Announcements"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Channel name"}</td><td className={cellClass}>{"Not published officially"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"One-way audience, up to 16 extra admins"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Chat message"}</td><td className={cellClass}>{"Long messages allowed"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Codes render here, Unicode also works"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Broadcast list"}</td><td className={cellClass}>{"256 contacts per list"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"Recipients must have saved your number"}</td></tr>
</StyledTable>
<Prose><p>{"A whatsapp style name fits the profile field when it stays short, and a stylish whatsapp name with two symbols usually fits more comfortably than a full sentence. Anyone who saved your number under their own label will keep seeing that label instead of your styled name. Business display names face review rules against emoji and symbols, and the new optional usernames rolling out gradually are plain handles, so styling belongs in the profile name rather than either of those fields."}</p></Prose>
</Section>
<Section id="name-rules" tinted>
<SectionHeading icon={AtSign}>{"Name, About and status rules"}</SectionHeading>
<Prose><p>{"Counting is where styled names surprise people, because many fancy letters are stored as two units instead of one. A 25 character profile field can therefore hold roughly 12 fully styled letters, even though the name looks short on screen."}</p></Prose>
<Prose><p>{"The name checker above includes a WhatsApp name option set to 25, so paste a finished style into the box and read the count before saving. Symbols, spaces and emoji add their own units, which is why framed names run out of room first."}</p></Prose>
<Prose><p>{"About changed recently: the current personal About is an emoji plus up to 50 characters that expires after a chosen duration, as of December 2026. The familiar 139 character About still appears on older builds and on business profiles, so two phones can honestly show different limits."}</p></Prose>
<Prose><p>{"Status text disappears after 24 hours, and a caption can be edited within 15 minutes of posting. Mentions in photo and video status are private and capped at five people, while text and voice status cannot mention anyone yet."}</p></Prose>
</Section>
<Section id="symbols-and-ideas">
<SectionHeading icon={Star}>{"Symbols, names and ready-made ideas"}</SectionHeading>
<Prose><p>{"Symbols do the decorating when an alphabet alone feels plain, and whatsapp symbols text styles add hearts, stars, flowers and dividers around ordinary words. The Customize panel groups those marks so a name can gain one symbol pair without a full frame."}</p></Prose>
<Prose><p>{"For symbols for whatsapp status, a short line with one divider reads better than a wall of marks on a small screen. Try a moon and star pair for night status, or a flower pair for a morning greeting, then stop before the words get crowded."}</p></Prose>
<Prose><p>{"Searches for a style name whatsapp, a whatsapp name stylish result or whatsapp stylish text usually want a name that still reads at a glance. One alphabet, one symbol pair and correct spelling beat three alphabets mixed together, especially for family groups."}</p></Prose>
<Prose><p>{"Superscript and subscript letters are part of this toolkit too, because superscript in whatsapp messages makes exponents and footnote-style notes visible. The small alphabets on this page cover casual use, and the FAQ below explains the exact typing method."}</p></Prose>
<Prose><p>{"Urdu, Hindi and Arabic letters have no styled Unicode alphabets, so those words stay unchanged inside a frame. Put the decoration around the line, keep the script itself plain, and the result still looks deliberate on every phone."}</p></Prose>
</Section>
<Section id="image-fonts" tinted>
<SectionHeading icon={ImageIcon}>{"Image fonts in this whatsapp font generator"}</SectionHeading>
<Prose><p>{"Under Image Fonts, actual typefaces become downloadable pictures, 24 in total, including Great Vibes, Dancing Script, Pacifico, Lobster, Cinzel, Bebas Neue and Luckiest Guy. Every design exports as PNG or SVG, with controls for colour, size and backdrop."}</p></Prose>
<Prose><p>{"Pictures suit status slides, greeting cards and group icons, where the words are part of the artwork. They cannot go into a profile name, About line or chat as editable text, so the copy and paste tab remains the right tool for fields. The "} <Link href="https://lingojam.online/fancy-text-generator" className={inlineLink}>{"fancy text generator"}</Link> {" holds the wider alphabet library behind these curated cards."}</p></Prose>
</Section>
<Section id="common-problems">
<SectionHeading icon={Wrench}>{"Common WhatsApp font problems"}</SectionHeading>
<SubHeading>{"Why do empty squares replace letters for some contacts?"}</SubHeading>
<Prose><p>{"Empty squares appear when a handset has no drawing for that character, most often on older Android builds and basic devices. Switch to the Safe only filter, remove frames, and test again with the plainest alphabet that still looks styled."}</p></Prose>
<SubHeading>{"Why will WhatsApp not save my profile name?"}</SubHeading>
<Prose><p>{"The styled version is probably over 25 counted units, even if it looks like 14 letters. Shorten the name, drop a symbol pair, or use a plainer alphabet where letters count once instead of twice."}</p></Prose>
<SubHeading>{"Why did my About limit change?"}</SubHeading>
<Prose><p>{"WhatsApp replaced the long About field with a timed emoji plus 50 character version on newer builds, as of December 2026. A friend on an older build may still see 139 characters, and business profiles keep their own About rules."}</p></Prose>
<SubHeading>{"Why do asterisks show instead of bold text?"}</SubHeading>
<Prose><p>{"The code only renders in chats and captions, not in names, About lines, status text or group titles. Inside a chat, check that the symbols touch the words with no space, like "} <code className={codeClass}>{"*this*"}</code> {" rather than "} <code className={codeClass}>{"* this *"}</code> {"."}</p></Prose>
<SubHeading>{"Why can nobody search for my styled message?"}</SubHeading>
<Prose><p>{"Chat search matches ordinary letters, and styled characters are different characters underneath. Put the keyword, price or date in plain text in the same message so the conversation stays findable months later."}</p></Prose>
<SubHeading>{"Why did my broadcast not reach everyone?"}</SubHeading>
<Prose><p>{"Broadcast recipients only receive the message when they have saved your number, and each list holds up to 256 contacts. People who never saved you will not see it, however the greeting itself is styled."}</p></Prose>
</Section>
<Section id="tips" tinted>
<SectionHeading icon={Lightbulb}>{"Tips for readable WhatsApp fonts"}</SectionHeading>
<Prose><p>{"Pick one alphabet per field and let symbols do the rest, because mixed alphabets slow reading in a chat list. Bold suits group names and headings, script suits names and wishes, and aesthetic spacing suits a short About line."}</p></Prose>
<Prose><p>{"The same Unicode text pastes into other apps, and the "} <Link href="https://lingojam.online/instagram-fonts" className={inlineLink}>{"instagram fonts"}</Link> {" page tunes styles for bios and captions instead."}</p></Prose>
<Prose><p>{"Screen readers often spell styled letters one by one or skip them, so never hide essential information inside decoration. A readable headline with a plain sentence under it respects every reader and still looks designed."}</p></Prose>
</Section>
<Section id="faq">
<SectionHeading icon={MessageCircle}>{"Frequently asked questions"}</SectionHeading>
<HomeFaqAccordion items={WHATSAPP_FAQ_ITEMS} />
</Section>
    </div>
  );
}
