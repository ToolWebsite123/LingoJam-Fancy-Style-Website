"use client";

import { useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { collectDeviceInfo } from "@/lib/feedback/device";
import {
  FEEDBACK_TYPES,
  FEEDBACK_TYPE_LABELS,
  HONEYPOT_FIELD,
  type FeedbackType,
} from "@/lib/feedback/feedback";
import { cn } from "@/lib/utils/cn";

type FormState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success"; delivery: "forwarded" | "logged" }
  | { status: "error"; message: string };

const inputClass =
  "min-h-11 w-full rounded-xl border border-border-strong bg-bg-card px-3.5 py-2.5 text-sm text-text-main placeholder:text-text-secondary/70 transition-colors focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30 aria-[invalid=true]:border-red-500";

/**
 * Part B item 4 — contact feedback form. Name is optional; email, type
 * (Bug/Suggestion/Other), and message are required. Page URL, referrer, and
 * device/OS/browser are attached automatically as hidden fields, plus a
 * honeypot field for bots. The success message only claims what the server
 * confirmed: "sent" when forwarded to the configured webhook/email,
 * "received" when accepted into the server log (see lib/feedback/server.ts).
 */
export function FeedbackForm({ contactEmail }: { contactEmail: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [type, setType] = useState<FeedbackType>("bug");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<FormState>({ status: "idle" });
  const honeypotRef = useRef<HTMLInputElement | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.status === "submitting") return;
    setState({ status: "submitting" });
    setFieldErrors({});

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          type,
          message,
          ...collectDeviceInfo(),
          [HONEYPOT_FIELD]: honeypotRef.current?.value ?? "",
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        delivery?: "forwarded" | "logged";
        error?: string;
        errors?: Record<string, string>;
      } | null;

      if (response.ok && payload?.ok) {
        setState({
          status: "success",
          delivery: payload.delivery === "forwarded" ? "forwarded" : "logged",
        });
        setMessage("");
        return;
      }

      if (payload?.errors) setFieldErrors(payload.errors);
      setState({
        status: "error",
        message:
          payload?.error ??
          "Something went wrong and your feedback was not received.",
      });
    } catch {
      setState({
        status: "error",
        message: "Network error — your feedback was not received.",
      });
    }
  }

  if (state.status === "success") {
    return (
      <div
        data-testid="feedback-success"
        role="status"
        className="results-list-surface space-y-3 rounded-[20px] bg-white p-5 ring-1 ring-[#0F0F14]/[0.07]"
      >
        <p className="flex items-center gap-2 font-heading text-base font-bold text-text-main">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
          {state.delivery === "forwarded"
            ? "Thanks — your feedback was sent."
            : "Thanks — your feedback was received."}
        </p>
        <p className="text-sm text-text-secondary">
          If we need more detail, we&apos;ll reply to {email}.
        </p>
        <button
          type="button"
          data-testid="feedback-send-another"
          onClick={() => setState({ status: "idle" })}
          className="inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-border-strong bg-bg-card px-4 py-2 text-sm font-semibold text-text-main transition-colors hover:border-brand-primary hover:text-brand-primary"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      data-testid="feedback-form"
      onSubmit={(event) => void handleSubmit(event)}
      noValidate={false}
      className="results-list-surface space-y-4 rounded-[20px] bg-white p-5 ring-1 ring-[#0F0F14]/[0.07]"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="feedback-name" className="text-sm font-semibold text-text-main">
            Name <span className="font-normal text-text-secondary">(optional)</span>
          </label>
          <input
            id="feedback-name"
            data-testid="feedback-name"
            type="text"
            autoComplete="name"
            maxLength={80}
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={fieldErrors.name ? true : undefined}
            aria-describedby={fieldErrors.name ? "feedback-name-error" : undefined}
            className={inputClass}
            placeholder="Your name"
          />
          {fieldErrors.name ? (
            <p id="feedback-name-error" className="text-xs font-medium text-red-600 dark:text-red-400">
              {fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="feedback-email" className="text-sm font-semibold text-text-main">
            Email
          </label>
          <input
            id="feedback-email"
            data-testid="feedback-email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={fieldErrors.email ? true : undefined}
            aria-describedby={fieldErrors.email ? "feedback-email-error" : undefined}
            className={inputClass}
            placeholder="you@example.com"
          />
          {fieldErrors.email ? (
            <p id="feedback-email-error" className="text-xs font-medium text-red-600 dark:text-red-400">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>
      </div>

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-semibold text-text-main">Type</legend>
        <div className="flex flex-wrap gap-2 pt-1" role="radiogroup" aria-label="Feedback type">
          {FEEDBACK_TYPES.map((option) => (
            <label
              key={option}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                type === option
                  ? "border-transparent bg-[#800F3A] text-white"
                  : "border-border-strong bg-bg-card text-text-main hover:border-brand-primary hover:text-brand-primary",
              )}
            >
              <input
                type="radio"
                name="feedback-type"
                value={option}
                checked={type === option}
                onChange={() => setType(option)}
                data-testid={`feedback-type-${option}`}
                className="sr-only"
              />
              {FEEDBACK_TYPE_LABELS[option]}
            </label>
          ))}
        </div>
        {fieldErrors.type ? (
          <p className="text-xs font-medium text-red-600 dark:text-red-400">{fieldErrors.type}</p>
        ) : null}
      </fieldset>

      <div className="space-y-1.5">
        <label htmlFor="feedback-message" className="text-sm font-semibold text-text-main">
          Message
        </label>
        <textarea
          id="feedback-message"
          data-testid="feedback-message"
          required
          rows={5}
          maxLength={2000}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          aria-invalid={fieldErrors.message ? true : undefined}
          aria-describedby={fieldErrors.message ? "feedback-message-error" : undefined}
          className={cn(inputClass, "min-h-28 resize-y")}
          placeholder="What happened, or what would you like to see?"
        />
        {fieldErrors.message ? (
          <p id="feedback-message-error" className="text-xs font-medium text-red-600 dark:text-red-400">
            {fieldErrors.message}
          </p>
        ) : null}
      </div>

      {/* Honeypot: hidden from people, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="feedback-website-hp">Website</label>
        <input
          ref={honeypotRef}
          id="feedback-website-hp"
          name="feedback-website-hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {state.status === "error" ? (
        <p
          data-testid="feedback-error"
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
        >
          {state.message} You can also email us directly at{" "}
          <a href={`mailto:${contactEmail}`} className="font-semibold underline">
            {contactEmail}
          </a>
          .
        </p>
      ) : null}

      <button
        type="submit"
        data-testid="feedback-submit"
        disabled={state.status === "submitting"}
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#800F3A] px-5 py-2.5 text-sm font-bold text-white shadow-[0_10px_20px_-10px_rgba(128,15,58,0.6)] transition-colors hover:bg-[#52001F] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
        {state.status === "submitting" ? "Sending…" : "Send Feedback"}
      </button>
    </form>
  );
}
