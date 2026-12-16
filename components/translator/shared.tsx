"use client";
import { useCallback, useState } from "react";
import { TRANSLATOR_CATEGORIES } from "@/lib/translator/engine";

/**
 * Translator UI primitives, matched to the site-wide unified button system
 * (globals.css `.btn`): pill shape, burgundy primary (#800F3A, lighter
 * burgundy in dark mode via --btn-primary), white secondary with burgundy
 * border/text (dark card surface in dark mode via --btn-secondary-*).
 */
export const btn = "btn btn-secondary";
export const primary = "btn btn-primary";
export const card =
  "rounded-2xl border border-border-subtle bg-bg-card p-4 shadow-sm sm:p-5";
export const field =
  "w-full rounded-xl border border-border-subtle bg-bg-card px-3 py-2 text-sm text-text-main outline-none placeholder:text-text-secondary/70 focus:border-brand-primary dark:bg-bg-secondary";
export const label =
  "mb-1 block text-xs font-bold tracking-wide text-text-secondary uppercase";

/** Summary shape returned by the list API / relatedTranslators(). */
export interface RelatedTranslator {
  slug: string;
  name: string;
  subtitle: string;
  lang1: string;
  lang2: string;
  description: string;
  views: number;
  ruleCount: number;
  isOfficial?: boolean;
  category?: string;
}

interface CategoryOption {
  value: string;
  label: string;
}

/**
 * Normalise TRANSLATOR_CATEGORIES whatever shape the engine exports
 * (string[], {id|value|slug,label|name}[], or a value→label record).
 */
export function categoryOptions(): CategoryOption[] {
  const raw: unknown = TRANSLATOR_CATEGORIES;
  if (Array.isArray(raw)) {
    return raw.flatMap((entry): CategoryOption[] => {
      if (typeof entry === "string") return [{ value: entry, label: prettifyCategory(entry) }];
      if (entry && typeof entry === "object") {
        const o = entry as Record<string, unknown>;
        const value = [o.id, o.value, o.slug, o.key].find((v) => typeof v === "string") as
          | string
          | undefined;
        const label = [o.label, o.name, o.title].find((v) => typeof v === "string") as
          | string
          | undefined;
        if (value) return [{ value, label: label ?? prettifyCategory(value) }];
        if (label) return [{ value: label, label }];
      }
      return [];
    });
  }
  if (raw && typeof raw === "object") {
    return Object.entries(raw as Record<string, unknown>).map(([value, v]) => ({
      value,
      label: typeof v === "string" ? v : prettifyCategory(value),
    }));
  }
  return [];
}

export function prettifyCategory(value: string): string {
  return value
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

/** Display label for a stored category value ("" when unset). */
export function categoryLabel(value?: string | null): string {
  if (!value) return "";
  const found = categoryOptions().find(
    (c) => c.value.toLowerCase() === value.toLowerCase(),
  );
  return found?.label ?? prettifyCategory(value);
}

export function useToast() {
  const [toast, setToast] = useState("");
  const show = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }, []);
  const copy = useCallback(
    async (text: string, msg = "Copied ✓") => {
      try {
        await navigator.clipboard.writeText(text);
        show(msg);
      } catch {
        show("Copy failed — select and copy manually");
      }
    },
    [show],
  );
  const node = toast ? (
    <div
      role="status"
      className="fixed bottom-5 left-1/2 z-[80] -translate-x-1/2 rounded-full bg-[#24121D] px-4 py-2 text-sm font-semibold whitespace-nowrap text-white shadow-lg dark:bg-[#FDF5F8] dark:text-[#24121D]"
    >
      {toast}
    </div>
  ) : null;
  return { toast, show, copy, node };
}

export function PageHero({ title, sub }: { title: string; sub: string }) {
  return (
    <section className="bg-gradient-to-br from-[#800F3A] via-[#9E1B4D] to-[#52001F] px-4 py-10 text-center text-white sm:py-12 dark:from-[#52001F] dark:via-[#800F3A] dark:to-[#2B0A1A]">
      <h1 className="font-display text-3xl font-bold sm:text-4xl">{title}</h1>
      <p className="mx-auto mt-2 max-w-2xl text-sm text-white/85 sm:text-base">{sub}</p>
    </section>
  );
}
