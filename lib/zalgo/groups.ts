import { ZALGO_STYLES } from "@/lib/zalgo/styles";

const ids = ZALGO_STYLES.map((s) => s.id);

/**
 * 132 styles: 6 categories × 22. Existing registry styles lead their
 * categories (light: zalgo-mild/combining-marks/glitch-text/static-wave,
 * heavy: zalgo/zalgo-max, cursed: cursed-gothic/cyber-glitch/
 * phantom-glitch). "safe" is honestly the lightest 12 — no zalgo is
 * truly safe everywhere, and the panel says so.
 */
export const ZALGO_FILTER_GROUPS = [
  { id: "all", label: "All Zalgo", styleIds: [] as string[] },
  {
    id: "light",
    label: "Light",
    styleIds: [
      "zalgo-mild",
      "combining-marks",
      "glitch-text",
      "static-wave",
      ...ids.slice(0, 18),
    ],
  },
  {
    id: "heavy",
    label: "Heavy",
    styleIds: ["zalgo", "zalgo-max", ...ids.slice(18, 38)],
  },
  { id: "creeping", label: "Creeping", styleIds: ids.slice(38, 60) },
  {
    id: "cursed",
    label: "Cursed",
    styleIds: [
      "cursed-gothic",
      "cyber-glitch",
      "phantom-glitch",
      ...ids.slice(60, 79),
    ],
  },
  { id: "decorated", label: "Decorated", styleIds: ids.slice(79, 101) },
  { id: "framed", label: "Framed", styleIds: ids.slice(101, 123) },
  {
    id: "safe",
    label: "Lightest ✓",
    styleIds: [
      "zalgo-above-1",
      "zalgo-below-1",
      "zalgo-strike-1",
      "zalgo-above-2",
      "zalgo-below-2",
      "zalgo-light-pair",
      "zalgo-light-trio",
      "zalgo-light-caps",
      "zalgo-light-lower",
      "zalgo-light-bold",
      "zalgo-light-fraktur",
      "zalgo-light-mono",
    ],
  },
] as const;

export const ZALGO_STYLE_IDS: readonly string[] = ZALGO_FILTER_GROUPS.filter(
  (g) => g.id !== "all" && g.id !== "safe",
).flatMap((g) => [...g.styleIds]);
