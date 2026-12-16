export interface MenuRect { top: number; bottom: number; left: number; right: number }
export interface MenuPosition { top: number; left: number; maxHeight: number; placement: "below" | "above" }

/**
 * Dropdown structure rules (sitewide):
 * - Anchored directly BELOW the trigger with an 8px gap.
 * - Left-aligned to the trigger; right-aligned only when it would
 *   overflow the right edge; always clamped 12px inside the viewport.
 * - Flips above ONLY when there is truly no usable space below
 *   (< 180px) and more space above. Otherwise it stays below and
 *   scrolls internally (maxHeight = available space, capped 480px),
 *   so it never covers the hero/input above the toolbar.
 */
export function computeMenuPosition(
  rect: MenuRect,
  panelWidth: number,
  panelHeight: number,
  viewportWidth: number,
  viewportHeight: number,
): MenuPosition {
  const gap = 8;
  const margin = 12;
  const minUsableBelow = 180;
  const spaceBelow = viewportHeight - rect.bottom - gap - margin;
  const spaceAbove = rect.top - gap - margin;
  const flip = spaceBelow < minUsableBelow && spaceAbove > spaceBelow;
  const available = flip ? spaceAbove : spaceBelow;
  const maxHeight = Math.max(120, Math.min(480, available));
  const height = Math.min(panelHeight, maxHeight);
  const top = flip
    ? Math.max(margin, rect.top - gap - height)
    : rect.bottom + gap;
  let left = rect.left;
  if (left + panelWidth > viewportWidth - margin) {
    left = rect.right - panelWidth; // right-align to trigger near edge
  }
  left = Math.min(Math.max(margin, left), Math.max(margin, viewportWidth - panelWidth - margin));
  return { top, left, maxHeight, placement: flip ? "above" : "below" };
}

/** Broadcast so only one dropdown is open at a time, sitewide. */
export const MENU_OPEN_EVENT = "lingojam:menu-open";
export function announceMenuOpen(id: string) {
  window.dispatchEvent(new CustomEvent(MENU_OPEN_EVENT, { detail: id }));
}
