/**
 * Part B items 4/5 — server-only handling for POST /api/feedback and
 * POST /api/report-style. Never import this from client components: it reads
 * server environment variables (webhook / email credentials).
 *
 * Delivery, honestly:
 * - If FEEDBACK_WEBHOOK_URL is configured, the submission is POSTed there
 *   (optional FEEDBACK_WEBHOOK_TOKEN sent as a Bearer token).
 * - Else if RESEND_API_KEY + FEEDBACK_EMAIL_FROM + FEEDBACK_EMAIL_TO are
 *   configured, it is emailed via the Resend API.
 * - Else (or if forwarding fails) the submission is accepted and written as
 *   one structured JSON line to the server log, and the response says
 *   delivery: "logged" — the UI must not claim an email was sent. Configure
 *   one of the above before relying on these endpoints in production;
 *   server logs are the only record until then.
 *
 * Rate limiting is in-memory per server isolate: on serverless/Workers each
 * isolate has its own counter and counters reset on cold start, so this is
 * abuse damping, not a hard global limit. A durable limiter (e.g. a KV/D1
 * or platform rate-limit binding) would be needed for a strict guarantee.
 */
import {
  validateFeedback,
  validateStyleReport,
  FEEDBACK_TYPE_LABELS,
  type FeedbackSubmission,
  type StyleReportSubmission,
} from "./feedback";

export type SubmissionKind = "feedback" | "style-report";

export interface FeedbackEnv {
  FEEDBACK_WEBHOOK_URL?: string;
  FEEDBACK_WEBHOOK_TOKEN?: string;
  RESEND_API_KEY?: string;
  FEEDBACK_EMAIL_FROM?: string;
  FEEDBACK_EMAIL_TO?: string;
}

export interface HandlerDeps {
  env?: FeedbackEnv;
  fetchFn?: typeof fetch;
  log?: (line: string) => void;
  now?: () => number;
  limiter?: RateLimiter;
}

const MAX_BODY_BYTES = 16_384;
const FORWARD_TIMEOUT_MS = 5_000;

/* ------------------------------------------------------------------ */
/* Rate limiting (in-memory; see serverless caveat in the file header) */
/* ------------------------------------------------------------------ */

export interface RateLimiter {
  check(key: string, nowMs: number): { allowed: boolean; retryAfterSeconds: number };
}

export function createRateLimiter(limit: number, windowMs: number): RateLimiter {
  const hits = new Map<string, number[]>();
  return {
    check(key, nowMs) {
      const cutoff = nowMs - windowMs;
      const recent = (hits.get(key) ?? []).filter((t) => t > cutoff);
      if (recent.length >= limit) {
        const oldest = recent[0] ?? nowMs;
        hits.set(key, recent);
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - nowMs) / 1000)),
        };
      }
      recent.push(nowMs);
      hits.set(key, recent);
      // Bound memory: drop the oldest keys if the map grows unchecked.
      if (hits.size > 5_000) {
        for (const staleKey of hits.keys()) {
          if (hits.size <= 5_000) break;
          if (staleKey !== key) hits.delete(staleKey);
        }
      }
      return { allowed: true, retryAfterSeconds: 0 };
    },
  };
}

/** Shared across both endpoints (separate buckets per kind + IP). */
const sharedLimiter = createRateLimiter(5, 10 * 60 * 1000);
const RATE_LIMITS: Record<SubmissionKind, number> = {
  feedback: 5,
  "style-report": 20,
};
// One limiter instance per kind so each gets its own allowance.
const limiters: Record<SubmissionKind, RateLimiter> = {
  feedback: sharedLimiter,
  "style-report": createRateLimiter(RATE_LIMITS["style-report"], 10 * 60 * 1000),
};

function clientIp(request: Request): string {
  // Behind Cloudflare, cf-connecting-ip is set by the platform and cannot be
  // spoofed by the visitor; the forwarding headers are only a local-dev
  // fallback and are not trusted for anything beyond rate-limit bucketing.
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

/* ------------------------------------------------------------------ */
/* Forwarding (webhook first, then Resend email; never fakes success)  */
/* ------------------------------------------------------------------ */

type ForwardResult = "forwarded" | "logged";

function validWebhookUrl(raw: string | undefined): string | null {
  const value = raw?.trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    const isLocalhost = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (url.protocol === "https:" || (url.protocol === "http:" && isLocalhost)) {
      return url.toString();
    }
  } catch {
    // Fall through: a malformed URL counts as "not configured".
  }
  return null;
}

function submissionEmailText(
  kind: SubmissionKind,
  data: FeedbackSubmission | StyleReportSubmission,
  userAgent: string,
): { subject: string; text: string } {
  if (kind === "feedback") {
    const f = data as FeedbackSubmission;
    return {
      subject: `[${FEEDBACK_TYPE_LABELS[f.type]}] Website feedback`,
      text: [
        `Type: ${FEEDBACK_TYPE_LABELS[f.type]}`,
        `Name: ${f.name || "(not given)"}`,
        `Email: ${f.email}`,
        "",
        f.message,
        "",
        `Page: ${f.pageUrl || "(unknown)"}`,
        `Referrer: ${f.referrer || "(none)"}`,
        `Device: ${f.device || "?"} / ${f.os || "?"} / ${f.browser || "?"}`,
        `User-Agent: ${userAgent}`,
      ].join("\n"),
    };
  }
  const r = data as StyleReportSubmission;
  return {
    subject: `[Style report] "${r.styleId}" looks broken`,
    text: [
      `Style ID: ${r.styleId}`,
      `Page: ${r.pageUrl || "(unknown)"}`,
      `User-Agent: ${userAgent}`,
    ].join("\n"),
  };
}

