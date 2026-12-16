/**
 * Cloudflare Turnstile verification for translator publishing.
 *
 * Configured only when TURNSTILE_SECRET_KEY is present (Cloudflare Worker
 * env binding/secret, or process.env locally). When not configured,
 * verification is a no-op ({ ok: true, configured: false }) so publishing
 * keeps working until Max adds the keys. When configured, a missing or
 * invalid token fails closed.
 */

async function cloudflareEnv(): Promise<Record<string, unknown>> {
  try {
    const mod = (await import(/* webpackIgnore: true */ "cloudflare:workers")) as {
      env?: Record<string, unknown>;
    };
    return mod.env ?? {};
  } catch {
    return {};
  }
}

function processEnv(name: string): string | undefined {
  try {
    return typeof process !== "undefined" ? process.env?.[name] : undefined;
  } catch {
    return undefined;
  }
}

export async function getTurnstileSecret(): Promise<string | null> {
  const env = await cloudflareEnv();
  const fromCf = env.TURNSTILE_SECRET_KEY;
  if (typeof fromCf === "string" && fromCf.trim()) return fromCf.trim();
  const fromProcess = processEnv("TURNSTILE_SECRET_KEY");
  return fromProcess?.trim() ? fromProcess.trim() : null;
}

export async function isTurnstileConfigured(): Promise<boolean> {
  return (await getTurnstileSecret()) !== null;
}

/** Public site key for the frontend widget, if configured. */
export async function getTurnstileSiteKey(): Promise<string | null> {
  const env = await cloudflareEnv();
  for (const key of ["TURNSTILE_SITE_KEY", "NEXT_PUBLIC_TURNSTILE_SITE_KEY"]) {
    const v = env[key];
    if (typeof v === "string" && v.trim()) return v.trim();
    const p = processEnv(key);
    if (p?.trim()) return p.trim();
  }
  return null;
}

export interface TurnstileResult {
  ok: boolean;
  configured: boolean;
  error?: string;
}

export async function verifyTurnstile(
  token: string | null | undefined,
  ip?: string,
): Promise<TurnstileResult> {
  const secret = await getTurnstileSecret();
  if (!secret) return { ok: true, configured: false };
  if (!token || !token.trim())
    return { ok: false, configured: true, error: "Please complete the spam check." };
  try {
    const form = new URLSearchParams();
    form.set("secret", secret);
    form.set("response", token.trim());
    if (ip && ip !== "unknown") form.set("remoteip", ip);
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: form,
        signal: typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
          ? AbortSignal.timeout(5000)
          : undefined,
      },
    );
    const data = (await res.json().catch(() => null)) as { success?: boolean } | null;
    if (data?.success === true) return { ok: true, configured: true };
    return { ok: false, configured: true, error: "Spam check failed. Please try again." };
  } catch {
    return { ok: false, configured: true, error: "Spam check failed. Please try again." };
  }
}
