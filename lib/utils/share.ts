import { BRAND_CONFIG } from "@/lib/config/brand";

export interface QuickDecoratorPreset {
  id: string;
  label: string;
  prefix: string;
  suffix: string;
}

/**
 * Lightweight 1-click wrapper decorators that frame any generated Unicode style
 * without mutating the user's original input text.
 */
export const QUICK_DECORATORS: readonly QuickDecoratorPreset[] = [
  { id: "none", label: "None", prefix: "", suffix: "" },
  { id: "sparkles", label: "✨ Sparkles", prefix: "✨ ", suffix: " ✨" },
  { id: "hearts", label: "♡ Hearts", prefix: "♡ ", suffix: " ♡" },
  { id: "stars", label: "★ Stars", prefix: "★ ", suffix: " ★" },
  { id: "wings", label: "꧁ Wing Frame ꧂", prefix: "꧁ ", suffix: " ꧂" },
  { id: "brackets", label: "『 Brackets 』", prefix: "『", suffix: "』" },
  { id: "crown", label: "♛ Crown", prefix: "♛ ", suffix: " ♛" },
  { id: "ribbon", label: "୨୧ Bow", prefix: "୨୧ ", suffix: " ୨୧" },
] as const;

export function getQuickDecoratorById(id: string): QuickDecoratorPreset {
  return (
    QUICK_DECORATORS.find((item) => item.id === id) ?? QUICK_DECORATORS[0]!
  );
}

export function applyQuickDecorator(
  styledText: string,
  decoratorId: string,
): string {
  if (!styledText || decoratorId === "none") {
    return styledText;
  }
  const preset = getQuickDecoratorById(decoratorId);
  if (!preset.prefix && !preset.suffix) {
    return styledText;
  }
  return `${preset.prefix}${styledText}${preset.suffix}`;
}

const MAX_SHARE_URL_TEXT_CHARS = 240;

/**
 * Builds a clean, safe shareable URL that pre-populates the generator input
 * and optionally highlights/filters a specific style when opened.
 */
export function buildShareStyleUrl(params: {
  origin?: string;
  toolPath: string;
  inputText: string;
  styleId?: string;
  decoratorId?: string;
}): string {
  const baseOrigin = (params.origin || BRAND_CONFIG.siteUrl).replace(/\/+$/, "");
  const cleanPath = params.toolPath.startsWith("/")
    ? params.toolPath
    : `/${params.toolPath}`;
  const url = new URL(`${baseOrigin}${cleanPath}`);

  const trimmed = params.inputText.trim().slice(0, MAX_SHARE_URL_TEXT_CHARS);
  if (trimmed.length > 0) {
    url.searchParams.set("text", trimmed);
  }
  if (params.styleId && params.styleId.trim().length > 0) {
    url.searchParams.set("style", params.styleId.trim());
  }
  if (params.decoratorId && params.decoratorId !== "none") {
    url.searchParams.set("decor", params.decoratorId);
  }
  url.hash = "results-anchor";
  return url.toString();
}

export function buildWhatsAppShareUrl(styledText: string): string {
  return `https://wa.me/?text=${encodeURIComponent(styledText)}`;
}

export function buildTwitterShareUrl(styledText: string): string {
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(styledText)}`;
}

export function buildTelegramShareUrl(
  styledText: string,
  pageUrl: string,
): string {
  return `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(styledText)}`;
}

/**
 * Downloads plain UTF-8 text (with BOM for crisp Windows/macOS Unicode display)
 * completely client-side with zero server calls.
 */
export function downloadStylesTextFile(
  filename: string,
  content: string,
): boolean {
  if (
    typeof window === "undefined" ||
    typeof document === "undefined" ||
    !content.trim()
  ) {
    return false;
  }

  try {
    const blob = new Blob([`\uFEFF${content}`], {
      type: "text/plain;charset=utf-8",
    });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    return true;
  } catch {
    return false;
  }
}

