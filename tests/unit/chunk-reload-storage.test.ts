import { afterEach, describe, expect, it, vi } from "vitest";
import {
  isChunkLoadError,
  shouldAutoReload,
} from "@/lib/utils/chunkReload";
import {
  loadFavoriteStyleIds,
  loadRecentInputs,
  loadRecentlyCopiedStyleIds,
} from "@/lib/utils/preferences";
import { loadSavedConsent } from "@/lib/utils/consent";

function stubStorage(values: Record<string, string>) {
  const store = new Map(Object.entries(values));
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("isChunkLoadError", () => {
  it("detects stale-deploy chunk failures", () => {
    const e = new Error("Loading chunk 123 failed.");
    e.name = "ChunkLoadError";
    expect(isChunkLoadError(e)).toBe(true);
    expect(
      isChunkLoadError(
        new Error("Failed to fetch dynamically imported module: /x.js"),
      ),
    ).toBe(true);
    expect(isChunkLoadError("Importing a module script failed")).toBe(true);
  });

  it("ignores ordinary errors", () => {
    expect(isChunkLoadError(new Error("Cannot read properties of null"))).toBe(
      false,
    );
    expect(isChunkLoadError(null)).toBe(false);
    expect(isChunkLoadError(undefined)).toBe(false);
  });
});

describe("shouldAutoReload guard (no Updating loop)", () => {
  it("allows the first recovery and blocks repeats inside the window", () => {
    const now = 1_000_000;
    expect(shouldAutoReload(0, now)).toBe(true);
    expect(shouldAutoReload(Number.NaN, now)).toBe(true);
    // Recovery just tried and chunk still fails: do not loop.
    expect(shouldAutoReload(now - 1_000, now)).toBe(false);
    expect(shouldAutoReload(now - 59_999, now)).toBe(false);
    // A later deploy in the same session may recover again.
    expect(shouldAutoReload(now - 60_000, now)).toBe(true);
  });
});

describe("corrupt stored state never crashes loaders", () => {
  it("wrong types / unknown ids / huge arrays are sanitized", () => {
    stubStorage({
      "lingojam-favorites": JSON.stringify([
        "deleted-style",
        null,
        42,
        "bold",
        ...Array.from({ length: 5000 }, (_, i) => `id-${i}`),
      ]),
      "lingojam-recently-copied": "not-json{{{",
      "lingojam-recent-history": JSON.stringify([123, null, {}, "  ", "Max"]),
      lingojam_consent_v1: "null",
    });
    expect(loadFavoriteStyleIds()).toEqual(["bold"]);
    expect(loadRecentlyCopiedStyleIds()).toEqual([]);
    expect(loadRecentInputs()).toEqual(["Max"]);
    expect(loadSavedConsent()).toBeNull();
  });

  it("non-object consent values return null", () => {
    for (const raw of ['"granted"', "123", "[]", "true"]) {
      stubStorage({ lingojam_consent_v1: raw });
      expect(loadSavedConsent()).toBeNull();
    }
  });
});
