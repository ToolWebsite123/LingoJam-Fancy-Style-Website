import { DECORATED_CATEGORY_IDS } from "@/lib/decorated/styles";

/** 132 styles: Royal/Cute/Dark/Gaming/Aesthetic/Framed × 22. */
export const DECORATED_FILTER_GROUPS = [
  { id: "all", label: "All Decorated", styleIds: [] as string[] },
  { id: "royal", label: "Royal", styleIds: [...DECORATED_CATEGORY_IDS.royal] },
  { id: "cute", label: "Cute", styleIds: [...DECORATED_CATEGORY_IDS.cute] },
  { id: "dark", label: "Dark", styleIds: [...DECORATED_CATEGORY_IDS.dark] },
  { id: "gaming", label: "Gaming", styleIds: [...DECORATED_CATEGORY_IDS.gaming] },
  { id: "aesthetic", label: "Aesthetic", styleIds: [...DECORATED_CATEGORY_IDS.aesthetic] },
  { id: "framed", label: "Framed", styleIds: [...DECORATED_CATEGORY_IDS.framed] },
  {
    id: "safe",
    label: "Safe only ✓",
    styleIds: [
      "bracket-decorated",
      "star-decorated",
      "heart-decorated",
      "arrow-decorated",
      "decor-frame-corner",
      "decor-frame-angle",
      "decor-frame-soft",
      "decor-frame-dash",
      "decor-frame-dots",
      "decor-frame-pipe",
      "decor-aes-music",
      "decor-frame-quote",
    ],
  },
] as const;

export const DECORATED_STYLE_IDS: readonly string[] =
  DECORATED_FILTER_GROUPS.filter(
    (g) => g.id !== "all" && g.id !== "safe",
  ).flatMap((g) => [...g.styleIds]);
