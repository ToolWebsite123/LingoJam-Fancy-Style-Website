import { describe, expect, it } from "vitest";
import {
  GENERATOR_CATEGORY_TABS,
  STYLE_CATEGORIES,
} from "@/lib/constants/categories";
import { searchLocalCatalog } from "@/lib/search";
import {
  countUnicodeCharacters,
  enforceInputLimit,
  getMaxCombiningMarksPerCharacter,
  MAX_COMBINING_MARKS_PER_CHAR,
  MAX_INPUT_LENGTH,
  splitGraphemes,
} from "@/lib/unicode/limits";
import {
  getTopNicknamesBatch,
  TOP_NICKNAMES_BATCH_COUNT,
  TOP_NICKNAMES_BATCH_SIZE,
} from "@/lib/unicode/nicknames";
import {
  getCategoryCounts,
  getStyleById,
  getStylesByCategory,
  INITIAL_POPULAR_DISPLAY_COUNT,
  TEXT_STYLES,
} from "@/lib/unicode/registry";
import {
  applyCombiningMarks,
  toBoldGothicUnderline,
  toBoldSansUnderline,
  toBoldStrike,
  toBoldUnderline,
  toBoxedCombining,
  toCombiningMarks,
  toCursedGothic,
  toCyberGlitch,
  toDiamondEnclosed,
  toDottedLetters,
  toDoubleUnderline,
  toGlitch,
  toHaloCircled,
  toOverline,
  toPhantomGlitch,
  toRegionalIndicator,
  toSeagullUnderline,
  toSlashThrough,
  toSmallTextUnderline,
  toStaticWave,
  toStrikethrough,
  toTopBottomLine,
  toUnderline,
  toUnderlinedGothic,
  toUnderlinedScript,
  toWavyStrike,
  toZalgo,
} from "@/lib/unicode/transforms";

/**
 * Helper verifying a string contains no unpaired UTF-16 surrogates.
 */
function hasLoneSurrogate(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = value.charCodeAt(i + 1);
      if (Number.isNaN(next) || next < 0xdc00 || next > 0xdfff) {
        return true;
      }
      i += 1;
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      return true;
    }
  }
  return false;
}

/**
 * Exact expected output snapshots for EVERY style in TEXT_STYLES.
 * Input combines uppercase (including Letterlike exception letters B, H, R, Z),
 * lowercase (including e, g, h, o), digits, punctuation, and emoji.
 */
const CANONICAL_INPUT = "Hi BHRZ egho 019! 🔥";

