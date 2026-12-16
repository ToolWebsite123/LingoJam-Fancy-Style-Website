import { NextResponse } from "next/server";
import { checkRateLimit, createReport, getTranslator } from "@/lib/translator/db";
import { validateReportInput } from "@/lib/translator/server";

export const dynamic = "force-dynamic";

const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "cache-control": "no-store" } });

type Ctx = { params: Promise<{ slug: string }> };
const clientIp = (request: Request) =>
  request.headers.get("cf-connecting-ip")
  ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

/** Visitor reports a published translator (spam / offensive / broken / …). */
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
  const validated = validateReportInput(body); // includes honeypot check
  if (!validated.ok) return json({ error: validated.error }, 400);
  if (!(await checkRateLimit(clientIp(request), "report", 10)))
    return json({ error: "Too many reports from this connection. Try again in an hour." }, 429);
  const { reason, note } = validated.value;
  const report = await createReport(slug, reason, note);
  return json({ ok: true, report }, 201);
}
