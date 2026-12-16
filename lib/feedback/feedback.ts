/**
 * Part B item 4/5 — shared, pure validation for the contact feedback form
 * (POST /api/feedback) and the card "Looks broken on my device" report
 * (POST /api/report-style). No I/O here so it is unit-testable and safe to
 * import from client code; the server-only half lives in ./server.ts.
 */

export const FEEDBACK_TYPES = ["bug", "suggestion", "other"] as const;
export type FeedbackType = (typeof FEEDBACK_TYPES)[number];

export const FEEDBACK_TYPE_LABELS: Record<FeedbackType, string> = {
  bug: "Bug",
  suggestion: "Suggestion",
  other: "Other",
};

/** Hidden anti-spam field name shared by both endpoints. Humans never fill it. */
export const HONEYPOT_FIELD = "website";

export interface FeedbackSubmission {
  /** Optional display name. */
  name: string;
  email: string;
  type: FeedbackType;
  message: string;
  /** Page the visitor was on (auto-filled by the client, hidden field). */
  pageUrl: string;
  /** document.referrer when it differs from the contact page (auto, hidden). */
  referrer: string;
  /** Auto-detected from the user agent by the client (hidden fields). */
  device: string;
  os: string;
  browser: string;
}

export interface StyleReportSubmission {
  styleId: string;
  /** Page the card was on (auto-filled by the client). */
  pageUrl: string;
}

export type ValidationResult<T> =
  | { ok: true; value: T; honeypot: boolean }
  | { ok: false; errors: Record<string, string> };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const STYLE_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,79}$/;

function asRecord(input: unknown): Record<string, unknown> | null {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return null;
  }
  return input as Record<string, unknown>;
}

function cleanString(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  // Strip control characters (keep \n and \t for multi-line messages).
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, maxLength);
}

/** Accept an absolute http(s) URL or a same-site path; anything else is dropped. */
function cleanPageUrl(value: unknown): string {
  const raw = cleanString(value, 500);
  if (!raw) return "";
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  try {
    const url = new URL(raw);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : "";
  } catch {
    return "";
  }
}

function isHoneypotFilled(body: Record<string, unknown>): boolean {
  const value = body[HONEYPOT_FIELD];
  return typeof value === "string" && value.trim().length > 0;
}

export function validateFeedback(input: unknown): ValidationResult<FeedbackSubmission> {
  const body = asRecord(input);
  if (!body) {
    return { ok: false, errors: { form: "Invalid submission." } };
  }

  const errors: Record<string, string> = {};

  const name = cleanString(body.name, 80);
  if (typeof body.name === "string" && body.name.trim().length > 80) {
    errors.name = "Please keep your name under 80 characters.";
  }

  const email = cleanString(body.email, 254).toLowerCase();
  if (!email) {
    errors.email = "Please enter your email so we can reply.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  const typeRaw = cleanString(body.type, 20).toLowerCase();
  const type = (FEEDBACK_TYPES as readonly string[]).includes(typeRaw)
    ? (typeRaw as FeedbackType)
    : null;
  if (!type) {
    errors.type = "Please choose Bug, Suggestion, or Other.";
  }

  const message = cleanString(body.message, 2000);
  if (!message) {
    errors.message = "Please write a short message.";
  } else if (typeof body.message === "string" && body.message.trim().length > 2000) {
    errors.message = "Please keep your message under 2,000 characters.";
  }

  if (Object.keys(errors).length > 0 || !type) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    honeypot: isHoneypotFilled(body),
    value: {
      name,
      email,
      type,
      message,
      pageUrl: cleanPageUrl(body.pageUrl),
      referrer: cleanPageUrl(body.referrer),
      device: cleanString(body.device, 120),
      os: cleanString(body.os, 120),
      browser: cleanString(body.browser, 120),
    },
  };
}

export function validateStyleReport(input: unknown): ValidationResult<StyleReportSubmission> {
  const body = asRecord(input);
  if (!body) {
    return { ok: false, errors: { form: "Invalid submission." } };
  }

  const styleId = cleanString(body.styleId, 80).toLowerCase();
  if (!STYLE_ID_PATTERN.test(styleId)) {
    return { ok: false, errors: { styleId: "Unknown style." } };
  }

  return {
    ok: true,
    honeypot: isHoneypotFilled(body),
    value: {
      styleId,
      pageUrl: cleanPageUrl(body.pageUrl),
    },
  };
}
