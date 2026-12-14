"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils/cn";

interface ControlMenuProps {
  /** Button content */
  label: ReactNode;
  ariaLabel: string;
  testId: string;
  buttonClassName?: string;
  /** Panel alignment relative to the button */
  align?: "left" | "right";
  panelClassName?: string;
  children: (close: () => void) => ReactNode;
}

/**
 * Small dropdown menu for the simplified fancy-page control rows.
 * Closes on outside click and Escape; panel is absolutely positioned
 * inside a relative wrapper so it never clips page layout.
 */
export function ControlMenu({
  label,
  ariaLabel,
  testId,
  buttonClassName,
  align = "right",
  panelClassName,
  children,
}: ControlMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (
        rootRef.current &&
        !rootRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        data-testid={testId}
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={buttonClassName}
      >
        {label}
      </button>
      {open ? (
        <div
          role="menu"
          data-testid={`${testId}-panel`}
          className={cn(
            "absolute top-[calc(100%+8px)] z-50 min-w-[220px] rounded-2xl border border-[#eee] bg-white p-1.5 shadow-[0_18px_40px_-16px_rgba(82,0,31,0.35)] dark:border-white/10 dark:bg-[#241016]",
            align === "right" ? "right-0" : "left-0",
            panelClassName,
          )}
        >
          {children(close)}
        </div>
      ) : null}
    </div>
  );
}

export const controlMenuItemClass =
  "flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-xl px-3 text-left text-sm font-medium text-text-main transition-colors hover:bg-[#f5f5f5] dark:hover:bg-white/5";
