import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("unified dropdown menu design", () => {
  it("menu panel is light surface, compact rows, burgundy selected", () => {
    const css = readFileSync("app/globals.css", "utf8");
    expect(css).toContain(".menu-panel");
    expect(css).toContain("background: var(--bg-card)");
    expect(css).toContain("border-radius: 16px");
    expect(css).toContain("min-height: 38px");
    expect(css).toContain('.menu-item[aria-checked="true"]');
  });
  it("control menus no longer use the huge dark panel", () => {
    for (const f of [
      "components/ControlMenu.tsx",
      "components/FancyControlRows.tsx",
      "components/CursiveControlRows.tsx",
      "components/StickyInputBar.tsx",
      "components/CursiveTool.tsx",
    ]) {
      const src = readFileSync(f, "utf8");
      expect(src, f).not.toContain("#241016");
      expect(src, f).not.toContain("text-white/60");
      expect(src, f).not.toContain("text-white/85");
    }
    expect(readFileSync("components/ControlMenu.tsx", "utf8")).toContain(
      "menu-panel",
    );
  });
});
