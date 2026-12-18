import { expect, test } from "@playwright/test";

/** Alphabet tile section removed from every tool page (Max, 17 Dec 2026). */
const PAGES = [
  "/fancy-text-generator",
  "/cursive-font-generator",
  "/bold-font-generator",
  "/italic-font-generator",
  "/gothic-font-generator",
  "/bubble-text-generator",
  "/small-text-generator",
  "/small-caps-generator",
  "/monospace-font-generator",
  "/instagram-fonts",
  "/discord-fonts",
  "/tiktok-fonts",
  "/whatsapp-fonts",
  "/facebook-fonts",
  "/x-fonts",
  "/upside-down-text",
  "/zalgo-text-generator",
  "/vaporwave-text-generator",
  "/mirror-text-generator",
  "/decorated-text-generator",
  "/free-fire-stylish-name",
  "/pubg-stylish-name",
  "/roblox-username-generator",
  "/gaming-name-generator",
  "/clan-name-generator",
];

test.describe("no alphabet section", () => {
  test("all tool pages have no alphabet tiles, no overflow", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(String(e)));
    for (const path of PAGES) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(200);
      await expect(
        page.locator('[data-testid^="alphabet-"]'),
        path,
      ).toHaveCount(0);
      await expect(page.getByText("Copy whole alphabet"), path).toHaveCount(0);
      await expect(page.getByText("Alphabet Panel"), path).toHaveCount(0);
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
  });
});
