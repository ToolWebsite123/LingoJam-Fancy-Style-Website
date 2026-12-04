import { cn } from "@/lib/utils/cn";

interface CharacterCounterProps {
  current: number;
  max: number;
  wasTruncated?: boolean;
}

/**
 * PRD Section 3.4 — Live character counter with clear 1,000-character limit feedback.
 */
export function CharacterCounter({
  current,
  max,
  wasTruncated = false,
}: CharacterCounterProps) {
  const isAtLimit = current >= max;
  const isNearLimit = !isAtLimit && current >= Math.floor(max * 0.9);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-text-secondary">
          Character limit: {max.toLocaleString()} max
        </span>
        <span
          data-testid="character-count"
          className={cn(
            "font-medium tabular-nums",
            isAtLimit
              ? "text-accent-pink"
              : isNearLimit
                ? "text-amber-300"
                : "text-text-secondary",
          )}
        >
          {current.toLocaleString()} / {max.toLocaleString()}
        </span>
      </div>

      {isAtLimit || wasTruncated ? (
        <p
          role="status"
          aria-live="polite"
          data-testid="input-limit-message"
          className="rounded-lg border border-accent-pink/40 bg-accent-pink/10 px-3 py-2 text-xs font-medium text-pink-200"
        >
          {wasTruncated
            ? `Text was trimmed to the maximum limit of ${max.toLocaleString()} characters to keep the generator fast.`
            : `Maximum limit of ${max.toLocaleString()} characters reached. Remove some text to type more.`}
        </p>
      ) : null}
    </div>
  );
}
