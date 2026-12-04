import { cn } from "@/lib/utils/cn";

interface CharacterCounterProps {
  current: number;
  max: number;
  wasTruncated?: boolean;
}

/**
 * PRD Section 3.4 — Minimal live character counter (0 / 1,000) with clear limit notice.
 */
export function CharacterCounter({
  current,
  max,
  wasTruncated = false,
}: CharacterCounterProps) {
  const isAtLimit = current >= max;

  return (
    <div className="space-y-1.5">
      <span
        data-testid="character-count"
        className={cn(
          "text-xs font-medium tabular-nums",
          isAtLimit ? "text-brand-primary-soft" : "text-text-secondary",
        )}
      >
        {current.toLocaleString()} / {max.toLocaleString()}
      </span>

      {isAtLimit || wasTruncated ? (
        <p
          role="status"
          aria-live="polite"
          data-testid="input-limit-message"
          className="text-xs font-medium text-brand-primary-soft"
        >
          {wasTruncated
            ? `Text was trimmed to the maximum limit of ${max.toLocaleString()} characters.`
            : `Maximum limit of ${max.toLocaleString()} characters reached.`}
        </p>
      ) : null}
    </div>
  );
}
