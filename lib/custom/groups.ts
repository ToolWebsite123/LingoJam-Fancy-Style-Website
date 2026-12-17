import { CUSTOM_CATEGORY_IDS } from "@/lib/custom/styles";

/** 144 styles: Alphabets/Framed/Symbols/Spaced × 36 base alphabets. */
export const CUSTOM_FILTER_GROUPS = [
  { id: "all", label: "All Custom", styleIds: [] as string[] },
  { id: "alphabets", label: "Alphabets", styleIds: [...CUSTOM_CATEGORY_IDS.alphabets] },
  { id: "framed", label: "Framed", styleIds: [...CUSTOM_CATEGORY_IDS.framed] },
  { id: "symbols", label: "Symbols", styleIds: [...CUSTOM_CATEGORY_IDS.symbols] },
  { id: "spaced", label: "Spaced", styleIds: [...CUSTOM_CATEGORY_IDS.spaced] },
  {
    id: "safe",
    label: "Safe only ✓",
    styleIds: [
      "custom-alpha-plain",
      "custom-alpha-bold",
      "custom-alpha-bold-sans",
      "custom-alpha-clean-sans",
      "custom-alpha-small-caps",
      "custom-alpha-monospace",
      "custom-symbol-plain",
      "custom-symbol-bold-sans",
      "custom-symbol-small-caps",
      "custom-spaced-plain",
      "custom-spaced-bold-sans",
      "custom-alpha-italic",
    ],
  },
] as const;

export const CUSTOM_STYLE_IDS: readonly string[] =
  CUSTOM_FILTER_GROUPS.filter(
    (g) => g.id !== "all" && g.id !== "safe",
  ).flatMap((g) => [...g.styleIds]);
