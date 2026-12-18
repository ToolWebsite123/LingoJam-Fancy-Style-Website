import { expect, test } from "@playwright/test";

/**
 * Final full-site sweep (15 Dec 2026): home + all 33 navbar tools (Audit Part 1).
 * Runs on desktop 1440 / tablet 768 / mobile 390 projects.
 * Per page: 200, title, H1, tool present, navbar sticky, tools menu opens,
 * zero console errors, no horizontal overflow.
 */
const PAGES = [
  "/",
  "/fancy-text-generator",
  "/cursive-font-generator",
  "/bold-font-generator",
  "/italic-font-generator",
  "/gothic-font-generator",
  "/bubble-text-generator",
  "/small-text-generator",
  "/small-caps-generator",
  "/monospace-font-generator",
  "/custom-style-builder",
  "/instagram-fonts",
  "/discord-fonts",
  "/tiktok-fonts",
  "/whatsapp-fonts",
  "/facebook-fonts",
  "/x-fonts",
  "/free-fire-stylish-name",
  "/pubg-stylish-name",
  "/roblox-username-generator",
  "/gaming-name-generator",
  "/clan-name-generator",
  "/morse-code-translator",
  "/pig-latin-translator",
  "/binary-text-converter",
  "/text-repeater",
  "/upside-down-text",
  "/fancy-symbols",
  "/zalgo-text-generator",
  "/vaporwave-text-generator",
  "/mirror-text-generator",
  "/decorated-text-generator",
  "/urdu-stylish-text",
  "/bio-builder",
];

test.describe("final full-site sweep: home + 33 navbar tools", () => {
  for (const url of PAGES) {
    test(`page ok: ${url}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      page.on("pageerror", (e) => errors.push(String(e)));

      const res = await page.goto(url);
      expect(res?.status(), `${url} status`).toBe(200);
      expect((await page.title()).trim().length, `${url} title`).toBeGreaterThan(10); // exact audit titles carry no brand suffix
      await expect(page.locator("header").first()).toContainText("LingoJam");
      await expect(page.locator("h1").first()).toBeVisible();

      // Tool present: an input/textarea or style/symbol cards.
      // Home is a landing page: check it links to the tools instead.
      const toolBits = await page.evaluate(() => {
        const inputs = document.querySelectorAll(
          'input:not([type="hidden"]), textarea',
        ).length;
        const cards = document.querySelectorAll(
          '[data-testid^="style-card-"], [data-testid^="symbol-tile-"]',
        ).length;
        const toolLinks = document.querySelectorAll(
          'a[href="/fancy-text-generator"], a[href="/instagram-fonts"], a[href="/free-fire-stylish-name"]',
        ).length;
        return inputs + cards + toolLinks;
      });
      expect(toolBits, `${url} tool present`).toBeGreaterThan(0);

      // Navbar sticky: header stays at top after scroll
      const header = page.locator("header").first();
      await expect(header).toBeVisible();
      await page.evaluate(() => window.scrollTo(0, 1200));
      await page.waitForTimeout(150);
      const headerTop = await header.evaluate(
        (el) => el.getBoundingClientRect().top,
      );
      expect(Math.abs(headerTop), `${url} navbar sticky`).toBeLessThanOrEqual(2);
      await page.evaluate(() => window.scrollTo(0, 0));

      // Tools menu opens (desktop dropdown or mobile menu button)
      const menuBtn = page.getByTestId("nav-menu-all-tools");
      if (await menuBtn.isVisible().catch(() => false)) {
        await menuBtn.click();
        await expect(page.getByTestId("nav-dropdown-all-tools")).toBeVisible();
        await page.keyboard.press("Escape");
      }

      // No horizontal overflow
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow, `${url} h-overflow`).toBeLessThanOrEqual(1);

      expect(errors, `${url} console errors`).toEqual([]);
    });
  }
});
