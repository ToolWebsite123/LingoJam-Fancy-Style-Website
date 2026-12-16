import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { BRAND_NAME } from "@/lib/site-config";

export const metadata: Metadata = {
  // absolute: layout template would otherwise append the brand a second time
  title: { absolute: `Page Not Found | ${BRAND_NAME}` },
  description:
    "The page you requested could not be found. Return to the main Fancy Text Generator.",
  robots: {
    index: false,
    follow: true,
  },
};

/**
 * PRD Section 11.3 & 23.3 — Branded HTTP 404 Not Found Page.
 */
export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border-strong bg-bg-card text-brand-primary-soft">
        <Compass className="h-7 w-7" aria-hidden="true" />
      </div>

      <p className="mt-6 text-xs font-semibold tracking-widest text-brand-primary-soft uppercase">
        Error 404
      </p>

      <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-text-main sm:text-4xl">
        Page Not Found
      </h1>

      <p className="mt-4 max-w-md text-sm leading-relaxed text-text-secondary sm:text-base">
        The link you followed may be outdated or the page has not been published
        yet. You can return directly to the Fancy Text Generator below.
      </p>

      <Link
        href="/"
        className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-xl border border-brand-primary/60 bg-brand-primary-strong px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Fancy Text Generator</span>
      </Link>
    </div>
  );
}

