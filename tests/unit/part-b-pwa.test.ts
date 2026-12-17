import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getInstallPromptSnapshot,
  promptInstall,
  resetInstallPromptForTesting,
  setDeferredInstallPrompt,
  type BeforeInstallPromptEvent,
} from "@/lib/utils/pwaInstall";

afterEach(() => {
  resetInstallPromptForTesting();
});

function fakePromptEvent(outcome: "accepted" | "dismissed") {
  return {
    prompt: vi.fn(async () => undefined),
    userChoice: Promise.resolve({ outcome, platform: "web" }),
  } as unknown as BeforeInstallPromptEvent;
}

describe("Part B PWA install prompt store", () => {
  it("is unavailable until beforeinstallprompt is captured", async () => {
    expect(getInstallPromptSnapshot()).toBe(false);
    await expect(promptInstall()).resolves.toBe("unavailable");
  });

  it("prompts once and reports the user choice", async () => {
    const event = fakePromptEvent("accepted");
    setDeferredInstallPrompt(event);
    expect(getInstallPromptSnapshot()).toBe(true);

    await expect(promptInstall()).resolves.toBe("accepted");
    expect(event.prompt).toHaveBeenCalledTimes(1);
    // Consumed: a second prompt is unavailable.
    expect(getInstallPromptSnapshot()).toBe(false);
    await expect(promptInstall()).resolves.toBe("unavailable");
  });

  it("reports dismissal cleanly", async () => {
    setDeferredInstallPrompt(fakePromptEvent("dismissed"));
    await expect(promptInstall()).resolves.toBe("dismissed");
  });
});

describe("Part B service worker strategy", () => {
  const sw = fs.readFileSync(
    path.resolve(import.meta.dirname, "../../public/sw.js"),
    "utf8",
  );

  it("precaches core pages and cleans old caches on activate", () => {
    expect(sw).toContain('"/fancy-text-generator"');
    expect(sw).toContain("skipWaiting");
    expect(sw).toContain("clients.claim");
    expect(sw).toContain("caches.delete");
  });

  it("is network-first for HTML and cache-first for static assets", () => {
    expect(sw).toContain("networkFirstPage");
    expect(sw).toContain("cacheFirstStatic");
    // Pages cached by pathname so share query strings share one entry.
    expect(sw).toContain("cache.put(url.pathname");
    // Only same-origin GETs are intercepted.
    expect(sw).toContain('request.method !== "GET"');
    expect(sw).toContain("url.origin !== self.location.origin");
  });

  it("purges v1 caches and never serves/caches HTML as a static asset", () => {
    expect(sw).toContain('const VERSION = "v2"');
    expect(sw).toContain("isHtmlResponse");
    expect(sw).toContain("cache.delete(request)");
    expect(sw).toContain("__lingojam_refresh");
    expect(sw).toContain('cache: "no-store"');
  });
});