const EXACT_STYLE_EXPECTATIONS: Record<string, string> = {
  // Top 20 Popular
  bold: "𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥",
  "bold-sans": "𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥",
  italic: "𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥",
  "bold-italic": "𝑯𝒊 𝑩𝑯𝑹𝒁 𝒆𝒈𝒉𝒐 019! 🔥",
  script: "ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥",
  "bold-script": "𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥",
  gothic: "ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥",
  "bold-fraktur": "𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥",
  "double-struck": "ℍ𝕚 𝔹ℍℝℤ 𝕖𝕘𝕙𝕠 𝟘𝟙𝟡! 🔥",
  bubble: "Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥",
  "negative-circle": "🅗🅘 🅑🅗🅡🅩 🅔🅖🅗🅞 ⓿❶❾! 🔥",
  squared: "🄷🄸 🄱🄷🅁🅉 🄴🄶🄷🄾 019! 🔥",
  "small-caps": "Hɪ BHRZ ᴇɢʜᴏ 019! 🔥",
  monospace: "𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥",
  vaporwave: "Ｈ ｉ 　 Ｂ Ｈ Ｒ Ｚ 　 ｅ ｇ ｈ ｏ 　 ０ １ ９ ！ 　 🔥",
  underline: toUnderline(CANONICAL_INPUT),
  strikethrough: toStrikethrough(CANONICAL_INPUT),
  "regional-indicator": "🇭 🇮  🇧 🇭 🇷 🇿  🇪 🇬 🇭 🇴 019! 🔥",
  "symbol-wings": "꧁ Hi BHRZ egho 019! 🔥 ꧂",
  zalgo: toZalgo(CANONICAL_INPUT, 6),

  // Bold & Italic additions
  "sans-bold-italic": "𝙃𝙞 𝘽𝙃𝙍𝙕 𝙚𝙜𝙝𝙤 019! 🔥",
  "sans-italic": "𝘏𝘪 𝘉𝘏𝘙𝘡 𝘦𝘨𝘩𝘰 019! 🔥",
  "cursive-sparkle": "✧ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ✧",
  "negative-squared": "🅷🅸 🅱🅷🆁🆉 🅴🅶🅷🅾 019! 🔥",
  "clean-sans": "𝖧𝗂 𝖡𝖧𝖱𝖹 𝖾𝗀𝗁𝗈 𝟢𝟣𝟫! 🔥",
  "bold-underline": toBoldUnderline(CANONICAL_INPUT),
  "bold-strike": toBoldStrike(CANONICAL_INPUT),
  "italic-spaced": "𝐻 𝑖   𝐵 𝐻 𝑅 𝑍   𝑒 𝑔 ℎ 𝑜   0 1 9 !   🔥",

  // Cursive & Script additions
  "spaced-script": "ℋ 𝒾   ℬ ℋ ℛ 𝒵   ℯ ℊ 𝒽 ℴ   0 1 9 !   🔥",
  "underlined-script": toUnderlinedScript(CANONICAL_INPUT),
  "bold-script-hearts": "♡ 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 ♡",
  "swash-cursive": "ღ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ღ",

  // Gothic & Medieval additions
  "gothic-spaced": "ℌ 𝔦   𝔅 ℌ ℜ ℨ   𝔢 𝔤 𝔥 𝔬   0 1 9 !   🔥",
  "gothic-underline": toUnderlinedGothic(CANONICAL_INPUT),
  "medieval-crest": "✠ 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 ✠",
  "royal-blackletter": "♛ 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 ♛",
  "nordic-runic": "ᚺᛁ ᛒᚺᚱᛉ ᛖᚷᚺᛟ 019! 🔥",

  // Bubble & Circle additions
  parenthesized: "🄗⒤ 🄑🄗🄡🄩 ⒠⒢⒣⒪ 0⑴⑼! 🔥",
  "halo-circled": toHaloCircled(CANONICAL_INPUT),
  "boxed-combining": toBoxedCombining(CANONICAL_INPUT),
  "diamond-enclosed": toDiamondEnclosed(CANONICAL_INPUT),
  "bubble-spaced": "Ⓗ ⓘ   Ⓑ Ⓗ Ⓡ Ⓩ   ⓔ ⓖ ⓗ ⓞ   ⓪ ① ⑨ !   🔥",

  // Small Text additions
  "small-text": "ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥",
  superscript: "ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥",
  subscript: "Hᵢ BHRZ ₑgₕₒ ₀₁₉! 🔥",
  "tiny-text": "ʜⁱ ʙʜʀᴢ ᵉᵍʰᵒ ⁰¹⁹! 🔥",
  "aesthetic-spaced": "H ɪ   B H R Z   ᴇ ɢ ʜ ᴏ   0 1 9 !   🔥",

  // Aesthetic & Special Typography
  fullwidth: "Ｈｉ　ＢＨＲＺ　ｅｇｈｏ　０１９！　🔥",
  "spaced-text": "H i   B H R Z   e g h o   0 1 9 !   🔥",
  "stroked-latin": "Ħɨ ɃĦɌƵ ɇǥħø 019! 🔥",
  "currency-style": "ⱧĪ ฿ⱧⱤⱫ €₲ⱧØ 019! 🔥",
  "double-underline": toDoubleUnderline(CANONICAL_INPUT),
  "slash-through": toSlashThrough(CANONICAL_INPUT),
  overline: toOverline(CANONICAL_INPUT),
  "top-bottom-line": toTopBottomLine(CANONICAL_INPUT),
  "wavy-strike": toWavyStrike(CANONICAL_INPUT),
  "upside-down": "🔥 ¡6Ɩ0 oɥƃǝ ZᴚH𐐒 ᴉH",
  "mirror-text": "🔥 !910 oʜǫɘ ƸЯHᙠ iH",
  "reversed-text": "🔥 !910 ohge ZRHB iH",

  // Decorative
  "star-decorated": "★彡 Hi BHRZ egho 019! 🔥 彡★",
  "heart-decorated": "♥·♡ Hi BHRZ egho 019! 🔥 ♡·♥",
  "bracket-decorated": "【 Hi BHRZ egho 019! 🔥 】",
  "flower-decorated": "✿.｡.:* Hi BHRZ egho 019! 🔥 *:.｡.✿",
  "arrow-decorated": "➤ Hi BHRZ egho 019! 🔥 ◄",
  "crown-decorated": "♔ Hi BHRZ egho 019! 🔥 ♔",
  "aesthetic-bow": "୨୧ Hi BHRZ egho 019! 🔥 ୨୧",
  "aesthetic-hearts": "♡₊˚ Hi BHRZ egho 019! 🔥 ˚₊♡",
  "starlight-frame": "⋆｡°✩ Hi BHRZ egho 019! 🔥 ✩°｡⋆",
  "blossom-frame": "❀˖° Hi BHRZ egho 019! 🔥 °˖❀",
  "cloud-dream": "☁︎ ˚｡⋆ Hi BHRZ egho 019! 🔥 ⋆｡˚ ☁︎",

  // Symbols & Borders
  "symbol-corner-brackets": "『Hi BHRZ egho 019! 🔥』",
  "symbol-stars": "★ Hi BHRZ egho 019! 🔥 ★",
  "symbol-hearts": "♡ Hi BHRZ egho 019! 🔥 ♡",
  "symbol-ornate": "༺ Hi BHRZ egho 019! 🔥 ༻",
  "symbol-blade": "༒ Hi BHRZ egho 019! 🔥 ༒",
  "symbol-crown": "亗 Hi BHRZ egho 019! 🔥 亗",
  "symbol-kaomoji": "×͜× Hi BHRZ egho 019! 🔥",
  "chevron-brackets": "« Hi BHRZ egho 019! 🔥 »",
  "tortoise-brackets": "〔 Hi BHRZ egho 019! 🔥 〕",
  "border-classic": "══✿ Hi BHRZ egho 019! 🔥 ✿══",
  "border-diamond": "◈ ━━ Hi BHRZ egho 019! 🔥 ━━ ◈",
  "border-ribbon": "╭━ ⋅𖥔⋅ Hi BHRZ egho 019! 🔥 ⋅𖥔⋅ ━╮",
  "border-sparkle": "✧･ﾟ: * Hi BHRZ egho 019! 🔥 *:･ﾟ✧",
  "border-music": "♪♫•*¨* Hi BHRZ egho 019! 🔥 *¨*•♫♪",

  // Glitch & Zalgo
  "glitch-text": toGlitch(CANONICAL_INPUT, 3),
  "combining-marks": toCombiningMarks(CANONICAL_INPUT),
  "zalgo-mild": toZalgo(CANONICAL_INPUT, 3),
  "zalgo-max": toZalgo(CANONICAL_INPUT, 10),
  "cyber-glitch": toCyberGlitch(CANONICAL_INPUT),
  "cursed-gothic": toCursedGothic(CANONICAL_INPUT),

  // Expanded Fancy Text Collection (+30 genuine styles -> 120 total)
  "bold-spaced": "𝐇 𝐢   𝐁 𝐇 𝐑 𝐙   𝐞 𝐠 𝐡 𝐨   𝟎 𝟏 𝟗 !   🔥",
  "sans-bold-spaced": "𝗛 𝗶   𝗕 𝗛 𝗥 𝗭   𝗲 𝗴 𝗵 𝗼   𝟬 𝟭 𝟵 !   🔥",
  "bold-sans-underline": toBoldSansUnderline(CANONICAL_INPUT),
  "bold-italic-frame": "— 𝑯𝒊 𝑩𝑯𝑹𝒁 𝒆𝒈𝒉𝒐 019! 🔥 —",
  "cherokee-fancy": "ᎻᎥ ᏰᎻᎡᏃ ᏋᎶᏂᏫ 019! 🔥",
  "curvy-squiggle": "ᕼι ᗷᕼᖇᘔ єɢнσ 019! 🔥",
  "bold-script-spaced": "𝓗 𝓲   𝓑 𝓗 𝓡 𝓩   𝓮 𝓰 𝓱 𝓸   0 1 9 !   🔥",
  "cursive-ribbon": "୨୧ 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 ୨୧",
  "double-struck-spaced": "ℍ 𝕚   𝔹 ℍ ℝ ℤ   𝕖 𝕘 𝕙 𝕠   𝟘 𝟙 𝟡 !   🔥",
  "bold-gothic-underline": toBoldGothicUnderline(CANONICAL_INPUT),
  "gothic-wings": "꧁ 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 ꧂",
  "dark-scroll-gothic": "༺ ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 ༻",
  "squared-spaced": "🄷 🄸   🄱 🄷 🅁 🅉   🄴 🄶 🄷 🄾   0 1 9 !   🔥",
  "negative-circle-spaced": "🅗 🅘   🅑 🅗 🅡 🅩   🅔 🅖 🅗 🅞   ⓿ ❶ ❾ !   🔥",
  "keycap-brackets": "[H][i] [B][H][R][Z] [e][g][h][o] [0][1][9]! 🔥",
  "small-caps-bold-frame": "· Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ·",
  "small-text-underline": toSmallTextUnderline(CANONICAL_INPUT),
  "tiny-sparkles": "✦ ʜⁱ ʙʜʀᴢ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ✦",
  "greek-aesthetic": "Ηι ΒΗЯΖ εγηο 019! 🔥",
  "zen-brush": "卄丨 乃卄尺乙 乇Ꮆ卄ㄖ 019! 🔥",
  "dotted-letters": toDottedLetters(CANONICAL_INPUT),
  "zigzag-underline": toSeagullUnderline(CANONICAL_INPUT),
  "butterfly-dream": "ʚĭɞ Hi BHRZ egho 019! 🔥 ɞĭʚ",
  "angel-wings": "‧₊˚⋅♡ Hi BHRZ egho 019! 🔥 ♡⋅˚₊‧",
  "cherry-ribbon": "ˏˋ°•*⁀➷ Hi BHRZ egho 019! 🔥 ➹⁀*•°ˊˎ",
  "moon-stars": "☾⋆｡°✩ Hi BHRZ egho 019! 🔥 ✩°｡⋆☽",
  "katana-frame": "メ 𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥 メ",
  "royal-bracket-bold": "【 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 】",
  "static-wave": toStaticWave(CANONICAL_INPUT),
  "phantom-glitch": toPhantomGlitch(CANONICAL_INPUT),
  // Gaming Names + cute + combining additions (v5)
  "gaming-royal-frame": "꧁༺ 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 ༻꧂",
  "gaming-warrior": "꧁☬ 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 ☬꧂",
  "gaming-sniper": "▄︻デ 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 ══━一",
  "gaming-thunder": "⚡ 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 ⚡",
  "gaming-crown-frame": "◥꧁ 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 ꧂◤",
  "gaming-god-tag": "ᴳᵒᵈ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥",
  "gaming-pharaoh-wings": "𓆩 Hi BHRZ egho 019! 🔥 𓆪",
  "butterfly-soft": "˚ʚ Hi BHRZ egho 019! 🔥 ɞ˚",
  "retro-wave-frame": "•´¯`•. Hi BHRZ egho 019! 🔥 .•´¯`•",
  "soft-frame": "⊱ Hi BHRZ egho 019! 🔥 ⊰",
  "heartbeat-frame": "ﮩ٨ـﮩﮩ٨ـ♡ Hi BHRZ egho 019! 🔥 ♡ﮩ٨ـﮩﮩ٨ـ",
  "heart-between": "H♥i B♥H♥R♥Z e♥g♥h♥o 0♥1♥9! 🔥",
  "dotted-space": "H·i B·H·R·Z e·g·h·o 0·1·9! 🔥",
  "lenticular-brackets": "【H】【i】 【B】【H】【R】【Z】 【e】【g】【h】【o】 【0】【1】【9】! 🔥",
  "dotted-below": "H\u0324i\u0324 B\u0324H\u0324R\u0324Z\u0324 e\u0324g\u0324h\u0324o\u0324 0\u03241\u03249\u0324! 🔥",
  "tilde-below": "H\u0330i\u0330 B\u0330H\u0330R\u0330Z\u0330 e\u0330g\u0330h\u0330o\u0330 0\u03301\u03309\u0330! 🔥",
  // Cursive page expansion (+9 decorated script styles -> 163 total)
  "flower-cursive": "✿ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ✿",
  "moon-cursive": "☾ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ☽",
  "starlight-cursive": "⋆｡°✩ 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 ✩°｡⋆",
  "wing-cursive": "꧁ 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 ꧂",
  "crown-cursive": "♛ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ♛",
  "butterfly-cursive": "ʚ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ɞ",
  "quote-cursive": "❝ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ❞",
  "signature-cursive": "— 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 —",
  "aesthetic-cursive": "♡₊˚ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ˚₊♡",
  // Cursive v3 expansion (+18 line-mark/hybrid/framed styles -> 163 total)
  "double-underline-cursive": "ℋ\u0333𝒾\u0333 ℬ\u0333ℋ\u0333ℛ\u0333𝒵\u0333 ℯ\u0333ℊ\u0333𝒽\u0333ℴ\u0333 0\u03331\u03339\u0333! 🔥",
  "overline-cursive": "ℋ\u0305𝒾\u0305 ℬ\u0305ℋ\u0305ℛ\u0305𝒵\u0305 ℯ\u0305ℊ\u0305𝒽\u0305ℴ\u0305 0\u03051\u03059\u0305! 🔥",
  "wavy-cursive": "ℋ\u0330𝒾\u0330 ℬ\u0330ℋ\u0330ℛ\u0330𝒵\u0330 ℯ\u0330ℊ\u0330𝒽\u0330ℴ\u0330 0\u03301\u03309\u0330! 🔥",
  "dotted-cursive": "ℋ\u0324𝒾\u0324 ℬ\u0324ℋ\u0324ℛ\u0324𝒵\u0324 ℯ\u0324ℊ\u0324𝒽\u0324ℴ\u0324 0\u03241\u03249\u0324! 🔥",
  "small-caps-cursive-mix": "ℋɪ ℬHRZ ℰɢʜᴏ 019! 🔥",
  "bold-cursive-underline": "𝓗\u0332𝓲\u0332 𝓑\u0332𝓗\u0332𝓡\u0332𝓩\u0332 𝓮\u0332𝓰\u0332𝓱\u0332𝓸\u0332 0\u03321\u03329\u0332! 🔥",
  "bold-cursive-strike": "𝓗\u0336𝓲\u0336 𝓑\u0336𝓗\u0336𝓡\u0336𝓩\u0336 𝓮\u0336𝓰\u0336𝓱\u0336𝓸\u0336 0\u03361\u03369\u0336! 🔥",
  "flower-bold-cursive": "✿ 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 ✿",
  "star-bold-cursive": "★ 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 ★",
  "blossom-cursive": "❀ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ❀",
  "sparkles-cursive": "✨ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ✨",
  "red-heart-cursive": "♥ 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 ♥",
  "soft-heart-cursive": "˚₊·♡ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ♡·₊˚",
  "leaf-cursive": "❧ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ❧",
  "music-cursive": "♪ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ♫",
  "cloud-cursive": "☁ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ☁",
  "brackets-cursive": "『𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥』",
  "royal-cursive": "꧁༺ 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 ༻꧂",
  // Bold page expansion (+18 bold styles -> 181 total)
  "bold-double-underline": "𝐇̳𝐢̳ 𝐁̳𝐇̳𝐑̳𝐙̳ 𝐞̳𝐠̳𝐡̳𝐨̳ 𝟎̳𝟏̳𝟗̳! 🔥",
  "bold-overline": "𝗛̅𝗶̅ 𝗕̅𝗛̅𝗥̅𝗭̅ 𝗲̅𝗴̅𝗵̅𝗼̅ 𝟬̅𝟭̅𝟵̅! 🔥",
  "bold-wavy": "𝐇̰𝐢̰ 𝐁̰𝐇̰𝐑̰𝐙̰ 𝐞̰𝐠̰𝐡̰𝐨̰ 𝟎̰𝟏̰𝟗̰! 🔥",
  "bold-dotted": "𝗛̤𝗶̤ 𝗕̤𝗛̤𝗥̤𝗭̤ 𝗲̤𝗴̤𝗵̤𝗼̤ 𝟬̤𝟭̤𝟵̤! 🔥",
  "bold-serif-strike": "𝐇̶𝐢̶ 𝐁̶𝐇̶𝐑̶𝐙̶ 𝐞̶𝐠̶𝐡̶𝐨̶ 𝟎̶𝟏̶𝟗̶! 🔥",
  "bold-italic-underline": "𝑯̲𝒊̲ 𝑩̲𝑯̲𝑹̲𝒁̲ 𝒆̲𝒈̲𝒉̲𝒐̲ 0̲1̲9̲! 🔥",
  "spaced-bold-italic": "𝑯 𝒊   𝑩 𝑯 𝑹 𝒁   𝒆 𝒈 𝒉 𝒐   0 1 9 !   🔥",
  "spaced-sans-bold-italic": "𝙃 𝙞   𝘽 𝙃 𝙍 𝙕   𝙚 𝙜 𝙝 𝙤   0 1 9 !   🔥",
  "spaced-bold-gothic": "𝕳 𝖎   𝕭 𝕳 𝕽 𝖅   𝖊 𝖌 𝖍 𝖔   0 1 9 !   🔥",
  "small-caps-bold-mix": "𝐇ɪ 𝐁HRZ 𝐄ɢʜᴏ 019! 🔥",
  "star-bold": "★ 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 ★",
  "crown-bold": "♛ 𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥 ♛",
  "sparkle-bold": "✨ 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 ✨",
  "heart-bold": "♥ 𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥 ♥",
  "brackets-bold": "『𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥』",
  "arrow-bold": "➤ 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 ➤",
  "quote-bold": "❝ 𝑯𝒊 𝑩𝑯𝑹𝒁 𝒆𝒈𝒉𝒐 019! 🔥 ❞",
  "wing-bold": "꧁ 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 ꧂",
  // Bold expansion v2 (+31 bold styles -> 212 total; page 38 -> 72)
  "bold-caps": "𝐇𝐈 𝐁𝐇𝐑𝐙 𝐄𝐆𝐇𝐎 𝟎𝟏𝟗! 🔥",
  "bold-sans-caps": "𝗛𝗜 𝗕𝗛𝗥𝗭 𝗘𝗚𝗛𝗢 𝟬𝟭𝟵! 🔥",
  "small-caps-bold-sans-mix": "𝗛ɪ 𝗕HRZ 𝗘ɢʜᴏ 019! 🔥",
  "bold-italic-caps": "𝑯𝑰 𝑩𝑯𝑹𝒁 𝑬𝑮𝑯𝑶 019! 🔥",
  "sans-bold-italic-underline": "𝙃̲𝙞̲ 𝘽̲𝙃̲𝙍̲𝙕̲ 𝙚̲𝙜̲𝙝̲𝙤̲ 0̲1̲9̲! 🔥",
  "sans-bold-italic-strike": "𝙃̶𝙞̶ 𝘽̶𝙃̶𝙍̶𝙕̶ 𝙚̶𝙜̶𝙝̶𝙤̶ 0̶1̶9̶! 🔥",
  "bold-italic-strike": "𝑯̶𝒊̶ 𝑩̶𝑯̶𝑹̶𝒁̶ 𝒆̶𝒈̶𝒉̶𝒐̶ 0̶1̶9̶! 🔥",
  "bold-italic-double-underline": "𝑯̳𝒊̳ 𝑩̳𝑯̳𝑹̳𝒁̳ 𝒆̳𝒈̳𝒉̳𝒐̳ 0̳1̳9̳! 🔥",
  "bold-italic-wavy": "𝑯̰𝒊̰ 𝑩̰𝑯̰𝑹̰𝒁̰ 𝒆̰𝒈̰𝒉̰𝒐̰ 0̰1̰9̰! 🔥",
  "crown-bold-italic": "♛ 𝑯𝒊 𝑩𝑯𝑹𝒁 𝒆𝒈𝒉𝒐 019! 🔥 ♛",
  "heart-bold-italic": "♥ 𝑯𝒊 𝑩𝑯𝑹𝒁 𝒆𝒈𝒉𝒐 019! 🔥 ♥",
  "royal-bold-italic": "꧁༺ 𝑯𝒊 𝑩𝑯𝑹𝒁 𝒆𝒈𝒉𝒐 019! 🔥 ༻꧂",
  "brackets-bold-italic": "『𝑯𝒊 𝑩𝑯𝑹𝒁 𝒆𝒈𝒉𝒐 019! 🔥』",
  "bold-sans-double-underline": "𝗛̳𝗶̳ 𝗕̳𝗛̳𝗥̳𝗭̳ 𝗲̳𝗴̳𝗵̳𝗼̳ 𝟬̳𝟭̳𝟵̳! 🔥",
  "bold-sans-wavy": "𝗛̰𝗶̰ 𝗕̰𝗛̰𝗥̰𝗭̰ 𝗲̰𝗴̰𝗵̰𝗼̰ 𝟬̰𝟭̰𝟵̰! 🔥",
  "bold-sans-slash": "𝗛̸𝗶̸ 𝗕̸𝗛̸𝗥̸𝗭̸ 𝗲̸𝗴̸𝗵̸𝗼̸ 𝟬̸𝟭̸𝟵̸! 🔥",
  "bold-serif-overline": "𝐇̅𝐢̅ 𝐁̅𝐇̅𝐑̅𝐙̅ 𝐞̅𝐠̅𝐡̅𝐨̅ 𝟎̅𝟏̅𝟗̅! 🔥",
  "bold-serif-dotted": "𝐇̤𝐢̤ 𝐁̤𝐇̤𝐑̤𝐙̤ 𝐞̤𝐠̤𝐡̤𝐨̤ 𝟎̤𝟏̤𝟗̤! 🔥",
  "bold-gothic-strike": "𝕳̶𝖎̶ 𝕭̶𝕳̶𝕽̶𝖅̶ 𝖊̶𝖌̶𝖍̶𝖔̶ 0̶1̶9̶! 🔥",
  "bold-gothic-double-underline": "𝕳̳𝖎̳ 𝕭̳𝕳̳𝕽̳𝖅̳ 𝖊̳𝖌̳𝖍̳𝖔̳ 0̳1̳9̳! 🔥",
  "bold-script-double-underline": "𝓗̳𝓲̳ 𝓑̳𝓗̳𝓡̳𝓩̳ 𝓮̳𝓰̳𝓱̳𝓸̳ 0̳1̳9̳! 🔥",
  "bold-script-wavy": "𝓗̰𝓲̰ 𝓑̰𝓗̰𝓡̰𝓩̰ 𝓮̰𝓰̰𝓱̰𝓸̰ 0̰1̰9̰! 🔥",
  "star-bold-sans": "★ 𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥 ★",
  "sparkle-bold-sans": "✨ 𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥 ✨",
  "wing-bold-sans": "꧁ 𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥 ꧂",
  "flower-bold-sans": "✿ 𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥 ✿",
  "music-bold": "♪ 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 ♫",
  "lightning-bold-sans": "⚡ 𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥 ⚡",
  "diamond-bold": "◆ 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 ◆",
  "circled-bold": "𝐇⃝𝐢⃝ 𝐁⃝𝐇⃝𝐑⃝𝐙⃝ 𝐞⃝𝐠⃝𝐡⃝𝐨⃝ 𝟎⃝𝟏⃝𝟗⃝! 🔥",
  "superscript-bold-mix": "𝐇ⁱ 𝐁ᴴᴿᶻ 𝐄ᵍʰᵒ 019! 🔥",
  // Italic page expansion (+40 italic styles -> 252 total; page 66)
  "italic-underline": "𝐻̲𝑖̲ 𝐵̲𝐻̲𝑅̲𝑍̲ 𝑒̲𝑔̲ℎ̲𝑜̲ 0̲1̲9̲! 🔥",
  "italic-strike": "𝐻̶𝑖̶ 𝐵̶𝐻̶𝑅̶𝑍̶ 𝑒̶𝑔̶ℎ̶𝑜̶ 0̶1̶9̶! 🔥",
  "italic-double-underline": "𝐻̳𝑖̳ 𝐵̳𝐻̳𝑅̳𝑍̳ 𝑒̳𝑔̳ℎ̳𝑜̳ 0̳1̳9̳! 🔥",
  "italic-wavy": "𝐻̰𝑖̰ 𝐵̰𝐻̰𝑅̰𝑍̰ 𝑒̰𝑔̰ℎ̰𝑜̰ 0̰1̰9̰! 🔥",
  "italic-dotted": "𝐻̤𝑖̤ 𝐵̤𝐻̤𝑅̤𝑍̤ 𝑒̤𝑔̤ℎ̤𝑜̤ 0̤1̤9̤! 🔥",
  "italic-overline": "𝐻̅𝑖̅ 𝐵̅𝐻̅𝑅̅𝑍̅ 𝑒̅𝑔̅ℎ̅𝑜̅ 0̅1̅9̅! 🔥",
  "italic-slash": "𝐻̸𝑖̸ 𝐵̸𝐻̸𝑅̸𝑍̸ 𝑒̸𝑔̸ℎ̸𝑜̸ 0̸1̸9̸! 🔥",
  "sans-italic-underline": "𝘏̲𝘪̲ 𝘉̲𝘏̲𝘙̲𝘡̲ 𝘦̲𝘨̲𝘩̲𝘰̲ 0̲1̲9̲! 🔥",
  "sans-italic-strike": "𝘏̶𝘪̶ 𝘉̶𝘏̶𝘙̶𝘡̶ 𝘦̶𝘨̶𝘩̶𝘰̶ 0̶1̶9̶! 🔥",
  "sans-italic-double-underline": "𝘏̳𝘪̳ 𝘉̳𝘏̳𝘙̳𝘡̳ 𝘦̳𝘨̳𝘩̳𝘰̳ 0̳1̳9̳! 🔥",
  "sans-italic-wavy": "𝘏̰𝘪̰ 𝘉̰𝘏̰𝘙̰𝘡̰ 𝘦̰𝘨̰𝘩̰𝘰̰ 0̰1̰9̰! 🔥",
  "circled-italic": "𝐻⃝𝑖⃝ 𝐵⃝𝐻⃝𝑅⃝𝑍⃝ 𝑒⃝𝑔⃝ℎ⃝𝑜⃝ 0⃝1⃝9⃝! 🔥",
  "circled-sans-italic": "𝘏⃝𝘪⃝ 𝘉⃝𝘏⃝𝘙⃝𝘡⃝ 𝘦⃝𝘨⃝𝘩⃝𝘰⃝ 0⃝1⃝9⃝! 🔥",
  "sans-italic-spaced": "𝘏 𝘪   𝘉 𝘏 𝘙 𝘡   𝘦 𝘨 𝘩 𝘰   0 1 9 !   🔥",
  "italic-caps": "𝐻𝐼 𝐵𝐻𝑅𝑍 𝐸𝐺𝐻𝑂 019! 🔥",
  "sans-italic-caps": "𝘏𝘐 𝘉𝘏𝘙𝘡 𝘌𝘎𝘏𝘖 019! 🔥",
  "sans-bold-italic-caps": "𝙃𝙄 𝘽𝙃𝙍𝙕 𝙀𝙂𝙃𝙊 019! 🔥",
  "italic-lowercase": "ℎ𝑖 𝑏ℎ𝑟𝑧 𝑒𝑔ℎ𝑜 019! 🔥",
  "sans-italic-lowercase": "𝘩𝘪 𝘣𝘩𝘳𝘻 𝘦𝘨𝘩𝘰 019! 🔥",
  "bold-italic-lowercase": "𝒉𝒊 𝒃𝒉𝒓𝒛 𝒆𝒈𝒉𝒐 019! 🔥",
  "sans-bold-italic-lowercase": "𝙝𝙞 𝙗𝙝𝙧𝙯 𝙚𝙜𝙝𝙤 019! 🔥",
  "small-caps-italic-mix": "𝐻ɪ 𝐵HRZ 𝐸ɢʜᴏ 019! 🔥",
  "small-caps-sans-italic-mix": "𝘏ɪ 𝘉HRZ 𝘌ɢʜᴏ 019! 🔥",
  "small-caps-bold-italic-mix": "𝑯ɪ 𝑩HRZ 𝑬ɢʜᴏ 019! 🔥",
  "superscript-italic-mix": "𝐻ⁱ 𝐵ᴴᴿᶻ 𝐸ᵍʰᵒ 019! 🔥",
  "sparkle-italic": "✨ 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 ✨",
  "heart-italic": "♥ 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 ♥",
  "star-italic": "★ 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 ★",
  "crown-italic": "♛ 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 ♛",
  "royal-italic": "꧁༺ 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 ༻꧂",
  "brackets-italic": "『𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥』",
  "quote-italic": "❝ 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 ❞",
  "flower-italic": "✿ 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 ✿",
  "wing-italic": "꧁ 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 ꧂",
  "moon-italic": "☾ 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 ☽",
  "music-italic": "♪ 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 ♫",
  "butterfly-italic": "ʚ 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 ɞ",
  "sparkle-sans-italic": "✨ 𝘏𝘪 𝘉𝘏𝘙𝘡 𝘦𝘨𝘩𝘰 019! 🔥 ✨",
  "heart-sans-italic": "♥ 𝘏𝘪 𝘉𝘏𝘙𝘡 𝘦𝘨𝘩𝘰 019! 🔥 ♥",
  "star-sans-italic": "★ 𝘏𝘪 𝘉𝘏𝘙𝘡 𝘦𝘨𝘩𝘰 019! 🔥 ★",
  // Gothic page expansion (+50 gothic styles -> 330 total; page 66)
  // Cursive consistency expansion (+28 cursive styles -> 280 total; page 38 -> 68)
  "cursive-caps": "ℋℐ ℬℋℛ𝒵 ℰ𝒢ℋ𝒪 019! 🔥",
  "cursive-lowercase": "𝒽𝒾 𝒷𝒽𝓇𝓏 ℯℊ𝒽ℴ 019! 🔥",
  "cursive-strike": "ℋ̶𝒾̶ ℬ̶ℋ̶ℛ̶𝒵̶ ℯ̶ℊ̶𝒽̶ℴ̶ 0̶1̶9̶! 🔥",
  "cursive-slash": "ℋ̸𝒾̸ ℬ̸ℋ̸ℛ̸𝒵̸ ℯ̸ℊ̸𝒽̸ℴ̸ 0̸1̸9̸! 🔥",
  "circled-cursive": "ℋ⃝𝒾⃝ ℬ⃝ℋ⃝ℛ⃝𝒵⃝ ℯ⃝ℊ⃝𝒽⃝ℴ⃝ 0⃝1⃝9⃝! 🔥",
  "superscript-cursive-mix": "ℋⁱ ℬᴴᴿᶻ ℰᵍʰᵒ 019! 🔥",
  "wide-spaced-cursive": "ℋ  𝒾     ℬ  ℋ  ℛ  𝒵     ℯ  ℊ  𝒽  ℴ     0  1  9  !     🔥",
  "bold-cursive-caps": "𝓗𝓘 𝓑𝓗𝓡𝓩 𝓔𝓖𝓗𝓞 019! 🔥",
  "bold-cursive-lowercase": "𝓱𝓲 𝓫𝓱𝓻𝔃 𝓮𝓰𝓱𝓸 019! 🔥",
  "bold-cursive-slash": "𝓗̸𝓲̸ 𝓑̸𝓗̸𝓡̸𝓩̸ 𝓮̸𝓰̸𝓱̸𝓸̸ 0̸1̸9̸! 🔥",
  "bold-cursive-overline": "𝓗̅𝓲̅ 𝓑̅𝓗̅𝓡̅𝓩̅ 𝓮̅𝓰̅𝓱̅𝓸̅ 0̅1̅9̅! 🔥",
  "bold-cursive-dotted": "𝓗̤𝓲̤ 𝓑̤𝓗̤𝓡̤𝓩̤ 𝓮̤𝓰̤𝓱̤𝓸̤ 0̤1̤9̤! 🔥",
  "circled-bold-cursive": "𝓗⃝𝓲⃝ 𝓑⃝𝓗⃝𝓡⃝𝓩⃝ 𝓮⃝𝓰⃝𝓱⃝𝓸⃝ 0⃝1⃝9⃝! 🔥",
  "small-caps-bold-cursive-mix": "𝓗ɪ 𝓑HRZ 𝓔ɢʜᴏ 019! 🔥",
  "wide-spaced-bold-cursive": "𝓗  𝓲     𝓑  𝓗  𝓡  𝓩     𝓮  𝓰  𝓱  𝓸     0  1  9  !     🔥",
  "diamond-cursive": "◆ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ◆",
  "lightning-cursive": "⚡ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ⚡",
  "arrow-cursive": "➤ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ➤",
  "star-cursive": "★ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ★",
  "heart-cursive": "♥ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ♥",
  "brackets-script": "『ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥』",
  "royal-script": "꧁༺ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ༻꧂",
  "sparkle-bold-cursive": "✨ 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 ✨",
  "crown-bold-cursive": "♛ 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 ♛",
  "moon-bold-cursive": "☾ 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 ☽",
  "butterfly-bold-cursive": "ʚ 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 ɞ",
  "music-bold-cursive": "♪ 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 ♫",
  "quote-bold-cursive": "❝ 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 ❞",
  "gothic-caps": "ℌℑ 𝔅ℌℜℨ 𝔈𝔊ℌ𝔒 019! 🔥",
  "gothic-lowercase": "𝔥𝔦 𝔟𝔥𝔯𝔷 𝔢𝔤𝔥𝔬 019! 🔥",
  "wide-spaced-gothic": "ℌ  𝔦     𝔅  ℌ  ℜ  ℨ     𝔢  𝔤  𝔥  𝔬     0  1  9  !     🔥",
  "small-caps-gothic-mix": "ℌɪ 𝔅HRZ 𝔈ɢʜᴏ 019! 🔥",
  "superscript-gothic-mix": "ℌⁱ 𝔅ᴴᴿᶻ 𝔈ᵍʰᵒ 019! 🔥",
  "alternating-gothic": "ℌ𝖎 𝔅𝕳ℜ𝖅 𝔢𝖌𝔥𝖔 019! 🔥",
  "double-struck-caps": "ℍ𝕀 𝔹ℍℝℤ 𝔼𝔾ℍ𝕆 𝟘𝟙𝟡! 🔥",
  "double-struck-lowercase": "𝕙𝕚 𝕓𝕙𝕣𝕫 𝕖𝕘𝕙𝕠 𝟘𝟙𝟡! 🔥",
  "spaced-runic": "ᚺ ᛁ   ᛒ ᚺ ᚱ ᛉ   ᛖ ᚷ ᚺ ᛟ   0 1 9 !   🔥",
  "bold-gothic-caps": "𝕳𝕴 𝕭𝕳𝕽𝖅 𝕰𝕲𝕳𝕺 019! 🔥",
  "bold-gothic-lowercase": "𝖍𝖎 𝖇𝖍𝖗𝖟 𝖊𝖌𝖍𝖔 019! 🔥",
  "wide-spaced-bold-gothic": "𝕳  𝖎     𝕭  𝕳  𝕽  𝖅     𝖊  𝖌  𝖍  𝖔     0  1  9  !     🔥",
  "small-caps-bold-gothic-mix": "𝕳ɪ 𝕭HRZ 𝕰ɢʜᴏ 019! 🔥",
  "superscript-bold-gothic-mix": "𝕳ⁱ 𝕭ᴴᴿᶻ 𝕰ᵍʰᵒ 019! 🔥",
  "alternating-bold-gothic": "𝕳𝔦 𝕭ℌ𝕽ℨ 𝖊𝔤𝖍𝔬 019! 🔥",
  "bold-gothic-initial": "𝕳𝔦 𝕭ℌℜℨ 𝕰𝔤𝔥𝔬 019! 🔥",
  "gothic-mixed": "ℌ𝖎 𝔅𝕳𝕽𝖅 𝔈𝖌𝖍𝖔 019! 🔥",
  "blackletter-outline-mix": "ℍ𝖎 𝔹𝕳𝕽𝖅 𝔼𝖌𝖍𝖔 019! 🔥",
  "runic-gothic-mix": "ᚺ𝔦 ᛒℌℜℨ ᛖ𝔤𝔥𝔬 019! 🔥",
  "gothic-strike": "ℌ\u0336𝔦\u0336 𝔅\u0336ℌ\u0336ℜ\u0336ℨ\u0336 𝔢\u0336𝔤\u0336𝔥\u0336𝔬\u0336 0\u03361\u03369\u0336! 🔥",
  "gothic-double-underline": "ℌ\u0333𝔦\u0333 𝔅\u0333ℌ\u0333ℜ\u0333ℨ\u0333 𝔢\u0333𝔤\u0333𝔥\u0333𝔬\u0333 0\u03331\u03339\u0333! 🔥",
  "gothic-wavy": "ℌ\u0330𝔦\u0330 𝔅\u0330ℌ\u0330ℜ\u0330ℨ\u0330 𝔢\u0330𝔤\u0330𝔥\u0330𝔬\u0330 0\u03301\u03309\u0330! 🔥",
  "gothic-dotted": "ℌ\u0324𝔦\u0324 𝔅\u0324ℌ\u0324ℜ\u0324ℨ\u0324 𝔢\u0324𝔤\u0324𝔥\u0324𝔬\u0324 0\u03241\u03249\u0324! 🔥",
  "gothic-overline": "ℌ\u0305𝔦\u0305 𝔅\u0305ℌ\u0305ℜ\u0305ℨ\u0305 𝔢\u0305𝔤\u0305𝔥\u0305𝔬\u0305 0\u03051\u03059\u0305! 🔥",
  "gothic-slash": "ℌ\u0338𝔦\u0338 𝔅\u0338ℌ\u0338ℜ\u0338ℨ\u0338 𝔢\u0338𝔤\u0338𝔥\u0338𝔬\u0338 0\u03381\u03389\u0338! 🔥",
  "circled-gothic": "ℌ\u20dd𝔦\u20dd 𝔅\u20ddℌ\u20ddℜ\u20ddℨ\u20dd 𝔢\u20dd𝔤\u20dd𝔥\u20dd𝔬\u20dd 0\u20dd1\u20dd9\u20dd! 🔥",
  "bold-gothic-wavy": "𝕳\u0330𝖎\u0330 𝕭\u0330𝕳\u0330𝕽\u0330𝖅\u0330 𝖊\u0330𝖌\u0330𝖍\u0330𝖔\u0330 0\u03301\u03309\u0330! 🔥",
  "bold-gothic-dotted": "𝕳\u0324𝖎\u0324 𝕭\u0324𝕳\u0324𝕽\u0324𝖅\u0324 𝖊\u0324𝖌\u0324𝖍\u0324𝖔\u0324 0\u03241\u03249\u0324! 🔥",
  "bold-gothic-overline": "𝕳\u0305𝖎\u0305 𝕭\u0305𝕳\u0305𝕽\u0305𝖅\u0305 𝖊\u0305𝖌\u0305𝖍\u0305𝖔\u0305 0\u03051\u03059\u0305! 🔥",
  "bold-gothic-slash": "𝕳\u0338𝖎\u0338 𝕭\u0338𝕳\u0338𝕽\u0338𝖅\u0338 𝖊\u0338𝖌\u0338𝖍\u0338𝖔\u0338 0\u03381\u03389\u0338! 🔥",
  "circled-bold-gothic": "𝕳\u20dd𝖎\u20dd 𝕭\u20dd𝕳\u20dd𝕽\u20dd𝖅\u20dd 𝖊\u20dd𝖌\u20dd𝖍\u20dd𝖔\u20dd 0\u20dd1\u20dd9\u20dd! 🔥",
  "cross-gothic": "✝ ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 ✝",
  "dagger-gothic": "‡ ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 ‡",
  "moon-gothic": "☽ ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 ☾",
  "sword-gothic": "⚔ ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 ⚔",
  "crown-gothic": "♔ ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 ♔",
  "brackets-gothic": "『 ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 』",
  "quote-gothic": "❝ ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 ❞",
  "star-gothic": "★ ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 ★",
  "sparkle-gothic": "✨ ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 ✨",
  "diamond-gothic": "◆ ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 ◆",
  "cross-bold-gothic": "✞ 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 ✞",
  "dagger-bold-gothic": "† 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 †",
  "moon-bold-gothic": "☾ 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 ☽",
  "sword-bold-gothic": "🗡 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 🗡",
  "royal-gothic": "꧁༺ 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 ༻꧂",
  "brackets-bold-gothic": "【 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 】",
  "star-bold-gothic": "✦ 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 ✦",
  "diamond-bold-gothic": "◇ 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 ◇",
  "skull-gothic": "☠ 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 ☠",

  // Bubble page expansion (+51 bubble styles -> 381 total; page 66)
  "wide-spaced-bubble": "Ⓗ  ⓘ     Ⓑ  Ⓗ  Ⓡ  Ⓩ     ⓔ  ⓖ  ⓗ  ⓞ     ⓪  ①  ⑨  !     🔥",
  "bubble-caps": "ⒽⒾ ⒷⒽⓇⓏ ⒺⒼⒽⓄ ⓪①⑨! 🔥",
  "bubble-lowercase": "ⓗⓘ ⓑⓗⓡⓩ ⓔⓖⓗⓞ ⓪①⑨! 🔥",
  "bubble-alternating-case": "Ⓗⓘ ⒷⓗⓇⓩ ⒺⓖⒽⓞ ⓪①⑨! 🔥",
  "parenthesized-spaced": "🄗 ⒤   🄑 🄗 🄡 🄩   ⒠ ⒢ ⒣ ⒪   0 ⑴ ⑼ !   🔥",
  "parenthesized-caps": "🄗🄘 🄑🄗🄡🄩 🄔🄖🄗🄞 0⑴⑼! 🔥",
  "parenthesized-lowercase": "⒣⒤ ⒝⒣⒭⒵ ⒠⒢⒣⒪ 0⑴⑼! 🔥",
  "halo-spaced": "H⃝ i⃝   B⃝ H⃝ R⃝ Z⃝   e⃝ g⃝ h⃝ o⃝   0⃝ 1⃝ 9⃝ !   🔥",
  "sentence-case-bubble": "Ⓗⓘ ⓑⓗⓡⓩ ⓔⓖⓗⓞ ⓪①⑨! 🔥",
  "bubble-initial": "🅗ⓘ 🅑ⒽⓇⓏ 🅔ⓖⓗⓞ 019! 🔥",
  "black-white-bubble": "Ⓗ🅘 Ⓑ🅗Ⓡ🅩 ⓔ🅖ⓗ🅞 ⓪❶⑨! 🔥",
  "small-caps-bubble-mix": "Ⓗɪ ⒷHRZ Ⓔɢʜᴏ 019! 🔥",
  "wide-spaced-negative-circle": "🅗  🅘     🅑  🅗  🅡  🅩     🅔  🅖  🅗  🅞     ⓿  ❶  ❾  !     🔥",
  "wide-spaced-squared": "🄷  🄸     🄱  🄷  🅁  🅉     🄴  🄶  🄷  🄾     0  1  9  !     🔥",
  "negative-squared-spaced": "🅷 🅸   🅱 🅷 🆁 🆉   🅴 🅶 🅷 🅾   0 1 9 !   🔥",
  "wide-spaced-negative-squared": "🅷  🅸     🅱  🅷  🆁  🆉     🅴  🅶  🅷  🅾     0  1  9  !     🔥",
  "alternating-black-square": "🅗🅸 🅑🅷🅡🆉 🅔🅶🅗🅾 ⓿1❾! 🔥",
  "black-square-initial": "🅷🅘 🅱🅗🅡🅩 🅴🅖🅗🅞 019! 🔥",
  "bubble-underline": "Ⓗ̲ⓘ̲ Ⓑ̲Ⓗ̲Ⓡ̲Ⓩ̲ ⓔ̲ⓖ̲ⓗ̲ⓞ̲ ⓪̲①̲⑨̲! 🔥",
  "bubble-strike": "Ⓗ̶ⓘ̶ Ⓑ̶Ⓗ̶Ⓡ̶Ⓩ̶ ⓔ̶ⓖ̶ⓗ̶ⓞ̶ ⓪̶①̶⑨̶! 🔥",
  "bubble-double-underline": "Ⓗ̳ⓘ̳ Ⓑ̳Ⓗ̳Ⓡ̳Ⓩ̳ ⓔ̳ⓖ̳ⓗ̳ⓞ̳ ⓪̳①̳⑨̳! 🔥",
  "bubble-wavy": "Ⓗ̰ⓘ̰ Ⓑ̰Ⓗ̰Ⓡ̰Ⓩ̰ ⓔ̰ⓖ̰ⓗ̰ⓞ̰ ⓪̰①̰⑨̰! 🔥",
  "bubble-dotted": "Ⓗ̤ⓘ̤ Ⓑ̤Ⓗ̤Ⓡ̤Ⓩ̤ ⓔ̤ⓖ̤ⓗ̤ⓞ̤ ⓪̤①̤⑨̤! 🔥",
  "bubble-overline": "Ⓗ̅ⓘ̅ Ⓑ̅Ⓗ̅Ⓡ̅Ⓩ̅ ⓔ̅ⓖ̅ⓗ̅ⓞ̅ ⓪̅①̅⑨̅! 🔥",
  "bubble-slash": "Ⓗ̸ⓘ̸ Ⓑ̸Ⓗ̸Ⓡ̸Ⓩ̸ ⓔ̸ⓖ̸ⓗ̸ⓞ̸ ⓪̸①̸⑨̸! 🔥",
  "black-bubble-underline": "🅗̲🅘̲ 🅑̲🅗̲🅡̲🅩̲ 🅔̲🅖̲🅗̲🅞̲ ⓿̲❶̲❾̲! 🔥",
  "squared-underline": "🄷̲🄸̲ 🄱̲🄷̲🅁̲🅉̲ 🄴̲🄶̲🄷̲🄾̲ 0̲1̲9̲! 🔥",
  "negative-squared-underline": "🅷̲🅸̲ 🅱̲🅷̲🆁̲🆉̲ 🅴̲🅶̲🅷̲🅾̲ 0̲1̲9̲! 🔥",
  "sparkle-bubble": "✨ Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 ✨",
  "heart-bubble": "♡ Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 ♡",
  "star-bubble": "★ Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 ★",
  "crown-bubble": "♛ Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 ♛",
  "royal-bubble": "꧁༺ Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 ༻꧂",
  "brackets-bubble": "『 Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 』",
  "bubble-frame": "🫧 Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 🫧",
  "flower-bubble": "✿ Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 ✿",
  "moon-bubble": "☽ Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 ☾",
  "butterfly-bubble": "˚ʚ Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 ɞ˚",
  "wing-bubble": "꧁ Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 ꧂",
  "quote-bubble": "❝ Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 ❞",
  "diamond-bubble": "◆ Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 ◆",
  "music-bubble": "♪ Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 ♪",
  "sparkle-black-bubble": "✨ 🅗🅘 🅑🅗🅡🅩 🅔🅖🅗🅞 ⓿❶❾! 🔥 ✨",
  "heart-black-bubble": "♡ 🅗🅘 🅑🅗🅡🅩 🅔🅖🅗🅞 ⓿❶❾! 🔥 ♡",
  "star-black-bubble": "★ 🅗🅘 🅑🅗🅡🅩 🅔🅖🅗🅞 ⓿❶❾! 🔥 ★",
  "crown-black-bubble": "♛ 🅗🅘 🅑🅗🅡🅩 🅔🅖🅗🅞 ⓿❶❾! 🔥 ♛",
  "royal-black-bubble": "꧁༺ 🅗🅘 🅑🅗🅡🅩 🅔🅖🅗🅞 ⓿❶❾! 🔥 ༻꧂",
  "brackets-black-bubble": "『 🅗🅘 🅑🅗🅡🅩 🅔🅖🅗🅞 ⓿❶❾! 🔥 』",
  "crown-squared": "♛ 🄷🄸 🄱🄷🅁🅉 🄴🄶🄷🄾 019! 🔥 ♛",
  "royal-squared": "꧁༺ 🄷🄸 🄱🄷🅁🅉 🄴🄶🄷🄾 019! 🔥 ༻꧂",
  "brackets-squared": "【 🄷🄸 🄱🄷🅁🅉 🄴🄶🄷🄾 019! 🔥 】",
  // Small Text page expansion (+59 tiny styles -> 440 total; page 66)
  "superscript-spaced": "ᴴ ⁱ   ᴮ ᴴ ᴿ ᶻ   ᵉ ᵍ ʰ ᵒ   ⁰ ¹ ⁹ !   🔥",
  "wide-spaced-superscript": "ᴴ  ⁱ     ᴮ  ᴴ  ᴿ  ᶻ     ᵉ  ᵍ  ʰ  ᵒ     ⁰  ¹  ⁹  !     🔥",
  "superscript-caps": "ᴴᴵ ᴮᴴᴿᶻ ᴱᴳᴴᴼ ⁰¹⁹! 🔥",
  "superscript-lowercase": "ʰⁱ ᵇʰʳᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥",
  "superscript-alternating": "ᴴⁱ ᴮʰᴿᶻ ᴱᵍᴴᵒ ⁰¹⁹! 🔥",
  "superscript-sentence": "ᴴⁱ ᵇʰʳᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥",
  "superscript-first-letter": "Hⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥",
  "tiny-spaced": "ʜ ⁱ   ʙ ʜ ʀ ᴢ   ᵉ ᵍ ʰ ᵒ   ⁰ ¹ ⁹ !   🔥",
  "wide-spaced-tiny": "ʜ  ⁱ     ʙ  ʜ  ʀ  ᴢ     ᵉ  ᵍ  ʰ  ᵒ     ⁰  ¹  ⁹  !     🔥",
  "tiny-sentence": "ʜⁱ ᵇʰʳᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥",
  "tiny-first-letter": "Hⁱ ʙʜʀᴢ ᵉᵍʰᵒ ⁰¹⁹! 🔥",
  "tiny-alternating": "ʜⁱ ʙʰʀᶻ ᴇᵍʜᵒ ⁰¹⁹! 🔥",
  "keep-capitals-superscript": "Hⁱ BHRZ ᵉᵍʰᵒ ⁰¹⁹! 🔥",
  "superscript-digits": "Hi BHRZ egho ⁰¹⁹! 🔥",
  "superscript-plain-digits": "ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ 019! 🔥",
  "super-sub-alternating": "ᴴᵢ ᴮₕᴿᶻ ᵉᵍʰₒ ⁰₁⁹! 🔥",
  "sub-super-alternating": "ₕⁱ ᵇᴴᵣᶻ ₑᵍₕᵒ ₀¹₉! 🔥",
  "superscript-wave": "ᴴⁱ ᵇₕᵣᶻ ᵉᵍʰᵒ ₀₁₉! 🔥",
  "tiny-dotted-space": "ʜ·ⁱ ʙ·ʜ·ʀ·ᴢ ᵉ·ᵍ·ʰ·ᵒ ⁰·¹·⁹! 🔥",
  "mini-superscript-mix": "Hⁱ Bᴴᴿᶻ Eᵍʰᵒ 019! 🔥",
  "subscript-spaced": "H ᵢ   B H R Z   ₑ g ₕ ₒ   ₀ ₁ ₉ !   🔥",
  "wide-spaced-subscript": "H  ᵢ     B  H  R  Z     ₑ  g  ₕ  ₒ     ₀  ₁  ₉  !     🔥",
  "subscript-lowercase": "ₕᵢ bₕᵣz ₑgₕₒ ₀₁₉! 🔥",
  "subscript-sentence": "Hᵢ bₕᵣz ₑgₕₒ ₀₁₉! 🔥",
  "subscript-initial": "ʜᵢ ʙₕᵣz ᴇgₕₒ ₀₁₉! 🔥",
  "subscript-title-filled": "Hᵢ Bₕᵣᶻ Eᵍₕₒ ₀₁₉! 🔥",
  "subscript-filled": "ₕᵢ ᵇₕᵣᶻ ₑᵍₕₒ ₀₁₉! 🔥",
  "subscript-filled-spaced": "ₕ ᵢ   ᵇ ₕ ᵣ ᶻ   ₑ ᵍ ₕ ₒ   ₀ ₁ ₉ !   🔥",
  "tiny-subscript-mix": "ʜᵢ ʙHRZ ᴇgₕₒ 019! 🔥",
  "subscript-tiny-mix": "ₕⁱ ᵇʰʳᶻ ₑᵍʰᵒ 019! 🔥",
  "subscript-digits": "Hi BHRZ egho ₀₁₉! 🔥",
  "subscript-plain-digits": "Hᵢ BHRZ ₑgₕₒ 019! 🔥",
  "subscript-wave": "ₕᵢ ᴮᴴᴿᶻ ₑᵍₕₒ ⁰¹⁹! 🔥",
  "subscript-dotted-space": "Hᵢ BHRZ ₑgₕ·ₒ ₀·₁·₉! 🔥",
  "subscript-alternating": "Hᵢ BₕRz EgHₒ ₀₁₉! 🔥",
  "superscript-underline": "ᴴ̲ⁱ̲ ᴮ̲ᴴ̲ᴿ̲ᶻ̲ ᵉ̲ᵍ̲ʰ̲ᵒ̲ ⁰̲¹̲⁹̲! 🔥",
  "superscript-strike": "ᴴ̶ⁱ̶ ᴮ̶ᴴ̶ᴿ̶ᶻ̶ ᵉ̶ᵍ̶ʰ̶ᵒ̶ ⁰̶¹̶⁹̶! 🔥",
  "superscript-double-underline": "ᴴ̳ⁱ̳ ᴮ̳ᴴ̳ᴿ̳ᶻ̳ ᵉ̳ᵍ̳ʰ̳ᵒ̳ ⁰̳¹̳⁹̳! 🔥",
  "superscript-wavy": "ᴴ̰ⁱ̰ ᴮ̰ᴴ̰ᴿ̰ᶻ̰ ᵉ̰ᵍ̰ʰ̰ᵒ̰ ⁰̰¹̰⁹̰! 🔥",
  "superscript-dotted": "ᴴ̤ⁱ̤ ᴮ̤ᴴ̤ᴿ̤ᶻ̤ ᵉ̤ᵍ̤ʰ̤ᵒ̤ ⁰̤¹̤⁹̤! 🔥",
  "superscript-overline": "ᴴ̅ⁱ̅ ᴮ̅ᴴ̅ᴿ̅ᶻ̅ ᵉ̅ᵍ̅ʰ̅ᵒ̅ ⁰̅¹̅⁹̅! 🔥",
  "superscript-slash": "ᴴ̸ⁱ̸ ᴮ̸ᴴ̸ᴿ̸ᶻ̸ ᵉ̸ᵍ̸ʰ̸ᵒ̸ ⁰̸¹̸⁹̸! 🔥",
  "tiny-underline": "ʜ̲ⁱ̲ ʙ̲ʜ̲ʀ̲ᴢ̲ ᵉ̲ᵍ̲ʰ̲ᵒ̲ ⁰̲¹̲⁹̲! 🔥",
  "tiny-strike": "ʜ̶ⁱ̶ ʙ̶ʜ̶ʀ̶ᴢ̶ ᵉ̶ᵍ̶ʰ̶ᵒ̶ ⁰̶¹̶⁹̶! 🔥",
  "tiny-wavy": "ʜ̰ⁱ̰ ʙ̰ʜ̰ʀ̰ᴢ̰ ᵉ̰ᵍ̰ʰ̰ᵒ̰ ⁰̰¹̰⁹̰! 🔥",
  "subscript-underline": "H̲ᵢ̲ B̲H̲R̲Z̲ ₑ̲g̲ₕ̲ₒ̲ ₀̲₁̲₉̲! 🔥",
  "subscript-strike": "H̶ᵢ̶ B̶H̶R̶Z̶ ₑ̶g̶ₕ̶ₒ̶ ₀̶₁̶₉̶! 🔥",
  "subscript-wavy": "H̰ᵢ̰ B̰H̰R̰Z̰ ₑ̰g̰ₕ̰ₒ̰ ₀̰₁̰₉̰! 🔥",
  "sparkle-superscript": "✨ ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ✨",
  "heart-superscript": "♡ ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ♡",
  "star-superscript": "★ ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ★",
  "crown-superscript": "♛ ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ♛",
  "royal-superscript": "꧁༺ ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ༻꧂",
  "brackets-superscript": "『 ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 』",
  "flower-tiny": "✿ ʜⁱ ʙʜʀᴢ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ✿",
  "moon-tiny": "☽ ʜⁱ ʙʜʀᴢ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ☾",
  "butterfly-tiny": "˚ʚ ʜⁱ ʙʜʀᴢ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ɞ˚",
  "quote-tiny": "❝ ʜⁱ ʙʜʀᴢ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ❞",
  "music-tiny": "♪ ʜⁱ ʙʜʀᴢ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ♪",
};

