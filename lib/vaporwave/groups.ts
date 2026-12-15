import { VAPORWAVE_STYLES } from "@/lib/vaporwave/styles";

const ids = VAPORWAVE_STYLES.map((s) => s.id);

/**
 * 132 styles: 6 categories × 22. Existing registry styles lead
 * Fullwidth (16), Spaced (11) and Aesthetic (4); Japanese,
 * Decorated and Framed are all new. Safe only = plain fullwidth
 * alphabets + plain spaced vaporwave (BMP, decades-supported).
 */
export const VAPORWAVE_FILTER_GROUPS = [
  { id: "all", label: "All Vaporwave", styleIds: [] as string[] },
  {
    id: "fullwidth",
    label: "Fullwidth",
    styleIds: [
      "fullwidth",
      "fullwidth-caps",
      "fullwidth-lowercase",
      "fullwidth-sentence",
      "fullwidth-title",
      "fullwidth-first-word",
      "fullwidth-last-word",
      "fullwidth-alternating-case",
      "fullwidth-reverse-alternating",
      "fullwidth-word-alternating",
      "fullwidth-initial",
      "mono-fullwidth-alternating",
      "fullwidth-mono-alternating",
      "mono-fullwidth-word-alternating",
      "fullwidth-mono-initial",
      "mono-fullwidth-initial",
      ...ids.slice(0, 6),
    ],
  },
  {
    id: "spaced",
    label: "Spaced",
    styleIds: [
      "vaporwave",
      "fullwidth-spaced",
      "fullwidth-wide-spaced",
      "spaced-text",
      "aesthetic-spaced",
      "italic-spaced",
      "bubble-spaced",
      "monospace-spaced",
      "monospace-wide-spaced",
      "small-caps-spaced-all",
      "small-caps-wide-spaced",
      ...ids.slice(6, 17),
    ],
  },
  {
    id: "aesthetic",
    label: "Aesthetic",
    styleIds: [
      "aesthetic-bow",
      "aesthetic-hearts",
      "aesthetic-cursive",
      "greek-aesthetic",
      ...ids.slice(17, 35),
    ],
  },
  { id: "japanese", label: "Japanese", styleIds: ids.slice(35, 57) },
  { id: "decorated", label: "Decorated", styleIds: ids.slice(57, 79) },
  { id: "framed", label: "Framed", styleIds: ids.slice(79, 101) },
  {
    id: "safe",
    label: "Safe only ✓",
    styleIds: [
      "fullwidth",
      "fullwidth-caps",
      "fullwidth-lowercase",
      "fullwidth-sentence",
      "fullwidth-title",
      "fullwidth-first-word",
      "fullwidth-last-word",
      "fullwidth-initial",
      "vapor-spaced-1",
      "vapor-spaced-caps",
      "vapor-spaced-lower",
      "aesthetic-spaced",
    ],
  },
] as const;

export const VAPORWAVE_STYLE_IDS: readonly string[] =
  VAPORWAVE_FILTER_GROUPS.filter(
    (g) => g.id !== "all" && g.id !== "safe",
  ).flatMap((g) => [...g.styleIds]);