async function forwardSubmission(
  kind: SubmissionKind,
  data: FeedbackSubmission | StyleReportSubmission,
  userAgent: string,
  submittedAt: string,
  deps: Required<Pick<HandlerDeps, "env" | "fetchFn">>,
): Promise<ForwardResult> {
  const { env, fetchFn } = deps;
  const signal =
    typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
      ? AbortSignal.timeout(FORWARD_TIMEOUT_MS)
      : undefined;

  const webhookUrl = validWebhookUrl(env.FEEDBACK_WEBHOOK_URL);
  if (webhookUrl) {
    try {
      const token = env.FEEDBACK_WEBHOOK_TOKEN?.trim();
      const response = await fetchFn(webhookUrl, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ kind, submittedAt, userAgent, data }),
        signal,
      });
      if (response.ok) return "forwarded";
    } catch {
      // Fall through to log-only delivery; the submission is still recorded.
    }
    return "logged";
  }

  const resendKey = env.RESEND_API_KEY?.trim();
  const emailFrom = env.FEEDBACK_EMAIL_FROM?.trim();
  const emailTo = env.FEEDBACK_EMAIL_TO?.trim();
  if (resendKey && emailFrom && emailTo) {
    try {
      const { subject, text } = submissionEmailText(kind, data, userAgent);
      const response = await fetchFn("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: emailFrom,
          to: [emailTo],
          subject,
          text,
          ...(kind === "feedback"
            ? { reply_to: (data as FeedbackSubmission).email }
            : {}),
        }),
        signal,
      });
      if (response.ok) return "forwarded";
    } catch {
      // Fall through to log-only delivery.
    }
    return "logged";
  }

  return "logged";
}

/** True when a webhook or email destination is configured (for reporting/tests). */
export function isForwardingConfigured(env: FeedbackEnv): boolean {
  if (validWebhookUrl(env.FEEDBACK_WEBHOOK_URL)) return true;
  return Boolean(
    env.RESEND_API_KEY?.trim() &&
      env.FEEDBACK_EMAIL_FROM?.trim() &&
      env.FEEDBACK_EMAIL_TO?.trim(),
  );
}

/* ------------------------------------------------------------------ */
/* Request handling                                                    */
/* ------------------------------------------------------------------ */

function jsonResponse(body: unknown, status: number, extraHeaders?: HeadersInit): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
      ...extraHeaders,
    },
  });
}

export async function handleSubmission(
  kind: SubmissionKind,
  request: Request,
  deps: HandlerDeps = {},
): Promise<Response> {
  const env = deps.env ?? (process.env as FeedbackEnv);
  const fetchFn = deps.fetchFn ?? fetch;
  const log = deps.log ?? ((line: string) => console.info(line));
  const now = deps.now ?? Date.now;
  const limiter = deps.limiter ?? limiters[kind];

  const contentType = request.headers.get("content-type") ?? "";
  if (contentType && !contentType.includes("application/json")) {
    return jsonResponse({ ok: false, error: "Expected a JSON submission." }, 415);
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: "Submission is too large." }, 413);
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return jsonResponse({ ok: false, error: "Could not read the submission." }, 400);
  }
  if (rawBody.length > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: "Submission is too large." }, 413);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ ok: false, error: "Invalid submission." }, 400);
  }

  const validation =
    kind === "feedback" ? validateFeedback(parsed) : validateStyleReport(parsed);
  if (!validation.ok) {
    return jsonResponse(
      { ok: false, error: "Please check the highlighted fields.", errors: validation.errors },
      400,
    );
  }

  // Honeypot filled = bot. Answer like a success so it learns nothing, but
  // record and forward nothing.
  if (validation.honeypot) {
    return jsonResponse({ ok: true, delivery: "logged" }, 202);
  }

  const rate = limiter.check(`${kind}:${clientIp(request)}`, now());
  if (!rate.allowed) {
    return jsonResponse(
      {
        ok: false,
        error: "Too many submissions in a short time. Please wait a few minutes and try again.",
      },
      429,
      { "retry-after": String(rate.retryAfterSeconds) },
    );
  }

  const userAgent = (request.headers.get("user-agent") ?? "").slice(0, 512);
  const submittedAt = new Date(now()).toISOString();
  const data = validation.value;

  const delivery = await forwardSubmission(kind, data, userAgent, submittedAt, {
    env,
    fetchFn,
  });

  // Structured server-side record. This is the ONLY stored copy when no
  // webhook/email is configured (delivery: "logged"), so it carries the full
  // submission; it never contains env values or credentials.
  log(
    JSON.stringify({
      event: kind === "feedback" ? "feedback_received" : "style_report_received",
      delivery,
      forwardingConfigured: isForwardingConfigured(env),
      submittedAt,
      userAgent,
      data,
    }),
  );

  return jsonResponse({ ok: true, delivery }, 202);
}
