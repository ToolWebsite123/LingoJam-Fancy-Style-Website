"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Graceful application error boundary with clear user guidance and developer logs.
 */
export default function GlobalError({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error("[app-error-boundary]", error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-primary/40 bg-brand-primary/10 text-brand-primary-soft">
        <AlertTriangle className="h-7 w-7" aria-hidden="true" />
      </div>

      <h1 className="mt-6 font-heading text-2xl font-bold text-text-main sm:text-3xl">
        Something went wrong
      </h1>

      <p className="mt-3 max-w-md text-sm leading-relaxed text-text-secondary sm:text-base">
        An unexpected issue occurred while rendering this page. Your text is
        never sent to a server — try reloading the generator below.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-brand-primary/60 bg-brand-primary-strong px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-primary"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Try Again</span>
        </button>

        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-xl border border-border-strong bg-bg-card px-5 py-2.5 text-sm font-semibold text-text-main transition-colors hover:bg-bg-card-hover"
        >
          Go to Homepage
        </Link>
      </div>
    </div>
  );
}

