import { OFFICIAL_CATEGORY_BY_SLUG, listPublicTranslators, type TranslatorSummary } from "./db";
import { slugify } from "./server";
import officials from "./official.json";

/**
 * Home-page translator sections (lingojam.com model, our design):
 * Popular = official first, then most views. Recently Updated = newest
 * updated first. Source is D1 public translators; when D1 is empty or
 * unavailable (local dev), fall back to the official seed data so the
 * home page never renders empty sections.
 */

export interface HomeTranslators {
  popular: TranslatorSummary[];
  recent: TranslatorSummary[];
  source: "d1" | "official-fallback";
}

type OfficialSeed = (typeof officials)[number];

function officialSummaries(): TranslatorSummary[] {
  return officials.map((t: OfficialSeed) => ({
    slug: slugify(t.name),
    name: t.name,
    subtitle: t.subtitle,
    lang1: t.lang1,
    lang2: t.lang2,
    description: t.description,
    views: 0,
    updatedAt: "",
    ruleCount:
      t.words.length + t.phrases.length + (t.prefixes?.length ?? 0) +
      (t.suffixes?.length ?? 0) + (t.infix?.length ?? 0),
    isOfficial: true,
    category: OFFICIAL_CATEGORY_BY_SLUG[slugify(t.name)] ?? "fun",
  }));
}

export function sortPopular(list: TranslatorSummary[]): TranslatorSummary[] {
  return [...list].sort(
    (a, b) =>
      Number(b.isOfficial) - Number(a.isOfficial) ||
      b.views - a.views ||
      b.updatedAt.localeCompare(a.updatedAt),
  );
}

export function sortRecent(list: TranslatorSummary[]): TranslatorSummary[] {
  return [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getHomeTranslators(): Promise<HomeTranslators> {
  try {
    const all = await listPublicTranslators("", 50, { sort: "popular" });
    if (all.length > 0) {
      return {
        popular: sortPopular(all).slice(0, 9),
        recent: sortRecent(all).slice(0, 10),
        source: "d1",
      };
    }
  } catch {
    /* fall through to official seed fallback */
  }
  const fallback = officialSummaries();
  return {
    popular: sortPopular(fallback).slice(0, 9),
    recent: sortRecent(fallback).slice(0, 10),
    source: "official-fallback",
  };
}

export function relativeUpdated(iso: string, now = Date.now()): string {
  const then = Date.parse(iso);
  if (!iso || Number.isNaN(then)) return "Official";
  const mins = Math.max(0, Math.floor((now - then) / 60_000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}