describe("Central Style Registry — Exhaustive Style Coverage & Uniqueness", () => {
  it("has an exact expected-output unit test for every registered style", () => {
    const registeredIds = TEXT_STYLES.map((s) => s.id).sort();
    const testedIds = Object.keys(EXACT_STYLE_EXPECTATIONS).sort();
    expect(TEXT_STYLES.length).toBe(440);
    expect(testedIds).toEqual(registeredIds);
  });

  it("contains ZERO duplicate styles under different names (every style produces unique output)", () => {
    const sampleA = "Hello World 2026";
    const sampleB = CANONICAL_INPUT;

    const outputsA = TEXT_STYLES.map((style) => style.transform(sampleA));
    const outputsB = TEXT_STYLES.map((style) => style.transform(sampleB));

    expect(new Set(outputsA).size).toBe(TEXT_STYLES.length);
    expect(new Set(outputsB).size).toBe(TEXT_STYLES.length);
  });

  it("has unique style IDs, 12 organized registry categories (+ Favorites), accurate counts, and top 20 popular ordered first", () => {
    const uniqueIds = new Set(TEXT_STYLES.map((s) => s.id));
    expect(uniqueIds.size).toBe(TEXT_STYLES.length);
    expect(STYLE_CATEGORIES).toHaveLength(12);

    const counts = getCategoryCounts();
    expect(counts.all).toBe(TEXT_STYLES.length);
    expect(counts.popular).toBe(INITIAL_POPULAR_DISPLAY_COUNT + 5); // +5 new gaming styles
    expect(INITIAL_POPULAR_DISPLAY_COUNT).toBe(20);

    // First 20 styles in registry must all be tagged popular
    for (const topStyle of TEXT_STYLES.slice(
      0,
      INITIAL_POPULAR_DISPLAY_COUNT,
    )) {
      expect(topStyle.categories).toContain("popular");
    }

    // Every organized category has rich non-empty membership (>= 6 styles)
    for (const cat of STYLE_CATEGORIES) {
      expect(counts[cat.id]).toBeGreaterThanOrEqual(6);
      expect(getStylesByCategory(cat.id).length).toBe(counts[cat.id]);
    }

    // Verify exact registry category IDs exposed in the generator navigation
    expect(GENERATOR_CATEGORY_TABS.map((c) => c.id)).toEqual([
      "all",
      "popular",
      "bold-italic",
      "cursive-script",
      "gothic-medieval",
      "bubble-circle",
      "small-text",
      "aesthetic",
      "decorative",
      "symbols-borders",
      "glitch-zalgo",
      "gaming-names",
    ]);

    // Every concrete style belongs to one of the family categories (no orphaned styles)
    const familyCategories = new Set([
      "bold-italic",
      "cursive-script",
      "gothic-medieval",
      "bubble-circle",
      "small-text",
      "aesthetic",
      "decorative",
      "symbols-borders",
      "glitch-zalgo",
      "gaming-names",
    ]);
    for (const style of TEXT_STYLES) {
      expect(familyCategories.has(style.category)).toBe(true);
    }
  });

  it.each(TEXT_STYLES.map((style) => [style.id, style] as const))(
    "style '%s' produces exact expected output, respects combining caps, and preserves edge cases",
    (styleId, style) => {
      // 1. Exact expected output (uppercase, lowercase, Letterlike holes, numbers, punctuation, emoji)
      const actual = style.transform(CANONICAL_INPUT);
      expect(actual).toBe(EXACT_STYLE_EXPECTATIONS[styleId]);
      expect(hasLoneSurrogate(actual)).toBe(false);
      expect(getMaxCombiningMarksPerCharacter(actual)).toBeLessThanOrEqual(
        MAX_COMBINING_MARKS_PER_CHAR,
      );

      // 2. Empty input returns empty string
      expect(style.transform("")).toBe("");

      // 3. Uppercase A-Z transforms without lone surrogates
      const upperOut = style.transform("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
      expect(upperOut.length).toBeGreaterThan(0);
      expect(hasLoneSurrogate(upperOut)).toBe(false);

      // 4. Lowercase a-z transforms without lone surrogates
      const lowerOut = style.transform("abcdefghijklmnopqrstuvwxyz");
      expect(lowerOut.length).toBeGreaterThan(0);
      expect(hasLoneSurrogate(lowerOut)).toBe(false);

      // 5. Numbers 0-9 handled safely
      const digitsOut = style.transform("0123456789");
      expect(digitsOut.length).toBeGreaterThan(0);
      expect(hasLoneSurrogate(digitsOut)).toBe(false);

      // 6. Punctuation handled cleanly
      const punctOut = style.transform(".,!?;:-()[]");
      expect(punctOut.length).toBeGreaterThan(0);
      expect(hasLoneSurrogate(punctOut)).toBe(false);

      // 7. Complex emoji (ZWJ family + flag + skin tone) never corrupted
      const complexEmoji = "👨‍👩‍👧‍👦 🇵🇰 👋🏽";
      const emojiOut = style.transform(complexEmoji);
      expect(hasLoneSurrogate(emojiOut)).toBe(false);
      expect(emojiOut).toContain("👨‍👩‍👧‍👦");
      expect(emojiOut).toContain("🇵🇰");
      expect(emojiOut).toContain("👋🏽");

      // 8. Urdu & Arabic text is strictly preserved (PRD Section 4.3)
      const urdu = "سلام دنیا";
      const arabic = "مرحبا بالعالم";
      const urduOut = style.transform(urdu);
      const arabicOut = style.transform(arabic);
      if (
        styleId === "upside-down" ||
        styleId === "mirror-text" ||
        styleId === "reversed-text"
      ) {
        expect(splitGraphemes(urduOut).reverse().join("")).toBe(urdu);
      } else if (style.usesCombiningMarks) {
        expect(
          urduOut
            .normalize("NFD")
            .replace(/[\u0300-\u036f\u20d0-\u20ff]/g, ""),
        ).toContain("س");
        expect(
          arabicOut
            .normalize("NFD")
            .replace(/[\u0300-\u036f\u20d0-\u20ff]/g, ""),
        ).toContain("م");
      } else {
        expect(urduOut).toContain(urdu);
        expect(arabicOut).toContain(arabic);
      }
    },
  );

  it("verifies exact Unicode Letterlike Symbol exceptions (no broken/unassigned glyphs)", () => {
    // Italic 'h' must be U+210E, NOT unassigned U+1D455
    const italic = getStyleById("italic");
    expect(italic?.transform("h")).toBe("\u210E");

    // Script holes B, E, F, H, I, L, M, R, e, g, o
    const script = getStyleById("script");
    expect(script?.transform("BEFHILMRego")).toBe(
      "\u212C\u2130\u2131\u210B\u2110\u2112\u2133\u211B\u212F\u210A\u2134",
    );

    // Fraktur holes C, H, I, R, Z
    const gothic = getStyleById("gothic");
    expect(gothic?.transform("CHIRZ")).toBe("\u212D\u210C\u2111\u211C\u2128");

    // Double-struck holes C, H, N, P, Q, R, Z
    const doubleStruck = getStyleById("double-struck");
    expect(doubleStruck?.transform("CHNPQRZ")).toBe(
      "\u2102\u210D\u2115\u2119\u211A\u211D\u2124",
    );
  });

  it("verifies Regional Indicator prevents unintended country flag ligatures while preserving real flags", () => {
    const out = toRegionalIndicator("US PK 🇵🇰");
    // Adjacent letters are separated by spaces so 'U'+'S' never forms 🇺🇸 and 'P'+'K' never forms 🇵🇰
    expect(out).toBe("🇺 🇸  🇵 🇰 🇵🇰");
    expect(out).not.toContain("🇺🇸");
    expect(out.endsWith("🇵🇰")).toBe(true);
  });

  it("verifies new line, enclosing, spaced, small-text, and combining-marks transforms precisely", () => {
    expect(toUnderline("Ab 1!")).toBe("A\u0332b\u0332 1\u0332!\u0332");
    expect(toDoubleUnderline("Ab")).toBe("A\u0333b\u0333");
    expect(toStrikethrough("Ab")).toBe("A\u0336b\u0336");
    expect(toOverline("Ab")).toBe("A\u0305b\u0305");
    expect(toTopBottomLine("Ab")).toBe("A\u0305\u0332b\u0305\u0332");
    expect(getMaxCombiningMarksPerCharacter(toTopBottomLine("Ab"))).toBe(2);

    // Enclosing shapes attach only to Latin letters & digits, leaving spaces/punctuation/Urdu intact
    expect(toHaloCircled("A1! سلام")).toBe("A\u20DD1\u20DD! سلام");
    expect(toBoxedCombining("B2")).toBe("B\u20DE2\u20DE");
    expect(toDiamondEnclosed("C3")).toBe("C\u20DF3\u20DF");

    // Combining Marks helper caps marks cleanly even if passed > 10 combining marks
    const abusiveMarks = "\u0300".repeat(25);
    const capped = applyCombiningMarks("Test", abusiveMarks);
    expect(getMaxCombiningMarksPerCharacter(capped)).toBe(
      MAX_COMBINING_MARKS_PER_CHAR,
    );

    // Small Text converts BOTH uppercase and lowercase uniformly (distinct from Small Caps)
    expect(getStyleById("small-text")?.transform("Hello")).toBe("ʜᴇʟʟᴏ");
    expect(getStyleById("small-caps")?.transform("Hello")).toBe("Hᴇʟʟᴏ");
  });

  it("matches synonym search queries via keywords without duplicating styles", () => {
    expect(
      searchLocalCatalog("sans bold").styles.some((s) => s.id === "bold-sans"),
    ).toBe(true);
    expect(
      searchLocalCatalog("fraktur").styles.some((s) => s.id === "gothic"),
    ).toBe(true);
    expect(
      searchLocalCatalog("blackletter").styles.some((s) => s.id === "gothic"),
    ).toBe(true);
    expect(
      searchLocalCatalog("circled").styles.some((s) => s.id === "bubble"),
    ).toBe(true);
    expect(
      searchLocalCatalog("regional indicator").styles.some(
        (s) => s.id === "regional-indicator",
      ),
    ).toBe(true);
    expect(
      searchLocalCatalog("double underline").styles.some(
        (s) => s.id === "double-underline",
      ),
    ).toBe(true);
    expect(
      searchLocalCatalog("combining marks").styles.some(
        (s) => s.id === "combining-marks",
      ),
    ).toBe(true);
  });

  it("preserves whitespace and multiline formatting cleanly", () => {
    const bold = getStyleById("bold");
    expect(bold?.transform("Line 1\n  Line 2")).toBe("𝐋𝐢𝐧𝐞 𝟏\n  𝐋𝐢𝐧𝐞 𝟐");

    const vaporwave = getStyleById("vaporwave");
    expect(vaporwave?.transform("AB\nCD")).toBe("Ａ Ｂ\nＣ Ｄ");

    const spaced = getStyleById("spaced-text");
    expect(spaced?.transform("AB\nCD")).toBe("A B\nC D");
  });
});

describe("Input Limits & Combining Mark Safety (PRD Section 3.4 & 16.1)", () => {
  it("enforces the exact 1,000-character limit without truncating <= 1,000 chars", () => {
    const exact1000 = "a".repeat(MAX_INPUT_LENGTH);
    const res = enforceInputLimit(exact1000);
    expect(res.length).toBe(1000);
    expect(res.isAtLimit).toBe(true);
    expect(res.wasTruncated).toBe(false);
    expect(res.value).toBe(exact1000);
  });

  it("truncates input above 1,000 characters without splitting surrogate pairs or emoji", () => {
    const overLimit = `${"x".repeat(999)}🔥🎉`;
    const res = enforceInputLimit(overLimit);
    expect(res.length).toBe(1000);
    expect(res.wasTruncated).toBe(true);
    expect(res.isAtLimit).toBe(true);
    expect(hasLoneSurrogate(res.value)).toBe(false);
    expect(res.value.endsWith("🔥")).toBe(true);
    expect(countUnicodeCharacters(res.value)).toBe(1000);
  });

  it("strictly caps Zalgo, Glitch, and Combining Marks at <= 10 combining marks per character", () => {
    const zalgoDefault = toZalgo("Hello World! 123 🔥");
    expect(getMaxCombiningMarksPerCharacter(zalgoDefault)).toBeLessThanOrEqual(
      MAX_COMBINING_MARKS_PER_CHAR,
    );
    expect(getMaxCombiningMarksPerCharacter(zalgoDefault)).toBe(6);

    // Even with abusive intensity=999, strictly clamped to 10
    const zalgoExtreme = toZalgo("TestExtreme", 999);
    expect(getMaxCombiningMarksPerCharacter(zalgoExtreme)).toBe(
      MAX_COMBINING_MARKS_PER_CHAR,
    );

    const glitchExtreme = toGlitch("GlitchExtreme", 999);
    expect(getMaxCombiningMarksPerCharacter(glitchExtreme)).toBe(
      MAX_COMBINING_MARKS_PER_CHAR,
    );

    expect(getMaxCombiningMarksPerCharacter(toCombiningMarks("Wave 123"))).toBe(
      2,
    );

    // Deterministic output for identical inputs (hydration-safe)
    expect(toZalgo("StableText")).toBe(toZalgo("StableText"));
    expect(toGlitch("StableText")).toBe(toGlitch("StableText"));
    expect(toCombiningMarks("StableText")).toBe(toCombiningMarks("StableText"));

    // Never attaches combining marks to spaces, newlines, or emoji
    const whitespaceCheck = toZalgo("   \n\t 🔥");
    expect(whitespaceCheck).toBe("   \n\t 🔥");
    expect(toCombiningMarks("   \n\t 🔥")).toBe("   \n\t 🔥");
  });

  it("clamps oversized inputs inside transforms gracefully", () => {
    const bold = getStyleById("bold");
    const huge = "A".repeat(1500);
    const out = bold?.transform(huge) ?? "";
    expect(countUnicodeCharacters(out)).toBe(MAX_INPUT_LENGTH);

    const underline = getStyleById("underline");
    const underlinedHuge = underline?.transform(huge) ?? "";
    expect(countUnicodeCharacters(underlinedHuge)).toBe(MAX_INPUT_LENGTH);
  });
});

describe("Top Nicknames Shuffle Engine (PRD v1.6 Section 3.2)", () => {
  it("generates 5 distinct decorated nicknames per batch and shuffles cleanly across batches", () => {
    expect(TOP_NICKNAMES_BATCH_SIZE).toBe(5);
    expect(TOP_NICKNAMES_BATCH_COUNT).toBeGreaterThanOrEqual(4);

    const batch0 = getTopNicknamesBatch("Your Name", 0);
    const batch1 = getTopNicknamesBatch("Your Name", 1);

    expect(batch0).toHaveLength(5);
    expect(batch1).toHaveLength(5);

    const ids0 = new Set(batch0.map((n) => n.id));
    const ids1 = new Set(batch1.map((n) => n.id));
    expect(ids0.size).toBe(5);
    expect(ids1.size).toBe(5);

    // Shuffling to the next batch produces 5 strictly different templates
    for (const id of ids1) {
      expect(ids0.has(id)).toBe(false);
    }

    // Preserves Urdu/Arabic text and emoji safely inside decorative frames
    const urduBatch = getTopNicknamesBatch("سلام 🔥", 0);
    for (const item of urduBatch) {
      expect(item.output).toContain("سلام 🔥");
    }
  });
});
