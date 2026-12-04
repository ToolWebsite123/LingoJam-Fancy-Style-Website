import type { ToolPageConfig } from "@/content/tools/mvp-tools";

export type Phase4PlatformSlug =
  | "instagram-bio-fonts"
  | "tiktok-fonts"
  | "whatsapp-fonts"
  | "facebook-fonts"
  | "x-fonts";

/**
 * PRD Section 10.4, 10.8 & 19 (Phase 4) — All 5 remaining Social Platform tool pages.
 */
export const PHASE4_PLATFORM_PAGES: Readonly<
  Record<Phase4PlatformSlug, ToolPageConfig<Phase4PlatformSlug>>
> = {
  "instagram-bio-fonts": {
    slug: "instagram-bio-fonts",
    url: "/instagram-bio-fonts",
    shortTitle: "Instagram Bio Fonts",
    categoryLabel: "Social Media",
    seoTitle: "Instagram Bio Fonts – Aesthetic Copy & Paste Profile Text",
    seoDescription:
      "Design clean, scannable Instagram bios with curated Small Caps, Bold Sans, Cursive, and aesthetic Unicode frames plus live Instagram Bio Preview.",
    h1: "Instagram Bio Fonts – Aesthetic Profile Text",
    intro:
      "Craft crisp, scannable Instagram bios with high-compatibility Unicode fonts, live Instagram Bio simulation preview, and honest character-count tips.",
    inputPlaceholder: "Type your Instagram bio headline or line...",
    styleIds: [
      "small-caps",
      "bold-sans",
      "bold-script",
      "sans-italic",
      "monospace",
      "aesthetic-spaced",
      "cursive-sparkle",
      "symbol-hearts",
      "flower-decorated",
      "symbol-corner-brackets",
      "bubble",
      "italic",
    ],
    ogImage: "/og/instagram-bio-fonts.png",
    examplePhrases: ["Digital Designer", "NYC · Est. 2026", "Links below"],
    howItWorks: [
      "Instagram bios cap out at 150 characters and strip HTML or rich-text styling. Our bio generator converts Latin text into compact Unicode styles tailored specifically for short bio lines and visual hierarchy.",
      "Use the live Instagram Bio Preview below the cards to check line breaks and balance before pasting into Instagram → Edit Profile.",
    ],
    howToUse: [
      "Type a short bio line, role title, or call-to-action above.",
      "Compare clean Small Caps, Bold Sans, and Cursive options updating live.",
      "Preview your pick in the simulated Instagram Bio mockup, copy with one click, and paste into Edit Profile.",
    ],
    useCases: [
      "Clean two-line creator bios pairing a Bold Sans role with Small Caps location.",
      "Highlighting a brand tagline or link-in-bio arrow without clutter.",
      "Styling minimalist portfolio and photography profile headers.",
    ],
    compatibility: [
      "Small Caps, Bold Sans, Bold Cursive, Sans Italic, and Monospace render reliably on modern iPhone and Android Instagram builds.",
      "Remember that astral-plane mathematical symbols count as 2 UTF-16 code units in some fields—keep bio lines concise.",
    ],
    limitations: [
      "Instagram search matches plain text better than mathematical Unicode letters; keep searchable job titles in plain text if discovery matters.",
      "Screen readers may skip mathematical Unicode characters—keep business emails and booking details in plain readable text.",
    ],
    faqs: [
      {
        question: "How is Instagram Bio Fonts different from Instagram Fonts?",
        answer:
          "Instagram Bio Fonts focuses specifically on compact, scannable bio lines (Small Caps, Monospace, Bold Sans, and light frames) paired with a live Instagram Bio Preview, while Instagram Fonts covers broader caption, Reels, and comment styles.",
      },
      {
        question: "Why did Instagram cut off my fancy bio before 150 letters?",
        answer:
          "Mathematical Unicode letters use surrogate pairs (2 UTF-16 code units each), so 70 fancy letters can consume ~140 units of Instagram's 150-unit bio cap.",
      },
      {
        question: "Which bio font is easiest to read on both iOS and Android?",
        answer:
          "Bold Sans and Small Caps are the crispest and most consistent across iOS San Francisco and Android Roboto fallback fonts.",
      },
      {
        question: "Can I preview how my bio looks before updating Instagram?",
        answer:
          "Yes—use the simulated Instagram Bio Preview right below the generator (note that it is a visual approximation).",
      },
    ],
    relatedToolUrls: [
      "/instagram-fonts",
      "/small-caps-generator",
      "/cursive-font-generator",
      "/tiktok-fonts",
      "/",
    ],
  },

  "tiktok-fonts": {
    slug: "tiktok-fonts",
    url: "/tiktok-fonts",
    shortTitle: "TikTok Fonts",
    categoryLabel: "Social Media",
    seoTitle: "TikTok Fonts Generator – Stylish Bio, Nickname & Comment Text",
    seoDescription:
      "Create eye-catching Unicode fonts for TikTok bios, display names, captions, and comments with live TikTok Bio preview and cross-device compatibility checks.",
    h1: "TikTok Fonts – Stylish Text for Bios & Captions",
    intro:
      "Make your TikTok display name, 80-character bio, and pinned comments pop with clean bold, bubble, cursive, aesthetic, and symbol-framed Unicode styles.",
    inputPlaceholder: "Type your TikTok nickname, bio, or comment...",
    styleIds: [
      "bold-sans",
      "bold-script",
      "bubble",
      "small-caps",
      "vaporwave",
      "sans-bold-italic",
      "gothic",
      "double-struck",
      "cursive-sparkle",
      "star-decorated",
      "symbol-hearts",
      "symbol-wings",
    ],
    ogImage: "/og/tiktok-fonts.png",
    examplePhrases: ["Daily Edits", "New Video Live", "Creator Hub"],
    howItWorks: [
      "TikTok profiles only allow 80 characters in the bio and 30 characters in the Name field, with no built-in font picker. Unicode fonts swap standard Latin characters for stylized mathematical, enclosed, and fullwidth characters that copy and paste cleanly.",
      "Every transformation runs locally in your browser with zero account login or API calls.",
    ],
    howToUse: [
      "Enter a short TikTok display name, bio tagline, or caption hook above.",
      "Browse 12 TikTok-ready Unicode styles updating live in the card grid.",
      "Check the simulated TikTok Bio Preview below, click Copy, and paste inside TikTok → Edit Profile.",
    ],
    useCases: [
      "Standing out in busy TikTok comment sections and pinned creator replies.",
      "Styling compact 80-character TikTok bios with Small Caps or Bold Sans.",
      "Creating aesthetic display names for editing, gaming, and music accounts.",
    ],
    compatibility: [
      "Bold Sans, Small Caps, Bubble, and Bold Cursive display cleanly on modern TikTok iOS and Android apps.",
      "TikTok @usernames allow only plain lowercase letters, numbers, underscores, and periods—use fancy text in your Name field, Bio, and Comments instead.",
    ],
    limitations: [
      "TikTok's 80-character bio limit is tight, and astral Unicode characters can count double—keep styled bio lines short.",
      "Screen readers may skip mathematical Unicode characters, so keep essential links and disclaimers in plain text.",
    ],
    faqs: [
      {
        question: "Can I use TikTok fonts in my @username?",
        answer:
          "No. TikTok restricts @usernames to plain ASCII letters, numbers, underscores, and periods. You can use Unicode fancy text in your Display Name, Bio, Video Captions, and Comments.",
      },
      {
        question: "Which TikTok font styles work best for the 80-character bio?",
        answer:
          "Small Caps and Bold Sans keep text crisp, compact, and readable even on smaller phone screens.",
      },
      {
        question: "Will fancy fonts stop my TikTok comments from showing?",
        answer:
          "Standard Bold, Cursive, Bubble, and Small Caps Unicode characters work normally in comments, though stacked Zalgo/glitch text may be filtered by spam controls.",
      },
      {
        question: "Are TikTok fonts safe for my account?",
        answer:
          "Yes—they are plain Unicode characters, not third-party mods or hacks, and never require logging into your TikTok account.",
      },
    ],
    relatedToolUrls: [
      "/instagram-fonts",
      "/instagram-bio-fonts",
      "/discord-fonts",
      "/bubble-text-generator",
      "/",
    ],
  },

  "whatsapp-fonts": {
    slug: "whatsapp-fonts",
    url: "/whatsapp-fonts",
    shortTitle: "WhatsApp Fonts",
    categoryLabel: "Social Media",
    seoTitle: "WhatsApp Fonts Generator – Stylish Chats, Status & About Text",
    seoDescription:
      "Go beyond WhatsApp's basic bold and italic shortcuts with Cursive, Gothic, Bubble, Small Caps, and Monospace Unicode text plus live WhatsApp chat preview.",
    h1: "WhatsApp Fonts – Stylish Text for Chats & Status",
    intro:
      "Style WhatsApp display names, About lines, Status updates, group names, and messages with Unicode alphabets that go far beyond basic `*bold*` and `_italic_`.",
    inputPlaceholder: "Type a WhatsApp status, About line, or message...",
    styleIds: [
      "bold",
      "bold-sans",
      "bold-script",
      "italic",
      "small-caps",
      "monospace",
      "bubble",
      "gothic",
      "double-struck",
      "heart-decorated",
      "star-decorated",
      "flower-decorated",
    ],
    ogImage: "/og/whatsapp-fonts.png",
    examplePhrases: ["Available", "Good Morning!", "Family Group"],
    howItWorks: [
      "WhatsApp supports simple chat formatting (`*bold*`, `_italic_`, `~strike~`, `` `mono` ``) inside messages, but none of those shortcuts work in your Profile Name, About section, Group Name, or Broadcast titles.",
      "Unicode fancy text works in ALL of those fields—and unlocks cursive, bubble, gothic, double-struck, and decorated frames inside chats too.",
    ],
    howToUse: [
      "Type your WhatsApp name, About tagline, or chat greeting above.",
      "Preview styles updating live and check the simulated WhatsApp chat bubble below.",
      "Tap or click Copy and paste directly into WhatsApp on Android, iPhone, or WhatsApp Web.",
    ],
    useCases: [
      "Stylish WhatsApp Profile Names and About status lines.",
      "Clean Small Caps or bracketed titles for WhatsApp Groups and Communities.",
      "Festive greetings, birthday wishes, and text-only Status slides.",
    ],
    compatibility: [
      "Bold, Bold Sans, Small Caps, Monospace, and Bold Cursive render reliably across WhatsApp on iOS, Android, Windows, macOS, and Web.",
      "Non-Latin languages like Urdu, Arabic, and Hindi stay completely intact inside Decorative frames (★, ♡, ✿).",
    ],
    limitations: [
      "Avoid styling phone numbers, addresses, or important instructions with Unicode alphabets so recipients can copy, tap, and search messages easily.",
      "Older Android devices may display rare script brackets as empty boxes—stick to standard stars, hearts, and clean alphabets for broad family groups.",
    ],
    faqs: [
      {
        question: "Why use WhatsApp Unicode fonts if WhatsApp already has *bold*?",
        answer:
          "WhatsApp's `*bold*` only works inside chat messages—not in your Profile Name, About line, or Group titles—and does not offer Cursive, Gothic, Bubble, or Small Caps styles.",
      },
      {
        question: "Do WhatsApp Unicode fonts work on WhatsApp Web and Desktop?",
        answer:
          "Yes—standard Unicode characters display across WhatsApp mobile apps and WhatsApp Web/Desktop.",
      },
      {
        question: "Can I decorate Urdu or Arabic WhatsApp statuses?",
        answer:
          "Yes—use Heart, Star, or Flower decorated frames to wrap Urdu or Arabic text while keeping your script letters completely untouched.",
      },
      {
        question: "Are my WhatsApp messages stored anywhere?",
        answer:
          "No. Everything converts locally in your browser with zero server transmission.",
      },
    ],
    relatedToolUrls: [
      "/instagram-fonts",
      "/facebook-fonts",
      "/decorated-text-generator",
      "/cursive-font-generator",
      "/",
    ],
  },

  "facebook-fonts": {
    slug: "facebook-fonts",
    url: "/facebook-fonts",
    shortTitle: "Facebook Fonts",
    categoryLabel: "Social Media",
    seoTitle: "Facebook Fonts Generator – Bold, Cursive & Stylish Post Text",
    seoDescription:
      "Make Facebook posts, page updates, bios, and comments easier to scan with Bold, Italic, Cursive, Small Caps, and Monospace Unicode text plus Facebook post preview.",
    h1: "Facebook Fonts – Stylish Text for Posts & Bios",
    intro:
      "Add clean headlines, bold emphasis, and aesthetic flair to Facebook posts, Group announcements, Page bios, and comments where Facebook provides no rich-text formatting.",
    inputPlaceholder: "Type a Facebook headline, quote, or bio...",
    styleIds: [
      "bold",
      "bold-sans",
      "italic",
      "bold-italic",
      "bold-script",
      "small-caps",
      "double-struck",
      "monospace",
      "gothic",
      "bubble",
      "bracket-decorated",
      "star-decorated",
    ],
    ogImage: "/og/facebook-fonts.png",
    examplePhrases: ["BIG ANNOUNCEMENT", "Weekend Sale Live", "Community Update"],
    howItWorks: [
      "Personal Facebook posts, comments, and profile intros do not offer a formatting toolbar. By mapping English letters to standard Unicode Bold, Italic, Script, and Small Caps characters, you can structure longer posts with clear visual headings.",
      "Everything runs locally in your browser so drafts stay private.",
    ],
    howToUse: [
      "Enter a Facebook post headline, quote, or bio line above.",
      "Pick a readable style such as Bold Sans for headlines or Italic for quotes.",
      "Preview in the simulated Facebook Post mockup below, copy with one click, and paste into Facebook.",
    ],
    useCases: [
      "Bold section headlines inside longer Facebook Group posts and event announcements.",
      "Clean italicized book quotes and community highlights.",
      "Distinctive Facebook Page intro bios and pinned comment callouts.",
    ],
    compatibility: [
      "Bold, Bold Sans, Italic, Bold Italic, Small Caps, and Monospace render reliably across Facebook's mobile app and desktop web feed.",
      "Note: Facebook's real-name policy restricts decorative symbols inside personal account legal names—use fancy fonts in your Bio, Posts, and Comments instead.",
    ],
    limitations: [
      "Facebook's internal search indexes normal text far better than mathematical Unicode characters; style only short headings and keep body copy plain.",
      "Screen readers may skip or misread mathematical bold/italic characters—avoid styling full paragraphs.",
    ],
    faqs: [
      {
        question: "Can I use Facebook fonts for my personal account name?",
        answer:
          "Facebook enforces a real-name policy that blocks unusual Unicode symbols in personal account names. Use fancy Unicode text in your Intro Bio, Posts, Stories, and Comments instead.",
      },
      {
        question: "Which style looks most natural for Facebook post headings?",
        answer:
          "Bold Sans blends directly with Facebook's sans-serif feed typography and supports digits 0–9 for dates, prices, and times.",
      },
      {
        question: "Does styling my Facebook headline hurt reach?",
        answer:
          "Keep Unicode styling limited to a short 3–6 word headline and write the main post body in plain text so both screen readers and Facebook search understand your post.",
      },
      {
        question: "Can I copy plain text back easily?",
        answer:
          "Yes—use the 'Copy plain text' link directly beneath the generated cards.",
      },
    ],
    relatedToolUrls: [
      "/bold-font-generator",
      "/italic-font-generator",
      "/whatsapp-fonts",
      "/x-fonts",
      "/",
    ],
  },

  "x-fonts": {
    slug: "x-fonts",
    url: "/x-fonts",
    shortTitle: "X Fonts",
    categoryLabel: "Social Media",
    seoTitle: "X (Twitter) Fonts Generator – Bold, Italic & Monospace Profile Text",
    seoDescription:
      "Style X (Twitter) display names, bios, thread headers, and posts with crisp Bold Sans, Italic, Monospace, and Small Caps Unicode text plus live X Profile preview.",
    h1: "X Fonts – Stylish Text for Bios, Threads & Names",
    intro:
      "Give your X (formerly Twitter) display name, bio, and thread hooks clean visual structure with sharp Unicode Bold Sans, Italic, Monospace, and Small Caps styles.",
    inputPlaceholder: "Type an X display name, bio line, or thread hook...",
    styleIds: [
      "bold-sans",
      "italic",
      "sans-italic",
      "monospace",
      "small-caps",
      "bold",
      "bold-italic",
      "double-struck",
      "fullwidth",
      "bubble",
      "gothic",
      "bold-script",
    ],
    ogImage: "/og/x-fonts.png",
    examplePhrases: ["Thread: 5 Lessons", "Building in Public", "Design & Code"],
    howItWorks: [
      "Standard X accounts do not have native bold or italic formatting in bios, display names, or free posts. Unicode fonts let you emphasize key words or thread numbers using standard plain-text Unicode symbols.",
      "Always keep searchable keywords and @mentions in plain text so replies, hashtags, and X search continue working normally.",
    ],
    howToUse: [
      "Enter a short display name, bio tagline, or thread title in the input bar above.",
      "Preview sharp Monospace, Bold Sans, Italic, and Small Caps styles updating live.",
      "Test in the simulated X Profile preview below, copy in one click, and paste into X.",
    ],
    useCases: [
      "Crisp Monospace or Small Caps accents in developer and founder X bios.",
      "Short bold thread hooks and numbered list titles in plain-text posts.",
      "Minimalist stylized display names paired with your normal @handle.",
    ],
    compatibility: [
      "Bold Sans, Sans Italic, Monospace, and Small Caps render sharply on X for iOS, Android, and Web.",
      "X counts astral Unicode characters as 2 weighted characters toward post limits—keep styled text brief.",
    ],
    limitations: [
      "Hashtags (#topic) and @mentions break if styled in mathematical Unicode—always leave hashtags, handles, and URLs in plain ASCII text.",
      "Screen readers used widely in the X community struggle with mathematical Unicode text; avoid styling entire posts.",
    ],
    faqs: [
      {
        question: "Do hashtags work if I convert them to X fancy fonts?",
        answer:
          "No. Converting `#Design` into bold Unicode breaks the clickable hashtag link. Keep `#hashtags`, `@mentions`, and links in normal plain text.",
      },
      {
        question: "How does X count fancy Unicode characters toward the 280-character limit?",
        answer:
          "Mathematical Unicode letters reside in the astral plane and typically count as 2 characters each under X's character weighting rules.",
      },
      {
        question: "Which X font looks best for tech and creator profiles?",
        answer:
          "Monospace and Small Caps give a clean minimalist aesthetic without looking cluttered in dark or light timelines.",
      },
      {
        question: "Can I use X fonts in my @handle?",
        answer:
          "No—X @handles only permit standard letters, digits, and underscores. Use Unicode styles in your Display Name, Bio, and Posts.",
      },
    ],
    relatedToolUrls: [
      "/monospace-font-generator",
      "/bold-font-generator",
      "/instagram-fonts",
      "/facebook-fonts",
      "/",
    ],
  },
};

export const PHASE4_PLATFORM_SLUGS = Object.keys(
  PHASE4_PLATFORM_PAGES,
) as Phase4PlatformSlug[];

