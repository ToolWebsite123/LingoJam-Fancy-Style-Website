/**
 * Zero-dependency brand icon, favicon, and default Open Graph PNG generator.
 * Uses Node.js built-in zlib to produce valid PNG and ICO files matching the
 * PRD Section 2.2 dark-mode design palette.
 *
 * Re-run (`node scripts/generate-brand-assets.mjs`) after updating brand colors
 * or finalizing the brand identity.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const ROOT = process.cwd();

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
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * stride;
    raw[rowStart] = 0; // filter None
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

function lerp(a, b, t) {
  return Math.round(a + (b - a) * t);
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

function drawRoundedRectBg(rgba, width, height, radius) {
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const t = (x + y) / (width + height);
      const r = lerp(21, 11, t);
      const g = lerp(31, 16, t);
      const b = lerp(56, 32, t);

      let inside = true;
      if (radius > 0) {
        const dx =
          x < radius ? radius - x : x >= width - radius ? x - (width - radius - 1) : 0;
        const dy =
          y < radius ? radius - y : y >= height - radius ? y - (height - radius - 1) : 0;
        if (dx > 0 && dy > 0 && dx * dx + dy * dy > radius * radius) {
          inside = false;
        }
      }

      const idx = (y * width + x) * 4;
      if (inside) {
        rgba[idx] = r;
        rgba[idx + 1] = g;
        rgba[idx + 2] = b;
        rgba[idx + 3] = 255;
      } else {
        rgba[idx + 3] = 0;
      }
    }
  }
}

function renderBrandIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const radius = Math.round(size * 0.22);
  drawRoundedRectBg(rgba, size, size, radius);

  // Subtle purple-to-cyan N prism mark in center
  const pad = Math.round(size * 0.24);
  const stroke = Math.max(2, Math.round(size * 0.1));
  const leftX = pad;
  const rightX = size - pad - stroke;
  const topY = pad;
  const bottomY = size - pad;

  const paintGradient = (x, y) => {
    const t = Math.min(1, Math.max(0, (x - leftX) / Math.max(1, size - 2 * pad)));
    const r = t < 0.55 ? lerp(139, 56, t / 0.55) : lerp(56, 236, (t - 0.55) / 0.45);
    const g = t < 0.55 ? lerp(92, 189, t / 0.55) : lerp(189, 72, (t - 0.55) / 0.45);
    const b = t < 0.55 ? lerp(246, 248, t / 0.55) : lerp(248, 153, (t - 0.55) / 0.45);
    setPixel(rgba, size, size, x, y, r, g, b, 255);
  };

  // Left and right vertical stems
  for (let y = topY; y <= bottomY; y += 1) {
    for (let dx = 0; dx < stroke; dx += 1) {
      paintGradient(leftX + dx, y);
      paintGradient(rightX + dx, y);
    }
  }

  // Diagonal connecting bar
  const heightSpan = Math.max(1, bottomY - topY);
  const widthSpan = Math.max(1, rightX - leftX);
  for (let y = topY; y <= bottomY; y += 1) {
    const progress = (y - topY) / heightSpan;
    const cx = Math.round(leftX + progress * widthSpan);
    for (let dx = 0; dx < stroke; dx += 1) {
      paintGradient(cx + dx, y);
    }
  }

  // Top-right spark diamond
  const sx = Math.round(size * 0.76);
  const sy = Math.round(size * 0.24);
  const sr = Math.max(2, Math.round(size * 0.08));
  for (let dy = -sr; dy <= sr; dy += 1) {
    for (let dx = -sr; dx <= sr; dx += 1) {
      if (Math.abs(dx) + Math.abs(dy) <= sr) {
        setPixel(rgba, size, size, sx + dx, sy + dy, 56, 189, 248, 255);
      }
    }
  }

  return encodePng(size, size, rgba);
}

function renderDefaultOgPng() {
  const width = 1200;
  const height = 630;
  const rgba = Buffer.alloc(width * height * 4);

  // Dark studio background with subtle radial ambient glow
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let r = 11;
      let g = 16;
      let b = 32;

      const d1 = Math.hypot(x - 240, y - 140) / 520;
      if (d1 < 1) {
        const w = (1 - d1) * (1 - d1) * 0.35;
        r += Math.round(139 * w);
        g += Math.round(92 * w);
        b += Math.round(246 * w);
      }

      const d2 = Math.hypot(x - 980, y - 480) / 520;
      if (d2 < 1) {
        const w = (1 - d2) * (1 - d2) * 0.25;
        r += Math.round(56 * w);
        g += Math.round(189 * w);
        b += Math.round(248 * w);
      }

      setPixel(
        rgba,
        width,
        height,
        x,
        y,
        Math.min(255, r),
        Math.min(255, g),
        Math.min(255, b),
      );
    }
  }

  // Central studio card frame
  const cardX = 100;
  const cardY = 85;
  const cardW = 1000;
  const cardH = 460;
  for (let y = cardY; y < cardY + cardH; y += 1) {
    for (let x = cardX; x < cardX + cardW; x += 1) {
      const isBorder =
        x < cardX + 2 ||
        x >= cardX + cardW - 2 ||
        y < cardY + 2 ||
        y >= cardY + cardH - 2;
      if (isBorder) {
        setPixel(rgba, width, height, x, y, 54, 71, 107, 255);
      } else {
        setPixel(rgba, width, height, x, y, 21, 31, 56, 225);
      }
    }
  }

  // Stylized brand prism emblem inside card
  const emblemSize = 180;
  const ox = 175;
  const oy = 225;
  const stroke = 20;
  for (let y = 0; y < emblemSize; y += 1) {
    for (let dx = 0; dx < stroke; dx += 1) {
      const progress = y / emblemSize;
      const diagX = Math.round(progress * (emblemSize - stroke));
      const r = lerp(139, 56, progress);
      const g = lerp(92, 189, progress);
      const b = lerp(246, 248, progress);
      setPixel(rgba, width, height, ox + dx, oy + y, 139, 92, 246, 255);
      setPixel(rgba, width, height, ox + emblemSize - stroke + dx, oy + y, 56, 189, 248, 255);
      setPixel(rgba, width, height, ox + diagX + dx, oy + y, r, g, b, 255);
    }
  }

  // Accent preview bars representing styled typography rows on right side of card
  const barColors = [
    [139, 92, 246],
    [56, 189, 248],
    [236, 72, 153],
    [148, 163, 184],
  ];
  barColors.forEach(([br, bg, bb], i) => {
    const bx = 430;
    const by = 200 + i * 62;
    const bw = 560 - i * 48;
    const bh = 36;
    for (let y = by; y < by + bh; y += 1) {
      for (let x = bx; x < bx + bw; x += 1) {
        setPixel(rgba, width, height, x, y, br, bg, bb, i === 3 ? 110 : 210);
      }
    }
  });

  return encodePng(width, height, rgba);
}

function buildIcoFromPng(png32) {
  // Modern ICO container embedding a 32x32 PNG image
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // ICO type
  header.writeUInt16LE(1, 4); // 1 image

  const entry = Buffer.alloc(16);
  entry[0] = 32; // width
  entry[1] = 32; // height
  entry[2] = 0; // color palette
  entry[3] = 0; // reserved
  entry.writeUInt16LE(1, 4); // planes
  entry.writeUInt16LE(32, 6); // bpp
  entry.writeUInt32LE(png32.length, 8);
  entry.writeUInt32LE(22, 12); // offset = 6 + 16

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
fs.writeFileSync(
  path.join(ROOT, "public", "og", "default.png"),
  renderDefaultOgPng(),
);

console.log("Generated brand icons, favicon.ico, and default OG PNG successfully.");

