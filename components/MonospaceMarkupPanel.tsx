"use client";

import { useCallback, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { alignTable, buildMarkupOutputs } from "@/lib/monospace/markup";
import { copyTextToClipboard } from "@/lib/utils/clipboard";

/**
 * Markup outputs (Discord code block, WhatsApp, Markdown, HTML) synced
 * with the shared input, plus a comma-lines table aligner. Functional
 * tool section, not content writing.
 */
export function MonospaceMarkupPanel({ text }: { text: string }) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tableInput, setTableInput] = useState<string>(
    "Name, Score, City\nAli, 95, Lahore\nSara, 100, Karachi\nMax, 88, Islamabad",
  );
  const timerRef = useRef<number | null>(null);
  const outputs = buildMarkupOutputs(text);
  const aligned = alignTable(tableInput);

  const handleCopy = useCallback(async (id: string, value: string) => {
    const result = await copyTextToClipboard(value);
    if (result.ok) {
      setCopiedId(id);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopiedId(null), 1600);
    }
  }, []);

  const copyButton = (id: string, value: string, label: string) => (
    <button
      type="button"
      data-testid={`mono-markup-${id}-copy`}
      aria-label={`Copy ${label}`}
      onClick={() => void handleCopy(id, value)}
      className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 text-xs font-semibold text-text-main transition-colors hover:border-brand-primary/50 hover:text-brand-primary sm:min-h-8"
    >
      {copiedId === id ? (
        <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      {copiedId === id ? "Copied ✓" : "Copy"}
    </button>
  );

  return (
    <section
      aria-labelledby="mono-markup-heading"
      data-testid="mono-markup-panel"
      className="mx-auto max-w-[1200px] px-4 pt-2 pb-2 sm:px-6"
    >
      <div className="rounded-3xl border border-border-subtle bg-bg-card p-5 sm:p-7">
        <h2
          id="mono-markup-heading"
          className="font-heading text-xl font-bold tracking-[-0.02em] text-text-main sm:text-2xl"
        >
          Markup Outputs &amp; Table Aligner
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          The same text wrapped for apps that render real monospace from
          markup — updates live as you type above.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          {outputs.map((output) => (
            <article
              key={output.id}
              data-testid={`mono-markup-${output.id}`}
              className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-main"
            >
              <div className="flex items-center justify-between gap-2 px-4 pt-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-text-main">
                    {output.label}
                  </h3>
                  <p className="truncate text-xs text-text-secondary">
                    {output.hint}
                  </p>
                </div>
                {copyButton(output.id, output.value, output.label)}
              </div>
              <pre
                data-testid={`mono-markup-${output.id}-value`}
                className="mt-2 overflow-x-auto px-4 pb-3 font-mono text-[13px] whitespace-pre text-text-main"
              >
                {output.value}
              </pre>
            </article>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div>
            <label
              htmlFor="mono-table-input"
              className="text-sm font-bold text-text-main"
            >
              Align Table — comma lines in
            </label>
            <textarea
              id="mono-table-input"
              data-testid="mono-table-input"
              value={tableInput}
              onChange={(event) => setTableInput(event.target.value)}
              rows={5}
              className="mt-2 w-full rounded-2xl border border-border-subtle bg-bg-main px-3.5 py-2.5 font-mono text-[13px] text-text-main outline-none focus:border-brand-primary/60"
            />
            <p className="mt-1 text-xs text-text-secondary">
              One row per line, cells separated by commas. First line is the
              header.
            </p>
          </div>
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-text-main">
                Aligned table out
              </span>
              {copyButton("table", aligned, "aligned table")}
            </div>
            <pre
              data-testid="mono-table-output"
              className="mt-2 min-h-[132px] overflow-x-auto rounded-2xl border border-border-subtle bg-[#1f1220] px-3.5 py-2.5 font-mono text-[13px] whitespace-pre text-[#4ADE80]"
            >
              {aligned || "Type comma lines to align them here."}
            </pre>
            <p className="mt-1 text-xs text-text-secondary">
              Paste inside a Discord code block and every column lines up.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
