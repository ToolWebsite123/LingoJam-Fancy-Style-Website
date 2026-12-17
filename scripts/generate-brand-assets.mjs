/**
 * Zero-dependency brand icon, favicon, and dedicated Open Graph PNG generator.
 * Uses Node.js built-in zlib to render valid PNG and ICO assets matching our
 * single-accent v1.4 brand identity, including dedicated 1200x630 OG images
 * for the homepage and all Phase 2 MVP tool pages (PRD Section 11.7).
 *
 * Re-run (`node scripts/generate-brand-assets.mjs`) after updating BRAND_NAME
 * when finalizing the production domain brand.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const ROOT = process.cwd();
const BRAND_NAME = (process.env.NEXT_PUBLIC_BRAND_NAME || "LingoJam").trim();

const OG_PAGES = [
  {
    filename: "default.png",
    eyebrow: BRAND_NAME.toUpperCase(),
    title: "FANCY TEXT GENERATOR",
    subtitle: "CREATE STYLISH UNICODE TEXT INSTANTLY",
  },
  {
    filename: "fancy-text-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  FONT STYLES`,
    title: "FANCY TEXT GENERATOR",
    subtitle: "COOL FONTS AND CUTE FONTS COPY PASTE",
  },
  {
    filename: "cursive-font-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  FONT STYLES`,
    title: "CURSIVE FONT GENERATOR",
    subtitle: "COPY AND PASTE FLOWING SCRIPT TEXT",
  },
  {
    filename: "bold-font-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  FONT STYLES`,
    title: "BOLD FONT GENERATOR",
    subtitle: "SERIF SANS ITALIC AND FRAKTUR BOLD",
  },
  {
    filename: "italic-font-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  FONT STYLES`,
    title: "ITALIC FONT GENERATOR",
    subtitle: "SLANTED SERIF AND SANS UNICODE TEXT",
  },
  {
    filename: "gothic-font-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  FONT STYLES`,
    title: "GOTHIC FONT GENERATOR",
    subtitle: "FRAKTUR BLACKLETTER AND DOUBLE STRUCK",
  },
  {
    filename: "bubble-text-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  FONT STYLES`,
    title: "BUBBLE TEXT GENERATOR",
    subtitle: "CIRCLED FILLED AND SQUARED LETTERS",
  },
  {
    filename: "small-text-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  FONT STYLES`,
    title: "SMALL TEXT GENERATOR",
    subtitle: "SMALL CAPS SUPERSCRIPT AND TINY TEXT",
  },
  {
    filename: "upside-down-text.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  TEXT STYLES`,
    title: "UPSIDE DOWN TEXT",
    subtitle: "FLIP INVERT AND REVERSE TEXT SAFELY",
  },
  {
    filename: "fancy-symbols.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  SYMBOLS`,
    title: "FANCY SYMBOLS",
    subtitle: "AESTHETIC BORDERS FOR ALL LANGUAGES",
  },
  {
    filename: "instagram-fonts.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  SOCIAL MEDIA`,
    title: "INSTAGRAM FONTS",
    subtitle: "STYLISH TEXT FOR BIOS AND CAPTIONS",
  },
  {
    filename: "discord-fonts.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  SOCIAL MEDIA`,
    title: "DISCORD FONTS",
    subtitle: "STYLISH NICKNAMES BIOS AND CHANNELS",
  },
  // Phase 3 — Core Enhancement Style Tools
  {
    filename: "small-caps-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  FONT STYLES`,
    title: "SMALL CAPS GENERATOR",
    subtitle: "CRISP UNICODE SMALL CAPITALS",
  },
  {
    filename: "zalgo-text-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  SPECIAL STYLES`,
    title: "ZALGO TEXT GENERATOR",
    subtitle: "SAFE CREEPY COMBINING MARK TEXT",
  },
  {
    filename: "glitch-text-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  SPECIAL STYLES`,
    title: "GLITCH TEXT GENERATOR",
    subtitle: "CYBERPUNK DISTORTED UNICODE TEXT",
  },
  {
    filename: "vaporwave-text-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  SPECIAL STYLES`,
    title: "VAPORWAVE GENERATOR",
    subtitle: "WIDE AESTHETIC FULLWIDTH TEXT",
  },
  {
    filename: "monospace-font-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  FONT STYLES`,
    title: "MONOSPACE GENERATOR",
    subtitle: "FIXED WIDTH TYPEWRITER UNICODE",
  },
  {
    filename: "mirror-text-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  TEXT STYLES`,
    title: "MIRROR TEXT GENERATOR",
    subtitle: "HORIZONTALLY REFLECTED UNICODE",
  },
  {
    filename: "decorated-text-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  TEXT STYLES`,
    title: "DECORATED TEXT",
    subtitle: "STARS HEARTS CROWNS AND FRAMES",
  },
  // Phase 3 — Blog Guides
  {
    filename: "blog-best-instagram-bio-fonts.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  BLOG GUIDE`,
    title: "INSTAGRAM BIO FONTS",
    subtitle: "CLEAN UNICODE FOR IOS AND ANDROID",
  },
  {
    filename: "blog-how-unicode-fancy-text-works.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  BLOG GUIDE`,
    title: "HOW UNICODE WORKS",
    subtitle: "MATHEMATICAL SYMBOLS AND GLYPHS",
  },
  {
    filename: "blog-why-fancy-text-shows-as-boxes.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  BLOG GUIDE`,
    title: "WHY BOXES APPEAR",
    subtitle: "HOW TO FIX UNICODE TOFU GLYPHS",
  },
  // Phase 4 — Social Media Platform Pages
  {
    filename: "instagram-bio-fonts.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  SOCIAL MEDIA`,
    title: "INSTAGRAM BIO FONTS",
    subtitle: "CLEAN AESTHETIC PROFILE TEXT",
  },
  {
    filename: "tiktok-fonts.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  SOCIAL MEDIA`,
    title: "TIKTOK FONTS",
    subtitle: "BIOS DISPLAY NAMES AND COMMENTS",
  },
  {
    filename: "whatsapp-fonts.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  SOCIAL MEDIA`,
    title: "WHATSAPP FONTS",
    subtitle: "CHATS STATUS AND GROUP TITLES",
  },
  {
    filename: "facebook-fonts.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  SOCIAL MEDIA`,
    title: "FACEBOOK FONTS",
    subtitle: "BOLD HEADLINES AND BIO TEXT",
  },
  {
    filename: "x-fonts.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  SOCIAL MEDIA`,
    title: "X TWITTER FONTS",
    subtitle: "BIOS THREADS AND DISPLAY NAMES",
  },
  // Phase 4 — Gaming Name Generators
  {
    filename: "free-fire-stylish-name.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  GAMING NAMES`,
    title: "FREE FIRE NAMES",
    subtitle: "STYLISH SYMBOLS AND GUILD TAGS",
  },
  {
    filename: "pubg-stylish-name.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  GAMING NAMES`,
    title: "PUBG STYLISH NAMES",
    subtitle: "PRO PLAYER AND SQUAD NICKNAMES",
  },
  {
    filename: "bgmi-stylish-name.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  GAMING NAMES`,
    title: "BGMI STYLISH NAMES",
    subtitle: "IN GAME TAGS AND SQUAD NAMES",
  },
  {
    filename: "roblox-username-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  GAMING NAMES`,
    title: "ROBLOX USERNAMES",
    subtitle: "DISPLAY NAME AND BIO IDEAS",
  },
  {
    filename: "gaming-name-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  GAMING NAMES`,
    title: "GAMING NICKNAMES",
    subtitle: "9 CATEGORIES AND CUSTOM SYMBOLS",
  },
  {
    filename: "clan-name-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  GAMING NAMES`,
    title: "CLAN NAME GENERATOR",
    subtitle: "ESPORTS TAGS AND GUILD FRAMES",
  },
  // Phase 4 — Blog Guides
  {
    filename: "blog-free-fire-stylish-name-guide.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  BLOG GUIDE`,
    title: "FREE FIRE NAME GUIDE",
    subtitle: "CLEAN SYMBOLS AND CLAN TAGS",
  },
  {
    filename: "blog-gothic-text-guide.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  BLOG GUIDE`,
    title: "GOTHIC TEXT GUIDE",
    subtitle: "FRAKTUR AND BLACKLETTER UNICODE",
  },
  // Phase 5 — Text Translators & Converters
  {
    filename: "morse-code-translator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  TRANSLATORS`,
    title: "MORSE CODE TRANSLATOR",
    subtitle: "ENCODE AND DECODE ITU MORSE",
  },
  {
    filename: "pig-latin-translator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  TRANSLATORS`,
    title: "PIG LATIN TRANSLATOR",
    subtitle: "ENGLISH TO PIG LATIN INSTANTLY",
  },
  {
    filename: "old-english-text-generator.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  TRANSLATORS`,
    title: "OLD ENGLISH STYLE",
    subtitle: "BLACKLETTER AND FRAKTUR UNICODE",
  },
  {
    filename: "binary-text-converter.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  TRANSLATORS`,
    title: "BINARY TEXT CONVERTER",
    subtitle: "UTF 8 BINARY ENCODE AND DECODE",
  },
  {
    filename: "text-reverser.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  TRANSLATORS`,
    title: "TEXT REVERSER",
    subtitle: "REVERSE CHARS WORDS AND LINES",
  },
  {
    filename: "unicode-text-converter.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  TRANSLATORS`,
    title: "UNICODE CONVERTER",
    subtitle: "CODE POINTS ESCAPES AND ENTITIES",
  },
  {
    filename: "text-repeater.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  TRANSLATORS`,
    title: "TEXT REPEATER",
    subtitle: "SAFE REPETITIONS AND SEPARATORS",
  },
  // Phase 6 — Final Blog Guide
  {
    filename: "blog-urdu-stylish-names.png",
    eyebrow: `${BRAND_NAME.toUpperCase()}  /  BLOG GUIDE`,
    title: "URDU STYLISH NAMES",
    subtitle: "CLEAN SYMBOLS FRAMES AND RTL TIPS",
  },
];

// Clean 5x7 uppercase bitmap font for sharp, readable OG preview cards
const FONT_5X7 = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10011", "10101", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["01110", "10000", "11110", "10001", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    crc ^= buffer[i];
    for (let j = 0; j < 8; j += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBytes = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBytes, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBytes, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * stride;
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }

  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", idat),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);
}

function setPixel(rgba, width, height, x, y, r, g, b, a = 255) {
  if (x < 0 || y < 0 || x >= width || y >= height) return;
  const idx = (y * width + x) * 4;
  if (a === 255) {
    rgba[idx] = r;
    rgba[idx + 1] = g;
    rgba[idx + 2] = b;
    rgba[idx + 3] = 255;
  } else {
    const alpha = a / 255;
    rgba[idx] = Math.round(r * alpha + rgba[idx] * (1 - alpha));
    rgba[idx + 1] = Math.round(g * alpha + rgba[idx + 1] * (1 - alpha));
    rgba[idx + 2] = Math.round(b * alpha + rgba[idx + 2] * (1 - alpha));
    rgba[idx + 3] = 255;
  }
}

function fillRect(rgba, width, height, x0, y0, w, h, r, g, b, a = 255) {
  for (let y = y0; y < y0 + h; y += 1) {
    for (let x = x0; x < x0 + w; x += 1) {
      setPixel(rgba, width, height, x, y, r, g, b, a);
    }
  }
}

function drawRoundedRect(rgba, width, height, x0, y0, w, h, radius, r, g, b) {
  for (let y = y0; y < y0 + h; y += 1) {
    for (let x = x0; x < x0 + w; x += 1) {
      const lx = x - x0;
      const ly = y - y0;
      const dx =
        lx < radius ? radius - lx : lx >= w - radius ? lx - (w - radius - 1) : 0;
      const dy =
        ly < radius ? radius - ly : ly >= h - radius ? ly - (h - radius - 1) : 0;
      if (dx * dx + dy * dy <= radius * radius) {
        setPixel(rgba, width, height, x, y, r, g, b, 255);
      }
    }
  }
}

function drawText(rgba, width, height, text, startX, startY, scale, r, g, b) {
  const upper = text.toUpperCase();
  let cursorX = startX;
  for (const ch of upper) {
    const glyph = FONT_5X7[ch] ?? FONT_5X7[" "];
    for (let row = 0; row < glyph.length; row += 1) {
      const bits = glyph[row];
      for (let col = 0; col < bits.length; col += 1) {
        if (bits[col] === "1") {
          fillRect(
            rgba,
            width,
            height,
            cursorX + col * scale,
            startY + row * scale,
            scale,
            scale,
            r,
            g,
            b,
            255,
          );
        }
      }
    }
    cursorX += 6 * scale;
  }
}

function renderBrandIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const radius = Math.round(size * 0.22);
  drawRoundedRect(rgba, size, size, 0, 0, size, size, radius, 109, 74, 255);

  // Crisp white geometric L + accent dot emblem for LingoJam
  const pad = Math.round(size * 0.25);
  const stroke = Math.max(2, Math.round(size * 0.14));
  const leftX = pad;
  const topY = pad;
  const bottomY = size - pad;
  const rightX = size - pad;

  // Vertical stem of L
  fillRect(rgba, size, size, leftX, topY, stroke, bottomY - topY, 255, 255, 255, 255);
  // Horizontal base of L
  fillRect(rgba, size, size, leftX, bottomY - stroke, rightX - leftX, stroke, 255, 255, 255, 255);
  // Crisp geometric dot in top-right quadrant
  const dotSize = Math.max(2, Math.round(size * 0.16));
  drawRoundedRect(
    rgba,
    size,
    size,
    rightX - dotSize,
    topY + Math.round(size * 0.04),
    dotSize,
    dotSize,
    Math.floor(dotSize / 2),
    255,
    255,
    255,
  );

  return encodePng(size, size, rgba);
}

function renderOgCardPng({ eyebrow, title, subtitle }) {
  const width = 1200;
  const height = 630;
  const rgba = Buffer.alloc(width * height * 4);

  // Warm off-white studio canvas (#FAFAF7)
  fillRect(rgba, width, height, 0, 0, width, height, 250, 250, 247, 255);

  // Subtle top accent bar (#6D4AFF)
  fillRect(rgba, width, height, 0, 0, width, 10, 109, 74, 255, 255);

  // Crisp elevated white card (#FFFFFF) with warm hairline border (#E8E6DF)
  drawRoundedRect(rgba, width, height, 72, 76, 1056, 478, 28, 232, 230, 223);
  drawRoundedRect(rgba, width, height, 74, 78, 1052, 474, 26, 255, 255, 255);

  // Brand monogram tile inside card (#6D4AFF)
  drawRoundedRect(rgba, width, height, 132, 140, 72, 72, 16, 109, 74, 255);
  drawText(rgba, width, height, BRAND_NAME.slice(0, 1), 153, 155, 6, 255, 255, 255);

  // Eyebrow next to monogram (#6D4AFF)
  drawText(rgba, width, height, eyebrow, 226, 164, 3, 109, 74, 255);

  // Primary Title (#0F0F14) — scale cleanly to fit width
  const titleScale = title.length > 20 ? 7 : 8;
  drawText(rgba, width, height, title, 132, 265, titleScale, 15, 15, 20);

  // Subtitle (#5B5B66)
  drawText(rgba, width, height, subtitle, 132, 360, 4, 91, 91, 102);

  // Clean decorative accent row bar representing minimalist studio row list
  drawRoundedRect(rgba, width, height, 132, 434, 936, 62, 14, 243, 241, 255);
  fillRect(rgba, width, height, 162, 459, 140, 12, 91, 91, 102, 150);
  fillRect(rgba, width, height, 344, 459, 380, 12, 109, 74, 255, 230);

  return encodePng(width, height, rgba);
}

function buildIcoFromPng(png32) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);

  const entry = Buffer.alloc(16);
  entry[0] = 32;
  entry[1] = 32;
  entry[2] = 0;
  entry[3] = 0;
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png32.length, 8);
  entry.writeUInt32LE(22, 12);

  return Buffer.concat([header, entry, png32]);
}

fs.mkdirSync(path.join(ROOT, "public", "icons"), { recursive: true });
fs.mkdirSync(path.join(ROOT, "public", "og"), { recursive: true });

fs.writeFileSync(
  path.join(ROOT, "public", "icons", "icon-192.png"),
  renderBrandIcon(192),
);
fs.writeFileSync(
  path.join(ROOT, "public", "icons", "icon-512.png"),
  renderBrandIcon(512),
);
fs.writeFileSync(
  path.join(ROOT, "public", "icons", "apple-touch-icon.png"),
  renderBrandIcon(180),
);
fs.writeFileSync(
  path.join(ROOT, "public", "favicon.ico"),
  buildIcoFromPng(renderBrandIcon(32)),
);

for (const og of OG_PAGES) {
  fs.writeFileSync(
    path.join(ROOT, "public", "og", og.filename),
    renderOgCardPng(og),
  );
}

console.log(
  `Generated icons, favicon.ico, and ${OG_PAGES.length} dedicated OG PNG images successfully.`,
);
