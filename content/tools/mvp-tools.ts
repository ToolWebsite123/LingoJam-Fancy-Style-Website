import type { FaqEntry } from "@/lib/seo/schema";

export type MvpToolSlug =
  | "cursive-font-generator"
  | "bold-font-generator"
  | "italic-font-generator"
  | "gothic-font-generator"
  | "bubble-text-generator"
  | "small-text-generator"
  | "upside-down-text"
  | "fancy-symbols"
  | "instagram-fonts"
  | "discord-fonts";

export interface ToolPageConfig<TSlug extends string = MvpToolSlug> {
  slug: TSlug;
  /** Canonical root-level URL matching Master Tool Registry */
  url: `/${TSlug}`;
  /** Breadcrumb & short navigation label */
  shortTitle: string;
  /** Parent section label shown in metadata/context */
  categoryLabel: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  intro: string;
  inputPlaceholder: string;
  /** Ordered IDs from TEXT_STYLES featured on this dedicated tool page */
  styleIds: readonly string[];
  /** Dedicated Open Graph image path under /public/og/ */
  ogImage: `/og/${TSlug}.png`;
  /** Short phrases transformed live from TEXT_STYLES for the Examples section */
  examplePhrases: readonly string[];
  howItWorks: readonly string[];
  howToUse: readonly string[];
  useCases: readonly string[];
  compatibility: readonly string[];
  limitations: readonly string[];
  faqs: readonly FaqEntry[];
  /** 4–5 contextual internal links (strictly live tool URLs + "/") */
  relatedToolUrls: readonly string[];
}

/**
 * PRD Section 10.8 & 11.2 — Complete original content & configuration for all
 * 10 Phase 2 (MVP Launch) dedicated tool landing pages.
 * All Unicode transformations are resolved from the single central TEXT_STYLES registry.
 */
