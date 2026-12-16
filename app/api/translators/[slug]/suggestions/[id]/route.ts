import { NextResponse } from "next/server";
import {
  deleteSuggestion, getEditTokenHash, getSuggestion, getTranslator, updateTranslator,
} from "@/lib/translator/db";
import { hashToken, timingSafeEqual, validateTranslatorInput } from "@/lib/translator/server";

export const dynamic = "force-dynamic";

const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "cache-control": "no-store" } });

type Ctx = { params: Promise<{ slug: string; id: string }> };

/** Owner approves (adds to words list) or dismisses a suggestion. */
export async function PUT(request: Request, ctx: Ctx) {
  const { slug, id } = await ctx.params;
  const suggestionId = Number(id);
  const published = await getTranslator(slug);
  if (!published) return json({ error: "Translator not found." }, 404);
  const token = request.headers.get("x-edit-token") ?? "";
  const stored = await getEditTokenHash(slug);
  if (!token || !stored || !timingSafeEqual(await hashToken(token), stored))
    return json({ error: "Invalid edit token." }, 403);
  const suggestion = await getSuggestion(slug, suggestionId);
  if (!suggestion) return json({ error: "Suggestion not found." }, 404);

  let action = "";
  try {
    const body = await request.json() as { action?: unknown };
    action = typeof body.action === "string" ? body.action : "";
  } catch { /* action stays empty */ }
  if (action !== "approve" && action !== "dismiss")
    return json({ error: "Action must be approve or dismiss." }, 400);

  if (action === "approve") {
    const def = published.def;
    const exists = def.words.some(
      ([from]) => from.toLowerCase() === suggestion.fromWord.toLowerCase(),
    );
    if (!exists) {
      const validated = validateTranslatorInput({
        ...def, words: [...def.words, [suggestion.fromWord, suggestion.toWord]],
      });
      if (!validated.ok) return json({ error: validated.error }, 400);
      await updateTranslator(slug, validated.value);
    }
  }
  await deleteSuggestion(slug, suggestionId);
  return json({ action, suggestionId });
}
