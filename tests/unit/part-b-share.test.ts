import { afterEach, describe, expect, it, vi } from "vitest";
import { buildShareStyleUrl, shareStyleLink } from "@/lib/utils/share";

function stubBrowser({
  coarse,
  share,
  writeText,
}: {
  coarse: boolean;
  share?: (data: { title?: string; url: string }) => Promise<void>;
  writeText: (text: string) => Promise<void>;
}) {
  vi.stubGlobal("window", {
    location: { origin: "https://example.test" },
    matchMedia: (query: string) => ({
      matches: coarse && query.includes("coarse"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  });
  vi.stubGlobal("document", {});
  vi.stubGlobal("navigator", {
    share,
    clipboard: { writeText },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Part B share button", () => {
  it("builds ?text=&style= URLs, with hash only when requested", () => {
    expect(
      buildShareStyleUrl({
        origin: "https://example.test",
        toolPath: "/fancy-text-generator",
        inputText: "Ali 2026",
        styleId: "bold",
        includeHash: false,
      }),
    ).toBe("https://example.test/fancy-text-generator?text=Ali+2026&style=bold");
    expect(
      buildShareStyleUrl({
        origin: "https://example.test",
        toolPath: "/fancy-text-generator",
        inputText: "Ali 2026",
        styleId: "bold",
      }),
    ).toContain("#results-anchor");
  });

  it("copies the share URL on desktop (fine pointer)", async () => {
    const writeText = vi.fn(async () => undefined);
    const share = vi.fn(async () => undefined);
    stubBrowser({ coarse: false, share, writeText });

    const result = await shareStyleLink({
      toolPath: "/fancy-text-generator",
      inputText: "Shadow King",
      styleId: "gothic",
    });

    expect(result).toBe("copied");
    expect(share).not.toHaveBeenCalled();
    expect(writeText).toHaveBeenCalledWith(
      "https://example.test/fancy-text-generator?text=Shadow+King&style=gothic",
    );
  });

  it("uses Web Share API on coarse-pointer devices", async () => {
    const writeText = vi.fn(async () => undefined);
    const share = vi.fn(async () => undefined);
    stubBrowser({ coarse: true, share, writeText });

    const result = await shareStyleLink({
      toolPath: "/cursive-font-generator",
      inputText: "Hello Beautiful",
      styleId: "bold-script",
    });

    expect(result).toBe("shared");
    expect(share).toHaveBeenCalledWith({
      title: undefined,
      url: "https://example.test/cursive-font-generator?text=Hello+Beautiful&style=bold-script",
    });
    expect(writeText).not.toHaveBeenCalled();
  });

  it("reports dismissal without copying, and falls back to copy on share errors", async () => {
    const writeText = vi.fn(async () => undefined);
    const abort = new Error("dismissed");
    abort.name = "AbortError";
    stubBrowser({
      coarse: true,
      share: vi.fn(async () => {
        throw abort;
      }),
      writeText,
    });
    await expect(
      shareStyleLink({
        toolPath: "/fancy-text-generator",
        inputText: "Ali",
        styleId: "bold",
      }),
    ).resolves.toBe("dismissed");
    expect(writeText).not.toHaveBeenCalled();

    stubBrowser({
      coarse: true,
      share: vi.fn(async () => {
        throw new Error("share unavailable");
      }),
      writeText,
    });
    await expect(
      shareStyleLink({
        toolPath: "/fancy-text-generator",
        inputText: "Ali",
        styleId: "bold",
      }),
    ).resolves.toBe("copied");
    expect(writeText).toHaveBeenCalledTimes(1);
  });
});
