import { expect, test } from "@playwright/test";

/**
 * Stale-deploy chunk recovery must reload ONCE, clear stale caches, strip
 * the cache-bust parameter after a successful load, and never loop on the
 * "Updating to the latest version…" screen.
 */
test("chunk error recovers once, strips refresh param, does not loop", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });

  await page.goto("/fancy-text-generator");
  await expect(page.locator("h1").first()).toBeVisible();

  // Seed a stale site cache like a previous deploy would leave behind.
  await page.evaluate(async () => {
    const cache = await caches.open("lingojam-static-v1");
    await cache.put(
      "/_next/static/chunks/dead-chunk.js",
      new Response("<html>fallback</html>", {
        headers: { "content-type": "text/html" },
      }),
    );
  });

  const navigation = page.waitForEvent("framenavigated", {
    predicate: (frame) =>
      frame === page.mainFrame() &&
      frame.url().includes("__lingojam_refresh"),
    timeout: 15_000,
  });
  await page.evaluate(() => {
    const error = new Error("Loading chunk 999 failed.");
    error.name = "ChunkLoadError";
    window.dispatchEvent(new ErrorEvent("error", { error }));
  });
  await navigation;
  await page.waitForLoadState("load");

  // Page works after recovery and the refresh param is stripped.
  await expect(page.locator("h1").first()).toBeVisible();
  await expect
    .poll(() => page.url(), { timeout: 10_000 })
    .not.toContain("__lingojam_refresh");
  await expect(page.getByText("Updating to the latest version")).toHaveCount(0);

  // Stale v1 cache was cleared by recovery.
  const cacheNames = await page.evaluate(() => caches.keys());
  expect(cacheNames).not.toContain("lingojam-static-v1");

  // A second chunk error inside the guard window must NOT reload/loop.
  const urlBefore = page.url();
  await page.evaluate(() => {
    const error = new Error("Loading chunk 999 failed.");
    error.name = "ChunkLoadError";
    window.dispatchEvent(new ErrorEvent("error", { error }));
  });
  await page.waitForTimeout(2_000);
  expect(page.url()).toBe(urlBefore);
  await expect(page.locator("h1").first()).toBeVisible();

  expect(
    consoleErrors.filter((text) => !text.includes("ChunkLoadError")),
  ).toEqual([]);
});
