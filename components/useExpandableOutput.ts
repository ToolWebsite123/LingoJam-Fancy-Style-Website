"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Part A item 8 — long style output stays on one ellipsised line; the full
 * text is revealed on hover (CSS, via the card's group-hover) or on
 * long-press (touch), which toggles `expanded` and suppresses the card's
 * click-to-copy for that press.
 */
export function useExpandableOutput() {
  const [expanded, setExpanded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressClickUntilRef = useRef(0);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const outputHandlers = {
    onPointerDown: (event: React.PointerEvent) => {
      if (event.pointerType !== "touch" && event.pointerType !== "pen") {
        return;
      }
      clearTimer();
      timerRef.current = setTimeout(() => {
        suppressClickUntilRef.current = Date.now() + 600;
        setExpanded((prev) => !prev);
      }, 500);
    },
    onPointerUp: clearTimer,
    onPointerLeave: clearTimer,
    onPointerCancel: clearTimer,
    onContextMenu: (event: React.MouseEvent) => {
      // Long-press on touch must not open the context menu over the output.
      if (Date.now() < suppressClickUntilRef.current) {
        event.preventDefault();
      }
    },
  };

  const shouldSuppressClick = useCallback(
    () => Date.now() < suppressClickUntilRef.current,
    [],
  );

  return { expanded, outputHandlers, shouldSuppressClick };
}

/** Clamp preview font size down as output gets longer (single line). */
export function clampedOutputFontSize(
  output: string,
  basePx: number,
): number {
  const length = [...output].length;
  if (length > 80) return Math.min(basePx, 13);
  if (length > 50) return Math.min(basePx, 15);
  if (length > 30) return Math.min(basePx, 17);
  if (length > 18) return Math.min(basePx, 19);
  return basePx;
}
