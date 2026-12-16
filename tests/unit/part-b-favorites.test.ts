import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getCurrentTextSnapshot,
  LAST_TEXT_STORAGE_KEY,
  loadLastText,
  publishCurrentText,
  resetCurrentTextForTesting,
  subscribeCurrentText,
} from "@/lib/utils/currentText";
import { parseStoredFavoriteIds } from "@/lib/utils/favorites";

function stubStorage(store: Map<string, string>) {
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, val: string) => store.set(key, val),
      removeItem: (key: string) => store.delete(key),
    },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(() => true),
  });
}

afterEach(() => {
  resetCurrentTextForTesting();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("Part B favorites drawer support", () => {
  it("parses stored favorite ids for the header badge, deduped and safe", () => {
    expect(parseStoredFavoriteIds(null)).toEqual([]);
    expect(parseStoredFavoriteIds("not json")).toEqual([]);
    expect(parseStoredFavoriteIds('{"bold":true}')).toEqual([]);
    expect(parseStoredFavoriteIds('["bold", 123, "bold", "", "script"]')).toEqual([
      "bold",
      "script",
    ]);
  });

  it("publishes live current text and persists the last non-empty text", () => {
    vi.useFakeTimers();
    const store = new Map<string, string>();
    stubStorage(store);
    const listener = vi.fn();
    const unsubscribe = subscribeCurrentText(listener);

    publishCurrentText("Shadow King");
    expect(getCurrentTextSnapshot()).toBe("Shadow King");
    expect(listener).toHaveBeenCalledTimes(1);
    // Persist is debounced; nothing written yet.
    expect(store.get(LAST_TEXT_STORAGE_KEY)).toBeUndefined();
    vi.advanceTimersByTime(300);
    expect(store.get(LAST_TEXT_STORAGE_KEY)).toBe("Shadow King");

    // Clearing the input keeps the last text for drawer fallback.
    publishCurrentText("");
    vi.advanceTimersByTime(300);
    expect(loadLastText()).toBe("Shadow King");
    unsubscribe();
  });

  it("falls back to last persisted text before anything is published", () => {
    const store = new Map<string, string>([
      [LAST_TEXT_STORAGE_KEY, "Dream Queen"],
    ]);
    stubStorage(store);
    expect(getCurrentTextSnapshot()).toBe("Dream Queen");
  });

  it("survives blocked localStorage without throwing", () => {
    vi.useFakeTimers();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => {
          throw new Error("SecurityError");
        },
        setItem: () => {
          throw new Error("SecurityError");
        },
        removeItem: () => {
          throw new Error("SecurityError");
        },
      },
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => true),
    });
    expect(loadLastText()).toBe("");
    expect(() => publishCurrentText("Hello")).not.toThrow();
    expect(getCurrentTextSnapshot()).toBe("Hello");
    expect(() => vi.advanceTimersByTime(300)).not.toThrow();
  });
});
