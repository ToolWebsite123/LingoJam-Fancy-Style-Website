"use client";

import { useCallback, useState } from "react";
import { Check, Copy } from "lucide-react";
import { toBoldScript, toScript } from "@/lib/unicode/transforms";
import { copyTextToClipboard } from "@/lib/utils/clipboard";
import { cn } from "@/lib/utils/cn";

const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";

const ALPHABETS = [
  { id: "script", label: "Cursive Script", transform: toScript },
  { id: "bold-script", label: "Bold Cursive", transform: toBoldScript },
] as const;

/**
 * Click-to-copy cursive alphabet (A–Z, a–z) for users who need single
 * letters — a feature cursive competitors offer. Functional tool section,
 * not content writing.
 */
export function CursiveAlphabet() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = useCallback(async (key: string, text: string) => {
    const result = await copyTextToClipboard(text);
    if (result.ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1500);
    }
  }, []);

  return (
    <section
      aria-labelledby="cursive-alphabet-heading"
      data-testid="cursive-alphabet"
      className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6"
    >
      <div className="rounded-3xl border border-border-subtle bg-bg-card p-5 sm:p-7">
        <h2
          id="cursive-alphabet-heading"
          className="font-heading text-xl font-bold tracking-[-0.02em] text-text-main sm:text-2xl"
        >
          Cursive Alphabet — Tap a Letter to Copy
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          Need one letter at a time? Tap any cursive letter to copy it, or copy
          the whole set.
        </p>

        <div className="mt-5 space-y-6">
          {ALPHABETS.map((alphabet) => {
            const fullSet = `${alphabet.transform(UPPERCASE)} ${alphabet.transform(LOWERCASE)}`;
            const copyAllKey = `${alphabet.id}-all`;
            return (
              <div key={alphabet.id}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-text-main">
                    {alphabet.label}
                  </h3>
                  <button
                    type="button"
                    data-testid={`alphabet-copy-all-${alphabet.id}`}
                    onClick={() => handleCopy(copyAllKey, fullSet)}
                    className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-[#FFF8FB] px-3 text-xs font-semibold text-brand-primary transition-colors hover:border-brand-primary/50"
                  >
                    {copiedKey === copyAllKey ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {copiedKey === copyAllKey ? "Copied ✓" : "Copy whole alphabet"}
                  </button>
                </div>
                {[UPPERCASE, LOWERCASE].map((letters) => (
                  <div
                    key={letters}
                    className="mb-1.5 flex flex-wrap gap-1.5"
                  >
                    {letters.split("").map((letter) => {
                      const styled = alphabet.transform(letter);
                      const key = `${alphabet.id}-${letter}`;
                      const isCopied = copiedKey === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          data-testid={`alphabet-letter-${key}`}
                          aria-label={`Copy cursive letter ${letter}`}
                          title={`Copy ${styled}`}
                          onClick={() => handleCopy(key, styled)}
                          className={cn(
                            "flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border text-lg transition-colors",
                            isCopied
                              ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                              : "border-border-subtle bg-bg-main text-text-main hover:border-brand-primary/50 hover:bg-bg-subtle",
                          )}
                        >
                          {isCopied ? "✓" : styled}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
