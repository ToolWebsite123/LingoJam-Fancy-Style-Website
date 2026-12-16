import { NextResponse } from "next/server";
import {
  checkRateLimit, createSuggestion, getEditTokenHash, getTranslator, listSuggestions,
} from "@/lib/translator/db";
import { hashToken, timingSafeEqual, validateSuggestionInput } from "@/lib/translator/server";

export const dynamic = "force-dynamic";

const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "cache-control": "no-store" } });

type Ctx = { params: Promise<{ slug: string }> };
const clientIp = (request: Request) =>
  request.headers.get("cf-connecting-ip")
  ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

/** Visitor submits a word suggestion for a published translator. */
export async function POST(request: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const published = await getTranslator(slug);
  if (!published || published.def.isPrivate)
    return json({ error: "Translator not found." }, 404);
  const text = await request.text();
  if (new TextEncoder().encode(text).length > 4096)
    return json({ error: "Payload too large." }, 413);
  let body: unknown;
  try { body = JSON.parse(text); } catch { return json({ error: "Invalid JSON." }, 400); }
  const validated = validateSuggestionInput(body);
  if (!validated.ok) return json({ error: validated.error }, 400);
  if (!(await checkRateLimit(clientIp(request), "suggest", 10)))
    return json({ error: "Too many suggestions from this connection. Try again in an hour." }, 429);
  const { fromWord, toWord, note } = validated.value;
  const suggestion = await createSuggestion(slug, fromWord, toWord, note);
  return json({ suggestion }, 201);
}

/** Owner lists suggestions (secret edit token required). */
export async function GET(request: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  if (!(await getTranslator(slug))) return json({ error: "Translator not found." }, 404);
  const token = request.headers.get("x-edit-token") ?? "";
  const stored = await getEditTokenHash(slug);
  if (!token || !stored || !timingSafeEqual(await hashToken(token), stored))
    return json({ error: "Invalid edit token." }, 403);
  return json({ suggestions: await listSuggestions(slug) });
}
