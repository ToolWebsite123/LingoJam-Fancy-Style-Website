import { getStyleCompatibility } from "@/lib/unicode/compatibility";
import { cn } from "@/lib/utils/cn";
import type { TextStyle } from "@/types/style";

const LEVEL_CLASSES = {
  safe: "bg-emerald-50 text-emerald-800",
  usually: "bg-amber-50 text-amber-800",
  risky: "bg-rose-50 text-rose-800",
} as const;

/** Honest compatibility badge: Safe everywhere / Usually works / May show □ boxes. */
export function CompatibilityBadge({ styleItem }: { styleItem: TextStyle }) {
  const compatibility = getStyleCompatibility(styleItem);
  return (
    <span
      data-testid={`compatibility-badge-${styleItem.id}`}
      data-level={compatibility.level}
      title={compatibility.description}
      className={cn(
        "inline-block rounded-full px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap",
        LEVEL_CLASSES[compatibility.level],
      )}
    >
      {compatibility.label}
    </span>
  );
}