export const MVP_TOOL_PAGES: Readonly<Record<MvpToolSlug, ToolPageConfig>> = {
  "cursive-font-generator": {
    slug: "cursive-font-generator",
    url: "/cursive-font-generator",
    shortTitle: "Cursive Font Generator",
    categoryLabel: "Font Styles",
    seoTitle: "Cursive Font Generator – 68 Copy & Paste Styles + 24 PNG Image Fonts",
    seoDescription:
      "Convert text into 68 flowing cursive Unicode styles to copy and paste into Instagram, TikTok and bios — or download 24 real handwriting fonts (Great Vibes, Dancing Script and more) as PNG images for invitations and logos.",
    h1: "Cursive Font Generator – Stylish Script Text",
    intro:
      "Turn ordinary letters into graceful script to copy and paste into bios and captions — or switch to Image Fonts and download real handwriting fonts as PNG for invitations, logos and tattoos.",
    inputPlaceholder: "Type a name, quote, or bio to convert to cursive...",
    styleIds: [
      "script",
      "bold-script",
      "cursive-caps",
      "bold-cursive-caps",
      "cursive-lowercase",
      "bold-cursive-lowercase",
      "spaced-script",
      "bold-script-spaced",
      "wide-spaced-cursive",
      "wide-spaced-bold-cursive",
      "swash-cursive",
      "cherokee-fancy",
      "curvy-squiggle",
      "small-caps-cursive-mix",
      "small-caps-bold-cursive-mix",
      "superscript-cursive-mix",
      "underlined-script",
      "bold-cursive-underline",
      "double-underline-cursive",
      "bold-script-double-underline",
      "overline-cursive",
      "bold-cursive-overline",
      "wavy-cursive",
      "bold-script-wavy",
      "dotted-cursive",
      "bold-cursive-dotted",
      "cursive-strike",
      "bold-cursive-strike",
      "cursive-slash",
      "bold-cursive-slash",
      "circled-cursive",
      "circled-bold-cursive",
      "signature-cursive",
      "cursive-sparkle",
      "sparkles-cursive",
      "sparkle-bold-cursive",
      "aesthetic-cursive",
      "bold-script-hearts",
      "heart-cursive",
      "red-heart-cursive",
      "soft-heart-cursive",
      "flower-cursive",
      "flower-bold-cursive",
      "blossom-cursive",
      "leaf-cursive",
      "star-cursive",
      "star-bold-cursive",
      "starlight-cursive",
      "moon-cursive",
      "moon-bold-cursive",
      "crown-cursive",
      "crown-bold-cursive",
      "butterfly-cursive",
      "butterfly-bold-cursive",
      "wing-cursive",
      "royal-cursive",
      "royal-script",
      "brackets-cursive",
      "brackets-script",
      "quote-cursive",
      "quote-bold-cursive",
      "music-cursive",
      "music-bold-cursive",
      "cloud-cursive",
      "diamond-cursive",
      "lightning-cursive",
      "arrow-cursive",
      "cursive-ribbon",
    ],
    ogImage: "/og/cursive-font-generator.png",
    examplePhrases: ["Always Dreaming", "Hello World", "Est. 2026"],
    howItWorks: [
      "Instead of installing a downloadable cursive font file, this generator maps standard English letters (A–Z and a–z) to Mathematical Script and Mathematical Bold Script Unicode code points.",
      "Our engine explicitly patches all eleven Unicode Letterlike Symbol exceptions (including ℬ, ℰ, ℱ, ℋ, ℐ, ℒ, ℳ, ℛ, ℯ, ℊ, and ℴ) so cursive words never show missing glyph boxes from broken offsets.",
    ],
    howToUse: [
      "Enter or paste your phrase (up to 1,000 characters) in the box above.",
      "Watch every cursive and calligraphy script style update live locally in your browser.",
      "Click any box or copy icon to copy the script style you like, then paste it into your bio, caption, or message.",
    ],
    useCases: [
      "Aesthetic Instagram bios, display names, and story highlights.",
      "Signature-style quotes on Facebook, X, and Pinterest descriptions.",
      "Soft decorative headers in Discord server channels and personal notes.",
      "Short greeting lines in WhatsApp messages and status updates.",
    ],
    compatibility: [
      "Bold Cursive (Mathematical Bold Script) uses a contiguous Unicode block and generally renders consistently across modern iOS, Android, Windows, and macOS devices.",
      "Light Cursive Script mixes Mathematical Script with Letterlike Symbols; slight stroke-weight differences can appear on some Android fonts.",
    ],
    limitations: [
      "Unicode script alphabets exist for Latin letters only. Digits (0–9), punctuation, emoji, and non-Latin scripts such as Urdu or Arabic stay in their original form.",
      "Screen readers frequently struggle to pronounce mathematical script characters naturally—use normal plain text for critical links or announcements.",
    ],
    faqs: [
      {
        question: "Why do cursive letters like e, g, and o sometimes look slightly different?",
        answer:
          "In the Unicode standard, several script characters (such as ℯ, ℊ, ℴ, and ℋ) were assigned earlier in the Letterlike Symbols block rather than the Mathematical Alphanumeric block. Some operating systems pull those glyphs from a slightly different fallback font.",
      },
      {
        question: "Can I use copied cursive text in my Instagram bio?",
        answer:
          "Yes. Because the output is standard Unicode text rather than an image or font file, you can paste it directly into your Instagram name field, bio, or captions.",
      },
      {
        question: "Does cursive conversion change numbers or emoji?",
        answer:
          "No. Unicode does not define cursive digits, so numbers, punctuation, whitespace, and emoji pass through safely without corruption.",
      },
      {
        question: "Does cursive text work for Urdu or Arabic names?",
        answer:
          "No—Unicode script letters only exist for Latin A–Z. If you enter Urdu or Arabic text, your original letters are preserved intact, and decorative styles like Sparkle Cursive add borders around them.",
      },
    ],
    relatedToolUrls: [
      "/",
      "/italic-font-generator",
      "/bold-font-generator",
      "/instagram-fonts",
      "/fancy-symbols",
    ],
  },

  "bold-font-generator": {
    slug: "bold-font-generator",
    url: "/bold-font-generator",
    shortTitle: "Bold Font Generator",
    categoryLabel: "Font Styles",
    seoTitle: "Bold Font Generator – 72 Copy & Paste Styles + 24 PNG Image Fonts",
    seoDescription:
      "Generate 72 bold Unicode styles — bold serif, sans, italic, gothic and decorated — copy and paste anywhere, or download 24 heavyweight fonts as PNG images.",
    h1: "Bold Font Generator",
    intro:
      "Make headlines, bios and key phrases stand out with bold Unicode text you can copy and paste anywhere — or switch to Image Fonts and download heavyweight fonts as PNG for thumbnails, posters and logos.",
    inputPlaceholder: "Type a headline, name, or callout to make bold...",
    styleIds: [
      "bold",
      "bold-sans",
      "bold-italic",
      "sans-bold-italic",
      "bold-fraktur",
      "bold-script",
      "bold-spaced",
      "sans-bold-spaced",
      "spaced-bold-italic",
      "spaced-sans-bold-italic",
      "bold-script-spaced",
      "spaced-bold-gothic",
      "small-caps-bold-mix",
      "bold-caps",
      "bold-sans-caps",
      "small-caps-bold-sans-mix",
      "double-struck",
      "negative-circle",
      "negative-squared",
      "bold-italic-frame",
      "bold-underline",
      "bold-strike",
      "bold-sans-underline",
      "bold-serif-strike",
      "bold-gothic-underline",
      "bold-cursive-underline",
      "bold-cursive-strike",
      "bold-double-underline",
      "bold-overline",
      "bold-wavy",
      "bold-dotted",
      "bold-italic-underline",
      "star-bold",
      "crown-bold",
      "sparkle-bold",
      "heart-bold",
      "brackets-bold",
      "arrow-bold",
      "quote-bold",
      "bold-italic-caps",
      "sans-bold-italic-underline",
      "sans-bold-italic-strike",
      "bold-italic-strike",
      "bold-italic-double-underline",
      "bold-italic-wavy",
      "crown-bold-italic",
      "heart-bold-italic",
      "royal-bold-italic",
      "brackets-bold-italic",
      "wing-bold",
      "royal-bracket-bold",
      "flower-bold-cursive",
      "star-bold-cursive",
      "bold-script-hearts",
      "bold-sans-double-underline",
      "bold-sans-wavy",
      "bold-sans-slash",
      "bold-serif-overline",
      "bold-serif-dotted",
      "bold-gothic-strike",
      "bold-gothic-double-underline",
      "bold-script-double-underline",
      "bold-script-wavy",
      "star-bold-sans",
      "sparkle-bold-sans",
      "wing-bold-sans",
      "flower-bold-sans",
      "music-bold",
      "lightning-bold-sans",
      "diamond-bold",
      "circled-bold",
      "superscript-bold-mix",
    ],
    ogImage: "/og/bold-font-generator.png",
    examplePhrases: ["Breaking News 2026", "Important Update", "Bold Style"],
    howItWorks: [
      "Many social platforms strip HTML bold tags and lack rich-text formatting in bios or comments. This tool replaces Latin letters and numbers with Mathematical Bold and Sans-Serif Bold Unicode glyphs.",
      "Because these characters are part of standard Unicode text, they keep their thick visual weight anywhere plain Unicode text is accepted.",
    ],
    howToUse: [
      "Type or paste up to 1,000 characters into the text box above.",
      "Preview serif, sans-serif, italic, and Fraktur bold variants updating live as you type.",
      "Click any bold box or its copy icon to copy immediately and paste into posts, bios, or profiles.",
    ],
    useCases: [
      "Creating clear section headings inside LinkedIn, Facebook, and Instagram captions.",
      "Highlighting a display name or role in a social media bio.",
      "Drawing attention to dates, prices, or calls to action in plain-text announcements.",
      "Styling profile headers on Discord and YouTube descriptions.",
    ],
    compatibility: [
      "Bold (Serif) and Bold Sans support both Latin letters (A–Z, a–z) and digits (0–9) with strong visual consistency across Windows, macOS, iOS, and modern Android.",
      "Bold Italic and Bold Fraktur map Latin letters cleanly while keeping numbers in standard readable form.",
    ],
    limitations: [
      "Bold Unicode letters are visual mathematical symbols, not semantic HTML <strong> elements. Search engines and screen readers may not index or read them as normal words.",
      "Non-Latin scripts (such as Urdu, Arabic, or Hindi) do not have mathematical bold Unicode equivalents and are preserved untouched.",
    ],
    faqs: [
      {
        question: "What is the difference between Bold and Bold Sans?",
        answer:
          "Bold uses Mathematical Bold Serif characters (with traditional decorative strokes at letter ends), while Bold Sans uses clean geometric sans-serif letters that blend closely with modern mobile app UI fonts.",
      },
      {
        question: "Do numbers become bold too?",
        answer:
          "Yes—both Bold (Serif) and Bold Sans include bold Unicode digits 0–9. Bold Italic and Bold Gothic keep digits in plain form because Unicode does not define bold-italic digits.",
      },
      {
        question: "Should I bold an entire paragraph with Unicode?",
        answer:
          "No. Keep Unicode bold to short titles or a few words so your post stays readable and accessible to people using screen readers.",
      },
      {
        question: "Is my entered text sent to any server?",
        answer:
          "Never. Every conversion happens locally inside your browser.",
      },
    ],
    relatedToolUrls: [
      "/",
      "/italic-font-generator",
      "/gothic-font-generator",
      "/instagram-fonts",
      "/discord-fonts",
    ],
  },

  "italic-font-generator": {
    slug: "italic-font-generator",
    url: "/italic-font-generator",
    shortTitle: "Italic Font Generator",
    categoryLabel: "Font Styles",
    seoTitle: "Italic Font Generator – 66 Copy & Paste Styles + 24 PNG Image Fonts",
    seoDescription:
      "Generate 66 italic Unicode styles — serif, sans and bold italic, decorated and framed — copy and paste anywhere, or download 24 real italic fonts as PNG images.",
    h1: "Italic Font Generator",
    intro:
      "Add emphasis, editorial quotes and clean slanted styling to bios and captions — or switch to Image Fonts and download real italic fonts as PNG for quote cards and book covers.",
    inputPlaceholder: "Type a quote or phrase to convert to italic...",
    styleIds: [
      "italic",
      "sans-italic",
      "italic-spaced",
      "sans-italic-spaced",
      "italic-caps",
      "sans-italic-caps",
      "italic-lowercase",
      "sans-italic-lowercase",
      "small-caps-italic-mix",
      "small-caps-sans-italic-mix",
      "superscript-italic-mix",
      "script",
      "bold-italic",
      "sans-bold-italic",
      "spaced-bold-italic",
      "spaced-sans-bold-italic",
      "bold-italic-caps",
      "sans-bold-italic-caps",
      "bold-italic-lowercase",
      "sans-bold-italic-lowercase",
      "small-caps-bold-italic-mix",
      "bold-script",
      "bold-script-spaced",
      "signature-cursive",
      "italic-underline",
      "italic-strike",
      "italic-double-underline",
      "italic-wavy",
      "italic-dotted",
      "italic-overline",
      "italic-slash",
      "sans-italic-underline",
      "sans-italic-strike",
      "sans-italic-double-underline",
      "sans-italic-wavy",
      "circled-italic",
      "circled-sans-italic",
      "bold-italic-underline",
      "bold-italic-strike",
      "bold-italic-double-underline",
      "bold-italic-wavy",
      "sans-bold-italic-underline",
      "sans-bold-italic-strike",
      "sparkle-italic",
      "heart-italic",
      "star-italic",
      "crown-italic",
      "royal-italic",
      "brackets-italic",
      "quote-italic",
      "flower-italic",
      "wing-italic",
      "moon-italic",
      "music-italic",
      "butterfly-italic",
      "sparkle-sans-italic",
      "heart-sans-italic",
      "star-sans-italic",
      "crown-bold-italic",
      "heart-bold-italic",
      "royal-bold-italic",
      "brackets-bold-italic",
      "bold-italic-frame",
      "quote-bold",
      "flower-bold-cursive",
      "star-bold-cursive",
    ],
    ogImage: "/og/italic-font-generator.png",
    examplePhrases: ["Less is more.", "Thoughts & Notes", "Stay Curious"],
    howItWorks: [
      "This tool converts standard Latin letters into Mathematical Italic, Sans-Serif Italic, and Bold Italic Unicode characters right in your browser.",
      "It uses the official Unicode Planck Constant character (U+210E, ℎ) for lowercase italic 'h' because the sequential slot U+1D455 is unassigned in Unicode—preventing missing boxes in words like 'the' or 'hello'.",
    ],
    howToUse: [
      "Enter or paste your quote or caption into the input box above.",
      "Browse serif, sans-serif, and bold italic options updating live as you type.",
      "Click any box or copy icon to copy immediately, then paste into your favorite app.",
    ],
    useCases: [
      "Formatting book quotes, lyrics, and subtle captions on Instagram and X.",
      "Adding gentle emphasis inside comments where Markdown italics are unavailable.",
      "Creating minimalist profile taglines on TikTok, Facebook, and Discord.",
    ],
    compatibility: [
      "Italic, Sans Italic, Bold Italic, and Sans Bold Italic support all uppercase and lowercase Latin letters (A–Z, a–z) on modern smartphones and desktop browsers.",
      "Numbers, punctuation, line breaks, and emoji remain preserved without alteration.",
    ],
    limitations: [
      "Unicode italic characters are designed for mathematical notation and do not carry semantic emphasis for screen readers.",
      "Non-Latin alphabets (including Urdu and Arabic) are not converted into slanted Unicode glyphs and remain preserved as typed.",
    ],
    faqs: [
      {
        question: "Why do some italic generators break the lowercase letter 'h'?",
        answer:
          "In Unicode, the sequential code point where italic 'h' would normally sit (U+1D455) is unassigned because italic 'h' already existed at U+210E (ℎ). Our engine maps lowercase 'h' directly to U+210E so words display properly.",
      },
      {
        question: "Which italic style looks cleanest on Instagram?",
        answer:
          "Sans Italic blends smoothly with Instagram's sans-serif interface font, while Serif Italic gives quotes a classic bookish look.",
      },
      {
        question: "Can I adjust the preview size or switch between Grid and List view?",
        answer:
          "Yes. Use the Aa slider in the toolbar to scale previews from 14px to 28px, or switch between Grid and List layouts anytime.",
      },
      {
        question: "Does italic text affect punctuation or emoji?",
        answer:
          "No. All punctuation marks, spaces, and complex emoji stay completely intact.",
      },
    ],
    relatedToolUrls: [
      "/",
      "/bold-font-generator",
      "/cursive-font-generator",
      "/instagram-fonts",
      "/discord-fonts",
    ],
  },

  "gothic-font-generator": {
    slug: "gothic-font-generator",
    url: "/gothic-font-generator",
    shortTitle: "Gothic & Old English Font Generator",
    categoryLabel: "Font Styles",
    seoTitle: "Gothic & Old English Font Generator – 66 Old English Text Styles + 24 PNG Image Fonts",
    seoDescription:
      "Create old english text with 66 Gothic, Fraktur, Bold Gothic and Double-Struck blackletter Unicode styles to copy and paste — or download 24 real blackletter fonts as PNG images.",
    h1: "Gothic & Old English Font Generator – Fraktur Text",
    intro:
      "Give usernames, band aesthetics and dramatic titles a medieval blackletter look — copy Gothic and Old English Unicode text, or switch to Image Fonts and download real blackletter fonts as PNG for tattoos, logos and posters.",
    inputPlaceholder: "Type a name or title for Gothic Fraktur styling...",
    styleIds: [
      "gothic",
      "gothic-spaced",
      "wide-spaced-gothic",
      "gothic-caps",
      "gothic-lowercase",
      "small-caps-gothic-mix",
      "superscript-gothic-mix",
      "alternating-gothic",
      "double-struck",
      "double-struck-spaced",
      "double-struck-caps",
      "double-struck-lowercase",
      "nordic-runic",
      "spaced-runic",
      "bold-fraktur",
      "spaced-bold-gothic",
      "wide-spaced-bold-gothic",
      "bold-gothic-caps",
      "bold-gothic-lowercase",
      "small-caps-bold-gothic-mix",
      "superscript-bold-gothic-mix",
      "alternating-bold-gothic",
      "bold-gothic-initial",
      "gothic-mixed",
      "blackletter-outline-mix",
      "runic-gothic-mix",
      "gothic-underline",
      "gothic-strike",
      "gothic-double-underline",
      "gothic-wavy",
      "gothic-dotted",
      "gothic-overline",
      "gothic-slash",
      "circled-gothic",
      "bold-gothic-underline",
      "bold-gothic-strike",
      "bold-gothic-double-underline",
      "bold-gothic-wavy",
      "bold-gothic-dotted",
      "bold-gothic-overline",
      "bold-gothic-slash",
      "circled-bold-gothic",
      "medieval-crest",
      "royal-blackletter",
      "gothic-wings",
      "dark-scroll-gothic",
      "cursed-gothic",
      "cross-gothic",
      "dagger-gothic",
      "moon-gothic",
      "sword-gothic",
      "crown-gothic",
      "brackets-gothic",
      "quote-gothic",
      "star-gothic",
      "sparkle-gothic",
      "diamond-gothic",
      "cross-bold-gothic",
      "dagger-bold-gothic",
      "moon-bold-gothic",
      "sword-bold-gothic",
      "royal-gothic",
      "brackets-bold-gothic",
      "star-bold-gothic",
      "diamond-bold-gothic",
      "skull-gothic",
    ],
    ogImage: "/og/gothic-font-generator.png",
    examplePhrases: ["Dark Knight", "Shadow Realm", "Royal Crown"],
    howItWorks: [
      "This generator converts English letters into Mathematical Fraktur and Mathematical Bold Fraktur Unicode glyphs—the visual blackletter style often called Gothic or Old English lettering.",
      "It handles every Unicode Letterlike Symbol exception in Fraktur (ℭ, ℌ, ℑ, ℜ, ℨ) and Double-Struck (ℂ, ℍ, ℕ, ℙ, ℚ, ℝ, ℤ) so capital letters never break.",
    ],
    howToUse: [
      "Type a short word, handle, or heading into the input field above.",
      "Preview Gothic Fraktur, Bold Gothic, and Double-Struck variants updating live in your browser.",
      "Click any box to copy and paste it into your profile bio, nickname, or server name.",
    ],
    useCases: [
      "Edgy aesthetic usernames and display names on Discord, Instagram, and TikTok.",
      "Gothic and vintage-inspired bio headers, music playlists, and creative titles.",
      "Stand-out clan labels paired with ornamental Unicode symbols.",
    ],
    compatibility: [
      "Bold Gothic (Mathematical Bold Fraktur) is contiguous in Unicode and renders consistently on most modern Android, iOS, macOS, and Windows systems.",
      "Double-Struck also transforms digits 0–9 cleanly.",
    ],
    limitations: [
      "Important distinction: Gothic / Fraktur transforms Latin letters visually—it does NOT translate modern English into the historical Old English (Anglo-Saxon) language.",
      "Some letters (such as Fraktur uppercase I, J, or S) can look unfamiliar in long paragraphs, so Gothic works best for short titles and names.",
    ],
    faqs: [
      {
        question: "Does Gothic text translate English into historical Old English?",
        answer:
          "No. This tool applies a visual blackletter (Fraktur) Unicode character style to modern Latin letters; it does not change grammar or translate words into Anglo-Saxon Old English.",
      },
      {
        question: "Why is Bold Gothic sometimes easier to read than regular Gothic?",
        answer:
          "Bold Gothic uses thicker strokes and a single contiguous Unicode block, which makes characters look more uniform on small mobile screens.",
      },
      {
        question: "Will Gothic characters work in every video game username?",
        answer:
          "Not always. Many games restrict extended Unicode blocks in player names. Always test your copied name inside the specific game.",
      },
      {
        question: "What happens if I enter Urdu or Arabic words?",
        answer:
          "Your Urdu or Arabic letters stay completely preserved unchanged. You can copy the symbol-framed variants below the Fraktur rows to decorate non-Latin names.",
      },
    ],
    relatedToolUrls: [
      "/",
      "/bold-font-generator",
      "/fancy-symbols",
      "/discord-fonts",
      "/instagram-fonts",
    ],
  },

  "bubble-text-generator": {
    slug: "bubble-text-generator",
    url: "/bubble-text-generator",
    shortTitle: "Bubble Text Generator",
    categoryLabel: "Font Styles",
    seoTitle: "Bubble Text Generator – 66 Circled & Squared Styles + 24 PNG Image Fonts",
    seoDescription:
      "Turn text into 66 bubble, circled, black bubble, parenthesized and squared Unicode styles to copy and paste — whole numbers like ⑩ included — or download 24 rounded bubble fonts as PNG images.",
    h1: "Bubble Text Generator – Circled Letters",
    intro:
      "Wrap names and badges in cute circled, black bubble and squared letters to copy and paste anywhere — or switch to Image Fonts and download rounded bubble fonts as PNG for stickers and invites.",
    inputPlaceholder: "Type a cute name or badge for bubble letters...",
    styleIds: [
      "bubble",
      "bubble-spaced",
      "wide-spaced-bubble",
      "bubble-caps",
      "bubble-lowercase",
      "bubble-alternating-case",
      "parenthesized",
      "parenthesized-spaced",
      "parenthesized-caps",
      "parenthesized-lowercase",
      "halo-circled",
      "halo-spaced",
      "sentence-case-bubble",
      "circled-bold",
      "bubble-initial",
      "black-white-bubble",
      "small-caps-bubble-mix",
      "negative-circle",
      "negative-circle-spaced",
      "wide-spaced-negative-circle",
      "squared",
      "squared-spaced",
      "wide-spaced-squared",
      "negative-squared",
      "negative-squared-spaced",
      "wide-spaced-negative-squared",
      "regional-indicator",
      "boxed-combining",
      "diamond-enclosed",
      "keycap-brackets",
      "lenticular-brackets",
      "alternating-black-square",
      "black-square-initial",
      "bubble-underline",
      "bubble-strike",
      "bubble-double-underline",
      "bubble-wavy",
      "bubble-dotted",
      "bubble-overline",
      "bubble-slash",
      "black-bubble-underline",
      "squared-underline",
      "negative-squared-underline",
      "sparkle-bubble",
      "heart-bubble",
      "star-bubble",
      "crown-bubble",
      "royal-bubble",
      "brackets-bubble",
      "bubble-frame",
      "flower-bubble",
      "moon-bubble",
      "butterfly-bubble",
      "wing-bubble",
      "quote-bubble",
      "diamond-bubble",
      "music-bubble",
      "sparkle-black-bubble",
      "heart-black-bubble",
      "star-black-bubble",
      "crown-black-bubble",
      "royal-black-bubble",
      "brackets-black-bubble",
      "crown-squared",
      "royal-squared",
      "brackets-squared",
    ],
    ogImage: "/og/bubble-text-generator.png",
    examplePhrases: ["Bubble Tea", "Cute Name", "Est. 2026"],
    howItWorks: [
      "Unicode Enclosed Alphanumerics provide circled, negative-circled, parenthesized and squared letters and digits as real text characters.",
      "Caps-only alphabets (black bubble, squared, filled squared) force lowercase letters to capitals, so no plain letters leak through. The Decorate digits menu can write whole numbers as single glyphs (10 → ⑩).",
    ],
    howToUse: [
      "Type a name, word or number into the box above.",
      "Compare Classic Bubble, Black & Square and Decorated styles live; use Safe only for plain circled letters.",
      "Click any card to copy it, then paste into your bio, nickname or message.",
    ],
    useCases: [
      "Cute Instagram and TikTok display names, bios and story highlights.",
      "Numbered steps and badges (① ② ③, ⑩) in posts and Discord rules.",
      "Kawaii party labels, playlists and gaming nicknames.",
    ],
    compatibility: [
      "Plain circled letters (Ⓐ–Ⓩ, ⓐ–ⓩ, ⓪–⑨) have the widest support and keep uppercase vs lowercase — they are the Safe only set.",
      "Black bubble, squared and filled squared are capitals-only in Unicode; some apps render A, B, O and P as colour emoji tiles, so test before saving a name.",
    ],
    limitations: [
      "Parenthesized digits exist for 1–9 (whole numbers to 20); a lone 0 stays plain in that style.",
      "Screen readers may announce each enclosed letter separately, so keep bubble text short.",
    ],
    faqs: [
      {
        question: "Why do black bubble and squared letters become capitals?",
        answer:
          "Unicode only defines capital glyphs for negative-circled, squared and negative-squared letters, so lowercase letters are automatically forced to capitals instead of leaking through as plain text.",
      },
      {
        question: "Can I write 10 as one bubble number?",
        answer:
          "Yes — open Decorate and set Digits to Whole numbers: 10 becomes ⑩, circled and parenthesized numbers work up to 20, black and double-circled up to 10, and larger numbers stay digit by digit.",
      },
      {
        question: "Why did A, B, O or P turn into a colour emoji?",
        answer:
          "Some apps give filled-squared A, B, O and P emoji presentation (blood types, parking). Use plain circled or outline squared letters for a uniform monochrome look.",
      },
      {
        question: "Can I turn bubble text back into plain text?",
        answer:
          "Yes — paste it into the box and choose Fancy → Plain text from the ⋯ menu; enclosed letters and whole numbers like ⑩ convert back to normal letters and digits.",
      },
    ],
    relatedToolUrls: [
      "/",
      "/cursive-font-generator",
      "/bold-font-generator",
      "/instagram-fonts",
      "/fancy-symbols",
    ],
  },

  "small-text-generator": {
    slug: "small-text-generator",
    url: "/small-text-generator",
    shortTitle: "Small Text Generator",
    categoryLabel: "Font Styles",
    seoTitle: "Small Text Generator – 66 Superscript, Subscript & Tiny Styles + 24 PNG Image Fonts",
    seoDescription:
      "Shrink text into 66 tiny superscript, subscript and miniature Unicode styles to copy and paste — q-gap and partial subscript handled honestly — or download 24 clean minimal fonts as PNG images.",
    h1: "Small Text Generator – Tiny Superscript & Subscript",
    intro:
      "Shrink names, bios and footnotes into tiny superscript, subscript and miniature letters to copy and paste anywhere — or switch to Image Fonts and download clean minimal fonts as PNG at truly small sizes.",
    inputPlaceholder: "Type a name, bio or footnote to make tiny...",
    styleIds: [
      "superscript",
      "tiny-text",
      "superscript-spaced",
      "wide-spaced-superscript",
      "superscript-caps",
      "superscript-lowercase",
      "superscript-alternating",
      "superscript-sentence",
      "superscript-first-letter",
      "tiny-spaced",
      "wide-spaced-tiny",
      "tiny-sentence",
      "tiny-first-letter",
      "tiny-alternating",
      "keep-capitals-superscript",
      "superscript-digits",
      "superscript-plain-digits",
      "super-sub-alternating",
      "sub-super-alternating",
      "superscript-wave",
      "tiny-dotted-space",
      "mini-superscript-mix",
      "subscript",
      "subscript-spaced",
      "wide-spaced-subscript",
      "subscript-lowercase",
      "subscript-sentence",
      "subscript-initial",
      "subscript-title-filled",
      "subscript-filled",
      "subscript-filled-spaced",
      "tiny-subscript-mix",
      "subscript-tiny-mix",
      "subscript-digits",
      "subscript-plain-digits",
      "subscript-wave",
      "subscript-dotted-space",
      "subscript-alternating",
      "tiny-sparkles",
      "superscript-underline",
      "superscript-strike",
      "superscript-double-underline",
      "superscript-wavy",
      "superscript-dotted",
      "superscript-overline",
      "superscript-slash",
      "tiny-underline",
      "tiny-strike",
      "tiny-wavy",
      "subscript-underline",
      "subscript-strike",
      "subscript-wavy",
      "sparkle-superscript",
      "heart-superscript",
      "star-superscript",
      "crown-superscript",
      "royal-superscript",
      "brackets-superscript",
      "flower-tiny",
      "moon-tiny",
      "butterfly-tiny",
      "quote-tiny",
      "music-tiny",
      "superscript-bold-mix",
      "superscript-italic-mix",
      "superscript-cursive-mix",
    ],
    ogImage: "/og/small-text-generator.png",
    examplePhrases: ["tiny name", "cute bio", "Est. 2026"],
    howItWorks: [
      "Unicode modifier letters shrink Latin text into raised superscript and lowered subscript glyphs; digits convert to ⁰–⁹ and ₀–₉.",
      "Unicode has no superscript q (the tiny lookalike ᑫ is used consistently) and only a partial subscript alphabet — Subscript Filled completes words with labelled lookalikes instead of leaking full-size letters silently.",
    ],
    howToUse: [
      "Type a name, bio line or footnote into the box above.",
      "Compare Superscript, Subscript and Decorated tiny styles live; use Safe only for the most complete superscript set.",
      "Click any card to copy it, then paste into your bio, caption or message.",
    ],
    useCases: [
      "Clean, understated Instagram and TikTok bio subtitles (location, pronouns, est. 2026).",
      "Miniature footnotes, credits, exponents and chemical formulas (H₂O) in plain text.",
      "Subtle role labels or dividers in Discord server descriptions.",
    ],
    compatibility: [
      "Superscript letters and digits display reliably on virtually all modern phones and browsers — the Safe only set.",
      "Subscript supports all digits (₀–₉) and only the lowercase letters Unicode defines (a, e, h, i, j, k, l, m, n, o, p, r, s, t, u, v, x).",
    ],
    limitations: [
      "Unicode never added subscript b, c, d, f, g, q, w, y or z, or superscript q — q uses ᑫ and Subscript Filled uses labelled tiny lookalikes.",
      "Very tiny text can be hard to read for users with low vision, so avoid it for long sentences. Small capitals live on the Small Caps Generator page.",
    ],
    faqs: [
      {
        question: "Why did some letters not shrink in Subscript mode?",
        answer:
          "Unicode only defines subscript characters for specific letters used in math and phonetics (plus all digits 0–9). Unsupported letters stay full-size in pure Subscript styles; choose Subscript Filled to complete the word with tiny lookalikes.",
      },
      {
        question: "What happens to the letter q in superscript?",
        answer:
          "Unicode has no superscript q, so every superscript style here uses the tiny lookalike ᑫ consistently instead of leaving a full-size q in the middle of your text.",
      },
      {
        question: "What is the difference between Small Text and Small Caps?",
        answer:
          "Small Text makes letters truly tiny (superscript, subscript and miniature glyphs), while Small Caps keeps letters on the baseline as miniature capitals. Use the Small Caps Generator for that look.",
      },
      {
        question: "Can I turn tiny text back into plain text?",
        answer:
          "Yes — paste it into the box and choose Fancy → Plain text from the ⋯ menu; superscript, subscript and tiny letters convert back to normal text.",
      },
    ],
    relatedToolUrls: [
      "/small-caps-generator",
      "/fancy-text-generator",
      "/cursive-font-generator",
      "/bubble-text-generator",
      "/instagram-fonts",
    ],
  },

  "upside-down-text": {
    slug: "upside-down-text",
    url: "/upside-down-text",
    shortTitle: "Upside Down Text Generator",
    categoryLabel: "Text Styles",
    seoTitle: "Upside Down Text Generator – Flip Text Backwards & Inverted",
    seoDescription:
      "Flip words upside down, mirror letters horizontally, or reverse strings cleanly with emoji-safe Unicode grapheme handling. Copy in one click.",
    h1: "Upside Down Text – Flip Your Text Instantly",
    intro:
      "Turn words, jokes, and playful bios upside down with grapheme-safe Unicode flipping—plus Mirror Text and Reversed Text right alongside it.",
    inputPlaceholder: "Type a fun phrase to flip upside down...",
    styleIds: [
      "upside-down",
      "mirror-text",
      "reversed-text",
      "stroked-latin",
    ],
    ogImage: "/og/upside-down-text.png",
    examplePhrases: ["Hello World!", "Plot Twist?", "Turn me over"],
    howItWorks: [
      "Flipping text upside down takes two steps: mapping each Latin letter, digit, and punctuation mark (like ! → ¡ and ? → ¿) to its closest inverted Unicode glyph, then reversing the character order so the flipped line reads properly when rotated 180 degrees.",
      "Our engine reverses by Unicode grapheme clusters (not raw UTF-16 code units), so complex emoji like family groups or country flags stay intact instead of splitting into broken symbols.",
    ],
    howToUse: [
      "Type or paste the text you want to flip in the box above.",
      "Watch Upside Down, Mirror, and Reversed variations update live in your browser.",
      "Click the Upside Down box to copy and paste it into chats, comments, or profiles.",
    ],
    useCases: [
      "Playful social media comments, jokes, and puzzle answers hidden upside down.",
      "Eye-catching Discord nicknames or quirky status lines.",
      "Reversing text cleanly without breaking multi-code-point emoji.",
    ],
    compatibility: [
      "Most inverted lowercase letters (ɐ, q, ɔ, p, ǝ, ɟ, ɥ, ᴉ, ɯ, u, ɹ, ʇ, ʌ, ʍ, ʎ) display reliably across modern operating systems.",
      "A few uppercase inverted symbols (like 𐐒 or ᗡ) come from extended Unicode scripts and may vary slightly across older fonts.",
    ],
    limitations: [
      "Upside-down text relies on approximate look-alike characters from multiple Unicode blocks (such as IPA extensions), not real 180-degree CSS rotation.",
      "Screen readers cannot read inverted Unicode letters as normal words—keep upside-down text for fun, non-critical messages.",
    ],
    faqs: [
      {
        question: "Why does Upside Down Text also reverse the order of letters?",
        answer:
          "If you rotate a normal sentence 180 degrees, the last letter moves to the front. Reversing the character order after flipping each glyph makes the text readable when turned upside down.",
      },
      {
        question: "Will flipping text break emoji like 🔥 or 👨‍👩‍👧‍👦?",
        answer:
          "No. Our engine splits text by Unicode grapheme clusters before reversing, keeping surrogate pairs and multi-part emoji completely intact.",
      },
      {
        question: "What is the difference between Upside Down and Mirror Text?",
        answer:
          "Upside Down flips text vertically (180 degrees), while Mirror Text approximates a left-to-right horizontal reflection.",
      },
      {
        question: "Do punctuation marks flip too?",
        answer:
          "Common marks like ! (¡), ? (¿), brackets, parentheses, and periods are flipped automatically.",
      },
    ],
    relatedToolUrls: [
      "/",
      "/fancy-symbols",
      "/small-text-generator",
      "/discord-fonts",
      "/bubble-text-generator",
    ],
  },

  "fancy-symbols": {
    slug: "fancy-symbols",
    url: "/fancy-symbols",
    shortTitle: "Fancy Symbols Generator",
    categoryLabel: "Symbols",
    seoTitle: "Fancy Symbols Generator – Copy Hearts, Stars, Arrows & Crowns",
    seoDescription:
      "Copy aesthetic Unicode symbols in one click — hearts, stars, arrows, crowns, frames, dividers, and kaomoji grouped for bios, names, and chats.",
    h1: "Fancy Symbols Generator – Copy Hearts, Stars & Crowns",
    intro:
      "A pure symbol library: browse hearts, stars, arrows, crowns, frames, and kaomoji, then click any symbol to copy it instantly.",
    inputPlaceholder: "Type a name or phrase (English, Urdu, Arabic, or any script)...",
    styleIds: [
      "symbol-wings",
      "symbol-corner-brackets",
      "symbol-stars",
      "symbol-hearts",
      "symbol-ornate",
      "symbol-blade",
      "symbol-crown",
      "symbol-kaomoji",
      "chevron-brackets",
      "tortoise-brackets",
      "border-classic",
      "border-diamond",
      "border-ribbon",
      "border-sparkle",
      "border-music",
      "bracket-decorated",
      "arrow-decorated",
    ],
    ogImage: "/og/fancy-symbols.png",
    examplePhrases: ["Nova", "Aesthetic", "سلام دنیا"],
    howItWorks: [
      "Every symbol below is a standard Unicode character or short symbol pair, grouped by theme so you can find hearts, stars, arrows, and crowns quickly.",
      "Clicking a symbol copies it to your clipboard, ready to paste into bios, names, chats, and captions in any language.",
    ],
    howToUse: [
      "Browse the symbol groups below — hearts, stars, crowns, frames, arrows, and kaomoji.",
      "Click any symbol to copy it instantly.",
      "Paste it into profiles, bios, channels, names, or games. To wrap your own text in frames, use the Decorated Text Generator.",
    ],
    useCases: [
      "Framing stylish social media display names and bio section headers.",
      "Decorating Urdu, Arabic, or multilingual names without corrupting connected script letters.",
      "Adding clean brackets (『 』, 【 】) to Discord channel names and server rules.",
      "Creating distinctive clan emblems and profile signatures.",
    ],
    compatibility: [
      "Classic Stars (★), Outline Hearts (♡), Corner Brackets (『』), and Heavy Brackets (【】) enjoy broad support across iOS, Android, Windows, macOS, and social apps.",
      "Ornate script brackets such as ꧁ ꧂, ༺ ༻, ༒, and 亗 depend on the viewer's device having coverage for Javanese, Tibetan, or CJK symbol fonts.",
    ],
    limitations: [
      "Game username fields often enforce strict character-length caps and may block certain decorative Unicode symbols—always preview inside the game before confirming a rename.",
      "Overusing stacked symbols can make handles harder to search or mention.",
    ],
    faqs: [
      {
        question: "Do Fancy Symbols work with Urdu and Arabic names?",
        answer:
          "Yes. Every symbol and decorative frame preserves your exact Urdu or Arabic characters without altering or disconnecting letters.",
      },
      {
        question: "Which symbols are safest across both iPhone and Android?",
        answer:
          "Stars (★), outline hearts (♡), corner brackets (『』), lenticular brackets (【】), arrows (➤), and chess crowns (♔) render consistently on almost every modern phone.",
      },
      {
        question: "Why did ꧁ ꧂ or ༺ ༻ show as boxes on an older device?",
        answer:
          "Those ornate brackets belong to the Javanese and Tibetan Unicode blocks. Older phones without those language font files installed fall back to an empty box.",
      },
      {
        question: "How do I put symbols around my name or text?",
        answer:
          "Copy symbols from this library and paste them around your text, or use the Decorated Text Generator to wrap your text in ready-made frames automatically.",
      },
    ],
    relatedToolUrls: [
      "/",
      "/instagram-fonts",
      "/discord-fonts",
      "/gothic-font-generator",
      "/cursive-font-generator",
    ],
  },

  "instagram-fonts": {
    slug: "instagram-fonts",
    url: "/instagram-fonts",
    shortTitle: "Instagram Font Generator",
    categoryLabel: "Social Media",
    seoTitle: "Instagram Fonts Generator – Stylish Bio & Caption Text",
    seoDescription:
      "Create stylish Unicode fonts for Instagram bios, captions, display names, and Reels. Copy in one click with honest compatibility and accessibility tips.",
    h1: "Instagram Fonts – Stylish Text for Bios & Captions",
    intro:
      "Stand out on Instagram with curated cursive, bold, small caps, bubble, and aesthetic Unicode styles built for bios, display names, comments, and captions.",
    inputPlaceholder: "Type your Instagram bio line, name, or caption...",
    styleIds: [
      "bold-sans",
      "script",
      "bold-script",
      "small-caps",
      "sans-italic",
      "italic",
      "bubble",
      "double-struck",
      "aesthetic-spaced",
      "vaporwave",
      "cursive-sparkle",
      "symbol-hearts",
      "symbol-corner-brackets",
      "flower-decorated",
    ],
    ogImage: "/og/instagram-fonts.png",
    examplePhrases: ["Digital Creator", "Welcome to my feed", "New post live"],
    howItWorks: [
      "Instagram does not let you upload custom font files into bios or captions, so Instagram font generators transform standard Latin letters into visually styled Unicode symbols.",
      "All transformations run locally in your browser—never paste passwords or private info into any online tool, and note that our generator never transmits your text to a server.",
    ],
    howToUse: [
      "Type your Instagram bio line, display name, or caption hook into the input box above.",
      "Preview the styles best suited for Instagram's layout updating live in real time.",
      "Tap or click your favorite box to copy it, open Instagram → Edit Profile (or your caption), and paste.",
    ],
    useCases: [
      "Highlighting your Name field and key bio lines so visitors scan your profile quickly.",
      "Adding clean small-caps headers above links, locations, or contact details.",
      "Styling first-line caption hooks and highlight cover descriptions.",
    ],
    compatibility: [
      "Bold Sans, Sans Italic, Small Caps, Bold Cursive, and Bubble styles generally display cleanly on modern iOS and Android versions of the Instagram app.",
      "Always preview your bio on your phone after saving, as Instagram occasionally trims very wide fullwidth lines or counts certain complex symbols differently toward bio limits.",
    ],
    limitations: [
      "Instagram's search works best on plain text—avoid styling searchable keywords in your Name field if you want people to find your account easily by search.",
      "Screen readers may skip or misread stylized Unicode bios. Keep essential info like business hours, email, or accessibility notes in normal readable text.",
    ],
    faqs: [
      {
        question: "Will using fancy Unicode fonts hurt my Instagram reach or get me banned?",
        answer:
          "Using standard Unicode characters does not violate Instagram's rules, though overly decorative text can be harder for viewers and screen readers to read. Use fancy styles sparingly for headings or short highlights.",
      },
      {
        question: "Which Instagram font styles look cleanest on iPhone and Android?",
        answer:
          "Bold Sans, Sans Italic, Small Caps, and Bold Cursive are among the cleanest and most consistent across both iOS and Android.",
      },
      {
        question: "Does Instagram count fancy Unicode letters normally in the 150-character bio limit?",
        answer:
          "Mathematical Unicode letters are astral-plane characters (2 UTF-16 code units each), so some apps count them as 2 characters toward strict bio limits. Keep bio lines concise.",
      },
      {
        question: "Can I use Instagram fonts for my @username?",
        answer:
          "No. Instagram @handles only allow plain lowercase letters, numbers, periods, and underscores. Use fancy Unicode text in your Name field, Bio, Captions, and Comments instead.",
      },
    ],
    relatedToolUrls: [
      "/",
      "/cursive-font-generator",
      "/bold-font-generator",
      "/small-text-generator",
      "/discord-fonts",
    ],
  },

  "discord-fonts": {
    slug: "discord-fonts",
    url: "/discord-fonts",
    shortTitle: "Discord Font Generator",
    categoryLabel: "Social Media",
    seoTitle: "Discord Fonts Generator – Stylish Nicknames, Bios & Channels",
    seoDescription:
      "Generate bold, gothic, monospace, small caps, and symbol-framed Unicode text for Discord display names, server channels, and About Me bios.",
    h1: "Discord Fonts – Stylish Nicknames & Server Text",
    intro:
      "Customize Discord display names, About Me bios, role labels, and server channel headers with crisp Unicode styles that work where Discord Markdown does not.",
    inputPlaceholder: "Type a Discord nickname, channel title, or bio...",
    styleIds: [
      "bold-sans",
      "small-caps",
      "monospace",
      "gothic",
      "bold-fraktur",
      "double-struck",
      "bubble",
      "negative-circle",
      "symbol-corner-brackets",
      "bracket-decorated",
      "symbol-wings",
      "symbol-crown",
      "upside-down",
      "glitch-text",
    ],
    ogImage: "/og/discord-fonts.png",
    examplePhrases: ["announcements", "Server Admin", "General Chat"],
    howItWorks: [
      "Discord supports Markdown (**bold**, *italic*) inside chat messages, but NOT inside Display Names, Server Names, Role Titles, or Channel Names. Unicode fancy text fills that gap using standard Unicode characters.",
      "Every transformation happens locally in your browser with safe input and combining-mark limits so Discord chats stay clean and responsive.",
    ],
    howToUse: [
      "Type your Discord display name, role title, or channel heading above.",
      "Browse Discord-friendly Unicode styles and bracket dividers updating live as you type.",
      "Click any box to copy, then paste directly into Discord User Settings → Profiles or Server Settings.",
    ],
    useCases: [
      "Organizing server categories and text channels with crisp 『 』 or 【 】 brackets and Small Caps.",
      "Styling your global Display Name or server-specific Nickname.",
      "Creating clean headings in your Discord About Me profile section.",
    ],
    compatibility: [
      "Small Caps, Monospace, Bold Sans, Corner Brackets (『』), and Heavy Brackets (【】) are widely popular in Discord servers and render clearly on Windows, macOS, Linux, iOS, and Android.",
      "Discord automatically lowercases and hyphenates certain ASCII text in text-channel names, whereas Unicode Small Caps and brackets often stay visually distinct.",
    ],
    limitations: [
      "Many Discord moderation bots and server rules require mentionable plain-text nicknames so members can easily @ping you. Check your server's nickname policy first.",
      "Discord usernames (@handle) only allow lowercase Latin letters, numbers, underscores, and periods—use fancy fonts in your Display Name, Server Nickname, or About Me bio instead.",
    ],
    faqs: [
      {
        question: "Why use Unicode fonts on Discord if Discord already has Markdown?",
        answer:
          "Discord Markdown works inside messages and bios, but it does not work in Display Names, Server Nicknames, Channel Names, or Role Titles. Unicode styles let you customize those fields cleanly.",
      },
      {
        question: "Which styles work best for Discord channel names?",
        answer:
          "Small Caps paired with Corner Brackets (『』) or Heavy Brackets (【】) keep channel lists tidy, scannable, and readable on both desktop and mobile.",
      },
      {
        question: "Will people still be able to @mention me if I style my Display Name?",
        answer:
          "People can always mention you by your plain @username, though some servers prefer plain-text nicknames so typing the first few letters of your display name auto-completes easily.",
      },
      {
        question: "Is Glitch text safe to paste into Discord?",
        answer:
          "Our Glitch style caps combining marks strictly at 3 marks per character (well below our 10-mark safety ceiling) so it won't freeze chat windows, though individual servers may still moderate Zalgo/glitch messages.",
      },
    ],
    relatedToolUrls: [
      "/",
      "/gothic-font-generator",
      "/bold-font-generator",
      "/fancy-symbols",
      "/instagram-fonts",
    ],
  },
};

export const MVP_TOOL_SLUGS: readonly MvpToolSlug[] = Object.keys(
  MVP_TOOL_PAGES,
) as MvpToolSlug[];

export function getMvpToolConfig(slug: MvpToolSlug): ToolPageConfig {
  return MVP_TOOL_PAGES[slug];
}

