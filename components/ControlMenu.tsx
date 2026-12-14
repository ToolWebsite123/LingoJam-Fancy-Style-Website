"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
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
 * Small dropdown menu for the simplified control rows.
 * Panel is portaled to <body> with fixed positioning so it can never be
 * clipped by card containment/overflow, flips up when space below is
 * tight, clamps inside the viewport, and scrolls internally when taller
 * than the available space. Closes on outside click and Escape.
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
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const close = useCallback(() => setOpen(false), []);

  const position = useCallback(() => {
    const button = buttonRef.current;
    const panel = panelRef.current;
    if (!button || !panel) return;
    const rect = button.getBoundingClientRect();
    const margin = 8;
    const gap = 8;
    const panelWidth = panel.offsetWidth;
    const panelHeight = Math.min(
      panel.scrollHeight,
      window.innerHeight - margin * 2,
    );
    const spaceBelow = window.innerHeight - rect.bottom - gap - margin;
    const spaceAbove = rect.top - gap - margin;
    const flipped = panelHeight > spaceBelow && spaceAbove > spaceBelow;
    const top = flipped
      ? Math.max(margin, rect.top - gap - panelHeight)
      : Math.min(rect.bottom + gap, window.innerHeight - margin - panelHeight);
    const rawLeft = align === "right" ? rect.right - panelWidth : rect.left;
    const left = Math.min(
      Math.max(margin, rawLeft),
      window.innerWidth - panelWidth - margin,
    );
    setPos({ top, left });
  }, [align]);

  useLayoutEffect(() => {
    if (open) position();
  }, [open, position]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (
        rootRef.current &&
        !rootRef.current.contains(target) &&
        !(panelRef.current && panelRef.current.contains(target))
      ) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", position, true);
    window.addEventListener("resize", position);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", position, true);
      window.removeEventListener("resize", position);
    };
  }, [open, position]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={buttonRef}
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
      {open
        ? createPortal(
            <div
              ref={panelRef}
              role="menu"
              data-testid={`${testId}-panel`}
              style={
                pos
                  ? { top: pos.top, left: pos.left }
                  : { top: 0, left: 0, visibility: "hidden" as const }
              }
              className={cn(
                "fixed z-[100] max-h-[calc(100dvh-1rem)] min-w-[220px] overflow-y-auto rounded-2xl border border-white/15 bg-[#241016] p-1.5 text-white shadow-[0_18px_40px_-16px_rgba(82,0,31,0.35)] [color-scheme:dark]",
                panelClassName,
              )}
            >
              {children(close)}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

export const controlMenuItemClass =
  "flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-xl px-3 text-left text-sm font-medium text-white transition-colors hover:bg-white/10";
