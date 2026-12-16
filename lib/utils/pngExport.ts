import { BRAND_NAME } from "@/lib/site-config";

/**
 * Renders styled Unicode text onto a canvas and downloads it as a PNG.
 * Client-only; returns false when canvas/download is unavailable.
 */
export function downloadStylePng(text: string, styleName: string): boolean {
  if (typeof document === "undefined" || !text.trim()) {
    return false;
  }
  try {
    const width = 1200;
    const height = 630;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return false;
    }

    ctx.fillStyle = "#FFF8FB";
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "#800F3A";
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, width - 48, height - 48);

    // Shrink the font until the text fits on one line (min 28px).
    let fontSize = 96;
    const maxTextWidth = width - 160;
    const setFont = () => {
      ctx.font = `600 ${fontSize}px "Segoe UI", "Noto Sans", sans-serif`;
    };
    setFont();
    while (ctx.measureText(text).width > maxTextWidth && fontSize > 28) {
      fontSize -= 4;
      setFont();
    }

    ctx.fillStyle = "#52001F";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, width / 2, height / 2 - 20, maxTextWidth);

    ctx.font = `500 30px "Segoe UI", "Noto Sans", sans-serif`;
    ctx.fillStyle = "#800F3A";
    ctx.fillText(`${styleName} · ${BRAND_NAME}`, width / 2, height - 84);

    const link = document.createElement("a");
    link.download = `lingojam-${styleName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    link.remove();
    return true;
  } catch {
    return false;
  }
}
