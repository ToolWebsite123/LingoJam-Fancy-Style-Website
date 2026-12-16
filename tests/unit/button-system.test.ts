import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function tsx(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? tsx(p) : p.endsWith(".tsx") ? [p] : [];
  });
}

describe("unified button design system", () => {
  it("defines one primary color and pill radius with all states", () => {
    const css = readFileSync("app/globals.css", "utf8");
    expect(css).toContain("--btn-primary: #800f3a");
    expect(css).toContain("--btn-radius: 999px");
    for (const cls of [".btn-primary", ".btn-secondary", ".btn-ghost", ".btn-icon"])
      expect(css).toContain(cls);
    expect(css).toContain("button:focus-visible");
    expect(css).toContain("button:disabled");
  });
  it("no off-brand indigo/green gradient buttons remain", () => {
    const all = [...tsx("app"), ...tsx("components")]
      .map((p) => readFileSync(p, "utf8")).join("\n");
    expect(all).not.toContain("#4F46E5");
    expect(all).not.toContain("#6D4AFF");
    expect(all).not.toContain("from-emerald-600");
    expect(all).not.toContain("bg-gradient-to-r from-[#800F3A] to-[#D94678]");
  });
});
