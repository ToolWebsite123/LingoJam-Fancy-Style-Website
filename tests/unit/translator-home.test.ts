import { describe, expect, it } from "vitest";
import {
  getHomeTranslators,
  relativeUpdated,
  sortPopular,
  sortRecent,
} from "@/lib/translator/home";
import type { TranslatorSummary } from "@/lib/translator/db";

const t = (p: Partial<TranslatorSummary>): TranslatorSummary => ({
  slug: "x", name: "X", subtitle: "", lang1: "English", lang2: "Y",
  description: "", views: 0, updatedAt: "", ruleCount: 1, isOfficial: false, category: "fun", ...p,
});

describe("home translators (lingojam model)", () => {
  it("popular: official first, then views", () => {
    const sorted = sortPopular([
      t({ slug: "community-hot", views: 999 }),
      t({ slug: "official-low", views: 1, isOfficial: true }),
      t({ slug: "official-hot", views: 50, isOfficial: true }),
    ]);
    expect(sorted.map((x) => x.slug)).toEqual([
      "official-hot", "official-low", "community-hot",
    ]);
  });

  it("recent: newest updated first", () => {
    const sorted = sortRecent([
      t({ slug: "old", updatedAt: "2026-12-01T00:00:00Z" }),
      t({ slug: "new", updatedAt: "2026-12-15T00:00:00Z" }),
    ]);
    expect(sorted[0]?.slug).toBe("new");
  });

  it("fallback: official seeds when D1 empty/unavailable locally", async () => {
    const home = await getHomeTranslators();
    expect(home.popular.length).toBeGreaterThanOrEqual(9);
    expect(home.recent.length).toBeGreaterThanOrEqual(9);
    expect(home.popular[0]?.isOfficial).toBe(true);
    expect(home.popular.map((x) => x.slug)).toContain("uwu-speak");
    for (const x of home.popular) expect(x.ruleCount).toBeGreaterThan(30);
  });

  it("relativeUpdated formats", () => {
    const now = Date.parse("2026-12-15T12:00:00Z");
    expect(relativeUpdated("2026-12-15T11:30:00Z", now)).toBe("30m ago");
    expect(relativeUpdated("2026-12-15T09:00:00Z", now)).toBe("3h ago");
    expect(relativeUpdated("2026-12-10T12:00:00Z", now)).toBe("5d ago");
    expect(relativeUpdated("", now)).toBe("Official");
  });
});
