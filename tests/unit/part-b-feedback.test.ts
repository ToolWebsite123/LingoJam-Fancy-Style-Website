import { describe, expect, it, vi } from "vitest";
import { parseUserAgent } from "@/lib/feedback/device";
import { validateFeedback, validateStyleReport } from "@/lib/feedback/feedback";
import {
  createRateLimiter,
  handleSubmission,
  isForwardingConfigured,
} from "@/lib/feedback/server";

const validFeedback = {
  name: "Ali",
  email: "Ali@Example.com",
  type: "bug",
  message: "The bold style shows boxes on my phone.",
  pageUrl: "https://lingojam.online/contact",
  referrer: "https://lingojam.online/fancy-text-generator",
  device: "Mobile",
  os: "Android",
  browser: "Chrome",
  website: "",
};

function jsonRequest(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request("http://127.0.0.1/api/feedback", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "user-agent": "TestAgent/1.0 (Android)",
      "cf-connecting-ip": "203.0.113.7",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("Part B feedback validation", () => {
  it("accepts a valid submission, name optional, email normalised", () => {
    const result = validateFeedback({ ...validFeedback, name: "" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.email).toBe("ali@example.com");
      expect(result.value.type).toBe("bug");
      expect(result.honeypot).toBe(false);
    }
  });

  it("rejects bad email, unknown type, and empty/overlong message", () => {
    const result = validateFeedback({
      ...validFeedback,
      email: "not-an-email",
      type: "spam",
      message: "   ",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(Object.keys(result.errors).sort()).toEqual(["email", "message", "type"]);
    }
    const long = validateFeedback({ ...validFeedback, message: "x".repeat(2001) });
    expect(long.ok).toBe(false);
  });

  it("drops unsafe page URLs and flags a filled honeypot", () => {
    const result = validateFeedback({
      ...validFeedback,
      pageUrl: "javascript:alert(1)",
      website: "https://spam.example",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.pageUrl).toBe("");
      expect(result.honeypot).toBe(true);
    }
  });

  it("validates style reports by style id shape", () => {
    expect(validateStyleReport({ styleId: "bold-script" }).ok).toBe(true);
    expect(validateStyleReport({ styleId: "../etc/passwd" }).ok).toBe(false);
    expect(validateStyleReport({}).ok).toBe(false);
  });

  it("summarises device / OS / browser from the user agent", () => {
    expect(
      parseUserAgent(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
      ),
    ).toEqual({ device: "Mobile", os: "iOS", browser: "Safari" });
    expect(
      parseUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36 Edg/126.0",
      ),
    ).toEqual({ device: "Desktop", os: "Windows", browser: "Edge" });
  });
});

describe("Part B feedback endpoint delivery", () => {
  it("without webhook/email config: accepts, logs structured, never claims forwarded", async () => {
    const lines: string[] = [];
    const fetchFn = vi.fn(async () => new Response("ok"));
    const response = await handleSubmission("feedback", jsonRequest(validFeedback), {
      env: {},
      fetchFn: fetchFn as unknown as typeof fetch,
      log: (line) => lines.push(line),
      limiter: createRateLimiter(5, 60_000),
    });
    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({ ok: true, delivery: "logged" });
    expect(fetchFn).not.toHaveBeenCalled();
    expect(lines).toHaveLength(1);
    const logged = JSON.parse(lines[0] ?? "{}") as Record<string, unknown>;
    expect(logged.event).toBe("feedback_received");
    expect(logged.delivery).toBe("logged");
    expect(logged.forwardingConfigured).toBe(false);
    expect((logged.data as { email: string }).email).toBe("ali@example.com");
  });

  it("with a webhook configured: forwards JSON with bearer token, secrets stay server-side", async () => {
    const lines: string[] = [];
    const fetchFn = vi.fn(async () => new Response("ok", { status: 200 }));
    const response = await handleSubmission("feedback", jsonRequest(validFeedback), {
      env: {
        FEEDBACK_WEBHOOK_URL: "https://hooks.example.test/feedback",
        FEEDBACK_WEBHOOK_TOKEN: "test-token-not-a-real-secret",
      },
      fetchFn: fetchFn as unknown as typeof fetch,
      log: (line) => lines.push(line),
      limiter: createRateLimiter(5, 60_000),
    });
    expect(response.status).toBe(202);
    const body = await response.text();
    expect(JSON.parse(body)).toEqual({ ok: true, delivery: "forwarded" });
    expect(body).not.toContain("test-token-not-a-real-secret");
    expect(lines.join(" ")).not.toContain("test-token-not-a-real-secret");
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://hooks.example.test/feedback");
    expect((init.headers as Record<string, string>).authorization).toBe(
      "Bearer test-token-not-a-real-secret",
    );
    expect(JSON.parse(init.body as string).data.message).toContain("boxes");
  });

  it("webhook failure falls back to logged delivery instead of losing the submission", async () => {
    const lines: string[] = [];
    const fetchFn = vi.fn(async () => new Response("no", { status: 500 }));
    const response = await handleSubmission("feedback", jsonRequest(validFeedback), {
      env: { FEEDBACK_WEBHOOK_URL: "https://hooks.example.test/feedback" },
      fetchFn: fetchFn as unknown as typeof fetch,
      log: (line) => lines.push(line),
      limiter: createRateLimiter(5, 60_000),
    });
    expect(await response.json()).toEqual({ ok: true, delivery: "logged" });
    expect(lines).toHaveLength(1);
  });

  it("with Resend email configured: sends an email with reply-to", async () => {
    const fetchFn = vi.fn(async () => new Response("{}", { status: 200 }));
    const response = await handleSubmission("feedback", jsonRequest(validFeedback), {
      env: {
        RESEND_API_KEY: "test-key-not-a-real-secret",
        FEEDBACK_EMAIL_FROM: "Feedback <feedback@example.test>",
        FEEDBACK_EMAIL_TO: "owner@example.test",
      },
      fetchFn: fetchFn as unknown as typeof fetch,
      log: () => undefined,
      limiter: createRateLimiter(5, 60_000),
    });
    expect(await response.json()).toEqual({ ok: true, delivery: "forwarded" });
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    const sent = JSON.parse(init.body as string) as Record<string, unknown>;
    expect(sent.to).toEqual(["owner@example.test"]);
    expect(sent.reply_to).toBe("ali@example.com");
  });

  it("honeypot submissions are dropped silently (no log, no forward)", async () => {
    const lines: string[] = [];
    const fetchFn = vi.fn(async () => new Response("ok"));
    const response = await handleSubmission(
      "feedback",
      jsonRequest({ ...validFeedback, website: "spam" }),
      {
        env: { FEEDBACK_WEBHOOK_URL: "https://hooks.example.test/feedback" },
        fetchFn: fetchFn as unknown as typeof fetch,
        log: (line) => lines.push(line),
        limiter: createRateLimiter(5, 60_000),
      },
    );
    expect(response.status).toBe(202);
    expect(fetchFn).not.toHaveBeenCalled();
    expect(lines).toHaveLength(0);
  });

  it("rejects invalid JSON, invalid fields, and oversized bodies", async () => {
    const deps = {
      env: {},
      log: () => undefined,
      limiter: createRateLimiter(50, 60_000),
    };
    expect((await handleSubmission("feedback", jsonRequest("{nope"), deps)).status).toBe(400);
    const invalid = await handleSubmission(
      "feedback",
      jsonRequest({ ...validFeedback, email: "bad" }),
      deps,
    );
    expect(invalid.status).toBe(400);
    expect((await invalid.json()).errors.email).toBeTruthy();
    const huge = await handleSubmission(
      "feedback",
      jsonRequest({ ...validFeedback, message: "x".repeat(20_000) }),
      deps,
    );
    expect(huge.status).toBe(413);
  });

  it("rate limits repeated submissions per IP with Retry-After", async () => {
    const limiter = createRateLimiter(2, 60_000);
    const deps = { env: {}, log: () => undefined, limiter, now: () => 1_000_000 };
    expect((await handleSubmission("feedback", jsonRequest(validFeedback), deps)).status).toBe(202);
    expect((await handleSubmission("feedback", jsonRequest(validFeedback), deps)).status).toBe(202);
    const third = await handleSubmission("feedback", jsonRequest(validFeedback), deps);
    expect(third.status).toBe(429);
    expect(Number(third.headers.get("retry-after"))).toBeGreaterThan(0);
  });

  it("style report records style id + user agent", async () => {
    const lines: string[] = [];
    const response = await handleSubmission(
      "style-report",
      jsonRequest({ styleId: "bold", pageUrl: "https://lingojam.online/fancy-text-generator", website: "" }),
      {
        env: {},
        log: (line) => lines.push(line),
        limiter: createRateLimiter(20, 60_000),
      },
    );
    expect(response.status).toBe(202);
    const logged = JSON.parse(lines[0] ?? "{}") as Record<string, unknown>;
    expect(logged.event).toBe("style_report_received");
    expect(logged.userAgent).toContain("TestAgent");
    expect((logged.data as { styleId: string }).styleId).toBe("bold");
  });

  it("isForwardingConfigured reflects webhook / email config", () => {
    expect(isForwardingConfigured({})).toBe(false);
    expect(isForwardingConfigured({ FEEDBACK_WEBHOOK_URL: "not a url" })).toBe(false);
    expect(
      isForwardingConfigured({ FEEDBACK_WEBHOOK_URL: "https://hooks.example.test/x" }),
    ).toBe(true);
    expect(isForwardingConfigured({ RESEND_API_KEY: "k" })).toBe(false);
  });
});
