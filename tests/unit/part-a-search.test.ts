import { describe, expect, it } from "vitest";
import { searchLocalCatalog } from "@/lib/search";

describe("Part A search modal catalog", () => {
  it("Popular Live Tools excludes the home entry and still lists 6 tools", () => {
    const { tools } = searchLocalCatalog("");
    expect(tools).toHaveLength(6);
    expect(tools.some((t) => t.href === "/")).toBe(false);
    expect(tools.some((t) => /Home$/.test(t.title))).toBe(false);
    expect(tools[0]?.href).toBe("/fancy-text-generator");
  });
});
