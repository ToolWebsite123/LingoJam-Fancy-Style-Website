import type { ComponentType } from "react";
import { cn } from "@/lib/utils/cn";
import { toolsLabel } from "@/lib/utils/plural";

export interface HomeCategoryCardProps {
  label: string;
  toolCount: number;
  icon: ComponentType<{ className?: string }>;
  isActive: boolean;
  onClick: () => void;
  testId?: string;
  /** id of the panel this card expands (aria-controls) */
  controlsId?: string;
}

/**
 * Reusable minimal Explore Category Card (soft pink accent fill, maroon icon, clean label).
 */
export function HomeCategoryCard({
  label,
  toolCount,
  icon: Icon,
  isActive,
  onClick,
  testId,
  controlsId,
}: HomeCategoryCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={isActive}
      aria-controls={controlsId}
      aria-label={`${label} (${toolsLabel(toolCount)})`}
      data-testid={testId}
      className={cn(
        "group flex h-full min-h-[118px] w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border px-4 py-5 text-center transition-all duration-150",
        isActive
          ? "border-[#800F3A] bg-[#FCEAF1] ring-2 ring-[#800F3A]/15"
          : "border-[#F1DCE5] bg-[#FCEAF1]/65 hover:border-[#800F3A]/45 hover:bg-[#FCEAF1]",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-xl transition-colors",
          isActive
            ? "bg-[#800F3A] text-white"
            : "text-[#800F3A] group-hover:bg-white/80",
        )}
      >
        <Icon className="h-5 w-5" />
      </span>

      <span className="font-heading text-sm leading-snug font-semibold text-[#24121D]">
        {label}
      </span>
    </button>
  );
}

