import { expect, test } from "@playwright/test";

/**
 * Max 18 Dec 2026: only stylish design pages remain. Builder/preview
 * panels (Field Modes & Counters, Live Preview, platform mockups,
 * username/clan generators, effects builders) are removed everywhere.
 */
const PAGES = [
  "/fancy-text-generator",
  "/cursive-font-generator",
  "/instagram-fonts",
  "/discord-fonts",
  "/facebook-fonts",
  "/x-fonts",
  "/free-fire-stylish-name",
  "/pubg-stylish-name",
  "/roblox-username-generator",
  "/gaming-name-generator",
  "/clan-name-generator",
  "/upside-down-text",
  "/zalgo-text-generator",
  "/vaporwave-text-generator",
  "/mirror-text-generator",
  "/decorated-text-generator",
  "/custom-style-builder",
  "/bio-builder",
] as const;

const BANNED_TEXT = [
  "Field Modes & Counters",
  "Live Roblox Preview",
  "Live Preview",
  "Platform Preview",
  "Generate 30",
  "Username Checker",
  "profile preview",
  "lobby preview",
];

for (const path of PAGES) {
  test(`no builder/preview panel on ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    const body = await page.locator("body").innerText();
    for (const banned of BANNED_TEXT) {
      expect(body, `${path} still shows "${banned}"`).not.toContain(banned);
    }
    await expect(page.getByTestId("platform-preview")).toHaveCount(0);
    // Stylish design surface still present: style cards or bio lines.
    const cards = await page
      .locator('[data-testid^="style-card-"], [data-testid^="bio-text-"]')
      .count();
    expect(cards, `${path} style cards`).toBeGreaterThan(0);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}
