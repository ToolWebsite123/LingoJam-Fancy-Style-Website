"use client";
import { useCallback, useState } from "react";

export const btn = "inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-white px-3 text-sm font-semibold text-text-main hover:border-brand-primary hover:text-brand-primary disabled:cursor-not-allowed disabled:opacity-50";
export const primary = "inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 text-sm font-bold text-white hover:opacity-90 disabled:opacity-50";
export const card = "rounded-2xl border border-[#0F0F14]/[0.08] bg-white p-4 shadow-sm sm:p-5";
export const field = "w-full rounded-xl border border-border-subtle bg-white px-3 py-2 text-sm text-text-main outline-none focus:border-brand-primary";
export const label = "mb-1 block text-xs font-bold tracking-wide text-text-secondary uppercase";

export function useToast() {
  const [toast, setToast] = useState("");
  const show = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }, []);
  const copy = useCallback(async (text: string, msg = "Copied ✓") => {
    try { await navigator.clipboard.writeText(text); show(msg); }
    catch { show("Copy failed — select and copy manually"); }
  }, [show]);
  const node = toast ? (
    <div role="status" className="fixed bottom-5 left-1/2 z-[80] -translate-x-1/2 rounded-full bg-[#24121D] px-4 py-2 text-sm font-semibold text-white shadow-lg">{toast}</div>
  ) : null;
  return { toast, show, copy, node };
}

export function PageHero({ title, sub }: { title: string; sub: string }) {
  return (
    <section className="bg-gradient-to-br from-[#800F3A] via-[#9E1B4D] to-[#52001F] px-4 py-10 text-center text-white sm:py-12">
      <h1 className="font-display text-3xl font-bold sm:text-4xl">{title}</h1>
      <p className="mx-auto mt-2 max-w-2xl text-sm text-white/85 sm:text-base">{sub}</p>
    </section>
  );
}
