import { MIRROR_STYLES } from "@/lib/mirror/styles";
import { UPSIDE_DOWN_STYLES } from "@/lib/upsidedown/styles";

const upsideIds = UPSIDE_DOWN_STYLES.map((s) => s.id);
const ids = MIRROR_STYLES.map((s) => s.id);

/**
 * 132 styles: 6 categories × 22. Mirror and Backwards already exist
 * from the Upside Down page; Word/Line/Sentence/Decorated are new.
 * Safe only = plain reversed text (renders everywhere).
 */
export const MIRROR_FILTER_GROUPS = [
  { id: "all", label: "All Mirror", styleIds: [] as string[] },
  { id: "mirror", label: "Mirror", styleIds: ["mirror-text", ...upsideIds.slice(21, 42)] },
  { id: "backwards", label: "Backwards", styleIds: ["reversed-text", ...upsideIds.slice(42, 63)] },
  { id: "word", label: "Word", styleIds: ids.slice(0, 22) },
  { id: "line", label: "Line", styleIds: ids.slice(22, 44) },
  { id: "sentence", label: "Sentence", styleIds: ids.slice(44, 66) },
  { id: "decorated", label: "Decorated", styleIds: ids.slice(66, 88) },
  {
    id: "safe",
    label: "Safe only ✓",
    styleIds: [
      "reversed-text",
      "backwards-each-word",
      "backwards-word-order",
      "backwards-caps",
      "backwards-lower",
      "backwards-spaced",
      "backwards-words-comma",
      "backwards-words-numbered",
      "backwards-words-title",
      "backwards-lines-numbered",
      "backwards-sentence-order",
      "backwards-sentence-words",
    ],
  },
] as const;

export const MIRROR_STYLE_IDS: readonly string[] = MIRROR_FILTER_GROUPS.filter(
  (g) => g.id !== "all" && g.id !== "safe",
).flatMap((g) => [...g.styleIds]);
