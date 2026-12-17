import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { AtSign, Clapperboard, Image as ImageIcon, Layers, LayoutGrid, Lightbulb, MessageCircle, Sparkles, Star, Type, WholeWord, Wrench } from "lucide-react";
import { HomeFaqAccordion, type HomeFaqItem } from "./HomeFaqAccordion";
import { withTableDataLabels } from "./contentTableLabels";

/** TikTok Fonts content, implemented 17 Dec 2026 from approved article md. */
export const TIKTOK_FAQ_ITEMS: readonly HomeFaqItem[] = [
  { question: "How to change font on tiktok?", answer: "There is no font setting to change, so copy a styled nickname or bio line from this page and paste it into Edit profile. For words inside a video, use the editor Text tool and pick a built-in look." },
  { question: "Can i change my name on tiktok?", answer: "Yes, the nickname can change once every seven days and holds up to 30 characters. The username handle changes once every 30 days and only allows plain letters, numbers, underscores and periods." },
  { question: "What font is tiktok text?", answer: "Interface text uses TikTok Sans since 2023, replacing Proxima Nova. Pasted styles from a generator are Unicode characters, not that typeface, which is why they look different from app menus." },
  { question: "How to use fonts on tiktok username?", answer: "Styled characters cannot go in the @handle at all. Use them in the nickname shown above the handle, where symbols and decorated alphabets are accepted." },
  { question: "What are tiktok text fonts and tiktok font names here?", answer: "They are the 132 labelled styles on this page, from aesthetic spacing to gaming frames. Saving a style name lets you reuse the exact look across nickname, bio and comments." },
  { question: "Is a tiktok fonts generator free here?", answer: "Yes, copying styles and downloading image fonts costs nothing and needs no sign-up. Nothing connects to a TikTok account, so the paste step stays in your hands." },
  { question: "Which style is safest for a nickname?", answer: "Bold, italic, monospace and small caps render on the widest range of phones. Circled and glitch styles look striking but show boxes more often on older devices." },
  { question: "Can styled text go in hashtags?", answer: "It can be typed, but styled tags may not link or gather posts like plain tags. Keep hashtags and mentions plain and style only the words before them." },
  { question: "Why do some letters stay plain inside a style?", answer: "Some alphabets have no character for a letter, and accented letters usually pass through unchanged. Choosing a complete alphabet such as bold or monospace avoids mixed words." },
  { question: "Do styled names hurt search or reach?", answer: "A styled nickname alone can hide an account from plain spelling searches. One plain keyword line in the bio and plain hashtags keep the profile findable." },
  { question: "Is LingoJam Online part of TikTok or lingojam.com?", answer: "No. LingoJam Online is an independent tool site, not affiliated with TikTok and not lingojam.com. Styles here are Unicode text that you copy and paste yourself." },
];
function Section({ id, tinted = false, children }: { id: string; tinted?: boolean; children: ReactNode }) {
  return (<section id={id} className={`scroll-mt-24 ${tinted ? "bg-bg-subtle/60" : ""}`}><div className="home-reveal mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">{children}</div></section>);
}
function SectionHeading({ icon: Icon, children }: { icon: typeof Clapperboard; children: ReactNode }) {
  return (<div className="mb-8 flex items-start gap-4 sm:mb-10"><span aria-hidden="true" className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#800F3A] text-white shadow-[0_10px_20px_-8px_rgba(128,15,58,0.6)]"><Icon className="h-5 w-5" /></span><h2 className="font-display text-2xl leading-tight font-bold tracking-[-0.015em] text-text-main sm:text-[32px]">{children}</h2></div>);
}
function SubHeading({ children }: { children: ReactNode }) { return <h3 className="mt-10 font-display text-lg font-bold text-text-main sm:text-xl">{children}</h3>; }
function Prose({ children }: { children: ReactNode }) { return <div className="mt-4 w-full space-y-4 text-[15px] leading-relaxed text-text-secondary sm:text-base">{children}</div>; }
const inlineLink = "font-semibold text-brand-primary underline decoration-brand-primary/40 underline-offset-4 transition-colors hover:decoration-brand-primary";
const codeClass = "rounded-md bg-bg-subtle px-1.5 py-0.5 font-mono text-[0.9em] font-semibold text-brand-primary";
function TikTokImage({ src, alt, testId }: { src: string; alt: string; testId: string }) {
  return (<figure className="order-2 w-full md:max-w-[340px] lg:max-w-[460px]"><Image data-testid={testId} src={src} alt={alt} width={1200} height={800} loading="lazy" sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 340px, 460px" className="aspect-[16/10] h-auto w-full rounded-3xl border border-border-subtle bg-white object-cover shadow-[var(--shadow-list)]" /></figure>);
}
function StyledTable({ caption, head, children }: { caption: string; head: readonly string[]; children: ReactNode }) {
  return (<div className="content-table-wrap mt-8 overflow-x-auto rounded-3xl border border-border-subtle bg-bg-card shadow-[var(--shadow-list)]"><table className="content-table w-full min-w-[640px] border-collapse text-left text-sm"><caption className="sr-only">{caption}</caption><thead><tr className="bg-[#800F3A] text-white">{head.map((h, i) => (<th key={`${h}-${i}`} scope="col" className="px-5 py-4 font-bold">{h}</th>))}</tr></thead><tbody>{withTableDataLabels(children, head)}</tbody></table></div>);
}
const rowClass = "border-t border-border-subtle transition-colors hover:bg-bg-subtle/70";
const cellClass = "px-5 py-4 align-top leading-relaxed text-text-secondary";
const firstCellClass = "px-5 py-4 align-top font-bold text-text-main";

export function TikTokContent() {
  return (
    <div data-testid="tiktok-content">
<Section id="top">
<SectionHeading icon={Clapperboard}>{"TikTok Fonts"}</SectionHeading>
<div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10"><div className="order-1 min-w-0 space-y-4">
<Prose><p>{"TikTok fonts give a profile name, short bio, caption or comment a look that plain letters cannot. This page turns typed words into 132 copy and paste styles and 24 image fonts, then explains where each kind survives inside the app."}</p></Prose>
<Prose><p><Link href="#tool" className={inlineLink}>{"Jump back to the tool"}</Link></p></Prose>
<div aria-hidden="true" className="grid grid-cols-3 gap-3 text-center">{["𝐧𝐞𝐰 𝐯𝐢𝐝𝐞𝐨", "𝓃𝑒𝓌 𝓋𝒾𝒹𝑒𝑜", "ⓝⓔⓦ ⓥⓘⓓⓔⓞ"].map((x) => (<div key={x} className="flex min-h-16 items-center justify-center rounded-3xl border border-border-subtle bg-bg-card px-2 text-base font-bold text-brand-primary shadow-[var(--shadow-list)]">{x}</div>))}</div>
</div>
<TikTokImage testId="tiktok-image-intro" src="/images/tiktok/tiktok-fonts-profile-nameplate.webp" alt="Smartphone profile beside ring light and microphone with a TikTok Fonts daily edits nameplate, in burgundy and pink" />
</div>
</Section>
<Section id="tiktok-fonts-generator" tinted>
<SectionHeading icon={Sparkles}>{"TikTok Fonts: TikTok Font Generator Copy and Paste"}</SectionHeading>
<Prose><p>{"Type a nickname, one bio line or a caption hook and every card redraws at once. The set leans aesthetic, cute, bold, script, gaming and decorated, with TRY samples such as "} <code className={codeClass}>{"new video live"}</code> {" and "} <code className={codeClass}>{"pov: it worked"}</code> {" plus recipes for a bio heading, cute name, gaming name and caption hook."}</p></Prose>
<Prose><p>{"A tiktok font generator swaps ordinary letters for lookalike Unicode characters, so nothing installs and no account connects. The same box works as a tiktok name generator for display names and as a font generator for tiktok comments, because the result is plain text that pastes wherever the app accepts characters."}</p></Prose>
<Prose><p>{"Spanish searches such as letras tiktok, letra para tik tok and letras para tiktok ask for the same letter swap. A search for tiktok account for fmgenerator.com points at another website, not this one, and no account is needed here."}</p></Prose>
</Section>
<Section id="what-are-tiktok-fonts">
<SectionHeading icon={Type}>{"What are TikTok fonts?"}</SectionHeading>
<Prose><p>{"Three different things share one label, and mixing them up causes most disappointment. First, pasted Unicode styles change the characters themselves, like \ud835\udc00 in place of A, so they travel with the text."}</p></Prose>
<Prose><p>{"Second, the video editor has its own text tool with built-in looks for overlays burned into a clip. Third, TikTok Sans is the app interface typeface, chosen by TikTok rather than by creators."}</p></Prose>
<Prose><p>{"A single tiktok font from this page belongs to the first group. People also write tik tok font or tik tok fonts with a space, and fonts for tiktok means the same collection, while font for tiktok usually means one picked style."}</p></Prose>
<Prose><p>{"Mathematical Alphanumeric Symbols supply most alphabets here, from heavy and slanted forms to script, blackletter and double-struck shapes. Circled forms, petite capitals, fullwidth shapes and modifier letters fill the rest of the set. Every handset paints them with its own fallback typeface."}</p></Prose>
</Section>
<Section id="how-to-use" tinted>
<SectionHeading icon={Layers}>{"How to use this generator"}</SectionHeading>
<Prose><p>{"Settle the spelling before copying, because any letter added later inside TikTok stays ordinary and spoils the effect. Heavy frames belong on short lines. A whole bio sentence stays clearer in a plain heavy alphabet or wide letter spacing."}</p></Prose>
<ol className="mt-8 grid gap-4 sm:grid-cols-2">
<li key={0} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"><span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">1</span><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">1</span><p className="relative text-[15px] leading-relaxed text-text-secondary">{"Write the exact words in the top box, for example a nickname or "} <code className={codeClass}>{"daily edits"}</code> {"."}</p></li>
<li key={1} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"><span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">2</span><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">2</span><p className="relative text-[15px] leading-relaxed text-text-secondary">{"Narrow the grid with search, category, Decorate frames or Customize mixing."}</p></li>
<li key={2} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"><span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">3</span><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">3</span><p className="relative text-[15px] leading-relaxed text-text-secondary">{"Tap the copy button under a result, or grab the full set to compare side by side."}</p></li>
<li key={3} className="relative overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-6 pt-7 shadow-[var(--shadow-list)]"><span aria-hidden="true" className="absolute -top-3 right-3 font-display text-6xl font-bold text-brand-primary/10">4</span><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#800F3A] text-base font-bold text-white">4</span><p className="relative text-[15px] leading-relaxed text-text-secondary">{"Paste into the nickname, bio, caption or comment field, then check it at small size before saving."}</p></li>
</ol>
<Prose><p>{"TikTok fonts need a second look on another phone when the name matters. A style that renders on a new handset can show boxes on an older one, and the nickname field only allows a change once every seven days as of December 2026."}</p></Prose>
</Section>
<Section id="styles-you-can-make">
<SectionHeading icon={WholeWord}>{"TikTok font styles you can make"}</SectionHeading>
<Prose><p>{"The 132 styles run from soft aesthetic spacing to dark gaming frames. A tiktok nickname often pairs script or small caps with one symbol, while a bold tiktok text font suits headings that must read over busy video."}</p></Prose>
<StyledTable caption="styles-you-can-make table" head={["Look", "Example", "Best for"]}>
<tr className={rowClass}><td className={firstCellClass}>{"Aesthetic"}</td><td className={cellClass}>{"\uff4e\uff45\uff57 \uff56\uff49\uff44\uff45\uff4f"}</td><td className={cellClass}>{"Bio first line, soft profiles"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Cute"}</td><td className={cellClass}>{"\u24dd\u24d4\u24e6 \u24e5\u24d8\u24d3\u24d4\u24de"}</td><td className={cellClass}>{"Nicknames, comment replies"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Bold"}</td><td className={cellClass}>{"\ud835\udc27\ud835\udc1e\ud835\udc30 \ud835\udc2f\ud835\udc22\ud835\udc1d\ud835\udc1e\ud835\udc28"}</td><td className={cellClass}>{"Caption hooks, announcements"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Script"}</td><td className={cellClass}>{"\ud835\udcc3\ud835\udc52\ud835\udccc \ud835\udccb\ud835\udcbe\ud835\udcb9\ud835\udc52\ud835\udc5c"}</td><td className={cellClass}>{"Beauty, fashion, fan accounts"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Gaming"}</td><td className={cellClass}>{"\ua9c1\u262c\ud835\udc0d\ud835\udc04\ud835\udc16\u262c\ua9c2"}</td><td className={cellClass}>{"Gaming names, LIVE titles"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Decorated"}</td><td className={cellClass}>{"\u2661\u208a\u02da new video \u02da\u208a\u2661"}</td><td className={cellClass}>{"Bio dividers, pinned comments"}</td></tr>
</StyledTable>
<Prose><p>{"Most alphabets transform the basic English letters and nothing else. Digits convert in some styles and stay plain in others, accented letters pass through unchanged, and some alphabets simply have no glyph for a letter, so one plain character sits inside the decorated word."}</p></Prose>
<Prose><p>{"A tiktok caption font should stay near the start of the caption, where viewers scan first. Keep hashtags and mentions in plain letters after it, because styled tags may not link or search the way plain tags do."}</p></Prose>
</Section>
<Section id="where-it-works" tinted>
<SectionHeading icon={LayoutGrid}>{"Where styled text works on TikTok"}</SectionHeading>
<div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10"><div className="order-1 min-w-0 space-y-4">
<Prose><p>{"The nickname field is the main home for a tiktok name font, since it accepts symbols and emoji up to 30 characters. The bio accepts styled text too, inside an 80 character limit as of December 2026."}</p></Prose>
</div>
<TikTokImage testId="tiktok-image-caption" src="/images/tiktok/tiktok-caption-fonts-phone.webp" alt="Smartphone caption card reading Caption Fonts, new video live, hashtag dailyedits, beside a clapperboard, in burgundy and pink" />
</div>
<StyledTable caption="where-it-works table" head={["Field", "Styled text", "Limit or rule"]}>
<tr className={rowClass}><td className={firstCellClass}>{"Username (@handle)"}</td><td className={cellClass}>{"No"}</td><td className={cellClass}>{"2 to 24 letters, numbers, underscores, periods"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Nickname (display name)"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"30 characters, change every 7 days"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Bio"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"80 characters"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Caption"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"No official in-app limit published"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Comment"}</td><td className={cellClass}>{"Yes"}</td><td className={cellClass}>{"About 150 characters reported"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"LIVE title"}</td><td className={cellClass}>{"Yes, keep short"}</td><td className={cellClass}>{"About 32 characters reported"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Hashtags and mentions"}</td><td className={cellClass}>{"Keep plain"}</td><td className={cellClass}>{"Styled tags may not link"}</td></tr>
<tr className={rowClass}><td className={firstCellClass}>{"Video overlay text"}</td><td className={cellClass}>{"Editor fonts only"}</td><td className={cellClass}>{"Pasted styles may render unevenly"}</td></tr>
</StyledTable>
<Prose><p>{"A tiktok text line in a comment competes with hundreds of replies, so one bold word beats a fully decorated sentence. Tik tok text searches usually mean the same comment and caption use, not a separate feature."}</p></Prose>
<Prose><p>{"Caption limits deserve honesty: TikTok publishes no official in-app caption cap, while its posting API allows 2,200 UTF-16 units for a video caption. The widely repeated 4,000 figure matches the API photo description limit and may be misapplied to videos."}</p></Prose>
</Section>
<Section id="name-rules">
<SectionHeading icon={AtSign}>{"Username, nickname and bio rules"}</SectionHeading>
<Prose><p>{"The username is the @handle in the profile link, and it only allows letters, numbers, underscores and periods, never ending with a period. That is why tiktok username fonts and a tiktok username font cannot go in the handle, however the generator renders them."}</p></Prose>
<Prose><p>{"Usernames run 2 to 24 characters and change once every 30 days as of December 2026. Changing one also changes the profile link, and the old handle stays unavailable for a short period, so printed links and old mentions can break."}</p></Prose>
<Prose><p>{"Verified accounts face an extra risk: TikTok support says the badge may be removed when a username changes directly without an update request. Anyone with a badge should contact TikTok before touching the handle."}</p></Prose>
<Prose><p>{"The nickname, labelled Name in Edit profile, is separate and friendlier. It holds up to 30 characters, shows in the feed, comments and messages, and accepts the tiktok nickname style looks from this page, with a seven day wait between changes."}</p></Prose>
<Prose><p>{"A tiktok name and a tik tok name generator search both point at that nickname field in practice. A tiktok font name is simply the label of a chosen style, useful when saving favourites or matching a bio to a nickname."}</p></Prose>
<Prose><p>{"Counting can surprise people in the bio. Mathematical bold letters count as two UTF-16 units each in many systems, so a styled 40 letter line can fill an 80 character bio, and TikTok does not document which count it applies."}</p></Prose>
</Section>
<Section id="symbols-and-ideas" tinted>
<SectionHeading icon={Star}>{"Symbols, names and ready-made ideas"}</SectionHeading>
<Prose><p>{"Tiktok symbols such as \u2661, \ua4b0 \ua4b1, \u2605 and \u263e frame a name without changing its letters. One pair of symbols reads as design, while three pairs read as clutter at feed size."}</p></Prose>
<Prose><p>{"A three line bio formula fits the 80 character budget: styled heading, plain keyword line, plain call to action. For example "} <code className={codeClass}>{"\u2661 daily edits \u2661"}</code> {" on line one, then plain words about the niche, then where to find new posts."}</p></Prose>
<Prose><p>{"Creator accounts suit script or aesthetic spacing, gaming accounts suit bold frames, and beauty accounts suit hearts with small caps. A matching profile can reuse the look through "} <Link href="https://lingojam.online/instagram-fonts" className={inlineLink}>{"instagram fonts"}</Link> {" without retyping it. A skinwalker tiktok look uses glitch or zalgo marks for a creepy effect, but heavy combining marks are the first to break on other phones."}</p></Prose>
<Prose><p>{"Searchers asking for tiktok copy and paste usually want ready symbols rather than alphabets. The Decorate menu covers that need, and Customize mixes alphabets per word when one style alone feels flat."}</p></Prose>
</Section>
<Section id="what-font-tiktok-uses">
<SectionHeading icon={WholeWord}>{"What font does TikTok use?"}</SectionHeading>
<Prose><p>{"People asking what fonts do tiktok use, what is the tiktok font, what font is tiktok text or what front for tiktok video usually mean the interface lettering. Since May 2023 that typeface is TikTok Sans, designed with Grilli Type and replacing Proxima Nova in the app."}</p></Prose>
<Prose><p>{"TikTok Sans has larger openings and taller line height for small screens. It is released under the SIL Open Font License, so designers can download it for thumbnails and graphics, but it covers Latin, Greek and Cyrillic scripts only, not Arabic, Hindi or Urdu."}</p></Prose>
<Prose><p>{"Sofia Pro was used in older external marketing, not as the in-app text font. The logo wordmark is custom lettering rather than a font file, so neither Sofia Pro nor TikTok Sans reproduces the logo exactly."}</p></Prose>
<Prose><p>{"A tiktok default font cannot be changed in settings, because the app offers no interface font picker. The tiktok classic font label refers to the editor text style often called Classic, one of the overlay looks beside Typewriter, Handwriting, Serif and Neon in third party guides."}</p></Prose>
<Prose><p>{"Editor overlay fonts are chosen inside the video editor Text tool, and TikTok help pages give the steps without listing style names. Pasted Unicode in an overlay can render, but spacing and line breaks vary, so the built-in looks are safer for on-screen words."}</p></Prose>
</Section>
<Section id="image-fonts" tinted>
<SectionHeading icon={ImageIcon}>{"Image fonts for covers and graphics"}</SectionHeading>
<Prose><p>{"The Image Fonts tab renders 24 real typefaces as pictures, including Anton, Bebas Neue, Bangers, Pacifico, Dancing Script, Playfair Display, Cinzel and Bungee. Each downloads as PNG or SVG with colour, size and background controls."}</p></Prose>
<Prose><p>{"Pictures suit video covers, profile banners and pinned post graphics where pasted characters would look thin. An image-output tiktok generator is really a small poster maker, and the words inside a picture cannot be searched or read aloud."}</p></Prose>
<Prose><p>{"Keep cover words to three or four, large enough to read as a thumbnail. The same phrase in the caption, in plain letters, keeps the post findable, and the "} <Link href="https://lingojam.online/fancy-text-generator" className={inlineLink}>{"fancy text generator"}</Link> {" holds more alphabets for matching graphics."}</p></Prose>
</Section>
<Section id="common-problems">
<SectionHeading icon={Wrench}>{"Common TikTok font problems"}</SectionHeading>
<Prose><p>{"Boxes, tofu glyphs and refused saves are the usual failures. The safest styles fix most of them before a name is locked for a week."}</p></Prose>
<SubHeading>{"Why does my styled name show boxes on some phones?"}</SubHeading>
<Prose><p>{"Boxes mean the viewer's device lacks a glyph for that character. Circled, halo and heavy glitch styles fail first, while bold, italic, monospace and small caps survive on most handsets."}</p></Prose>
<Prose><p>{"Check the saved nickname on another handset, or have a friend send a profile screenshot. If boxes appear, drop the frame symbols first, then switch the alphabet to a plainer family."}</p></Prose>
<SubHeading>{"Why will TikTok not accept my styled username?"}</SubHeading>
<Prose><p>{"The handle field rejects anything outside letters, numbers, underscores and periods. Styled letters are different characters, so the form treats them as invalid symbols rather than decorated letters."}</p></Prose>
<Prose><p>{"Use the nickname field for decoration and leave the handle short, plain and easy to type. There is no bypass for this rule, and sites promising one are describing the nickname field."}</p></Prose>
<SubHeading>{"Why did my bio run out of room so fast?"}</SubHeading>
<Prose><p>{"Styled alphabets can count double, and frames add characters at both ends. A heading that looks like 30 letters may consume most of the 80 character bio once symbols and line breaks are counted."}</p></Prose>
<Prose><p>{"Shorten the words before shrinking the style. Small caps and superscript alphabets look compact, but their counting cost depends on the character set, not the visual size."}</p></Prose>
<SubHeading>{"Why can nobody find my styled name or caption?"}</SubHeading>
<Prose><p>{"Search matches plain letters far more reliably than lookalike characters. A fully styled nickname can be invisible to someone typing the plain spelling."}</p></Prose>
<Prose><p>{"Keep one plain keyword anchor in the bio or caption, and keep hashtags plain. Style the decoration, not the words people search for."}</p></Prose>
<SubHeading>{"Why does my caption look broken in the feed?"}</SubHeading>
<Prose><p>{"Long styled lines wrap badly and some alphabets lack punctuation, leaving plain commas inside decorated words. The feed also truncates captions, hiding anything after the first lines."}</p></Prose>
<Prose><p>{"Front-load the hook in one short styled phrase, then write the rest plainly. That order survives truncation and stays readable."}</p></Prose>
<SubHeading>{"Why did my nickname change get refused?"}</SubHeading>
<Prose><p>{"The seven day cooldown is the usual cause, and community rules block names with misleading or offensive content. A refused save does not reset the timer, so repeated attempts waste the wait."}</p></Prose>
<Prose><p>{"Decide the final spelling and style before saving. Preview the exact result here, copy it once, and paste it without editing inside the app."}</p></Prose>
</Section>
<Section id="tips" tinted>
<SectionHeading icon={Lightbulb}>{"Tips for readable TikTok fonts"}</SectionHeading>
<Prose><p>{"TikTok fonts work best when one field carries the decoration and the rest stays plain. A styled nickname with a plain bio keyword line gives both character and findability."}</p></Prose>
<Prose><p>{"One alphabet plus one symbol pair is enough for most profiles. Mixing script, circled letters and a frame in a single nickname makes each part harder to read."}</p></Prose>
<Prose><p>{"Read the result at arm's length and at thumbnail size. If the niche keyword cannot be read in two seconds, the style is working against the account."}</p></Prose>
<Prose><p>{"Assistive software can ignore decorated letters or spell out symbol names, turning a pretty bio into confusing audio. Keep contact details, prices and calls to action in plain text, and let decoration carry no meaning."}</p></Prose>
<Prose><p>{"Save favourite tiktok font names here so a bio, nickname and pinned comment can match. Consistency across those three fields looks deliberate, while a new alphabet every week looks random."}</p></Prose>
<Prose><p>{"Our "} <Link href="https://lingojam.online/small-text-generator" className={inlineLink}>{"small text generator"}</Link> {" suits tiny bio dividers between profile lines."}</p></Prose>
</Section>
<Section id="faq" tinted>
<SectionHeading icon={MessageCircle}>{"Frequently asked questions"}</SectionHeading>
<HomeFaqAccordion items={TIKTOK_FAQ_ITEMS} />
</Section>
    </div>
  );
}
