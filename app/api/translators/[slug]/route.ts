import { NextResponse } from "next/server";
import {
  checkRateLimit, deleteTranslator, getEditTokenHash, getTranslator, updateTranslator,
} from "@/lib/translator/db";
import {
  MAX_PAYLOAD_BYTES, hashToken, timingSafeEqual, validateTranslatorInput,
} from "@/lib/translator/server";

export const dynamic = "force-dynamic";

const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "cache-control": "no-store" } });

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const published = await getTranslator(slug);
  if (!published) return json({ error: "Translator not found." }, 404);
  const ruleCount = ["words","phrases","prefixes","suffixes","infix","regex"]
    .reduce((n, k) => n + ((published.def as unknown as Record<string, unknown[]>)[k]?.length ?? 0), 0);
  return json({
    slug: published.slug, views: published.views, isOfficial: published.isOfficial,
    createdAt: published.createdAt, updatedAt: published.updatedAt, ruleCount,
    translator: published.def,
  });
}

async function authorize(request: Request, slug: string, bodyToken?: unknown) {
  const token = request.headers.get("x-edit-token")
    ?? (typeof bodyToken === "string" ? bodyToken : "");
  if (!token) return false;
  const stored = await getEditTokenHash(slug);
  if (!stored) return false;
  return timingSafeEqual(await hashToken(token), stored);
}

const clientIp = (request: Request) =>
  request.headers.get("cf-connecting-ip")
  ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

export async function PUT(request: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_PAYLOAD_BYTES)
    return json({ error: "Payload too large (max 200KB)." }, 413);
  let body: Record<string, unknown>;
  try { body = JSON.parse(text) as Record<string, unknown>; }
  catch { return json({ error: "Invalid JSON." }, 400); }

  if (!(await getTranslator(slug))) return json({ error: "Translator not found." }, 404);
  if (!(await authorize(request, slug, body.editToken)))
    return json({ error: "Invalid edit token." }, 403);
  // validateTranslatorInput strips links and rejects profanity on edit too.
  // Turnstile is intentionally skipped for edits: the request is already
  // authenticated by the secret edit token, and requiring a widget token
  // here would break the existing edit flow.
  const validated = validateTranslatorInput(body);
  if (!validated.ok) return json({ error: validated.error }, 400);
  if (!(await checkRateLimit(clientIp(request))))
    return json({ error: "Too many edits from this connection. Try again in an hour." }, 429);

  const updated = await updateTranslator(slug, validated.value);
  return json({ slug, url: `/t/${slug}`, translator: updated?.def });
}

export async function DELETE(request: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const url = new URL(request.url);
  if (!(await getTranslator(slug))) return json({ error: "Translator not found." }, 404);
  if (!(await authorize(request, slug, url.searchParams.get("editToken") ?? undefined)))
    return json({ error: "Invalid edit token." }, 403);
  await deleteTranslator(slug);
  return json({ deleted: slug });
}
