/**
 * PRD v1.3 Section 15 — Privacy-Safe Analytics Event Dispatcher.
 *
 * Rules strictly enforced:
 * - Only approved explicit interaction events are tracked (never per-keystroke).
 * - NEVER accepts or transmits user-entered text or generated Unicode output.
 * - Fails silently when GA4 / window.gtag is unavailable or blocked by consent/ad-blockers.
 */

export type AnalyticsEventName =
  | "generate_clicked"
  | "style_copied"
  | "copy_all_used"
  | "category_selected"
  | "tool_opened"
  | "favorite_added";

export type SafeAnalyticsValue = string | number | boolean;
export type AnalyticsEventParams = Record<string, SafeAnalyticsValue>;

const FORBIDDEN_PARAM_KEYS = new Set([
  "text",
  "input",
  "input_text",
  "output",
  "generated_text",
  "value",
  "query",
  "content",
  "message",
]);

declare global {
  interface Window {
    gtag?: (
      command: "event",
      eventName: AnalyticsEventName,
      params?: AnalyticsEventParams,
    ) => void;
  }
}

/**
 * Buckets input length into coarse ranges so analytics never receives even
 * exact sensitive text lengths or user strings.
 */
export function getInputLengthBucket(charCount: number): "short" | "medium" | "long" {
  if (charCount <= 30) {
    return "short";
  }
  if (charCount <= 150) {
    return "medium";
  }
  return "long";
}

/**
 * Strips any parameter key that could inadvertently carry user text.
 */
export function sanitizeAnalyticsParams(
  params?: AnalyticsEventParams,
): AnalyticsEventParams {
  if (!params) {
    return {};
  }

  const sanitized: AnalyticsEventParams = {};
  for (const [key, val] of Object.entries(params)) {
    if (FORBIDDEN_PARAM_KEYS.has(key.toLowerCase())) {
      continue;
    }
    sanitized[key] = val;
  }
  return sanitized;
}

/**
 * Dispatches an approved analytics event safely when GA4 is active and permitted.
 * Never throws or blocks the generator if analytics is absent or blocked.
 */
export function trackAnalyticsEvent(
  eventName: AnalyticsEventName,
  params?: AnalyticsEventParams,
): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const safeParams = sanitizeAnalyticsParams(params);

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, safeParams);
      return true;
    }
  } catch {
    // Analytics failure must never impact generator reliability
  }

  return false;
}

