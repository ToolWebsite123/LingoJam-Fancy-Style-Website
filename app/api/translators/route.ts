import { NextResponse } from "next/server";
import { checkRateLimit, createTranslator, listPublicTranslatorsPage } from "@/lib/translator/db";
import {
  MAX_PAYLOAD_BYTES, generateEditToken, hashToken, validateTranslatorInput,
} from "@/lib/translator/server";

export const dynamic = "force-dynamic";

const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "cache-control": "no-store" } });

export async function GET(request: Request) {
  const url = new URL(request.url);
  const search = url.searchParams.get("search") ?? "";
  const limit = Number(url.searchParams.get("limit") ?? 50) || 50;
  const offset = Number(url.searchParams.get("offset") ?? 0) || 0;
  const sort = url.searchParams.get("sort") === "popular" ? "popular" : "recent";
  const { items, total } = await listPublicTranslatorsPage(search, limit, { sort, offset });
  return json({ translators: items, total, hasMore: offset + items.length < total });
}

export async function POST(request: Request) {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_PAYLOAD_BYTES)
    return json({ error: "Payload too large (max 200KB)." }, 413);
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_PAYLOAD_BYTES)
    return json({ error: "Payload too large (max 200KB)." }, 413);

  let body: unknown;
  try { body = JSON.parse(text); } catch { return json({ error: "Invalid JSON." }, 400); }

  const validated = validateTranslatorInput(body);
  if (!validated.ok) return json({ error: validated.error }, 400);

  const ip = request.headers.get("cf-connecting-ip")
    ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!(await checkRateLimit(ip)))
    return json({ error: "Too many translators created from this connection. Try again in an hour." }, 429);

  const editToken = generateEditToken();
  const published = await createTranslator(validated.value, await hashToken(editToken));
  return json({
    slug: published.slug,
    url: `/t/${published.slug}`,
    editToken,
    editUrl: `/create-translator?slug=${published.slug}&edit=${editToken}`,
  }, 201);
}
