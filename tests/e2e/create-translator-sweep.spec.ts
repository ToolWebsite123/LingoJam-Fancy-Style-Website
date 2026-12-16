import { expect, test } from "@playwright/test";

/** Create Your Own Translator sweep: editor, live preview, share-open, browse, regression. */
test.describe("create translator sweep", () => {
  test("editor preview, share link opens public page, browse search, regression", async ({ page, context }) => {
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    await page.goto("/create-translator");
    await expect(page).toHaveTitle(/Create Your Own Translator/);
    await expect(page.getByTestId("preview-forward")).toContainText("Hewwo fwiend");
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
      .toBeLessThanOrEqual(1);

    // Preset + live preview both directions
    await page.getByRole("button", { name: "UwU Speak", exact: true }).click();
    await page.getByTestId("preview-input").fill("Hello friend, thank you!");
    await expect(page.getByTestId("preview-forward")).toHaveText("Hewwo fwiend, fank yuw!");
    await expect(page.getByTestId("preview-back")).toHaveText("Hello friend, thank you!");

    // Mismatch warning
    await page.getByTestId("rules-left").fill("hello\nfriend\nextra");
    await expect(page.getByText(/Line counts don’t match/)).toBeVisible();
    await page.getByTestId("rules-left").fill("hello\nlove\nyou\nfriend\ncute\nsorry\nthank\nthanks");

    // Save + share
    await page.getByRole("button", { name: "Save to My Translators" }).click();
    await expect(page.getByRole("status")).toContainText("Saved");
    await page.getByRole("button", { name: "Copy Share Link" }).click();
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toContain("/translator#d=");
    const shareUrl = await page.evaluate(() => navigator.clipboard.readText());

    // Public page from share link
    await page.goto(shareUrl);
    await expect(page.getByRole("heading", { name: "UwU Speak", exact: true })).toBeVisible();
    await page.getByTestId("public-input").fill("Hello friend");
    await expect(page.getByTestId("public-output")).toHaveValue("Hewwo fwiend");
    await page.getByRole("button", { name: "Swap languages" }).click();
    await expect(page.getByTestId("public-output")).toHaveValue("Hello friend");

    // Invalid hash graceful
    await page.goto("/translator#d=g.broken!!!");
    await expect(page.getByRole("heading", { name: /isn’t valid/ })).toBeVisible();

    // Browse: search + saved list
    await page.goto("/translators");
    await page.getByTestId("browse-search").fill("pirate");
    await expect(page.getByRole("heading", { name: "Pirate Speak" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "UwU Speak", exact: true })).toHaveCount(0);
    await page.getByTestId("browse-search").fill("");
    await expect(page.getByRole("heading", { name: "UwU Speak", exact: true }).first()).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
      .toBeLessThanOrEqual(1);

    // Regression: home CTA, fancy, tiktok
    await page.goto("/");
    await expect(page.getByRole("link", { name: /Create a Translator/ }).first()).toBeAttached();
    await page.goto("/fancy-text-generator");
    await expect(page.locator('[data-testid^="style-card-"]').first()).toBeVisible();
    await page.goto("/tiktok-fonts");
    await expect(page.locator('[data-testid^="style-card-"]').first()).toBeVisible();

    expect(errors).toEqual([]);
  });
});
