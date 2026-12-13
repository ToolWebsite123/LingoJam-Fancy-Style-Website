import type { ToolPageConfig } from "@/content/tools/mvp-tools";

export type Phase3ToolSlug =
  | "small-caps-generator"
  | "zalgo-text-generator"
  | "glitch-text-generator"
  | "vaporwave-text-generator"
  | "monospace-font-generator"
  | "mirror-text-generator"
  | "decorated-text-generator";

/**
 * PRD Section 10.8 & 19 (Phase 3) — Complete original content & configuration
 * for all 7 Phase 3 dedicated style tool landing pages.
 */
export const PHASE3_TOOL_PAGES: Readonly<
  Record<Phase3ToolSlug, ToolPageConfig<Phase3ToolSlug>>
> = {
  "small-caps-generator": {
    slug: "small-caps-generator",
    url: "/small-caps-generator",
    shortTitle: "Small Caps Generator",
    categoryLabel: "Font Styles",
    seoTitle: "Small Caps Generator – Copy & Paste Unicode Small Capitals",
    seoDescription:
      "Convert lowercase English letters into crisp Unicode Small Caps for Instagram bios, Discord channel headings, and clean minimalist labels. Instant browser conversion.",
    h1: "Small Caps Generator – Crisp Unicode Small Capitals",
    intro:
      "Transform ordinary lowercase letters into refined miniature capitals while keeping true uppercase letters, numbers, and punctuation cleanly proportioned.",
    inputPlaceholder: "Type a bio line, title, or Discord channel name...",
    styleIds: [
      "small-caps",
      "small-text",
      "aesthetic-spaced",
      "tiny-text",
      "superscript",
      "subscript",
    ],
    ogImage: "/og/small-caps-generator.png",
    examplePhrases: ["Minimal Bio", "Design Studio", "Est. 2026"],
    howItWorks: [
      "Unlike CSS `font-variant: small-caps` (which disappears when you copy and paste plain text), this generator maps lowercase Latin letters a–z directly to genuine Unicode Small Capital code points (such as ᴀ, ʙ, ᴄ, ᴅ, ᴇ).",
      "Uppercase letters stay regular capitals so Title Case headings retain natural visual hierarchy, while digits, spaces, punctuation, and emoji pass through intact.",
    ],
    howToUse: [
      "Type or paste your heading, bio tagline, or label into the input bar above.",
      "Compare Small Caps, Spaced Small Caps, Tiny Text, and Superscript updating live in your browser.",
      "Click any card or Copy button to copy immediately and paste into Instagram, Discord, X, or notes.",
    ],
    useCases: [
      "Clean, editorial section headers inside Instagram and TikTok bios (such as ʟᴏᴄᴀᴛɪᴏɴ, ᴄᴏɴᴛᴀᴄᴛ, or ᴇsᴛ. 2026).",
      "Uniform Discord server channel names paired with brackets like 『 ᴀɴɴᴏᴜɴᴄᴇᴍᴇɴᴛs 』.",
      "Subtle plain-text subheadings in YouTube video descriptions and social captions.",
      "Compact author credits and dates without relying on rich-text formatting.",
    ],
    compatibility: [
      "Unicode Small Capitals enjoy broad support across modern iOS, Android, Windows, macOS, and Linux browsers because they live mostly in the IPA Extensions and Phonetic Extensions blocks.",
      "Note that Unicode does not define a separate small-capital letter for 'x', so lowercase 'x' remains clean lowercase 'x' without producing a missing glyph box.",
    ],
    limitations: [
      "Small Caps converts Latin lowercase letters only. Urdu, Arabic, Hindi, and other non-Latin scripts stay untouched.",
      "Because small-capital glyphs come from phonetic Unicode blocks, screen readers may read words letter by letter—use normal plain text for critical links and announcements.",
    ],
    faqs: [
      {
        question: "How is Small Caps different from Tiny Text or Superscript?",
        answer:
          "Small Caps keeps letters sitting evenly on the normal baseline as miniature capitals (ʜᴇʟʟᴏ), whereas Superscript lifts letters above the baseline (ʰᵉˡˡᵒ) for footnotes or raised tags.",
      },
      {
        question: "Why doesn't capital typing change in Small Caps?",
        answer:
          "True typography keeps uppercase letters full-height and converts only lowercase letters into small capitals. Type in lowercase or Title Case (like 'Studio Name') for the classic small-caps effect.",
      },
      {
        question: "Does Small Caps work in Discord channel names?",
        answer:
          "Yes—Discord forces normal ASCII channel names to lowercase, whereas Unicode Small Caps keep a crisp uppercase-style look in your server sidebar.",
      },
      {
        question: "Does Small Caps change numbers or emoji?",
        answer:
          "No. Digits 0–9, punctuation, and emoji remain completely unchanged.",
      },
    ],
    relatedToolUrls: [
      "/",
      "/small-text-generator",
      "/monospace-font-generator",
      "/instagram-fonts",
      "/discord-fonts",
    ],
  },

  "zalgo-text-generator": {
    slug: "zalgo-text-generator",
    url: "/zalgo-text-generator",
    shortTitle: "Zalgo Text Generator",
    categoryLabel: "Special Styles",
    seoTitle: "Zalgo Text Generator – Safe Creepy & Cursed Unicode Text",
    seoDescription:
      "Create eerie Zalgo and creepy stacked Unicode text with built-in combining-mark safety limits (<= 10 marks per character) so browsers and chat apps stay responsive.",
    h1: "Zalgo Text Generator – Safe Creepy & Cursed Text",
    intro:
      "Generate spooky, corrupted, dripping Unicode text for memes, Halloween posts, and horror aesthetics—strictly capped at safe combining-mark limits so it never freezes browsers.",
    inputPlaceholder: "Type a spooky phrase or username...",
    styleIds: [
      "zalgo",
      "zalgo-mild",
      "zalgo-max",
      "cursed-gothic",
      "combining-marks",
      "glitch-text",
    ],
    ogImage: "/og/zalgo-text-generator.png",
    examplePhrases: ["System Error", "Beware", "Glitch Mode"],
    howItWorks: [
      "Zalgo text works by attaching Unicode Combining Diacritical Marks (characters from U+0300–U+036F designed for accents above, through, and below letters) onto each base letter.",
      "Uncontrolled Zalgo tools can stack 50–100 marks per letter and lag or crash mobile browsers. Our engine enforces a strict cap of at most 10 combining marks per character and a 1,000-character input cap so rendering stays fast and predictable.",
    ],
    howToUse: [
      "Type a short word, spooky caption, or meme punchline above.",
      "Preview Zalgo Text alongside Glitch Text and Gothic Fraktur updating live.",
      "Click the Zalgo card to copy and paste into Discord, Reddit comments, or captions.",
    ],
    useCases: [
      "Creepy meme captions, ARG clues, and horror-themed social media posts.",
      "Halloween display names and spooky Discord status messages.",
      "Short corrupted-terminal effects in gaming server announcements.",
    ],
    compatibility: [
      "Modern browsers on Windows, macOS, iOS, and Android render Unicode Combining Diacritical Marks cleanly, though vertical overflow height varies by app line-height clipping.",
      "Some chat apps and moderation bots automatically strip heavy combining-mark text to keep channels tidy.",
    ],
    limitations: [
      "Never use Zalgo text for important information, links, or long paragraphs—it is unreadable to screen readers and visually obscured.",
      "Some platforms count every combining mark as a separate character toward strict bio or username length limits.",
    ],
    faqs: [
      {
        question: "Why does LingoJam cap Zalgo at 10 combining marks per character?",
        answer:
          "Extreme Zalgo generators stack dozens of diacritics onto every letter, which can slow down mobile phones, trigger anti-spam filters, or overlap surrounding app buttons. Capping at 10 marks keeps the spooky look while protecting browser performance.",
      },
      {
        question: "Why did my Zalgo text get cut off at the top or bottom?",
        answer:
          "Many apps use CSS `overflow: hidden` on usernames and single-line fields, which clips combining marks extending far above or below the text line.",
      },
      {
        question: "Is Zalgo text allowed on Discord and Instagram?",
        answer:
          "It uses standard Unicode characters, though individual Discord servers often have AutoMod rules against excessive Zalgo in chat channels. Always respect server rules.",
      },
      {
        question: "What is the difference between Zalgo and Glitch Text?",
        answer:
          "Zalgo layers heavier vertical diacritics above and below letters for a dripping horror look, while Glitch Text uses lighter horizontal and overlay static marks that stay more readable.",
      },
    ],
    relatedToolUrls: [
      "/",
      "/glitch-text-generator",
      "/gothic-font-generator",
      "/upside-down-text",
      "/discord-fonts",
    ],
  },

  "glitch-text-generator": {
    slug: "glitch-text-generator",
    url: "/glitch-text-generator",
    shortTitle: "Glitch Text Generator",
    categoryLabel: "Special Styles",
    seoTitle: "Glitch Text Generator – Cyberpunk & Distorted Unicode Text",
    seoDescription:
      "Turn ordinary text into cyberpunk static and distorted glitch Unicode characters with safe combining-mark limits. Copy and paste into bios, chats, and gaming tags.",
    h1: "Glitch Text Generator – Distorted Cyberpunk Text",
    intro:
      "Add crisp digital static, signal distortion, and cyberpunk glitch energy to short titles and handles—using controlled Unicode combining marks that stay readable and fast.",
    inputPlaceholder: "Type a cyberpunk handle or title to glitch...",
    styleIds: [
      "glitch-text",
      "cyber-glitch",
      "combining-marks",
      "zalgo-mild",
      "zalgo",
      "zalgo-max",
    ],
    ogImage: "/og/glitch-text-generator.png",
    examplePhrases: ["CYBERPUNK", "Signal Lost", "Override 01"],
    howItWorks: [
      "Glitch Text pairs your characters with carefully selected Unicode combining overlays, strokes, and light diacritic static—staying well within our strict 10-mark-per-character safety limit.",
      "Unlike heavy Zalgo distortion, Glitch Text prioritizes horizontal signal texture so short titles remain recognizable across social feeds and gaming lobbies.",
    ],
    howToUse: [
      "Enter a short word, cyberpunk tag, or title in the live input bar above.",
      "Preview Glitch Text side-by-side with Zalgo, Vaporwave, and Monospace styles.",
      "Click the Glitch Text card to copy instantly and paste into your profile or post.",
    ],
    useCases: [
      "Cyberpunk, synthwave, and sci-fi themed Discord bios and channel headers.",
      "Stylized video titles, gaming clan intros, and edgy aesthetic captions.",
      "Short hacker-aesthetic accents paired with Monospace code text.",
    ],
    compatibility: [
      "Works across modern desktop and mobile browsers supporting Unicode Combining Diacritical Marks.",
      "Keep glitched phrases short (1–4 words) because combining marks count toward character caps on social platforms.",
    ],
    limitations: [
      "Game username filters frequently block combining diacritical marks in account handles—always test inside the game before committing a rename.",
      "Screen readers cannot pronounce combining-mark glitch text normally; use plain text for essential info.",
    ],
    faqs: [
      {
        question: "How is Glitch Text different from Zalgo Text?",
        answer:
          "Glitch Text applies lighter, controlled static marks that stay closer to the text baseline so words remain readable, whereas Zalgo creates tall vertical dripping stacks.",
      },
      {
        question: "Will Glitch Text slow down my phone or browser?",
        answer:
          "No. Our engine strictly caps combining marks at <= 10 per character and enforces a 1,000-character input limit so every render stays smooth.",
      },
      {
        question: "Does Glitch Text work with numbers and spaces?",
        answer:
          "Spaces stay cleanly unglitched so word boundaries stay clear, while letters and digits receive balanced static marks.",
      },
      {
        question: "Can I copy plain text if a site blocks glitch marks?",
        answer:
          "Yes—use the 'Copy plain text' link directly under the results anytime.",
      },
    ],
    relatedToolUrls: [
      "/",
      "/zalgo-text-generator",
      "/vaporwave-text-generator",
      "/monospace-font-generator",
      "/discord-fonts",
    ],
  },

  "vaporwave-text-generator": {
    slug: "vaporwave-text-generator",
    url: "/vaporwave-text-generator",
    shortTitle: "Vaporwave Text Generator",
    categoryLabel: "Special Styles",
    seoTitle: "Vaporwave Text Generator – Aesthetic Fullwidth Wide Text",
    seoDescription:
      "Convert normal text into iconic retro Vaporwave and wide Fullwidth Unicode characters (ＡＥＳＴＨＥＴＩＣ). Instant copy-and-paste for bios, playlists, and captions.",
    h1: "Vaporwave Text Generator – Wide Aesthetic Fullwidth Text",
    intro:
      "Create iconic retro 80s/90s wide-spaced Vaporwave typography using Unicode Fullwidth characters—perfect for aesthetic bios, lo-fi playlists, and standout headers.",
    inputPlaceholder: "Type a word or phrase for aesthetic wide spacing...",
    styleIds: [
      "vaporwave",
      "fullwidth",
      "spaced-text",
      "aesthetic-spaced",
      "italic-spaced",
      "bubble-spaced",
    ],
    ogImage: "/og/vaporwave-text-generator.png",
    examplePhrases: ["AESTHETIC", "Midnight Drive", "Lo-Fi 1995"],
    howItWorks: [
      "Vaporwave aesthetic text uses the Unicode Halfwidth and Fullwidth Forms block (U+FF01–U+FF5E), originally created so Latin letters align cleanly with fixed-width Japanese and Chinese typography.",
      "Each printable ASCII letter, digit, and punctuation mark shifts to its wide fullwidth counterpart, paired with ideographic fullwidth spacing for that unmistakable retro wide rhythm.",
    ],
    howToUse: [
      "Type your phrase, playlist title, or bio header into the input field above.",
      "Compare Vaporwave (extra airy spacing), Fullwidth (compact wide letters), and Spaced Small Caps live.",
      "Click any card to copy and paste straight into Spotify playlists, Instagram bios, Discord, or Tumblr.",
    ],
    useCases: [
      "Retro synthwave, city-pop, and lo-fi playlist titles and album captions.",
      "Minimalist wide-spaced headers in Instagram, TikTok, and X bios.",
      "Clean Japanese-bracketed Discord channel names like 『 ＶＡＰＯＲＷＡＶＥ 』.",
    ],
    compatibility: [
      "Fullwidth Latin letters and digits are among the highest-compatibility fancy Unicode styles—supported natively across Windows, macOS, iOS, Android, and virtually all social apps.",
      "Unlike Mathematical Alphanumeric alphabets, Fullwidth converts BOTH letters (A–Z, a–z), digits (0–9), AND common punctuation (! ? . ,).",
    ],
    limitations: [
      "Wide characters take roughly twice the horizontal width of normal letters, so long lines may wrap awkwardly on narrow mobile screens.",
      "Screen readers may announce fullwidth text slowly or character by character; reserve it for short headers and titles.",
    ],
    faqs: [
      {
        question: "What is the difference between Vaporwave and Fullwidth?",
        answer:
          "Both use Unicode Fullwidth characters (ＡＢＣ), while Vaporwave adds extra airy spacing between glyphs for the classic stretched 90s aesthetic look.",
      },
      {
        question: "Does Vaporwave convert numbers and punctuation too?",
        answer:
          "Yes—Fullwidth Unicode includes wide versions of all digits 0–9 (０–９) and standard ASCII punctuation marks like ！, ？, and ＠.",
      },
      {
        question: "Why is Vaporwave text more compatible than Gothic or Cursive?",
        answer:
          "Fullwidth forms reside in the Basic Multilingual Plane (BMP, U+FF00 block) and have been included in standard operating system fonts for decades, reducing missing-box issues on older phones.",
      },
      {
        question: "Will Vaporwave break emoji in my text?",
        answer:
          "No. Our engine leaves emoji and non-ASCII characters untouched while converting ASCII letters and numbers.",
      },
    ],
    relatedToolUrls: [
      "/",
      "/monospace-font-generator",
      "/small-caps-generator",
      "/glitch-text-generator",
      "/instagram-fonts",
    ],
  },

  "monospace-font-generator": {
    slug: "monospace-font-generator",
    url: "/monospace-font-generator",
    shortTitle: "Monospace Font Generator",
    categoryLabel: "Font Styles",
    seoTitle: "Monospace Font Generator – Fixed-Width Typewriter Unicode Text",
    seoDescription:
      "Convert plain text into crisp fixed-width Monospace typewriter Unicode letters and digits for bios, code-style captions, and clean alignment. Copy in one click.",
    h1: "Monospace Font Generator – Typewriter Fixed-Width Text",
    intro:
      "Give bios, captions, and plain-text posts a clean coding and typewriter aesthetic with fixed-width Unicode Monospace letters and digits that copy and paste anywhere.",
    inputPlaceholder: "Type a handle, date, or snippet for monospace...",
    styleIds: [
      "monospace",
      "clean-sans",
      "fullwidth",
      "spaced-text",
      "double-struck",
      "stroked-latin",
    ],
    ogImage: "/og/monospace-font-generator.png",
    examplePhrases: ["dev.mode 2026", "v1.0.4", "Hello World"],
    howItWorks: [
      "This tool maps Latin letters (A–Z, a–z) and digits (0–9) to the Unicode Mathematical Monospace block (U+1D670–U+1D6A3 and U+1D7F6–U+1D7FF), where every character occupies an equal horizontal slot like a mechanical typewriter or code editor.",
      "Because it produces plain Unicode text rather than Markdown backticks, it keeps its typewriter appearance even on platforms like Instagram, TikTok, or X that do not support inline code formatting.",
    ],
    howToUse: [
      "Type your name, version tag, date, or short phrase in the box above.",
      "Preview Monospace alongside Clean Sans, Bold Sans, and Small Caps updating live.",
      "Click the Monospace card to copy immediately and paste into any bio, post, or profile.",
    ],
    useCases: [
      "Developer, designer, and tech-creator bios on Instagram, X, and LinkedIn.",
      "Clean tabular labels, dates, coordinates, and version numbers in plain-text captions.",
      "Minimalist typewriter quotes and Discord server info headers.",
    ],
    compatibility: [
      "Mathematical Monospace covers all 52 Latin letters (A–Z, a–z) and all 10 digits (0–9) contiguously with zero Unicode Letterlike holes, giving crisp rendering on modern iOS, Android, Windows, and macOS.",
      "Punctuation and spaces stay standard plain characters so URLs and punctuation remain legible.",
    ],
    limitations: [
      "Non-Latin scripts (such as Urdu, Arabic, or Hindi) do not have mathematical monospace equivalents and remain preserved in original form.",
      "Screen readers treat mathematical monospace glyphs as math symbols rather than normal words—use standard text for essential accessible information.",
    ],
    faqs: [
      {
        question: "Do numbers work in the Monospace Font Generator?",
        answer:
          "Yes—all digits 0 through 9 convert cleanly into matching fixed-width Unicode monospace digits (𝟶𝟷𝟸𝟹𝟺𝟻𝟼𝟽𝟾𝟿).",
      },
      {
        question: "Why use Unicode Monospace instead of Discord backticks?",
        answer:
          "Discord backticks (`code`) work only inside chat messages—not in Display Names, Server Names, Channel Names, or Instagram/TikTok bios. Unicode Monospace works inside plain-text profile fields.",
      },
      {
        question: "Does Monospace have any broken letters like Cursive or Italic?",
        answer:
          "No. Unlike Mathematical Script or Italic, the Mathematical Monospace Unicode block has zero gaps across A–Z, a–z, and 0–9.",
      },
      {
        question: "Is my entered text sent anywhere when converting?",
        answer:
          "Never. All transformations happen locally in your browser with zero server calls.",
      },
    ],
    relatedToolUrls: [
      "/",
      "/small-caps-generator",
      "/vaporwave-text-generator",
      "/bold-font-generator",
      "/discord-fonts",
    ],
  },

  "mirror-text-generator": {
    slug: "mirror-text-generator",
    url: "/mirror-text-generator",
    shortTitle: "Mirror Text Generator",
    categoryLabel: "Text Styles",
    seoTitle: "Mirror Text Generator – Reflect & Flip Text Backwards",
    seoDescription:
      "Create horizontally mirrored Unicode text approximations alongside Upside Down and Reversed text with emoji-safe grapheme splitting. Copy in one click.",
    h1: "Mirror Text Generator – Horizontally Reflected Text",
    intro:
      "Reflect words horizontally with backwards mirror-look Unicode characters—processed safely at Unicode grapheme boundaries so complex emoji never split or corrupt.",
    inputPlaceholder: "Type a word or phrase to mirror backwards...",
    styleIds: [
      "mirror-text",
      "upside-down",
      "reversed-text",
      "stroked-latin",
    ],
    ogImage: "/og/mirror-text-generator.png",
    examplePhrases: ["AMBULANCE", "Mirror Mode", "Hello 2026"],
    howItWorks: [
      "Mirror Text reverses the grapheme order of your text from right to left and substitutes asymmetrical Latin letters with their closest horizontally reflected Unicode look-alikes (such as b ↔ d, p ↔ q, e → ɘ, r → ɿ, c → ɔ).",
      "Symmetric letters like A, H, I, M, O, T, U, V, W, X, and Y stay naturally identical, while emoji and surrogate pairs remain intact thanks to grapheme-cluster iteration.",
    ],
    howToUse: [
      "Type or paste the word or short phrase you want to reflect above.",
      "Compare Mirror Text, Upside Down Text, and plain Reversed Text updating instantly.",
      "Click the Mirror Text card to copy and paste into chats, bios, puzzles, or jokes.",
    ],
    useCases: [
      "Fun backwards riddle answers, playful social media comments, and creative bios.",
      "Testing ambulance-style mirrored lettering ideas quickly in plain text.",
      "Quirky Discord nicknames and puzzle-channel clues.",
    ],
    compatibility: [
      "Common symmetric and Latin-extended mirror glyphs display cleanly on modern smartphones and desktop browsers.",
      "A few specialized phonetic mirror characters (such as mirrored f, g, or s approximations) come from extended Unicode blocks and may appear slightly different across OS system fonts.",
    ],
    limitations: [
      "Unicode does not contain exact mirror twins for every English letter—Mirror Text is a visual Unicode approximation, not a true CSS horizontal flip.",
      "Mirrored Unicode letters cannot be read normally by screen readers, so reserve them for playful non-critical text.",
    ],
    faqs: [
      {
        question: "What is the difference between Mirror Text, Reversed Text, and Upside Down Text?",
        answer:
          "Reversed Text simply puts the exact same letters backwards (Hello → olleH). Mirror Text reverses the order AND substitutes horizontally flipped letterforms. Upside Down Text rotates the line 180 degrees vertically.",
      },
      {
        question: "Will Mirror Text break multi-part emoji?",
        answer:
          "No. Our engine splits text by Unicode grapheme clusters before reversing, so flags and complex emoji stay completely intact.",
      },
      {
        question: "Why don't letters like A, M, O, or T look changed?",
        answer:
          "Letters like A, H, I, M, O, T, U, V, W, X, and Y are already left-to-right symmetrical—their exact mirror reflection looks identical.",
      },
      {
        question: "Does Mirror Text work on Instagram and Discord?",
        answer:
          "Yes—you can copy and paste it into bios, comments, captions, and Discord messages. Always preview in your target app to confirm font coverage.",
      },
    ],
    relatedToolUrls: [
      "/",
      "/upside-down-text",
      "/bubble-text-generator",
      "/fancy-symbols",
      "/discord-fonts",
    ],
  },

  "decorated-text-generator": {
    slug: "decorated-text-generator",
    url: "/decorated-text-generator",
    shortTitle: "Decorated Text Generator",
    categoryLabel: "Text Styles",
    seoTitle: "Decorated Text Generator – Stars, Hearts, Crowns & Aesthetic Frames",
    seoDescription:
      "Wrap any name, bio header, or phrase in aesthetic Unicode stars, hearts, crowns, flowers, arrows, and brackets. Preserves English, Urdu, Arabic, and all languages.",
    h1: "Decorated Text Generator – Aesthetic Frames & Borders",
    intro:
      "Elevate names, titles, and profile dividers with balanced star, heart, flower, crown, arrow, and bracket decorations—while keeping your exact letters untouched in any script.",
    inputPlaceholder: "Type a name, heading, or phrase in any language...",
    styleIds: [
      "star-decorated",
      "heart-decorated",
      "bracket-decorated",
      "flower-decorated",
      "arrow-decorated",
      "crown-decorated",
      "aesthetic-bow",
      "aesthetic-hearts",
      "starlight-frame",
      "blossom-frame",
      "cloud-dream",
      "underline",
      "double-underline",
      "strikethrough",
      "overline",
      "top-bottom-line",
      "wavy-strike",
      "slash-through",
    ],
    ogImage: "/og/decorated-text-generator.png",
    examplePhrases: ["Welcome", "VIP Member", "سلام دنیا"],
    howItWorks: [
      "Decorated Text frames your phrase with symmetrical Unicode prefixes and suffixes—such as ★ stars, ♡ hearts, ✿ flowers, ♛ crowns, ➤ arrows, and 【 heavy brackets 】—without altering your underlying characters.",
      "Because your original text stays unmodified in decorator presets, it works seamlessly for English, Urdu, Arabic, Hindi, numbers, and emoji alike.",
    ],
    howToUse: [
      "Enter any name, section header, or multilingual phrase in the sticky input bar above.",
      "Browse 12 curated star, heart, floral, crown, arrow, and bracket frame styles updating live.",
      "Click any card to copy instantly and paste into bios, Discord channels, captions, or profiles.",
    ],
    useCases: [
      "Framing bio headers and link-in-bio titles on Instagram, TikTok, and Pinterest.",
      "Styling Urdu, Arabic, or multilingual display names cleanly without distorting connected script letters.",
      "Creating neat 【 Section 】 or 『 Channel 』 dividers in Discord servers and Notion/notes.",
    ],
    compatibility: [
      "Classic geometric frames (★, ♡, ✿, 【】, 『』, ➤) render reliably across iOS, Android, Windows, and macOS.",
      "Ornate script emblems (such as ꧁ ꧂) depend on extended OS font coverage and should be previewed inside your target app.",
    ],
    limitations: [
      "Some games restrict special Unicode symbols in official account usernames—test before confirming paid name changes.",
      "Keep decorations balanced so your display name stays easy to read and scan.",
    ],
    faqs: [
      {
        question: "Does Decorated Text work with Urdu, Arabic, or Hindi names?",
        answer:
          "Yes! Unlike Latin mathematical font converters, our decorator borders keep your original Urdu, Arabic, Hindi, or English characters completely untouched and cleanly framed.",
      },
      {
        question: "How is Decorated Text different from Fancy Symbols?",
        answer:
          "Decorated Text focuses on classic universal frames (stars, hearts, flowers, crowns, arrows, brackets, and sparkle cursive), while Fancy Symbols highlights gaming and ornate script emblems like wings and blades.",
      },
      {
        question: "Can I copy all decorated variations at once?",
        answer:
          "Yes—click the 'Copy All' button next to the input bar to copy every decorated style in one click.",
      },
      {
        question: "Are decorated symbols safe for screen readers?",
        answer:
          "Because your inner words remain plain readable text (except in Sparkle Cursive), decorated frames are significantly more readable than mathematical font alphabets—just keep symbol count light.",
      },
    ],
    relatedToolUrls: [
      "/",
      "/fancy-symbols",
      "/cursive-font-generator",
      "/instagram-fonts",
      "/discord-fonts",
    ],
  },
};

export const PHASE3_TOOL_SLUGS = Object.keys(
  PHASE3_TOOL_PAGES,
) as Phase3ToolSlug[];

