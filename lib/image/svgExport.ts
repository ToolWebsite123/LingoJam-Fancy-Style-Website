/**
 * Standalone SVG export for Image Fonts: the woff2 font is embedded as
 * base64 @font-face inside the SVG so the file renders correctly anywhere
 * (browser, Illustrator, Figma) without the font installed.
 */
export interface SvgExportOptions {
  text: string;
  fontFamily: string;
  fontWeight: number;
  fontStyle?: "italic" | "normal";
  color: string;
  /** Font size in SVG user units (px) */
  fontSize: number;
  /** Background fill, or null for transparent (no rect) */
  background: string | null;
  /** Base64-encoded woff2 font data */
  fontBase64: string;
  /** Measured text width at fontSize, for a tight viewBox */
  textWidth: number;
  /** Rotate the text 180° around the centre (upside-down page) */
  rotate180?: boolean;
  /** Flip the text horizontally, exact mirror (mirror page) */
  flipHorizontal?: boolean;
  /** Two-stop linear gradient background (vaporwave page) */
  backgroundGradient?: readonly [string, string];
  /** Two-stop linear gradient text fill (vaporwave page) */
  textGradient?: readonly [string, string];
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildSvg(options: SvgExportOptions): string {
  const {
    text,
    fontFamily,
    fontWeight,
    fontStyle = "normal",
    color,
    fontSize,
    background,
    fontBase64,
    textWidth,
    rotate180 = false,
    flipHorizontal = false,
    backgroundGradient,
    textGradient,
  } = options;
  const padding = Math.round(fontSize * 0.6);
  const width = Math.ceil(textWidth + padding * 2);
  const height = Math.ceil(fontSize * 1.9);
  const rect = backgroundGradient
    ? `<rect width="${width}" height="${height}" fill="url(#bg-gradient)"/>`
    : background
      ? `<rect width="${width}" height="${height}" fill="${escapeXml(background)}"/>`
      : "";
  const gradients = [
    backgroundGradient
      ? `<linearGradient id="bg-gradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${escapeXml(backgroundGradient[0])}"/><stop offset="1" stop-color="${escapeXml(backgroundGradient[1])}"/></linearGradient>`
      : "",
    textGradient
      ? `<linearGradient id="text-gradient" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${escapeXml(textGradient[0])}"/><stop offset="1" stop-color="${escapeXml(textGradient[1])}"/></linearGradient>`
      : "",
  ].join("");
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<defs>${gradients}<style>@font-face{font-family:"${escapeXml(fontFamily)}";src:url(data:font/woff2;base64,${fontBase64}) format("woff2");font-weight:${fontWeight};font-style:${fontStyle};}</style></defs>`,
    rect,
    `<text ${flipHorizontal ? `transform="translate(${width} 0) scale(-1 1)" ` : rotate180 ? `transform="rotate(180 ${width / 2} ${height / 2})" ` : ""}x="${width / 2}" y="${height / 2}" text-anchor="middle" dominant-baseline="central" font-family="${escapeXml(fontFamily)}" font-weight="${fontWeight}" font-style="${fontStyle}" font-size="${fontSize}" fill="${textGradient ? "url(#text-gradient)" : escapeXml(color)}">${escapeXml(text)}</text>`,
    `</svg>`,
  ]
    .filter(Boolean)
    .join("\n");
}

/** ArrayBuffer -> base64 in chunks (spread on huge arrays overflows). */
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

/** "U+1D4AA" style label for a glyph (joins multi-code-point glyphs). */
export function formatCodePoints(glyph: string): string {
  return Array.from(glyph)
    .map(
      (char) =>
        `U+${(char.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`,
    )
    .join(" ");
}
