import { describe, expect, it } from "vitest";
import { computeMenuPosition } from "@/lib/utils/menuPosition";

describe("dropdown menu structure", () => {
  it("anchors below trigger, 8px gap, left-aligned", () => {
    const p = computeMenuPosition({ top: 100, bottom: 136, left: 200, right: 320 }, 280, 320, 1440, 900);
    expect(p.placement).toBe("below");
    expect(p.top).toBe(144);
    expect(p.left).toBe(200);
  });
  it("stays below with internal scroll instead of covering input above", () => {
    // Toolbar low on screen: 250px below, huge space above (screenshot case)
    const p = computeMenuPosition({ top: 600, bottom: 636, left: 400, right: 560 }, 280, 340, 1440, 900);
    expect(p.placement).toBe("below");
    expect(p.top).toBe(644);
    expect(p.maxHeight).toBeLessThanOrEqual(244);
  });
  it("flips above only when no usable space below", () => {
    const p = computeMenuPosition({ top: 760, bottom: 796, left: 100, right: 220 }, 280, 320, 1440, 900);
    expect(p.placement).toBe("above");
    expect(p.top + Math.min(320, p.maxHeight)).toBeLessThanOrEqual(752);
  });
  it("right-aligns near right edge and clamps inside viewport", () => {
    const p = computeMenuPosition({ top: 100, bottom: 136, left: 1250, right: 1400 }, 280, 300, 1440, 900);
    expect(p.left).toBe(1120);
    const m = computeMenuPosition({ top: 100, bottom: 136, left: 300, right: 360 }, 280, 300, 390, 844);
    expect(m.left).toBeGreaterThanOrEqual(12);
    expect(m.left + 280).toBeLessThanOrEqual(390 - 12 + 1);
  });
});
