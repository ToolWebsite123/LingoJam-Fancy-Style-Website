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
  // Expansion +360 (60 per curated page -> registry 1064)
  "cursive-alternating-mix": "ℋ𝓲 ℬ𝓗ℛ𝓩 ℯ𝓰𝒽𝓸 019! 🔥",
  "cursive-word-alternating": "ℋ𝒾 𝓑𝓗𝓡𝓩 ℯℊ𝒽ℴ 019! 🔥",
  "cursive-initial-mix": "𝓗𝒾 𝓑ℋℛ𝒵 𝓔ℊ𝒽ℴ 019! 🔥",
  "script-angle-brackets": "❮ℋ❯❮𝒾❯ ❮ℬ❯❮ℋ❯❮ℛ❯❮𝒵❯ ❮ℯ❯❮ℊ❯❮𝒽❯❮ℴ❯ ❮0❯❮1❯❮9❯! 🔥",
  "script-heart-words": "♡ℋ𝒾♡ ♡ℬℋℛ𝒵♡ ♡ℯℊ𝒽ℴ♡ ♡019!♡ 🔥",
  "script-dot-join": "ℋ·𝒾 ℬ·ℋ·ℛ·𝒵 ℯ·ℊ·𝒽·ℴ 0·1·9! 🔥",
  "script-star-join": "ℋ✦𝒾 ℬ✦ℋ✦ℛ✦𝒵 ℯ✦ℊ✦𝒽✦ℴ 0✦1✦9! 🔥",
  "script-heart-join": "ℋ♡𝒾 ℬ♡ℋ♡ℛ♡𝒵 ℯ♡ℊ♡𝒽♡ℴ 0♡1♡9! 🔥",
  "script-dash-join": "ℋ-𝒾 ℬ-ℋ-ℛ-𝒵 ℯ-ℊ-𝒽-ℴ 0-1-9! 🔥",
  "script-wide-join": "ℋ  𝒾 ℬ  ℋ  ℛ  𝒵 ℯ  ℊ  𝒽  ℴ 0  1  9! 🔥",
  "cursive-caps-alternating": "ℋ𝒾 ℬ𝒽ℛ𝓏 ℰℊℋℴ 019! 🔥",
  "cursive-sentence-mix": "ℋℐ 𝒷𝒽𝓇𝓏 ℯℊ𝒽ℴ 019! 🔥",
  "cursive-reverse-alternating": "𝓗𝒾 𝓑ℋ𝓡𝒵 𝓮ℊ𝓱ℴ 019! 🔥",
  "cursive-bold-word-alternating": "𝓗𝓲 ℬℋℛ𝒵 𝓮𝓰𝓱𝓸 019! 🔥",
  "cursive-bold-initial-mix": "ℋ𝓲 ℬ𝓗𝓡𝓩 ℰ𝓰𝓱𝓸 019! 🔥",
  "bold-script-round-brackets": "❨𝓗❩❨𝓲❩ ❨𝓑❩❨𝓗❩❨𝓡❩❨𝓩❩ ❨𝓮❩❨𝓰❩❨𝓱❩❨𝓸❩ ❨0❩❨1❩❨9❩! 🔥",
  "bold-script-flower-words": "✿𝓗𝓲✿ ✿𝓑𝓗𝓡𝓩✿ ✿𝓮𝓰𝓱𝓸✿ ✿019!✿ 🔥",
  "bold-script-bullet-join": "𝓗•𝓲 𝓑•𝓗•𝓡•𝓩 𝓮•𝓰•𝓱•𝓸 0•1•9! 🔥",
  "bold-script-wave-join": "𝓗~𝓲 𝓑~𝓗~𝓡~𝓩 𝓮~𝓰~𝓱~𝓸 0~1~9! 🔥",
  "bold-script-spark-join": "𝓗⋆𝓲 𝓑⋆𝓗⋆𝓡⋆𝓩 𝓮⋆𝓰⋆𝓱⋆𝓸 0⋆1⋆9! 🔥",
  "bold-script-slash-join": "𝓗/𝓲 𝓑/𝓗/𝓡/𝓩 𝓮/𝓰/𝓱/𝓸 0/1/9! 🔥",
  "bold-script-wide-join": "𝓗  𝓲 𝓑  𝓗  𝓡  𝓩 𝓮  𝓰  𝓱  𝓸 0  1  9! 🔥",
  "cursive-bold-caps-alternating": "𝓗𝓲 𝓑𝓱𝓡𝔃 𝓔𝓰𝓗𝓸 019! 🔥",
  "cursive-bold-sentence-mix": "𝓗𝓘 𝓫𝓱𝓻𝔃 𝓮𝓰𝓱𝓸 019! 🔥",
  "script-seagull": "ℋ̼𝒾̼ ℬ̼ℋ̼ℛ̼𝒵̼ ℯ̼ℊ̼𝒽̼ℴ̼ 0̼1̼9̼! 🔥",
  "script-double-overline": "ℋ̿𝒾̿ ℬ̿ℋ̿ℛ̿𝒵̿ ℯ̿ℊ̿𝒽̿ℴ̿ 0̿1̿9̿! 🔥",
  "script-tilde-top": "ℋ̃𝒾̃ ℬ̃ℋ̃ℛ̃𝒵̃ ℯ̃ℊ̃𝒽̃ℴ̃ 0̃1̃9̃! 🔥",
  "script-dot-top": "ℋ̇𝒾̇ ℬ̇ℋ̇ℛ̇𝒵̇ ℯ̇ℊ̇𝒽̇ℴ̇ 0̇1̇9̇! 🔥",
  "script-breve-top": "ℋ̆𝒾̆ ℬ̆ℋ̆ℛ̆𝒵̆ ℯ̆ℊ̆𝒽̆ℴ̆ 0̆1̆9̆! 🔥",
  "script-hat-top": "ℋ̂𝒾̂ ℬ̂ℋ̂ℛ̂𝒵̂ ℯ̂ℊ̂𝒽̂ℴ̂ 0̂1̂9̂! 🔥",
  "script-ring-top": "ℋ̊𝒾̊ ℬ̊ℋ̊ℛ̊𝒵̊ ℯ̊ℊ̊𝒽̊ℴ̊ 0̊1̊9̊! 🔥",
  "script-macron-top": "ℋ̄𝒾̄ ℬ̄ℋ̄ℛ̄𝒵̄ ℯ̄ℊ̄𝒽̄ℴ̄ 0̄1̄9̄! 🔥",
  "script-boxed-square": "ℋ⃞𝒾⃞ ℬ⃞ℋ⃞ℛ⃞𝒵⃞ ℯ⃞ℊ⃞𝒽⃞ℴ⃞ 0⃞1⃞9⃞! 🔥",
  "bold-script-seagull": "𝓗̼𝓲̼ 𝓑̼𝓗̼𝓡̼𝓩̼ 𝓮̼𝓰̼𝓱̼𝓸̼ 0̼1̼9̼! 🔥",
  "bold-script-double-overline": "𝓗̿𝓲̿ 𝓑̿𝓗̿𝓡̿𝓩̿ 𝓮̿𝓰̿𝓱̿𝓸̿ 0̿1̿9̿! 🔥",
  "bold-script-tilde-top": "𝓗̃𝓲̃ 𝓑̃𝓗̃𝓡̃𝓩̃ 𝓮̃𝓰̃𝓱̃𝓸̃ 0̃1̃9̃! 🔥",
  "bold-script-dot-top": "𝓗̇𝓲̇ 𝓑̇𝓗̇𝓡̇𝓩̇ 𝓮̇𝓰̇𝓱̇𝓸̇ 0̇1̇9̇! 🔥",
  "bold-script-breve-top": "𝓗̆𝓲̆ 𝓑̆𝓗̆𝓡̆𝓩̆ 𝓮̆𝓰̆𝓱̆𝓸̆ 0̆1̆9̆! 🔥",
  "bold-script-hat-top": "𝓗̂𝓲̂ 𝓑̂𝓗̂𝓡̂𝓩̂ 𝓮̂𝓰̂𝓱̂𝓸̂ 0̂1̂9̂! 🔥",
  "bold-script-ring-top": "𝓗̊𝓲̊ 𝓑̊𝓗̊𝓡̊𝓩̊ 𝓮̊𝓰̊𝓱̊𝓸̊ 0̊1̊9̊! 🔥",
  "bold-script-macron-top": "𝓗̄𝓲̄ 𝓑̄𝓗̄𝓡̄𝓩̄ 𝓮̄𝓰̄𝓱̄𝓸̄ 0̄1̄9̄! 🔥",
  "bold-script-boxed-square": "𝓗⃞𝓲⃞ 𝓑⃞𝓗⃞𝓡⃞𝓩⃞ 𝓮⃞𝓰⃞𝓱⃞𝓸⃞ 0⃞1⃞9⃞! 🔥",
  "script-blossom-frame": "❁ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ❁",
  "script-petal-frame": "꒰ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ꒱",
  "script-stardust-frame": "⋆｡°✩ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ✩°｡⋆",
  "script-ribbon-frame": "୨୧ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ୨୧",
  "script-lace-frame": "❧ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ❦",
  "script-pearl-frame": "○◦ ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 ◦○",
  "script-velvet-frame": "♡˖° ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 °˖♡",
  "script-garden-frame": "𖥧 ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 𖥧",
  "script-dream-frame": "🌥 ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 🌥",
  "script-angel-frame": "𓆩 ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 𓆪",
  "script-rose-frame": "🥀 ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 🥀",
  "script-tulip-frame": "🌷 ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 🌷",
  "bold-script-bow-frame": "🎀 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 🎀",
  "bold-script-swan-frame": "🦢 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 🦢",
  "bold-script-fairy-frame": "🧚 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 🧚",
  "bold-script-vintage-frame": "☙ 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 ❧",
  "bold-script-scroll-frame": "༺ 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 ༻",
  "bold-script-quill-frame": "🪶 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 🪶",
  "bold-alternating-mix": "𝐇𝗶 𝐁𝗛𝐑𝗭 𝐞𝗴𝐡𝗼 𝟎𝟭𝟗! 🔥",
  "bold-word-alternating": "𝐇𝐢 𝗕𝗛𝗥𝗭 𝐞𝐠𝐡𝐨 𝟬𝟭𝟵! 🔥",
  "bold-initial-mix": "𝗛𝐢 𝗕𝐇𝐑𝐙 𝗘𝐠𝐡𝐨 019! 🔥",
  "bold-angle-brackets": "❮𝐇❯❮𝐢❯ ❮𝐁❯❮𝐇❯❮𝐑❯❮𝐙❯ ❮𝐞❯❮𝐠❯❮𝐡❯❮𝐨❯ ❮𝟎❯❮𝟏❯❮𝟗❯! 🔥",
  "bold-fire-words": "🔥𝐇𝐢🔥 🔥𝐁𝐇𝐑𝐙🔥 🔥𝐞𝐠𝐡𝐨🔥 🔥𝟎𝟏𝟗!🔥 🔥",
  "bold-dot-join": "𝐇·𝐢 𝐁·𝐇·𝐑·𝐙 𝐞·𝐠·𝐡·𝐨 𝟎·𝟏·𝟗! 🔥",
  "bold-star-join": "𝐇✦𝐢 𝐁✦𝐇✦𝐑✦𝐙 𝐞✦𝐠✦𝐡✦𝐨 𝟎✦𝟏✦𝟗! 🔥",
  "bold-heart-join": "𝐇♡𝐢 𝐁♡𝐇♡𝐑♡𝐙 𝐞♡𝐠♡𝐡♡𝐨 𝟎♡𝟏♡𝟗! 🔥",
  "bold-dash-join": "𝐇-𝐢 𝐁-𝐇-𝐑-𝐙 𝐞-𝐠-𝐡-𝐨 𝟎-𝟏-𝟗! 🔥",
  "bold-wide-join": "𝐇  𝐢 𝐁  𝐇  𝐑  𝐙 𝐞  𝐠  𝐡  𝐨 𝟎  𝟏  𝟗! 🔥",
  "bold-caps-alternating": "𝐇𝐢 𝐁𝐇𝐑𝐙 𝐄𝐠𝐇𝐨 𝟎𝟏𝟗! 🔥",
  "bold-sentence-mix": "𝐇𝐈 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥",
  "bold-reverse-alternating": "𝗛𝐢 𝗕𝐇𝗥𝐙 𝗲𝐠𝗵𝐨 𝟬𝟏𝟵! 🔥",
  "bold-bold-word-alternating": "𝗛𝗶 𝐁𝐇𝐑𝐙 𝗲𝗴𝗵𝗼 𝟎𝟏𝟗! 🔥",
  "bold-bold-initial-mix": "𝐇𝗶 𝐁𝗛𝗥𝗭 𝐄𝗴𝗵𝗼 019! 🔥",
  "bold-sans-square-brackets": "⟦𝗛⟧⟦𝗶⟧ ⟦𝗕⟧⟦𝗛⟧⟦𝗥⟧⟦𝗭⟧ ⟦𝗲⟧⟦𝗴⟧⟦𝗵⟧⟦𝗼⟧ ⟦𝟬⟧⟦𝟭⟧⟦𝟵⟧! 🔥",
  "bold-sans-star-words": "★𝗛𝗶★ ★𝗕𝗛𝗥𝗭★ ★𝗲𝗴𝗵𝗼★ ★𝟬𝟭𝟵!★ 🔥",
  "bold-sans-bullet-join": "𝗛•𝗶 𝗕•𝗛•𝗥•𝗭 𝗲•𝗴•𝗵•𝗼 𝟬•𝟭•𝟵! 🔥",
  "bold-sans-wave-join": "𝗛~𝗶 𝗕~𝗛~𝗥~𝗭 𝗲~𝗴~𝗵~𝗼 𝟬~𝟭~𝟵! 🔥",
  "bold-sans-spark-join": "𝗛⋆𝗶 𝗕⋆𝗛⋆𝗥⋆𝗭 𝗲⋆𝗴⋆𝗵⋆𝗼 𝟬⋆𝟭⋆𝟵! 🔥",
  "bold-sans-slash-join": "𝗛/𝗶 𝗕/𝗛/𝗥/𝗭 𝗲/𝗴/𝗵/𝗼 𝟬/𝟭/𝟵! 🔥",
  "bold-sans-wide-join": "𝗛  𝗶 𝗕  𝗛  𝗥  𝗭 𝗲  𝗴  𝗵  𝗼 𝟬  𝟭  𝟵! 🔥",
  "bold-bold-caps-alternating": "𝗛𝗶 𝗕𝗛𝗥𝗭 𝗘𝗴𝗛𝗼 𝟬𝟭𝟵! 🔥",
  "bold-bold-sentence-mix": "𝗛𝗜 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥",
  "bold-seagull": "𝐇̼𝐢̼ 𝐁̼𝐇̼𝐑̼𝐙̼ 𝐞̼𝐠̼𝐡̼𝐨̼ 𝟎̼𝟏̼𝟗̼! 🔥",
  "bold-double-overline": "𝐇̿𝐢̿ 𝐁̿𝐇̿𝐑̿𝐙̿ 𝐞̿𝐠̿𝐡̿𝐨̿ 𝟎̿𝟏̿𝟗̿! 🔥",
  "bold-tilde-top": "𝐇̃𝐢̃ 𝐁̃𝐇̃𝐑̃𝐙̃ 𝐞̃𝐠̃𝐡̃𝐨̃ 𝟎̃𝟏̃𝟗̃! 🔥",
  "bold-dot-top": "𝐇̇𝐢̇ 𝐁̇𝐇̇𝐑̇𝐙̇ 𝐞̇𝐠̇𝐡̇𝐨̇ 𝟎̇𝟏̇𝟗̇! 🔥",
  "bold-breve-top": "𝐇̆𝐢̆ 𝐁̆𝐇̆𝐑̆𝐙̆ 𝐞̆𝐠̆𝐡̆𝐨̆ 𝟎̆𝟏̆𝟗̆! 🔥",
  "bold-hat-top": "𝐇̂𝐢̂ 𝐁̂𝐇̂𝐑̂𝐙̂ 𝐞̂𝐠̂𝐡̂𝐨̂ 𝟎̂𝟏̂𝟗̂! 🔥",
  "bold-ring-top": "𝐇̊𝐢̊ 𝐁̊𝐇̊𝐑̊𝐙̊ 𝐞̊𝐠̊𝐡̊𝐨̊ 𝟎̊𝟏̊𝟗̊! 🔥",
  "bold-macron-top": "𝐇̄𝐢̄ 𝐁̄𝐇̄𝐑̄𝐙̄ 𝐞̄𝐠̄𝐡̄𝐨̄ 𝟎̄𝟏̄𝟗̄! 🔥",
  "bold-boxed-square": "𝐇⃞𝐢⃞ 𝐁⃞𝐇⃞𝐑⃞𝐙⃞ 𝐞⃞𝐠⃞𝐡⃞𝐨⃞ 𝟎⃞𝟏⃞𝟗⃞! 🔥",
  "bold-sans-seagull": "𝗛̼𝗶̼ 𝗕̼𝗛̼𝗥̼𝗭̼ 𝗲̼𝗴̼𝗵̼𝗼̼ 𝟬̼𝟭̼𝟵̼! 🔥",
  "bold-sans-double-overline": "𝗛̿𝗶̿ 𝗕̿𝗛̿𝗥̿𝗭̿ 𝗲̿𝗴̿𝗵̿𝗼̿ 𝟬̿𝟭̿𝟵̿! 🔥",
  "bold-sans-tilde-top": "𝗛̃𝗶̃ 𝗕̃𝗛̃𝗥̃𝗭̃ 𝗲̃𝗴̃𝗵̃𝗼̃ 𝟬̃𝟭̃𝟵̃! 🔥",
  "bold-sans-dot-top": "𝗛̇𝗶̇ 𝗕̇𝗛̇𝗥̇𝗭̇ 𝗲̇𝗴̇𝗵̇𝗼̇ 𝟬̇𝟭̇𝟵̇! 🔥",
  "bold-sans-breve-top": "𝗛̆𝗶̆ 𝗕̆𝗛̆𝗥̆𝗭̆ 𝗲̆𝗴̆𝗵̆𝗼̆ 𝟬̆𝟭̆𝟵̆! 🔥",
  "bold-sans-hat-top": "𝗛̂𝗶̂ 𝗕̂𝗛̂𝗥̂𝗭̂ 𝗲̂𝗴̂𝗵̂𝗼̂ 𝟬̂𝟭̂𝟵̂! 🔥",
  "bold-sans-ring-top": "𝗛̊𝗶̊ 𝗕̊𝗛̊𝗥̊𝗭̊ 𝗲̊𝗴̊𝗵̊𝗼̊ 𝟬̊𝟭̊𝟵̊! 🔥",
  "bold-sans-macron-top": "𝗛̄𝗶̄ 𝗕̄𝗛̄𝗥̄𝗭̄ 𝗲̄𝗴̄𝗵̄𝗼̄ 𝟬̄𝟭̄𝟵̄! 🔥",
  "bold-sans-boxed-square": "𝗛⃞𝗶⃞ 𝗕⃞𝗛⃞𝗥⃞𝗭⃞ 𝗲⃞𝗴⃞𝗵⃞𝗼⃞ 𝟬⃞𝟭⃞𝟵⃞! 🔥",
  "bold-fire-frame": "🔥 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 🔥",
  "bold-power-frame": "⚡⚡ 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 ⚡⚡",
  "bold-shield-frame": "🛡 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 🛡",
  "bold-trophy-frame": "🏆 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 🏆",
  "bold-muscle-frame": "💪 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 💪",
  "bold-rocket-frame": "🚀 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 🚀",
  "bold-target-frame": "🎯 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 🎯",
  "bold-gem-frame": "💎 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 💎",
  "bold-king-frame": "♚ 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 ♚",
  "bold-queen-frame": "♛ 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 ♛",
  "bold-double-bar-frame": "║ 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 ║",
  "bold-block-frame": "█ 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 █",
  "bold-sans-chevron-frame": "» 𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥 «",
  "bold-sans-arrow-frame": "➤ 𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥 ➤",
  "bold-sans-burst-frame": "💥 𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥 💥",
  "bold-sans-mega-frame": "⟪ 𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥 ⟫",
  "bold-sans-heavy-frame": "〖 𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥 〗",
  "bold-sans-star-bar-frame": "─★─ 𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥 ─★─",
  "italic-alternating-mix": "𝐻𝘪 𝐵𝘏𝑅𝘡 𝑒𝘨ℎ𝘰 019! 🔥",
  "italic-word-alternating": "𝐻𝑖 𝘉𝘏𝘙𝘡 𝑒𝑔ℎ𝑜 019! 🔥",
  "italic-initial-mix": "𝘏𝑖 𝘉𝐻𝑅𝑍 𝘌𝑔ℎ𝑜 019! 🔥",
  "italic-angle-brackets": "❮𝐻❯❮𝑖❯ ❮𝐵❯❮𝐻❯❮𝑅❯❮𝑍❯ ❮𝑒❯❮𝑔❯❮ℎ❯❮𝑜❯ ❮0❯❮1❯❮9❯! 🔥",
  "italic-leaf-words": "🍃𝐻𝑖🍃 🍃𝐵𝐻𝑅𝑍🍃 🍃𝑒𝑔ℎ𝑜🍃 🍃019!🍃 🔥",
  "italic-dot-join": "𝐻·𝑖 𝐵·𝐻·𝑅·𝑍 𝑒·𝑔·ℎ·𝑜 0·1·9! 🔥",
  "italic-star-join": "𝐻✦𝑖 𝐵✦𝐻✦𝑅✦𝑍 𝑒✦𝑔✦ℎ✦𝑜 0✦1✦9! 🔥",
  "italic-heart-join": "𝐻♡𝑖 𝐵♡𝐻♡𝑅♡𝑍 𝑒♡𝑔♡ℎ♡𝑜 0♡1♡9! 🔥",
  "italic-dash-join": "𝐻-𝑖 𝐵-𝐻-𝑅-𝑍 𝑒-𝑔-ℎ-𝑜 0-1-9! 🔥",
  "italic-wide-join": "𝐻  𝑖 𝐵  𝐻  𝑅  𝑍 𝑒  𝑔  ℎ  𝑜 0  1  9! 🔥",
  "italic-caps-alternating": "𝐻𝑖 𝐵ℎ𝑅𝑧 𝐸𝑔𝐻𝑜 019! 🔥",
  "italic-sentence-mix": "𝐻𝐼 𝑏ℎ𝑟𝑧 𝑒𝑔ℎ𝑜 019! 🔥",
  "italic-reverse-alternating": "𝘏𝑖 𝘉𝐻𝘙𝑍 𝘦𝑔𝘩𝑜 019! 🔥",
  "italic-bold-word-alternating": "𝘏𝘪 𝐵𝐻𝑅𝑍 𝘦𝘨𝘩𝘰 019! 🔥",
  "italic-bold-initial-mix": "𝐻𝘪 𝐵𝘏𝘙𝘡 𝐸𝘨𝘩𝘰 019! 🔥",
  "sans-italic-round-brackets": "❨𝘏❩❨𝘪❩ ❨𝘉❩❨𝘏❩❨𝘙❩❨𝘡❩ ❨𝘦❩❨𝘨❩❨𝘩❩❨𝘰❩ ❨0❩❨1❩❨9❩! 🔥",
  "sans-italic-quote-words": "“𝘏𝘪” “𝘉𝘏𝘙𝘡” “𝘦𝘨𝘩𝘰” “019!” 🔥",
  "sans-italic-bullet-join": "𝘏•𝘪 𝘉•𝘏•𝘙•𝘡 𝘦•𝘨•𝘩•𝘰 0•1•9! 🔥",
  "sans-italic-wave-join": "𝘏~𝘪 𝘉~𝘏~𝘙~𝘡 𝘦~𝘨~𝘩~𝘰 0~1~9! 🔥",
  "sans-italic-spark-join": "𝘏⋆𝘪 𝘉⋆𝘏⋆𝘙⋆𝘡 𝘦⋆𝘨⋆𝘩⋆𝘰 0⋆1⋆9! 🔥",
  "sans-italic-slash-join": "𝘏/𝘪 𝘉/𝘏/𝘙/𝘡 𝘦/𝘨/𝘩/𝘰 0/1/9! 🔥",
  "sans-italic-wide-join": "𝘏  𝘪 𝘉  𝘏  𝘙  𝘡 𝘦  𝘨  𝘩  𝘰 0  1  9! 🔥",
  "italic-bold-caps-alternating": "𝘏𝘪 𝘉𝘩𝘙𝘻 𝘌𝘨𝘏𝘰 019! 🔥",
  "italic-bold-sentence-mix": "𝘏𝘐 𝘣𝘩𝘳𝘻 𝘦𝘨𝘩𝘰 019! 🔥",
  "italic-seagull": "𝐻̼𝑖̼ 𝐵̼𝐻̼𝑅̼𝑍̼ 𝑒̼𝑔̼ℎ̼𝑜̼ 0̼1̼9̼! 🔥",
  "italic-double-overline": "𝐻̿𝑖̿ 𝐵̿𝐻̿𝑅̿𝑍̿ 𝑒̿𝑔̿ℎ̿𝑜̿ 0̿1̿9̿! 🔥",
  "italic-tilde-top": "𝐻̃𝑖̃ 𝐵̃𝐻̃𝑅̃𝑍̃ 𝑒̃𝑔̃ℎ̃𝑜̃ 0̃1̃9̃! 🔥",
  "italic-dot-top": "𝐻̇𝑖̇ 𝐵̇𝐻̇𝑅̇𝑍̇ 𝑒̇𝑔̇ℎ̇𝑜̇ 0̇1̇9̇! 🔥",
  "italic-breve-top": "𝐻̆𝑖̆ 𝐵̆𝐻̆𝑅̆𝑍̆ 𝑒̆𝑔̆ℎ̆𝑜̆ 0̆1̆9̆! 🔥",
  "italic-hat-top": "𝐻̂𝑖̂ 𝐵̂𝐻̂𝑅̂𝑍̂ 𝑒̂𝑔̂ℎ̂𝑜̂ 0̂1̂9̂! 🔥",
  "italic-ring-top": "𝐻̊𝑖̊ 𝐵̊𝐻̊𝑅̊𝑍̊ 𝑒̊𝑔̊ℎ̊𝑜̊ 0̊1̊9̊! 🔥",
  "italic-macron-top": "𝐻̄𝑖̄ 𝐵̄𝐻̄𝑅̄𝑍̄ 𝑒̄𝑔̄ℎ̄𝑜̄ 0̄1̄9̄! 🔥",
  "italic-boxed-square": "𝐻⃞𝑖⃞ 𝐵⃞𝐻⃞𝑅⃞𝑍⃞ 𝑒⃞𝑔⃞ℎ⃞𝑜⃞ 0⃞1⃞9⃞! 🔥",
  "sans-italic-seagull": "𝘏̼𝘪̼ 𝘉̼𝘏̼𝘙̼𝘡̼ 𝘦̼𝘨̼𝘩̼𝘰̼ 0̼1̼9̼! 🔥",
  "sans-italic-double-overline": "𝘏̿𝘪̿ 𝘉̿𝘏̿𝘙̿𝘡̿ 𝘦̿𝘨̿𝘩̿𝘰̿ 0̿1̿9̿! 🔥",
  "sans-italic-tilde-top": "𝘏̃𝘪̃ 𝘉̃𝘏̃𝘙̃𝘡̃ 𝘦̃𝘨̃𝘩̃𝘰̃ 0̃1̃9̃! 🔥",
  "sans-italic-dot-top": "𝘏̇𝘪̇ 𝘉̇𝘏̇𝘙̇𝘡̇ 𝘦̇𝘨̇𝘩̇𝘰̇ 0̇1̇9̇! 🔥",
  "sans-italic-breve-top": "𝘏̆𝘪̆ 𝘉̆𝘏̆𝘙̆𝘡̆ 𝘦̆𝘨̆𝘩̆𝘰̆ 0̆1̆9̆! 🔥",
  "sans-italic-hat-top": "𝘏̂𝘪̂ 𝘉̂𝘏̂𝘙̂𝘡̂ 𝘦̂𝘨̂𝘩̂𝘰̂ 0̂1̂9̂! 🔥",
  "sans-italic-ring-top": "𝘏̊𝘪̊ 𝘉̊𝘏̊𝘙̊𝘡̊ 𝘦̊𝘨̊𝘩̊𝘰̊ 0̊1̊9̊! 🔥",
  "sans-italic-macron-top": "𝘏̄𝘪̄ 𝘉̄𝘏̄𝘙̄𝘡̄ 𝘦̄𝘨̄𝘩̄𝘰̄ 0̄1̄9̄! 🔥",
  "sans-italic-boxed-square": "𝘏⃞𝘪⃞ 𝘉⃞𝘏⃞𝘙⃞𝘡⃞ 𝘦⃞𝘨⃞𝘩⃞𝘰⃞ 0⃞1⃞9⃞! 🔥",
  "italic-leaf-frame": "🍃 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 🍃",
  "italic-wind-frame": "༄ 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 ༄",
  "italic-wave-frame": "〰 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 〰",
  "italic-feather-frame": "🪶 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 🪶",
  "italic-quote-frame": "“ 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥”",
  "italic-poem-frame": "❛ 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 ❜",
  "italic-breeze-frame": "࿐ 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 ࿐",
  "italic-stream-frame": "〜 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 〜",
  "italic-cloud-frame": "☁ 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 ☁",
  "italic-rain-frame": "🌧 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 🌧",
  "italic-book-frame": "📖 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 📖",
  "italic-pen-frame": "✒ 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 ✒",
  "sans-italic-silk-frame": "〽 𝘏𝘪 𝘉𝘏𝘙𝘡 𝘦𝘨𝘩𝘰 019! 🔥 〽",
  "sans-italic-drift-frame": "﹏ 𝘏𝘪 𝘉𝘏𝘙𝘡 𝘦𝘨𝘩𝘰 019! 🔥 ﹏",
  "sans-italic-petal-frame": "꒰ 𝘏𝘪 𝘉𝘏𝘙𝘡 𝘦𝘨𝘩𝘰 019! 🔥 ꒱",
  "sans-italic-mist-frame": "░ 𝘏𝘪 𝘉𝘏𝘙𝘡 𝘦𝘨𝘩𝘰 019! 🔥 ░",
  "sans-italic-echo-frame": "(( 𝘏𝘪 𝘉𝘏𝘙𝘡 𝘦𝘨𝘩𝘰 019! 🔥))",
  "sans-italic-swirl-frame": "🌀 𝘏𝘪 𝘉𝘏𝘙𝘡 𝘦𝘨𝘩𝘰 019! 🔥 🌀",
  "gothic-alternating-mix": "ℌ𝕚 𝔅ℍℜℤ 𝔢𝕘𝔥𝕠 0𝟙9! 🔥",
  "gothic-word-alternating": "ℌ𝔦 𝕭𝕳𝕽𝖅 𝔢𝔤𝔥𝔬 019! 🔥",
  "gothic-initial-mix": "ℍ𝔦 𝔹ℌℜℨ 𝔼𝔤𝔥𝔬 019! 🔥",
  "gothic-angle-brackets": "❮ℌ❯❮𝔦❯ ❮𝔅❯❮ℌ❯❮ℜ❯❮ℨ❯ ❮𝔢❯❮𝔤❯❮𝔥❯❮𝔬❯ ❮0❯❮1❯❮9❯! 🔥",
  "gothic-cross-words": "✞ℌ𝔦✞ ✞𝔅ℌℜℨ✞ ✞𝔢𝔤𝔥𝔬✞ ✞019!✞ 🔥",
  "gothic-dot-join": "ℌ·𝔦 𝔅·ℌ·ℜ·ℨ 𝔢·𝔤·𝔥·𝔬 0·1·9! 🔥",
  "gothic-star-join": "ℌ✦𝔦 𝔅✦ℌ✦ℜ✦ℨ 𝔢✦𝔤✦𝔥✦𝔬 0✦1✦9! 🔥",
  "gothic-heart-join": "ℌ♡𝔦 𝔅♡ℌ♡ℜ♡ℨ 𝔢♡𝔤♡𝔥♡𝔬 0♡1♡9! 🔥",
  "gothic-dash-join": "ℌ-𝔦 𝔅-ℌ-ℜ-ℨ 𝔢-𝔤-𝔥-𝔬 0-1-9! 🔥",
  "gothic-wide-join": "ℌ  𝔦 𝔅  ℌ  ℜ  ℨ 𝔢  𝔤  𝔥  𝔬 0  1  9! 🔥",
  "gothic-caps-alternating": "ℌ𝔦 𝔅𝔥ℜ𝔷 𝔈𝔤ℌ𝔬 019! 🔥",
  "gothic-sentence-mix": "ℌℑ 𝔟𝔥𝔯𝔷 𝔢𝔤𝔥𝔬 019! 🔥",
  "gothic-reverse-alternating": "𝕳ᛁ 𝕭ᚺ𝕽ᛉ 𝖊ᚷ𝖍ᛟ 019! 🔥",
  "gothic-bold-word-alternating": "𝕳𝖎 𝔅ℌℜℨ 𝖊𝖌𝖍𝖔 019! 🔥",
  "gothic-bold-initial-mix": "ᚺ𝖎 ᛒ𝕳𝕽𝖅 ᛖ𝖌𝖍𝖔 019! 🔥",
  "bold-gothic-iron-brackets": "⟦𝕳⟧⟦𝖎⟧ ⟦𝕭⟧⟦𝕳⟧⟦𝕽⟧⟦𝖅⟧ ⟦𝖊⟧⟦𝖌⟧⟦𝖍⟧⟦𝖔⟧ ⟦0⟧⟦1⟧⟦9⟧! 🔥",
  "bold-gothic-skull-words": "☠𝕳𝖎☠ ☠𝕭𝕳𝕽𝖅☠ ☠𝖊𝖌𝖍𝖔☠ ☠019!☠ 🔥",
  "bold-gothic-bullet-join": "𝕳•𝖎 𝕭•𝕳•𝕽•𝖅 𝖊•𝖌•𝖍•𝖔 0•1•9! 🔥",
  "bold-gothic-wave-join": "𝕳~𝖎 𝕭~𝕳~𝕽~𝖅 𝖊~𝖌~𝖍~𝖔 0~1~9! 🔥",
  "bold-gothic-spark-join": "𝕳⋆𝖎 𝕭⋆𝕳⋆𝕽⋆𝖅 𝖊⋆𝖌⋆𝖍⋆𝖔 0⋆1⋆9! 🔥",
  "bold-gothic-slash-join": "𝕳/𝖎 𝕭/𝕳/𝕽/𝖅 𝖊/𝖌/𝖍/𝖔 0/1/9! 🔥",
  "bold-gothic-wide-join": "𝕳  𝖎 𝕭  𝕳  𝕽  𝖅 𝖊  𝖌  𝖍  𝖔 0  1  9! 🔥",
  "gothic-bold-caps-alternating": "𝕳𝖎 𝕭𝖍𝕽𝖟 𝕰𝖌𝕳𝖔 019! 🔥",
  "gothic-bold-sentence-mix": "𝕳𝕴 𝖇𝖍𝖗𝖟 𝖊𝖌𝖍𝖔 019! 🔥",
  "gothic-seagull": "ℌ̼𝔦̼ 𝔅̼ℌ̼ℜ̼ℨ̼ 𝔢̼𝔤̼𝔥̼𝔬̼ 0̼1̼9̼! 🔥",
  "gothic-double-overline": "ℌ̿𝔦̿ 𝔅̿ℌ̿ℜ̿ℨ̿ 𝔢̿𝔤̿𝔥̿𝔬̿ 0̿1̿9̿! 🔥",
  "gothic-tilde-top": "ℌ̃𝔦̃ 𝔅̃ℌ̃ℜ̃ℨ̃ 𝔢̃𝔤̃𝔥̃𝔬̃ 0̃1̃9̃! 🔥",
  "gothic-dot-top": "ℌ̇𝔦̇ 𝔅̇ℌ̇ℜ̇ℨ̇ 𝔢̇𝔤̇𝔥̇𝔬̇ 0̇1̇9̇! 🔥",
  "gothic-breve-top": "ℌ̆𝔦̆ 𝔅̆ℌ̆ℜ̆ℨ̆ 𝔢̆𝔤̆𝔥̆𝔬̆ 0̆1̆9̆! 🔥",
  "gothic-hat-top": "ℌ̂𝔦̂ 𝔅̂ℌ̂ℜ̂ℨ̂ 𝔢̂𝔤̂𝔥̂𝔬̂ 0̂1̂9̂! 🔥",
  "gothic-ring-top": "ℌ̊𝔦̊ 𝔅̊ℌ̊ℜ̊ℨ̊ 𝔢̊𝔤̊𝔥̊𝔬̊ 0̊1̊9̊! 🔥",
  "gothic-macron-top": "ℌ̄𝔦̄ 𝔅̄ℌ̄ℜ̄ℨ̄ 𝔢̄𝔤̄𝔥̄𝔬̄ 0̄1̄9̄! 🔥",
  "gothic-boxed-square": "ℌ⃞𝔦⃞ 𝔅⃞ℌ⃞ℜ⃞ℨ⃞ 𝔢⃞𝔤⃞𝔥⃞𝔬⃞ 0⃞1⃞9⃞! 🔥",
  "bold-gothic-seagull": "𝕳̼𝖎̼ 𝕭̼𝕳̼𝕽̼𝖅̼ 𝖊̼𝖌̼𝖍̼𝖔̼ 0̼1̼9̼! 🔥",
  "bold-gothic-double-overline": "𝕳̿𝖎̿ 𝕭̿𝕳̿𝕽̿𝖅̿ 𝖊̿𝖌̿𝖍̿𝖔̿ 0̿1̿9̿! 🔥",
  "bold-gothic-tilde-top": "𝕳̃𝖎̃ 𝕭̃𝕳̃𝕽̃𝖅̃ 𝖊̃𝖌̃𝖍̃𝖔̃ 0̃1̃9̃! 🔥",
  "bold-gothic-dot-top": "𝕳̇𝖎̇ 𝕭̇𝕳̇𝕽̇𝖅̇ 𝖊̇𝖌̇𝖍̇𝖔̇ 0̇1̇9̇! 🔥",
  "bold-gothic-breve-top": "𝕳̆𝖎̆ 𝕭̆𝕳̆𝕽̆𝖅̆ 𝖊̆𝖌̆𝖍̆𝖔̆ 0̆1̆9̆! 🔥",
  "bold-gothic-hat-top": "𝕳̂𝖎̂ 𝕭̂𝕳̂𝕽̂𝖅̂ 𝖊̂𝖌̂𝖍̂𝖔̂ 0̂1̂9̂! 🔥",
  "bold-gothic-ring-top": "𝕳̊𝖎̊ 𝕭̊𝕳̊𝕽̊𝖅̊ 𝖊̊𝖌̊𝖍̊𝖔̊ 0̊1̊9̊! 🔥",
  "bold-gothic-macron-top": "𝕳̄𝖎̄ 𝕭̄𝕳̄𝕽̄𝖅̄ 𝖊̄𝖌̄𝖍̄𝖔̄ 0̄1̄9̄! 🔥",
  "bold-gothic-boxed-square": "𝕳⃞𝖎⃞ 𝕭⃞𝕳⃞𝕽⃞𝖅⃞ 𝖊⃞𝖌⃞𝖍⃞𝖔⃞ 0⃞1⃞9⃞! 🔥",
  "gothic-cross-frame": "✞ ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 ✞",
  "gothic-skull-frame": "☠ ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 ☠",
  "gothic-bat-frame": "🦇 ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 🦇",
  "gothic-castle-frame": "🏰 ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 🏰",
  "gothic-sword-frame": "🗡 ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 🗡",
  "gothic-shield-frame": "🛡 ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 🛡",
  "gothic-thorn-frame": "† ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 †",
  "gothic-pentagram-frame": "⛧ ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 ⛧",
  "gothic-raven-frame": "🐦‍⬛ ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 🐦‍⬛",
  "gothic-candle-frame": "🕯 ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 🕯",
  "gothic-chain-frame": "⛓ ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 ⛓",
  "gothic-coffin-frame": "⚰ ℌ𝔦 𝔅ℌℜℨ 𝔢𝔤𝔥𝔬 019! 🔥 ⚰",
  "bold-gothic-dragon-frame": "🐉 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 🐉",
  "bold-gothic-wolf-frame": "🐺 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 🐺",
  "bold-gothic-iron-frame": "♰ 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 ♰",
  "bold-gothic-dark-frame": "🖤 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 🖤",
  "bold-gothic-tomb-frame": "🪦 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 🪦",
  "bold-gothic-rune-frame": "᛭ 𝕳𝖎 𝕭𝕳𝕽𝖅 𝖊𝖌𝖍𝖔 019! 🔥 ᛭",
  "bubble-alternating-mix": "Ⓗ🄸 Ⓑ🄷Ⓡ🅉 ⓔ🄶ⓗ🄾 ⓪1⑨! 🔥",
  "bubble-word-alternating": "Ⓗⓘ 🅑🅗🅡🅩 ⓔⓖⓗⓞ ⓿❶❾! 🔥",
  "bubble-initial-mix": "🄷ⓘ 🄱ⒽⓇⓏ 🄴ⓖⓗⓞ 019! 🔥",
  "bubble-round-brackets": "❨Ⓗ❩❨ⓘ❩ ❨Ⓑ❩❨Ⓗ❩❨Ⓡ❩❨Ⓩ❩ ❨ⓔ❩❨ⓖ❩❨ⓗ❩❨ⓞ❩ ❨⓪❩❨①❩❨⑨❩! 🔥",
  "bubble-candy-words": "🍬Ⓗⓘ🍬 🍬ⒷⒽⓇⓏ🍬 🍬ⓔⓖⓗⓞ🍬 🍬⓪①⑨!🍬 🔥",
  "bubble-dot-join": "Ⓗ·ⓘ Ⓑ·Ⓗ·Ⓡ·Ⓩ ⓔ·ⓖ·ⓗ·ⓞ ⓪·①·⑨! 🔥",
  "bubble-star-join": "Ⓗ✦ⓘ Ⓑ✦Ⓗ✦Ⓡ✦Ⓩ ⓔ✦ⓖ✦ⓗ✦ⓞ ⓪✦①✦⑨! 🔥",
  "bubble-heart-join": "Ⓗ♡ⓘ Ⓑ♡Ⓗ♡Ⓡ♡Ⓩ ⓔ♡ⓖ♡ⓗ♡ⓞ ⓪♡①♡⑨! 🔥",
  "bubble-dash-join": "Ⓗ-ⓘ Ⓑ-Ⓗ-Ⓡ-Ⓩ ⓔ-ⓖ-ⓗ-ⓞ ⓪-①-⑨! 🔥",
  "bubble-wide-join": "Ⓗ  ⓘ Ⓑ  Ⓗ  Ⓡ  Ⓩ ⓔ  ⓖ  ⓗ  ⓞ ⓪  ①  ⑨! 🔥",
  "bubble-caps-alternating": "Ⓗ⒤ Ⓑ🄗Ⓡ🄩 ⓔ⒢ⓗ⒪ ⓪⑴⑨! 🔥",
  "bubble-sentence-mix": "ⒽⒾ ⓑⓗⓡⓩ ⓔⓖⓗⓞ ⓪①⑨! 🔥",
  "bubble-reverse-alternating": "🅗ⓘ 🅑Ⓗ🅡Ⓩ 🅔ⓖ🅗ⓞ ⓿①❾! 🔥",
  "bubble-bold-word-alternating": "🅗🅘 ⒷⒽⓇⓏ 🅔🅖🅗🅞 ⓪①⑨! 🔥",
  "bubble-bold-initial-mix": "Ⓗ🅘 Ⓑ🅗🅡🅩 Ⓔ🅖🅗🅞 019! 🔥",
  "black-bubble-angle-brackets": "❮🅗❯❮🅘❯ ❮🅑❯❮🅗❯❮🅡❯❮🅩❯ ❮🅔❯❮🅖❯❮🅗❯❮🅞❯ ❮⓿❯❶❾! 🔥",
  "black-bubble-heart-words": "♡🅗🅘♡ ♡🅑🅗🅡🅩♡ ♡🅔🅖🅗🅞♡ ♡⓿❶❾!♡ 🔥",
  "black-bubble-bullet-join": "🅗•🅘 🅑•🅗•🅡•🅩 🅔•🅖•🅗•🅞 ⓿❶❾! 🔥",
  "black-bubble-wave-join": "🅗~🅘 🅑~🅗~🅡~🅩 🅔~🅖~🅗~🅞 ⓿❶❾! 🔥",
  "black-bubble-spark-join": "🅗⋆🅘 🅑⋆🅗⋆🅡⋆🅩 🅔⋆🅖⋆🅗⋆🅞 ⓿❶❾! 🔥",
  "black-bubble-slash-join": "🅗/🅘 🅑/🅗/🅡/🅩 🅔/🅖/🅗/🅞 ⓿❶❾! 🔥",
  "black-bubble-wide-join": "🅗  🅘 🅑  🅗  🅡  🅩 🅔  🅖  🅗  🅞 ⓿❶❾! 🔥",
  "bubble-bold-caps-alternating": "🅗⒤ 🅑⒣🅡⒵ 🅔⒢🅗⒪ ⓿⑴❾! 🔥",
  "bubble-bold-sentence-mix": "🅗🅘 ⒝⒣⒭⒵ ⒠⒢⒣⒪ 0⑴⑼! 🔥",
  "bubble-seagull": "Ⓗ̼ⓘ̼ Ⓑ̼Ⓗ̼Ⓡ̼Ⓩ̼ ⓔ̼ⓖ̼ⓗ̼ⓞ̼ ⓪̼①̼⑨̼! 🔥",
  "bubble-double-overline": "Ⓗ̿ⓘ̿ Ⓑ̿Ⓗ̿Ⓡ̿Ⓩ̿ ⓔ̿ⓖ̿ⓗ̿ⓞ̿ ⓪̿①̿⑨̿! 🔥",
  "bubble-tilde-top": "Ⓗ̃ⓘ̃ Ⓑ̃Ⓗ̃Ⓡ̃Ⓩ̃ ⓔ̃ⓖ̃ⓗ̃ⓞ̃ ⓪̃①̃⑨̃! 🔥",
  "bubble-dot-top": "Ⓗ̇ⓘ̇ Ⓑ̇Ⓗ̇Ⓡ̇Ⓩ̇ ⓔ̇ⓖ̇ⓗ̇ⓞ̇ ⓪̇①̇⑨̇! 🔥",
  "bubble-breve-top": "Ⓗ̆ⓘ̆ Ⓑ̆Ⓗ̆Ⓡ̆Ⓩ̆ ⓔ̆ⓖ̆ⓗ̆ⓞ̆ ⓪̆①̆⑨̆! 🔥",
  "bubble-hat-top": "Ⓗ̂ⓘ̂ Ⓑ̂Ⓗ̂Ⓡ̂Ⓩ̂ ⓔ̂ⓖ̂ⓗ̂ⓞ̂ ⓪̂①̂⑨̂! 🔥",
  "bubble-ring-top": "Ⓗ̊ⓘ̊ Ⓑ̊Ⓗ̊Ⓡ̊Ⓩ̊ ⓔ̊ⓖ̊ⓗ̊ⓞ̊ ⓪̊①̊⑨̊! 🔥",
  "bubble-macron-top": "Ⓗ̄ⓘ̄ Ⓑ̄Ⓗ̄Ⓡ̄Ⓩ̄ ⓔ̄ⓖ̄ⓗ̄ⓞ̄ ⓪̄①̄⑨̄! 🔥",
  "bubble-boxed-square": "Ⓗ⃞ⓘ⃞ Ⓑ⃞Ⓗ⃞Ⓡ⃞Ⓩ⃞ ⓔ⃞ⓖ⃞ⓗ⃞ⓞ⃞ ⓪⃞①⃞⑨⃞! 🔥",
  "black-bubble-seagull": "🅗̼🅘̼ 🅑̼🅗̼🅡̼🅩̼ 🅔̼🅖̼🅗̼🅞̼ ⓿̼❶❾! 🔥",
  "black-bubble-double-overline": "🅗̿🅘̿ 🅑̿🅗̿🅡̿🅩̿ 🅔̿🅖̿🅗̿🅞̿ ⓿̿❶❾! 🔥",
  "black-bubble-tilde-top": "🅗̃🅘̃ 🅑̃🅗̃🅡̃🅩̃ 🅔̃🅖̃🅗̃🅞̃ ⓿̃❶❾! 🔥",
  "black-bubble-dot-top": "🅗̇🅘̇ 🅑̇🅗̇🅡̇🅩̇ 🅔̇🅖̇🅗̇🅞̇ ⓿̇❶❾! 🔥",
  "black-bubble-breve-top": "🅗̆🅘̆ 🅑̆🅗̆🅡̆🅩̆ 🅔̆🅖̆🅗̆🅞̆ ⓿̆❶❾! 🔥",
  "black-bubble-hat-top": "🅗̂🅘̂ 🅑̂🅗̂🅡̂🅩̂ 🅔̂🅖̂🅗̂🅞̂ ⓿̂❶❾! 🔥",
  "black-bubble-ring-top": "🅗̊🅘̊ 🅑̊🅗̊🅡̊🅩̊ 🅔̊🅖̊🅗̊🅞̊ ⓿̊❶❾! 🔥",
  "black-bubble-macron-top": "🅗̄🅘̄ 🅑̄🅗̄🅡̄🅩̄ 🅔̄🅖̄🅗̄🅞̄ ⓿̄❶❾! 🔥",
  "black-bubble-boxed-square": "🅗⃞🅘⃞ 🅑⃞🅗⃞🅡⃞🅩⃞ 🅔⃞🅖⃞🅗⃞🅞⃞ ⓿⃞❶❾! 🔥",
  "bubble-candy-frame": "🍬 Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 🍬",
  "bubble-lollipop-frame": "🍭 Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 🍭",
  "bubble-balloon-frame": "🎈 Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 🎈",
  "bubble-party-frame": "🎉 Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 🎉",
  "bubble-donut-frame": "🍩 Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 🍩",
  "bubble-cupcake-frame": "🧁 Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 🧁",
  "bubble-rainbow-frame": "🌈 Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 🌈",
  "bubble-smiley-frame": "😊 Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 😊",
  "bubble-paw-frame": "🐾 Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 🐾",
  "bubble-bear-frame": "🧸 Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 🧸",
  "bubble-pop-frame": "🫧✨ Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 ✨🫧",
  "bubble-gum-frame": "🩷 Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 🩷",
  "black-bubble-dot-frame": "●○ 🅗🅘 🅑🅗🅡🅩 🅔🅖🅗🅞 ⓿❶❾! 🔥 ○●",
  "black-bubble-ring-frame": "◎ 🅗🅘 🅑🅗🅡🅩 🅔🅖🅗🅞 ⓿❶❾! 🔥 ◎",
  "black-bubble-confetti-frame": "🎊 🅗🅘 🅑🅗🅡🅩 🅔🅖🅗🅞 ⓿❶❾! 🔥 🎊",
  "black-bubble-star-pop-frame": "🌟 🅗🅘 🅑🅗🅡🅩 🅔🅖🅗🅞 ⓿❶❾! 🔥 🌟",
  "black-bubble-cherry-frame": "🍒 🅗🅘 🅑🅗🅡🅩 🅔🅖🅗🅞 ⓿❶❾! 🔥 🍒",
  "black-bubble-strawberry-frame": "🍓 🅗🅘 🅑🅗🅡🅩 🅔🅖🅗🅞 ⓿❶❾! 🔥 🍓",
  "small-alternating-mix": "ᴴⁱ ᴮʜᴿᴢ ᵉᵍʰᵒ ⁰¹⁹! 🔥",
  "small-word-alternating": "ᴴᴵ ʙʜʀᴢ ᴱᴳᴴᴼ ⁰¹⁹! 🔥",
  "small-initial-mix": "ᴴᵢ ᴮₕᵣᶻ ᴱᵍₕₒ 019! 🔥",
  "superscript-angle-brackets": "❮ᴴ❯❮ⁱ❯ ❮ᴮ❯❮ᴴ❯❮ᴿ❯ᶻ ❮ᵉ❯❮ᵍ❯ʰ❮ᵒ❯ ❮⁰❯❮¹❯❮⁹❯! 🔥",
  "superscript-heart-words": "♡ᴴⁱ♡ ♡ᴮᴴᴿᶻ♡ ♡ᵉᵍʰᵒ♡ ♡⁰¹⁹!♡ 🔥",
  "superscript-dot-join": "ᴴ·ⁱ ᴮ·ᴴ·ᴿᶻ ᵉ·ᵍʰᵒ ⁰·¹·⁹! 🔥",
  "superscript-star-join": "ᴴ✦ⁱ ᴮ✦ᴴ✦ᴿᶻ ᵉ✦ᵍʰᵒ ⁰✦¹✦⁹! 🔥",
  "superscript-heart-join": "ᴴ♡ⁱ ᴮ♡ᴴ♡ᴿᶻ ᵉ♡ᵍʰᵒ ⁰♡¹♡⁹! 🔥",
  "superscript-dash-join": "ᴴ-ⁱ ᴮ-ᴴ-ᴿᶻ ᵉ-ᵍʰᵒ ⁰-¹-⁹! 🔥",
  "superscript-wide-join": "ᴴ  ⁱ ᴮ  ᴴ  ᴿᶻ ᵉ  ᵍʰᵒ ⁰  ¹  ⁹! 🔥",
  "small-caps-alternating": "ᴴⁱ ᴮʜᴿᴢ ᴱᵍᴴᵒ ⁰¹⁹! 🔥",
  "small-sentence-mix": "ᴴᴵ ᵇₕᵣᶻ ₑᵍₕₒ ₀₁₉! 🔥",
  "small-reverse-alternating": "ʜⁱ ʙᴴʀᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥",
  "small-bold-word-alternating": "ₕᵢ ʙʜʀᴢ ₑᵍₕₒ ⁰¹⁹! 🔥",
  "small-bold-initial-mix": "ʜᵢ ʙₕᵣᶻ ᴇᵍₕₒ 019! 🔥",
  "tiny-round-brackets": "❨ʜ❩❨ⁱ❩ ❨ʙ❩❨ʜ❩❨ʀ❩❨ᴢ❩ ❨ᵉ❩❨ᵍ❩ʰ❨ᵒ❩ ❨⁰❩❨¹❩❨⁹❩! 🔥",
  "tiny-star-words": "⋆ʜⁱ⋆ ⋆ʙʜʀᴢ⋆ ⋆ᵉᵍʰᵒ⋆ ⋆⁰¹⁹!⋆ 🔥",
  "tiny-bullet-join": "ʜ•ⁱ ʙ•ʜ•ʀ•ᴢ ᵉ•ᵍʰᵒ ⁰•¹•⁹! 🔥",
  "tiny-wave-join": "ʜ~ⁱ ʙ~ʜ~ʀ~ᴢ ᵉ~ᵍʰᵒ ⁰~¹~⁹! 🔥",
  "tiny-spark-join": "ʜ⋆ⁱ ʙ⋆ʜ⋆ʀ⋆ᴢ ᵉ⋆ᵍʰᵒ ⁰⋆¹⋆⁹! 🔥",
  "tiny-slash-join": "ʜ/ⁱ ʙ/ʜ/ʀ/ᴢ ᵉ/ᵍʰᵒ ⁰/¹/⁹! 🔥",
  "tiny-wide-join": "ʜ  ⁱ ʙ  ʜ  ʀ  ᴢ ᵉ  ᵍʰᵒ ⁰  ¹  ⁹! 🔥",
  "small-bold-caps-alternating": "ʜᵢ ʙₕʀz ᵉgʰₒ ⁰₁⁹! 🔥",
  "small-bold-sentence-mix": "ʜⁱ bₕᵣz ₑgₕₒ ₀₁₉! 🔥",
  "superscript-seagull": "ᴴ̼ⁱ̼ ᴮ̼ᴴ̼ᴿ̼ᶻ ᵉ̼ᵍ̼ʰᵒ̼ ⁰̼¹̼⁹̼! 🔥",
  "superscript-double-overline": "ᴴ̿ⁱ̿ ᴮ̿ᴴ̿ᴿ̿ᶻ ᵉ̿ᵍ̿ʰᵒ̿ ⁰̿¹̿⁹̿! 🔥",
  "superscript-tilde-top": "ᴴ̃ⁱ̃ ᴮ̃ᴴ̃ᴿ̃ᶻ ᵉ̃ᵍ̃ʰᵒ̃ ⁰̃¹̃⁹̃! 🔥",
  "superscript-dot-top": "ᴴ̇ⁱ̇ ᴮ̇ᴴ̇ᴿ̇ᶻ ᵉ̇ᵍ̇ʰᵒ̇ ⁰̇¹̇⁹̇! 🔥",
  "superscript-breve-top": "ᴴ̆ⁱ̆ ᴮ̆ᴴ̆ᴿ̆ᶻ ᵉ̆ᵍ̆ʰᵒ̆ ⁰̆¹̆⁹̆! 🔥",
  "superscript-hat-top": "ᴴ̂ⁱ̂ ᴮ̂ᴴ̂ᴿ̂ᶻ ᵉ̂ᵍ̂ʰᵒ̂ ⁰̂¹̂⁹̂! 🔥",
  "superscript-ring-top": "ᴴ̊ⁱ̊ ᴮ̊ᴴ̊ᴿ̊ᶻ ᵉ̊ᵍ̊ʰᵒ̊ ⁰̊¹̊⁹̊! 🔥",
  "superscript-macron-top": "ᴴ̄ⁱ̄ ᴮ̄ᴴ̄ᴿ̄ᶻ ᵉ̄ᵍ̄ʰᵒ̄ ⁰̄¹̄⁹̄! 🔥",
  "superscript-boxed-square": "ᴴ⃞ⁱ⃞ ᴮ⃞ᴴ⃞ᴿ⃞ᶻ ᵉ⃞ᵍ⃞ʰᵒ⃞ ⁰⃞¹⃞⁹⃞! 🔥",
  "tiny-seagull": "ʜ̼ⁱ̼ ʙ̼ʜ̼ʀ̼ᴢ̼ ᵉ̼ᵍ̼ʰᵒ̼ ⁰̼¹̼⁹̼! 🔥",
  "tiny-double-overline": "ʜ̿ⁱ̿ ʙ̿ʜ̿ʀ̿ᴢ̿ ᵉ̿ᵍ̿ʰᵒ̿ ⁰̿¹̿⁹̿! 🔥",
  "tiny-tilde-top": "ʜ̃ⁱ̃ ʙ̃ʜ̃ʀ̃ᴢ̃ ᵉ̃ᵍ̃ʰᵒ̃ ⁰̃¹̃⁹̃! 🔥",
  "tiny-dot-top": "ʜ̇ⁱ̇ ʙ̇ʜ̇ʀ̇ᴢ̇ ᵉ̇ᵍ̇ʰᵒ̇ ⁰̇¹̇⁹̇! 🔥",
  "tiny-breve-top": "ʜ̆ⁱ̆ ʙ̆ʜ̆ʀ̆ᴢ̆ ᵉ̆ᵍ̆ʰᵒ̆ ⁰̆¹̆⁹̆! 🔥",
  "tiny-hat-top": "ʜ̂ⁱ̂ ʙ̂ʜ̂ʀ̂ᴢ̂ ᵉ̂ᵍ̂ʰᵒ̂ ⁰̂¹̂⁹̂! 🔥",
  "tiny-ring-top": "ʜ̊ⁱ̊ ʙ̊ʜ̊ʀ̊ᴢ̊ ᵉ̊ᵍ̊ʰᵒ̊ ⁰̊¹̊⁹̊! 🔥",
  "tiny-macron-top": "ʜ̄ⁱ̄ ʙ̄ʜ̄ʀ̄ᴢ̄ ᵉ̄ᵍ̄ʰᵒ̄ ⁰̄¹̄⁹̄! 🔥",
  "tiny-boxed-square": "ʜ⃞ⁱ⃞ ʙ⃞ʜ⃞ʀ⃞ᴢ⃞ ᵉ⃞ᵍ⃞ʰᵒ⃞ ⁰⃞¹⃞⁹⃞! 🔥",
  "superscript-mini-heart-frame": "♥ ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ♥",
  "superscript-mini-star-frame": "⋆ ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ⋆",
  "superscript-dot-frame": "· ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ·",
  "superscript-pin-frame": "📌 ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 📌",
  "superscript-note-frame": "📝 ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 📝",
  "superscript-tag-frame": "🏷 ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 🏷",
  "superscript-seed-frame": "🌱 ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 🌱",
  "superscript-ant-frame": "🐜 ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 🐜",
  "superscript-bee-frame": "🐝 ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 🐝",
  "superscript-snail-frame": "🐌 ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 🐌",
  "superscript-magnify-frame": "🔍 ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 🔍",
  "superscript-key-frame": "🔑 ᴴⁱ ᴮᴴᴿᶻ ᵉᵍʰᵒ ⁰¹⁹! 🔥 🔑",
  "tiny-button-frame": "🔘 ʜⁱ ʙʜʀᴢ ᵉᵍʰᵒ ⁰¹⁹! 🔥 🔘",
  "tiny-mini-moon-frame": "☾ ʜⁱ ʙʜʀᴢ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ☽",
  "tiny-spark-frame": "✧ ʜⁱ ʙʜʀᴢ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ✧",
  "tiny-tiny-bow-frame": "୨୧ ʜⁱ ʙʜʀᴢ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ୨୧",
  "tiny-footnote-frame": "* ʜⁱ ʙʜʀᴢ ᵉᵍʰᵒ ⁰¹⁹! 🔥 *",
  "tiny-asterisk-frame": "⁎ ʜⁱ ʙʜʀᴢ ᵉᵍʰᵒ ⁰¹⁹! 🔥 ⁎",
  // Small Caps page (+124 styles -> registry 1064; page 128)
  "small-caps-spaced-all": "ʜ ɪ   ʙ ʜ ʀ ᴢ   ᴇ ɢ ʜ ᴏ   0 1 9 !   🔥",
  "small-caps-wide-spaced": "ʜ  ɪ     ʙ  ʜ  ʀ  ᴢ     ᴇ  ɢ  ʜ  ᴏ     0  1  9  !     🔥",
  "small-caps-wide-spaced-keep": "H  ɪ     B  H  R  Z     ᴇ  ɢ  ʜ  ᴏ     0  1  9  !     🔥",
  "small-caps-sentence": "Hɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥",
  "small-caps-title": "Hɪ · Bʜʀᴢ · Eɢʜᴏ · 019! · 🔥",
  "small-caps-first-word": "ʜɪ bhrz egho 019! 🔥",
  "small-caps-last-word": "hi bhrz egho 019! 🔥",
  "small-caps-alternating-plain": "Hɪ BʜRᴢ EɢHᴏ 019! 🔥",
  "small-caps-alternating-keep": "ʜi ʙhʀz ᴇgʜo 019! 🔥",
  "small-caps-word-alternating": "ʜɪ BHRZ ᴇɢʜᴏ 019! 🔥",
  "small-caps-word-alternating-plain": "ʜɪ Bhrz ᴇɢʜᴏ 019! 🔥",
  "small-caps-superscript-digits": "ʜɪ ʙʜʀᴢ ᴇɢʜᴏ ⁰¹⁹! 🔥",
  "small-caps-subscript-digits": "ʜɪ ʙʜʀᴢ ᴇɢʜᴏ ₀₁₉! 🔥",
  "small-caps-keep-superscript-digits": "Hɪ BHRZ ᴇɢʜᴏ ⁰¹⁹! 🔥",
  "small-caps-keep-subscript-digits": "Hɪ BHRZ ᴇɢʜᴏ ₀₁₉! 🔥",
  "small-caps-dot-join": "ʜ·ɪ ʙ·ʜ·ʀ·ᴢ ᴇ·ɢ·ʜ·ᴏ 0·1·9! 🔥",
  "small-caps-star-join": "ʜ✦ɪ ʙ✦ʜ✦ʀ✦ᴢ ᴇ✦ɢ✦ʜ✦ᴏ 0✦1✦9! 🔥",
  "small-caps-heart-join": "ʜ♡ɪ ʙ♡ʜ♡ʀ♡ᴢ ᴇ♡ɢ♡ʜ♡ᴏ 0♡1♡9! 🔥",
  "small-caps-dash-join": "ʜ-ɪ ʙ-ʜ-ʀ-ᴢ ᴇ-ɢ-ʜ-ᴏ 0-1-9! 🔥",
  "small-caps-bullet-join": "ʜ•ɪ ʙ•ʜ•ʀ•ᴢ ᴇ•ɢ•ʜ•ᴏ 0•1•9! 🔥",
  "small-caps-wave-join": "ʜ~ɪ ʙ~ʜ~ʀ~ᴢ ᴇ~ɢ~ʜ~ᴏ 0~1~9! 🔥",
  "small-caps-spark-join": "ʜ⋆ɪ ʙ⋆ʜ⋆ʀ⋆ᴢ ᴇ⋆ɢ⋆ʜ⋆ᴏ 0⋆1⋆9! 🔥",
  "small-caps-slash-join": "ʜ/ɪ ʙ/ʜ/ʀ/ᴢ ᴇ/ɢ/ʜ/ᴏ 0/1/9! 🔥",
  "small-caps-keep-dot-join": "Hɪ BHRZ ᴇ·ɢ·ʜ·ᴏ 0·1·9! 🔥",
  "small-caps-keep-star-join": "Hɪ BHRZ ᴇ✦ɢ✦ʜ✦ᴏ 0✦1✦9! 🔥",
  "small-caps-keep-heart-join": "Hɪ BHRZ ᴇ♡ɢ♡ʜ♡ᴏ 0♡1♡9! 🔥",
  "small-caps-keep-dash-join": "Hɪ BHRZ ᴇ-ɢ-ʜ-ᴏ 0-1-9! 🔥",
  "small-caps-keep-bullet-join": "Hɪ BHRZ ᴇ•ɢ•ʜ•ᴏ 0•1•9! 🔥",
  "small-caps-keep-wave-join": "Hɪ BHRZ ᴇ~ɢ~ʜ~ᴏ 0~1~9! 🔥",
  "small-caps-angle-brackets": "❮ʜ❯❮ɪ❯ ❮ʙ❯❮ʜ❯❮ʀ❯❮ᴢ❯ ❮ᴇ❯❮ɢ❯❮ʜ❯❮ᴏ❯ ❮0❯❮1❯❮9❯! 🔥",
  "small-caps-round-brackets": "(ʜ)(ɪ) (ʙ)(ʜ)(ʀ)(ᴢ) (ᴇ)(ɢ)(ʜ)(ᴏ) (0)(1)(9)! 🔥",
  "small-caps-square-brackets": "[ʜ][ɪ] [ʙ][ʜ][ʀ][ᴢ] [ᴇ][ɢ][ʜ][ᴏ] [0][1][9]! 🔥",
  "small-caps-quote-words": "❝ ʜɪ ❞ ❝ ʙʜʀᴢ ❞ ❝ ᴇɢʜᴏ ❞ ❝ 019! ❞ 🔥",
  "small-caps-leaf-words": "❧ ʜɪ ❧ ʙʜʀᴢ ❧ ᴇɢʜᴏ ❧ 019! 🔥",
  "small-caps-dot-words": "· ʜɪ · · ʙʜʀᴢ · · ᴇɢʜᴏ · · 019! · 🔥",
  "small-caps-spaced-dot-join": "ʜ · ɪ ʙ · ʜ · ʀ · ᴢ ᴇ · ɢ · ʜ · ᴏ 0 · 1 · 9! 🔥",
  "small-caps-wide-join": "ʜ  ɪ ʙ  ʜ  ʀ  ᴢ ᴇ  ɢ  ʜ  ᴏ 0  1  9! 🔥",
  "small-caps-underline": "ʜ̲ɪ̲ ʙ̲ʜ̲ʀ̲ᴢ̲ ᴇ̲ɢ̲ʜ̲ᴏ̲ 019! 🔥",
  "small-caps-strike": "ʜ̶ɪ̶ ʙ̶ʜ̶ʀ̶ᴢ̶ ᴇ̶ɢ̶ʜ̶ᴏ̶ 0̶1̶9̶! 🔥",
  "small-caps-double-underline": "ʜ̳ɪ̳ ʙ̳ʜ̳ʀ̳ᴢ̳ ᴇ̳ɢ̳ʜ̳ᴏ̳ 0̳1̳9̳! 🔥",
  "small-caps-wavy": "ʜ̰ɪ̰ ʙ̰ʜ̰ʀ̰ᴢ̰ ᴇ̰ɢ̰ʜ̰ᴏ̰ 0̰1̰9̰! 🔥",
  "small-caps-dotted": "ʜ̤ɪ̤ ʙ̤ʜ̤ʀ̤ᴢ̤ ᴇ̤ɢ̤ʜ̤ᴏ̤ 0̤1̤9̤! 🔥",
  "small-caps-overline": "ʜ̅ɪ̅ ʙ̅ʜ̅ʀ̅ᴢ̅ ᴇ̅ɢ̅ʜ̅ᴏ̅ 0̅1̅9̅! 🔥",
  "small-caps-slash": "ʜ̸ɪ̸ ʙ̸ʜ̸ʀ̸ᴢ̸ ᴇ̸ɢ̸ʜ̸ᴏ̸ 0̸1̸9̸! 🔥",
  "small-caps-seagull": "ʜ̼ɪ̼ ʙ̼ʜ̼ʀ̼ᴢ̼ ᴇ̼ɢ̼ʜ̼ᴏ̼ 0̼1̼9̼! 🔥",
  "small-caps-tilde-top": "ʜ̃ɪ̃ ʙ̃ʜ̃ʀ̃ᴢ̃ ᴇ̃ɢ̃ʜ̃ᴏ̃ 0̃1̃9̃! 🔥",
  "small-caps-dot-top": "ʜ̇ɪ̇ ʙ̇ʜ̇ʀ̇ᴢ̇ ᴇ̇ɢ̇ʜ̇ᴏ̇ 0̇1̇9̇! 🔥",
  "small-caps-breve-top": "ʜ̆ɪ̆ ʙ̆ʜ̆ʀ̆ᴢ̆ ᴇ̆ɢ̆ʜ̆ᴏ̆ 0̆1̆9̆! 🔥",
  "small-caps-hat-top": "ʜ̂ɪ̂ ʙ̂ʜ̂ʀ̂ᴢ̂ ᴇ̂ɢ̂ʜ̂ᴏ̂ 0̂1̂9̂! 🔥",
  "small-caps-ring-top": "ʜ̊ɪ̊ ʙ̊ʜ̊ʀ̊ᴢ̊ ᴇ̊ɢ̊ʜ̊ᴏ̊ 0̊1̊9̊! 🔥",
  "small-caps-macron-top": "ʜ̄ɪ̄ ʙ̄ʜ̄ʀ̄ᴢ̄ ᴇ̄ɢ̄ʜ̄ᴏ̄ 0̄1̄9̄! 🔥",
  "small-caps-boxed-square": "ʜ⃞ɪ⃞ ʙ⃞ʜ⃞ʀ⃞ᴢ⃞ ᴇ⃞ɢ⃞ʜ⃞ᴏ⃞ 0⃞1⃞9⃞! 🔥",
  "small-caps-keep-underline": "Hɪ̲ BHRZ ᴇ̲ɢ̲ʜ̲ᴏ̲ 0̲1̲9̲! 🔥",
  "small-caps-keep-strike": "Hɪ̶ BHRZ ᴇ̶ɢ̶ʜ̶ᴏ̶ 0̶1̶9̶! 🔥",
  "small-caps-keep-double-underline": "Hɪ̳ BHRZ ᴇ̳ɢ̳ʜ̳ᴏ̳ 0̳1̳9̳! 🔥",
  "small-caps-keep-wavy": "Hɪ̰ BHRZ ᴇ̰ɢ̰ʜ̰ᴏ̰ 0̰1̰9̰! 🔥",
  "small-caps-keep-dotted": "Hɪ̤ BHRZ ᴇ̤ɢ̤ʜ̤ᴏ̤ 0̤1̤9̤! 🔥",
  "small-caps-keep-overline": "Hɪ̅ BHRZ ᴇ̅ɢ̅ʜ̅ᴏ̅ 0̅1̅9̅! 🔥",
  "small-caps-keep-slash": "Hɪ̸ BHRZ ᴇ̸ɢ̸ʜ̸ᴏ̸ 0̸1̸9̸! 🔥",
  "small-caps-keep-seagull": "Hɪ̼ BHRZ ᴇ̼ɢ̼ʜ̼ᴏ̼ 0̼1̼9̼! 🔥",
  "small-caps-keep-boxed-square": "Hɪ⃞ BHRZ ᴇ⃞ɢ⃞ʜ⃞ᴏ⃞ 0⃞1⃞9⃞! 🔥",
  "small-caps-circled": "ʜ⃝ɪ⃝ ʙ⃝ʜ⃝ʀ⃝ᴢ⃝ ᴇ⃝ɢ⃝ʜ⃝ᴏ⃝ 0⃝1⃝9⃝! 🔥",
  "small-caps-keep-circled": "Hɪ⃝ BHRZ ᴇ⃝ɢ⃝ʜ⃝ᴏ⃝ 0⃝1⃝9⃝! 🔥",
  "sparkle-small-caps": "✧ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ✧",
  "heart-small-caps": "♡ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ♡",
  "star-small-caps": "★ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ★",
  "crown-small-caps": "♛ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ♛",
  "royal-small-caps": "꧁ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ꧂",
  "brackets-small-caps": "『ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥』",
  "quote-small-caps": "❝ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ❞",
  "flower-small-caps": "✿ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ✿",
  "leaf-small-caps": "❧ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ❧",
  "moon-small-caps": "☾ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ☽",
  "diamond-small-caps": "◆ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ◆",
  "music-small-caps": "♪ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ♪",
  "butterfly-small-caps": "˚ʚ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ɞ˚",
  "sparkle-keep-capitals": "✧ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ✧",
  "heart-keep-capitals": "♡ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ♡",
  "star-keep-capitals": "★ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ★",
  "crown-keep-capitals": "♛ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ♛",
  "royal-keep-capitals": "꧁ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ꧂",
  "brackets-keep-capitals": "『Hɪ BHRZ ᴇɢʜᴏ 019! 🔥』",
  "quote-keep-capitals": "❝ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ❞",
  "flower-keep-capitals": "✿ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ✿",
  "leaf-keep-capitals": "❧ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ❧",
  "moon-keep-capitals": "☾ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ☽",
  "diamond-keep-capitals": "◆ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ◆",
  "music-keep-capitals": "♪ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ♪",
  "butterfly-keep-capitals": "˚ʚ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ɞ˚",
  "small-caps-royal-frame": "♔ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ♔",
  "small-caps-queen-frame": "♕ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ♕",
  "small-caps-fleur-frame": "⚜ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ⚜",
  "small-caps-spark-frame": "✦ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ✦",
  "small-caps-laurel-frame": "❦ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ❦",
  "small-caps-rook-frame": "♜ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ♜",
  "small-caps-dove-frame": "🕊 ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 🕊",
  "small-caps-herb-frame": "🌿 ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 🌿",
  "small-caps-crown-frame": "👑 ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 👑",
  "small-caps-gem-frame": "💎 ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 💎",
  "small-caps-scroll-frame": "📜 ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 📜",
  "small-caps-pen-frame": "🖋 ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 🖋",
  "small-caps-trophy-frame": "🏆 ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 🏆",
  "small-caps-star-frame": "⭐ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ⭐",
  "small-caps-moon-frame": "🌙 ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 🌙",
  "small-caps-swan-frame": "🦢 ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 🦢",
  "small-caps-candle-frame": "🕯 ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 🕯",
  "small-caps-book-frame": "📖 ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 📖",
  "keep-capitals-king-frame": "♚ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ♚",
  "keep-capitals-bishop-frame": "♝ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ♝",
  "keep-capitals-knight-frame": "♞ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ♞",
  "keep-capitals-pawn-frame": "♟ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ♟",
  "keep-capitals-anchor-frame": "⚓ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ⚓",
  "keep-capitals-scale-frame": "⚖ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ⚖",
  "keep-capitals-column-frame": "🏛 Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 🏛",
  "keep-capitals-key-frame": "🗝 Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 🗝",
  "keep-capitals-ribbon-frame": "🎀 Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 🎀",
  "keep-capitals-pearl-frame": "🦪 Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 🦪",
  "keep-capitals-rose-frame": "🌹 Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 🌹",
  "keep-capitals-tulip-frame": "🌷 Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 🌷",
  "keep-capitals-sun-frame": "☀ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ☀",
  "keep-capitals-comet-frame": "☄ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ☄",
  "keep-capitals-feather-frame": "🪶 Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 🪶",
  "keep-capitals-quill-frame": "✒ Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 ✒",
  "keep-capitals-seal-frame": "🔱 Hɪ BHRZ ᴇɢʜᴏ 019! 🔥 🔱",
  // Monospace page (+128 styles -> registry 1064; page 130)
  "monospace-caps": "𝙷𝙸 𝙱𝙷𝚁𝚉 𝙴𝙶𝙷𝙾 𝟶𝟷𝟿! 🔥",
  "monospace-lowercase": "𝚑𝚒 𝚋𝚑𝚛𝚣 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥",
  "monospace-spaced": "𝙷 𝚒   𝙱 𝙷 𝚁 𝚉   𝚎 𝚐 𝚑 𝚘   𝟶 𝟷 𝟿 !   🔥",
  "monospace-wide-spaced": "𝙷  𝚒     𝙱  𝙷  𝚁  𝚉     𝚎  𝚐  𝚑  𝚘     𝟶  𝟷  𝟿  !     🔥",
  "monospace-sentence": "𝙷𝚒 𝚋𝚑𝚛𝚣 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥",
  "monospace-title": "𝙷𝚒 · 𝙱𝚑𝚛𝚣 · 𝙴𝚐𝚑𝚘 · 𝟶𝟷𝟿! 🔥",
  "monospace-first-word": "𝙷𝚒 bhrz egho 019! 🔥",
  "monospace-last-word": "hi bhrz egho 𝟶𝟷𝟿! 🔥",
  "monospace-alternating-case": "𝙷𝚒 𝙱𝚑𝚁𝚣 𝙴𝚐𝙷𝚘 𝟶𝟷𝟿! 🔥",
  "monospace-reverse-alternating": "𝚑𝙸 𝚋𝙷𝚛𝚉 𝚎𝙶𝚑𝙾 𝟶𝟷𝟿! 🔥",
  "monospace-word-alternating": "𝙷𝙸 𝚋𝚑𝚛𝚣 𝙴𝙶𝙷𝙾 𝟶𝟷𝟿! 🔥",
  "monospace-initial": "𝙷i 𝙱hrz 𝙴gho 019! 🔥",
  "monospace-dot-join": "𝙷·𝚒 𝙱·𝙷·𝚁·𝚉 𝚎·𝚐·𝚑·𝚘 𝟶·𝟷·𝟿! 🔥",
  "monospace-star-join": "𝙷✦𝚒 𝙱✦𝙷✦𝚁✦𝚉 𝚎✦𝚐✦𝚑✦𝚘 𝟶✦𝟷✦𝟿! 🔥",
  "monospace-heart-join": "𝙷♡𝚒 𝙱♡𝙷♡𝚁♡𝚉 𝚎♡𝚐♡𝚑♡𝚘 𝟶♡𝟷♡𝟿! 🔥",
  "monospace-dash-join": "𝙷-𝚒 𝙱-𝙷-𝚁-𝚉 𝚎-𝚐-𝚑-𝚘 𝟶-𝟷-𝟿! 🔥",
  "monospace-bullet-join": "𝙷•𝚒 𝙱•𝙷•𝚁•𝚉 𝚎•𝚐•𝚑•𝚘 𝟶•𝟷•𝟿! 🔥",
  "monospace-wave-join": "𝙷~𝚒 𝙱~𝙷~𝚁~𝚉 𝚎~𝚐~𝚑~𝚘 𝟶~𝟷~𝟿! 🔥",
  "monospace-spark-join": "𝙷⋆𝚒 𝙱⋆𝙷⋆𝚁⋆𝚉 𝚎⋆𝚐⋆𝚑⋆𝚘 𝟶⋆𝟷⋆𝟿! 🔥",
  "monospace-slash-join": "𝙷/𝚒 𝙱/𝙷/𝚁/𝚉 𝚎/𝚐/𝚑/𝚘 𝟶/𝟷/𝟿! 🔥",
  "monospace-pipe-join": "𝙷|𝚒 𝙱|𝙷|𝚁|𝚉 𝚎|𝚐|𝚑|𝚘 𝟶|𝟷|𝟿! 🔥",
  "monospace-underscore-join": "𝙷_𝚒 𝙱_𝙷_𝚁_𝚉 𝚎_𝚐_𝚑_𝚘 𝟶_𝟷_𝟿! 🔥",
  "monospace-colon-join": "𝙷:𝚒 𝙱:𝙷:𝚁:𝚉 𝚎:𝚐:𝚑:𝚘 𝟶:𝟷:𝟿! 🔥",
  "monospace-angle-brackets": "❮𝙷❯❮𝚒❯ ❮𝙱❯❮𝙷❯❮𝚁❯❮𝚉❯ ❮𝚎❯❮𝚐❯❮𝚑❯❮𝚘❯ ❮𝟶❯❮𝟷❯❮𝟿❯! 🔥",
  "monospace-round-brackets": "(𝙷)(𝚒) (𝙱)(𝙷)(𝚁)(𝚉) (𝚎)(𝚐)(𝚑)(𝚘) (𝟶)(𝟷)(𝟿)! 🔥",
  "monospace-square-brackets": "[𝙷][𝚒] [𝙱][𝙷][𝚁][𝚉] [𝚎][𝚐][𝚑][𝚘] [𝟶][𝟷][𝟿]! 🔥",
  "monospace-curly-brackets": "{𝙷}{𝚒} {𝙱}{𝙷}{𝚁}{𝚉} {𝚎}{𝚐}{𝚑}{𝚘} {𝟶}{𝟷}{𝟿}! 🔥",
  "monospace-quote-words": "❝ 𝙷𝚒 ❞ ❝ 𝙱𝙷𝚁𝚉 ❞ ❝ 𝚎𝚐𝚑𝚘 ❞ ❝ 𝟶𝟷𝟿! ❞ 🔥",
  "monospace-code-words": "`𝙷𝚒` `𝙱𝙷𝚁𝚉` `𝚎𝚐𝚑𝚘` `𝟶𝟷𝟿!` 🔥",
  "monospace-bracket-words": "[𝙷𝚒] [𝙱𝙷𝚁𝚉] [𝚎𝚐𝚑𝚘] [𝟶𝟷𝟿!] 🔥",
  "monospace-angle-words": "<𝙷𝚒> <𝙱𝙷𝚁𝚉> <𝚎𝚐𝚑𝚘> <𝟶𝟷𝟿!> 🔥",
  "monospace-spaced-dot-join": "𝙷 · 𝚒 𝙱 · 𝙷 · 𝚁 · 𝚉 𝚎 · 𝚐 · 𝚑 · 𝚘 𝟶 · 𝟷 · 𝟿! 🔥",
  "monospace-wide-join": "𝙷  𝚒 𝙱  𝙷  𝚁  𝚉 𝚎  𝚐  𝚑  𝚘 𝟶  𝟷  𝟿! 🔥",
  "monospace-caps-spaced": "𝙷 𝙸 𝙱 𝙷 𝚁 𝚉 𝙴 𝙶 𝙷 𝙾 𝟶 𝟷 𝟿! 🔥",
  "monospace-lower-spaced": "𝚑 𝚒 𝚋 𝚑 𝚛 𝚣 𝚎 𝚐 𝚑 𝚘 𝟶 𝟷 𝟿! 🔥",
  "fullwidth-caps": "ＨＩ　ＢＨＲＺ　ＥＧＨＯ　０１９！　🔥",
  "fullwidth-lowercase": "ｈｉ　ｂｈｒｚ　ｅｇｈｏ　０１９！　🔥",
  "fullwidth-spaced": "Ｈ ｉ　Ｂ Ｈ Ｒ Ｚ　ｅ ｇ ｈ ｏ　０ １ ９ ！　🔥",
  "fullwidth-wide-spaced": "Ｈ  ｉ　Ｂ  Ｈ  Ｒ  Ｚ　ｅ  ｇ  ｈ  ｏ　０  １  ９  ！　🔥",
  "fullwidth-sentence": "Ｈｉ　ｂｈｒｚ　ｅｇｈｏ　０１９！　🔥",
  "fullwidth-title": "Ｈｉ · Ｂｈｒｚ · Ｅｇｈｏ · ０１９！　🔥",
  "fullwidth-first-word": "Ｈｉ bhrz egho 019! 🔥",
  "fullwidth-last-word": "hi bhrz egho ０１９! 🔥",
  "fullwidth-alternating-case": "Ｈｉ ＢｈＲｚ ＥｇＨｏ ０１９! 🔥",
  "fullwidth-reverse-alternating": "ｈＩ ｂＨｒＺ ｅＧｈＯ ０１９! 🔥",
  "fullwidth-word-alternating": "ＨＩ ｂｈｒｚ ＥＧＨＯ ０１９! 🔥",
  "fullwidth-initial": "Ｈi Ｂhrz Ｅgho 019! 🔥",
  "fullwidth-dot-join": "Ｈ·ｉ　Ｂ·Ｈ·Ｒ·Ｚ　ｅ·ｇ·ｈ·ｏ　０·１·９·！　🔥",
  "fullwidth-star-join": "Ｈ✦ｉ　Ｂ✦Ｈ✦Ｒ✦Ｚ　ｅ✦ｇ✦ｈ✦ｏ　０✦１✦９✦！　🔥",
  "fullwidth-dash-join": "Ｈ-ｉ　Ｂ-Ｈ-Ｒ-Ｚ　ｅ-ｇ-ｈ-ｏ　０-１-９-！　🔥",
  "fullwidth-pipe-join": "Ｈ|ｉ　Ｂ|Ｈ|Ｒ|Ｚ　ｅ|ｇ|ｈ|ｏ　０|１|９|！　🔥",
  "fullwidth-slash-join": "Ｈ/ｉ　Ｂ/Ｈ/Ｒ/Ｚ　ｅ/ｇ/ｈ/ｏ　０/１/９/！　🔥",
  "fullwidth-angle-brackets": "❮Ｈ❯❮ｉ❯　❮Ｂ❯❮Ｈ❯❮Ｒ❯❮Ｚ❯　❮ｅ❯❮ｇ❯❮ｈ❯❮ｏ❯　❮０❯❮１❯❮９❯❮！❯　🔥",
  "fullwidth-round-brackets": "(Ｈ)(ｉ)　(Ｂ)(Ｈ)(Ｒ)(Ｚ)　(ｅ)(ｇ)(ｈ)(ｏ)　(０)(１)(９)(！)　🔥",
  "fullwidth-square-brackets": "[Ｈ][ｉ]　[Ｂ][Ｈ][Ｒ][Ｚ]　[ｅ][ｇ][ｈ][ｏ]　[０][１][９][！]　🔥",
  "fullwidth-quote-words": "❝ Ｈｉ ❞　❝ ＢＨＲＺ ❞　❝ ｅｇｈｏ ❞　❝ ０１９！ ❞　🔥",
  "fullwidth-bracket-words": "[Ｈｉ]　[ＢＨＲＺ]　[ｅｇｈｏ]　[０１９！]　🔥",
  "mono-fullwidth-alternating": "𝙷ｉ 𝙱Ｈ𝚁Ｚ 𝚎ｇ𝚑ｏ 𝟶１𝟿! 🔥",
  "fullwidth-mono-alternating": "Ｈ𝚒 Ｂ𝙷Ｒ𝚉 ｅ𝚐ｈ𝚘 ０𝟷９! 🔥",
  "mono-fullwidth-word-alternating": "𝙷𝚒 ＢＨＲＺ 𝚎𝚐𝚑𝚘 ０１９! 🔥",
  "fullwidth-mono-initial": "Ｈ𝚒 Ｂ𝙷𝚁𝚉 Ｅ𝚐𝚑𝚘 019! 🔥",
  "mono-fullwidth-initial": "𝙷ｉ 𝙱ＨＲＺ 𝙴ｇｈｏ 019! 🔥",
  "monospace-underline": "𝙷̲𝚒̲ 𝙱̲𝙷̲𝚁̲𝚉̲ 𝚎̲𝚐̲𝚑̲𝚘̲ 𝟶̲𝟷̲𝟿̲! 🔥",
  "monospace-strike": "𝙷̶𝚒̶ 𝙱̶𝙷̶𝚁̶𝚉̶ 𝚎̶𝚐̶𝚑̶𝚘̶ 𝟶̶𝟷̶𝟿̶! 🔥",
  "monospace-double-underline": "𝙷̳𝚒̳ 𝙱̳𝙷̳𝚁̳𝚉̳ 𝚎̳𝚐̳𝚑̳𝚘̳ 𝟶̳𝟷̳𝟿̳! 🔥",
  "monospace-wavy": "𝙷̰𝚒̰ 𝙱̰𝙷̰𝚁̰𝚉̰ 𝚎̰𝚐̰𝚑̰𝚘̰ 𝟶̰𝟷̰𝟿̰! 🔥",
  "monospace-dotted": "𝙷̤𝚒̤ 𝙱̤𝙷̤𝚁̤𝚉̤ 𝚎̤𝚐̤𝚑̤𝚘̤ 𝟶̤𝟷̤𝟿̤! 🔥",
  "monospace-overline": "𝙷̅𝚒̅ 𝙱̅𝙷̅𝚁̅𝚉̅ 𝚎̅𝚐̅𝚑̅𝚘̅ 𝟶̅𝟷̅𝟿̅! 🔥",
  "monospace-slash": "𝙷̸𝚒̸ 𝙱̸𝙷̸𝚁̸𝚉̸ 𝚎̸𝚐̸𝚑̸𝚘̸ 𝟶̸𝟷̸𝟿̸! 🔥",
  "monospace-seagull": "𝙷̼𝚒̼ 𝙱̼𝙷̼𝚁̼𝚉̼ 𝚎̼𝚐̼𝚑̼𝚘̼ 𝟶̼𝟷̼𝟿̼! 🔥",
  "monospace-tilde-top": "𝙷̃𝚒̃ 𝙱̃𝙷̃𝚁̃𝚉̃ 𝚎̃𝚐̃𝚑̃𝚘̃ 𝟶̃𝟷̃𝟿̃! 🔥",
  "monospace-dot-top": "𝙷̇𝚒̇ 𝙱̇𝙷̇𝚁̇𝚉̇ 𝚎̇𝚐̇𝚑̇𝚘̇ 𝟶̇𝟷̇𝟿̇! 🔥",
  "monospace-breve-top": "𝙷̆𝚒̆ 𝙱̆𝙷̆𝚁̆𝚉̆ 𝚎̆𝚐̆𝚑̆𝚘̆ 𝟶̆𝟷̆𝟿̆! 🔥",
  "monospace-hat-top": "𝙷̂𝚒̂ 𝙱̂𝙷̂𝚁̂𝚉̂ 𝚎̂𝚐̂𝚑̂𝚘̂ 𝟶̂𝟷̂𝟿̂! 🔥",
  "monospace-ring-top": "𝙷̊𝚒̊ 𝙱̊𝙷̊𝚁̊𝚉̊ 𝚎̊𝚐̊𝚑̊𝚘̊ 𝟶̊𝟷̊𝟿̊! 🔥",
  "monospace-macron-top": "𝙷̄𝚒̄ 𝙱̄𝙷̄𝚁̄𝚉̄ 𝚎̄𝚐̄𝚑̄𝚘̄ 𝟶̄𝟷̄𝟿̄! 🔥",
  "monospace-boxed-square": "𝙷⃞𝚒⃞ 𝙱⃞𝙷⃞𝚁⃞𝚉⃞ 𝚎⃞𝚐⃞𝚑⃞𝚘⃞ 𝟶⃞𝟷⃞𝟿⃞! 🔥",
  "monospace-circled": "𝙷⃝𝚒⃝ 𝙱⃝𝙷⃝𝚁⃝𝚉⃝ 𝚎⃝𝚐⃝𝚑⃝𝚘⃝ 𝟶⃝𝟷⃝𝟿⃝! 🔥",
  "monospace-boxed-diamond": "𝙷⃟𝚒⃟ 𝙱⃟𝙷⃟𝚁⃟𝚉⃟ 𝚎⃟𝚐⃟𝚑⃟𝚘⃟ 𝟶⃟𝟷⃟𝟿⃟! 🔥",
  "monospace-boxed-triangle": "𝙷⃤𝚒⃤ 𝙱⃤𝙷⃤𝚁⃤𝚉⃤ 𝚎⃤𝚐⃤𝚑⃤𝚘⃤ 𝟶⃤𝟷⃤𝟿⃤! 🔥",
  "fullwidth-underline": "Ｈ̲ｉ̲　Ｂ̲Ｈ̲Ｒ̲Ｚ̲　ｅ̲ｇ̲ｈ̲ｏ̲　０̲１̲９̲！̲　🔥",
  "fullwidth-strike": "Ｈ̶ｉ̶　Ｂ̶Ｈ̶Ｒ̶Ｚ̶　ｅ̶ｇ̶ｈ̶ｏ̶　０̶１̶９̶！̶　🔥",
  "fullwidth-double-underline": "Ｈ̳ｉ̳　Ｂ̳Ｈ̳Ｒ̳Ｚ̳　ｅ̳ｇ̳ｈ̳ｏ̳　０̳１̳９̳！̳　🔥",
  "fullwidth-wavy": "Ｈ̰ｉ̰　Ｂ̰Ｈ̰Ｒ̰Ｚ̰　ｅ̰ｇ̰ｈ̰ｏ̰　０̰１̰９̰！̰　🔥",
  "fullwidth-dotted": "Ｈ̤ｉ̤　Ｂ̤Ｈ̤Ｒ̤Ｚ̤　ｅ̤ｇ̤ｈ̤ｏ̤　０̤１̤９̤！̤　🔥",
  "fullwidth-overline": "Ｈ̅ｉ̅　Ｂ̅Ｈ̅Ｒ̅Ｚ̅　ｅ̅ｇ̅ｈ̅ｏ̅　０̅１̅９̅！̅　🔥",
  "fullwidth-slash": "Ｈ̸ｉ̸　Ｂ̸Ｈ̸Ｒ̸Ｚ̸　ｅ̸ｇ̸ｈ̸ｏ̸　０̸１̸９̸！̸　🔥",
  "fullwidth-seagull": "Ｈ̼ｉ̼　Ｂ̼Ｈ̼Ｒ̼Ｚ̼　ｅ̼ｇ̼ｈ̼ｏ̼　０̼１̼９̼！̼　🔥",
  "fullwidth-tilde-top": "Ｈ̃ｉ̃　Ｂ̃Ｈ̃Ｒ̃Ｚ̃　ｅ̃ｇ̃ｈ̃ｏ̃　０̃１̃９̃！̃　🔥",
  "fullwidth-dot-top": "Ｈ̇ｉ̇　Ｂ̇Ｈ̇Ｒ̇Ｚ̇　ｅ̇ｇ̇ｈ̇ｏ̇　０̇１̇９̇！̇　🔥",
  "monospace-caps-underline": "𝙷̲𝙸̲ 𝙱̲𝙷̲𝚁̲𝚉̲ 𝙴̲𝙶̲𝙷̲𝙾̲ 𝟶̲𝟷̲𝟿̲! 🔥",
  "fullwidth-caps-underline": "Ｈ̲Ｉ̲　Ｂ̲Ｈ̲Ｒ̲Ｚ̲　Ｅ̲Ｇ̲Ｈ̲Ｏ̲　０̲１̲９̲！̲　🔥",
  "monospace-caps-strike": "𝙷̶𝙸̶ 𝙱̶𝙷̶𝚁̶𝚉̶ 𝙴̶𝙶̶𝙷̶𝙾̶ 𝟶̶𝟷̶𝟿̶! 🔥",
  "fullwidth-caps-strike": "Ｈ̶Ｉ̶　Ｂ̶Ｈ̶Ｒ̶Ｚ̶　Ｅ̶Ｇ̶Ｈ̶Ｏ̶　０̶１̶９̶！̶　🔥",
  "monospace-caps-overline": "𝙷̅𝙸̅ 𝙱̅𝙷̅𝚁̅𝚉̅ 𝙴̅𝙶̅𝙷̅𝙾̅ 𝟶̅𝟷̅𝟿̅! 🔥",
  "fullwidth-caps-overline": "Ｈ̅Ｉ̅　Ｂ̅Ｈ̅Ｒ̅Ｚ̅　Ｅ̅Ｇ̅Ｈ̅Ｏ̅　０̅１̅９̅！̅　🔥",
  "monospace-caps-boxed-square": "𝙷⃞𝙸⃞ 𝙱⃞𝙷⃞𝚁⃞𝚉⃞ 𝙴⃞𝙶⃞𝙷⃞𝙾⃞ 𝟶⃞𝟷⃞𝟿⃞! 🔥",
  "fullwidth-caps-boxed-square": "Ｈ⃞Ｉ⃞　Ｂ⃞Ｈ⃞Ｒ⃞Ｚ⃞　Ｅ⃞Ｇ⃞Ｈ⃞Ｏ⃞　０⃞１⃞９⃞！⃞　🔥",
  "monospace-caps-circled": "𝙷⃝𝙸⃝ 𝙱⃝𝙷⃝𝚁⃝𝚉⃝ 𝙴⃝𝙶⃝𝙷⃝𝙾⃝ 𝟶⃝𝟷⃝𝟿⃝! 🔥",
  "fullwidth-caps-circled": "Ｈ⃝Ｉ⃝　Ｂ⃝Ｈ⃝Ｒ⃝Ｚ⃝　Ｅ⃝Ｇ⃝Ｈ⃝Ｏ⃝　０⃝１⃝９⃝！⃝　🔥",
  "monospace-terminal-prompt": "> 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥",
  "monospace-code-comment": "// 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥",
  "monospace-hash-frame": "# 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥",
  "monospace-shell-dollar": "$ 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥",
  "monospace-double-arrow": ">> 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥",
  "monospace-code-brackets": "[ 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 ]",
  "monospace-curly-code": "{ 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 }",
  "monospace-angle-code": "< 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 >",
  "monospace-block-comment": "/* 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 */",
  "monospace-html-comment": "<!-- 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 -->",
  "monospace-equals-frame": "== 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 ==",
  "monospace-dash-frame": "-- 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 --",
  "monospace-underscore-frame": "__ 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 __",
  "monospace-star-code": "** 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 **",
  "monospace-backtick-code": "`𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥`",
  "monospace-pipe-frame": "| 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 |",
  "monospace-colon-frame": ":: 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 ::",
  "monospace-semicolon-frame": ";; 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 ;;",
  "monospace-at-frame": "@𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥",
  "monospace-percent-frame": "%% 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 %%",
  "monospace-ampersand-frame": "&& 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 &&",
  "monospace-plus-frame": "++ 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 ++",
  "monospace-tilde-frame": "~~ 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 ~~",
  "monospace-caret-frame": "^^ 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 ^^",
  "monospace-slash-frame": "/ 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 /",
  "monospace-double-paren": "(( 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 ))",
  "monospace-double-square": "[[ 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 ]]",
  "monospace-double-curly": "{{ 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 }}",

  // Instagram page (+12 emoji-framed styles -> registry 1064; page 128)
  "ig-camera-script": "📸 𝓗𝓲 𝓑𝓗𝓡𝓩 𝓮𝓰𝓱𝓸 019! 🔥 📸",
  "ig-sparkle-bio": "✨･ﾟ 𝘏𝘪 𝘉𝘏𝘙𝘡 𝘦𝘨𝘩𝘰 019! 🔥 ﾟ･✨",
  "ig-heart-bio": "💖 ℋ𝒾 ℬℋℛ𝒵 ℯℊ𝒽ℴ 019! 🔥 💖",
  "ig-flower-bio": "🌸 ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 🌸",
  "ig-butterfly-bio": "🦋 𝐻𝑖 𝐵𝐻𝑅𝑍 𝑒𝑔ℎ𝑜 019! 🔥 🦋",
  "ig-moon-bio": "🌙 𝘏𝘪 𝘉𝘏𝘙𝘡 𝘦𝘨𝘩𝘰 019! 🔥 🌙",
  "ig-star-bio": "⭐ 𝗛𝗶 𝗕𝗛𝗥𝗭 𝗲𝗴𝗵𝗼 𝟬𝟭𝟵! 🔥 ⭐",
  "ig-crown-bio": "👑 𝐇𝐢 𝐁𝐇𝐑𝐙 𝐞𝐠𝐡𝐨 𝟎𝟏𝟗! 🔥 👑",
  "ig-fire-bio": "🔥 𝑯𝒊 𝑩𝑯𝑹𝒁 𝒆𝒈𝒉𝒐 019! 🔥 🔥",
  "ig-coffee-bio": "☕ 𝙷𝚒 𝙱𝙷𝚁𝚉 𝚎𝚐𝚑𝚘 𝟶𝟷𝟿! 🔥 ☕",
  "ig-travel-bio": "✈️ ʜɪ ʙʜʀᴢ ᴇɢʜᴏ 019! 🔥 ✈️",
  "ig-music-bio": "🎧 Ⓗⓘ ⒷⒽⓇⓏ ⓔⓖⓗⓞ ⓪①⑨! 🔥 🎧",
};

describe("Central Style Registry — Exhaustive Style Coverage & Uniqueness", () => {
  it("has an exact expected-output unit test for every registered style", () => {
    const registeredIds = TEXT_STYLES.map((s) => s.id).sort();
    const testedIds = Object.keys(EXACT_STYLE_EXPECTATIONS).sort();
    expect(TEXT_STYLES.length).toBe(1064);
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
