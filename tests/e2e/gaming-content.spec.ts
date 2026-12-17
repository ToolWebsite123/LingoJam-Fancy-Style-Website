import { expect, test } from "@playwright/test";

const pages = [
  ["free-fire-stylish-name", "Free Fire Stylish Name Generator for Free Fire Nickname Style"],
  ["pubg-stylish-name", "PUBG Name Generator: Nickname Style, Symbols, BGMI Name"],
  ["roblox-username-generator", "Roblox Username Generator: Rare Roblox Font Generator Text"],
  ["gaming-name-generator", "Gaming Name Generator: Cool Gamertag and Fancy Names"],
  ["clan-name-generator", "Clan Name Generator: Cool Gaming and Fantasy Clan Names"],
] as const;

for (const [slug, title] of pages) {
  test(`${slug} content, meta, images, FAQ and related`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.goto(`/${slug}`);
    await expect(page).toHaveTitle(title);
    await expect(page.getByTestId("hero-band")).toContainText("144");
    const content = page.getByTestId(`${slug}-content`);
    await expect(content).toBeVisible();
    expect(await content.locator("h2").count()).toBeGreaterThanOrEqual(10);
    expect(await content.locator("img").count()).toBe(2);
    await expect(content.locator("#faq")).toBeVisible();
    const faqSchema = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    expect(faqSchema.join(" ")).toContain("FAQPage");
    const related = page.locator("section", { hasText: "Related Tools" }).last();
    await expect(related).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
}
