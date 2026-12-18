import { CUSTOM_CATEGORY_IDS } from "@/lib/custom/styles";

/** 108 styles: Framed/Symbols/Spaced × 36 base alphabets. */
export const CUSTOM_FILTER_GROUPS = [
  { id: "all", label: "All Custom", styleIds: [] as string[] },
  { id: "framed", label: "Framed", styleIds: [...CUSTOM_CATEGORY_IDS.framed] },
  { id: "symbols", label: "Symbols", styleIds: [...CUSTOM_CATEGORY_IDS.symbols] },
  { id: "spaced", label: "Spaced", styleIds: [...CUSTOM_CATEGORY_IDS.spaced] },
  {
    id: "safe",
    label: "Safe only ✓",
    styleIds: [
      "custom-symbol-plain",
      "custom-symbol-bold",
      "custom-framed-bold-sans",
      "custom-symbol-clean-sans",
      "custom-framed-small-caps",
      "custom-symbol-monospace",
      "custom-symbol-bold-sans",
      "custom-symbol-small-caps",
      "custom-spaced-plain",
      "custom-spaced-bold-sans",
      "custom-spaced-italic",
    ],
  },
] as const;

export const CUSTOM_STYLE_IDS: readonly string[] =
  CUSTOM_FILTER_GROUPS.filter(
    (g) => g.id !== "all" && g.id !== "safe",
  ).flatMap((g) => [...g.styleIds]);
