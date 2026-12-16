/**
 * Pluralization + indefinite-article helpers so counts never render as
 * "1 views" / "1 rules" and dynamic nouns get the right "a"/"an".
 */

/** "1 view" / "2 views" / "0 views" (count formatted with separators). */
export function pluralize(
  count: number,
  singular: string,
  plural: string = `${singular}s`,
): string {
  const n = Math.trunc(count);
  return `${n.toLocaleString("en-US")} ${n === 1 ? singular : plural}`;
}

export const viewsLabel = (count: number): string => pluralize(count, "view");
export const rulesLabel = (count: number): string => pluralize(count, "rule");
export const likesLabel = (count: number): string => pluralize(count, "like");
export const commentsLabel = (count: number): string => pluralize(count, "comment");
export const toolsLabel = (count: number): string => pluralize(count, "tool");

/**
 * Indefinite article for a word/phrase: "an" before vowel sounds.
 * Handles common exceptions (a university, an hour, an honest…, a one…).
 */
export function articleFor(word: string): "a" | "an" {
  const w = word.trim().toLowerCase();
  if (!w) return "a";
  // Silent-h words take "an".
  if (/^(hour|honest|honour|honor|heir)/.test(w)) return "an";
  // Consonant-sound starts despite a vowel letter take "a".
  if (/^(uni|use|user|euro|one|once|ufo)/.test(w)) return "a";
  return /^[aeiou]/.test(w) ? "an" : "a";
}

/** "a translator" / "an English → Pirate pair" (article matches first word). */
export function withArticle(phrase: string): string {
  const trimmed = phrase.trim();
  return trimmed ? `${articleFor(trimmed)} ${trimmed}` : trimmed;
}
