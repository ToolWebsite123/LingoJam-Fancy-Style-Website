import { NextResponse } from "next/server";
import { getTranslator, recordView } from "@/lib/translator/db";

export const dynamic = "force-dynamic";

const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "cache-control": "no-store" } });

type Ctx = { params: Promise<{ slug: string }> };
const clientIp = (request: Request) =>
  request.headers.get("cf-connecting-ip")
  ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

/**
 * Count one view for a published translator. Bots and prefetch/prerender
 * requests are ignored; the same visitor (IP + user agent) counts at most
 * once per 24 hours. Returns { counted, views }.
 */
export async function POST(request: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const published = await getTranslator(slug);
  if (!published) return json({ error: "Translator not found." }, 404);
  if (published.def.isPrivate)
    return json({ counted: false, views: published.views });
  const body = (await request.json().catch(() => ({}))) as { visitorId?: unknown };
  const result = await recordView(
    slug,
    clientIp(request),
    request.headers.get("user-agent"),
    { headers: request.headers, visitorId: typeof body.visitorId === "string" ? body.visitorId : undefined },
  );
  return json(result);
}
