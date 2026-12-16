"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils/cn";
import {
  computeMenuPosition,
  announceMenuOpen,
  MENU_OPEN_EVENT,
  type MenuPosition,
} from "@/lib/utils/menuPosition";

interface ControlMenuProps {
  label: ReactNode;
  ariaLabel: string;
  testId: string;
  buttonClassName?: string;
  /** Kept for compatibility; alignment is now automatic (left, right near edge). */
  align?: "left" | "right";
  panelClassName?: string;
  /** Small-caps group header shown at the top of the panel. */
  heading?: string;
  children: (close: () => void) => ReactNode;
}

/**
 * Dropdown with a fixed structure sitewide: anchored directly below the
 * trigger (8px gap, left-aligned, right-aligned near the edge), flips
 * above only when there is no usable space below, max-height with
 * internal scroll, header / items / divider / footer grouping.
 * Keyboard: Esc closes + focus returns, arrows/Home/End navigate,
 * Enter selects. Click outside closes. Only one menu open at a time.
 */
export function ControlMenu({
  label,
  ariaLabel,
  testId,
  buttonClassName,
  panelClassName,
  heading,
  children,
}: ControlMenuProps) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<MenuPosition | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const id = useId();

  const close = useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus({ preventScroll: true });
  }, []);

  const closeAndRefocus = useCallback(() => close(true), [close]);
  const position = useCallback(() => {
    const button = buttonRef.current;
    const panel = panelRef.current;
    if (!button || !panel) return;
    const rect = button.getBoundingClientRect();
    setPos(
      computeMenuPosition(
        rect,
        panel.offsetWidth,
        panel.scrollHeight,
        window.innerWidth,
        window.innerHeight,
      ),
    );
  }, []);

  useLayoutEffect(() => {
    if (open) position();
  }, [open, position]);

  // Only one menu open at a time.
  useEffect(() => {
    function onOtherOpen(event: Event) {
      if ((event as CustomEvent<string>).detail !== id) setOpen(false);
    }
    window.addEventListener(MENU_OPEN_EVENT, onOtherOpen);
    return () => window.removeEventListener(MENU_OPEN_EVENT, onOtherOpen);
  }, [id]);

  useEffect(() => {
    if (!open) return;
    // Focus the selected item (or first) for keyboard navigation.
    const panel = panelRef.current;
    const target =
      panel?.querySelector<HTMLElement>('[aria-checked="true"], [aria-pressed="true"]') ??
      panel?.querySelector<HTMLElement>("button:not(:disabled), a[href]");
    const raf = requestAnimationFrame(() => target?.focus({ preventScroll: true }));

    function onPointerDown(event: PointerEvent) {
      const t = event.target as Node;
      if (
        rootRef.current &&
        !rootRef.current.contains(t) &&
        !(panelRef.current && panelRef.current.contains(t))
      ) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        close(true);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", position, true);
    window.addEventListener("resize", position);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", position, true);
      window.removeEventListener("resize", position);
    };
  }, [open, position, close]);

  function onPanelKeyDown(event: React.KeyboardEvent) {
    const panel = panelRef.current;
    if (!panel) return;
    const items = Array.from(
      panel.querySelectorAll<HTMLElement>(
        "button:not(:disabled), a[href], select, input",
      ),
    ).filter((el) => el.getClientRects().length > 0);
    if (!items.length) return;
    const index = items.indexOf(document.activeElement as HTMLElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next =
        event.key === "ArrowDown"
          ? items[(index + 1) % items.length]
          : items[(index - 1 + items.length) % items.length];
      next?.focus({ preventScroll: false });
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
    // Enter/Space select natively via the focused button.
  }

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        data-testid={testId}
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          if (!open) announceMenuOpen(id);
          setOpen((prev) => !prev);
        }}
        className={buttonClassName}
      >
        {label}
      </button>
      {open
        ? createPortal(
            <div
              ref={panelRef}
              role="menu"
              aria-label={ariaLabel}
              data-testid={`${testId}-panel`}
              data-placement={pos?.placement ?? "below"}
              onKeyDown={onPanelKeyDown}
              style={
                pos
                  ? { top: pos.top, left: pos.left, maxHeight: pos.maxHeight }
                  : { top: 0, left: 0, visibility: "hidden" as const }
              }
              className={cn("menu-panel fixed z-[100]", panelClassName)}
            >
              {heading ? <p className="menu-heading">{heading}</p> : null}
              {/* closeAndRefocus only touches refs when invoked on click, not during render */}
              {/* eslint-disable-next-line react-hooks/refs */}
              {children(closeAndRefocus)}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

export const controlMenuItemClass = "menu-item";
export const controlMenuCountClass = "menu-count";
export const controlMenuCheckClass = "menu-check";
export const controlMenuIconClass = "menu-icon";
export const controlMenuDividerClass = "menu-divider";
