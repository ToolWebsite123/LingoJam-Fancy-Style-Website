import type { CopyResult } from "@/types/generator";

/**
 * Copies text to the clipboard using the modern Clipboard API when available,
 * with a safe DOM textarea fallback for older or restricted environments.
 * Never throws unhandled errors.
 */
export async function copyTextToClipboard(text: string): Promise<CopyResult> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return {
      ok: false,
      method: "unsupported",
      errorMessage: "Clipboard is only available in the browser.",
    };
  }

  // Prefer the modern async Clipboard API in secure contexts
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return { ok: true, method: "clipboard-api" };
    } catch {
      // Fall through to legacy textarea selection copy fallback
    }
  }

  // Fallback for restricted contexts or browsers where navigator.clipboard fails
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.setAttribute("aria-hidden", "true");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);

    const previouslyFocused = document.activeElement as HTMLElement | null;
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);

    const copied =
      typeof document.execCommand === "function" &&
      document.execCommand("copy");

    document.body.removeChild(textarea);
    previouslyFocused?.focus?.();

    if (copied) {
      return { ok: true, method: "exec-command-fallback" };
    }
  } catch (error) {
    console.warn("[clipboard] Fallback copy failed:", error);
  }

  return {
    ok: false,
    method: "unsupported",
    errorMessage:
      "Automatic copy is blocked in this browser. Select the text and press Ctrl+C (or Cmd+C) to copy.",
  };
}

export interface PasteResult {
  ok: boolean;
  text?: string;
  errorMessage?: string;
}

/**
 * Safely reads text from the clipboard when permitted by the browser.
 * Returns a helpful plain-English message when clipboard read access is unavailable.
 */
export async function readTextFromClipboard(): Promise<PasteResult> {
  if (
    typeof navigator === "undefined" ||
    !navigator.clipboard ||
    typeof navigator.clipboard.readText !== "function"
  ) {
    return {
      ok: false,
      errorMessage:
        "Clipboard paste button is not supported in this browser. Click inside the box and press Ctrl+V (or Cmd+V).",
    };
  }

  try {
    const text = await navigator.clipboard.readText();
    return { ok: true, text };
  } catch {
    return {
      ok: false,
      errorMessage:
        "Clipboard permission was blocked. Click inside the text box and press Ctrl+V (or Cmd+V) to paste.",
    };
  }
}

