import { UPSIDE_DOWN_STYLES } from "@/lib/upsidedown/styles";

const ids = UPSIDE_DOWN_STYLES.map((s) => s.id);

/** 132 styles: 6 categories × 22 (existing upside-down/mirror-text/
 *  reversed-text lead their categories). */
export const UPSIDE_DOWN_FILTER_GROUPS = [
  { id: "all", label: "All Flip", styleIds: [] as string[] },
  {
    id: "true-flip",
    label: "True Flip",
    styleIds: ["upside-down", ...ids.slice(0, 21)],
  },
  {
    id: "mirror",
    label: "Mirror",
    styleIds: ["mirror-text", ...ids.slice(21, 42)],
  },
  {
    id: "backwards",
    label: "Backwards",
    styleIds: ["reversed-text", ...ids.slice(42, 63)],
  },
  { id: "decorated", label: "Decorated", styleIds: ids.slice(63, 85) },
  { id: "framed", label: "Framed", styleIds: ids.slice(85, 107) },
  { id: "fancy-flip", label: "Fancy Flip", styleIds: ids.slice(107, 129) },
  {
    id: "safe",
    label: "Safe only ✓",
    styleIds: [
      "flip-safe",
      "flip-in-place-safe",
      "flip-each-word-safe",
      "flip-caps-safe",
      "flip-lower-safe",
      "flip-spaced-safe",
      "reversed-text",
      "backwards-each-word",
      "backwards-word-order",
      "backwards-caps",
      "backwards-lower",
      "backwards-spaced",
    ],
  },
] as const;

export const UPSIDE_DOWN_STYLE_IDS: readonly string[] =
  UPSIDE_DOWN_FILTER_GROUPS.filter(
    (g) => g.id !== "all" && g.id !== "safe",
  ).flatMap((g) => [...g.styleIds]);
