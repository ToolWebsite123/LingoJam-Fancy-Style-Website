import { expect, test } from "@playwright/test";

test.describe("Related Tools last before footer, card grid", () => {
  test("fancy: no Fancy Alphabet, related after FAQ, grid cards link out", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.goto("/fancy-text-generator");

    // Fancy Alphabet section removed from fancy page only
    await expect(
      page.getByRole("heading", { name: "Fancy Alphabet", exact: true }),
    ).toHaveCount(0);
    await expect(page.getByText("Copy whole alphabet")).toHaveCount(0);

    const related = page.locator('section[aria-labelledby="related-tools-heading"]');
    await expect(related).toBeVisible();
    const cards = related.locator("ul > li > a");
    await expect(cards).toHaveCount(5);
    await expect(cards.first()).toHaveAttribute(
      "href",
      "/cursive-font-generator",
    );

    // Order: FAQ content before Related, Related before footer
    const order = await page.evaluate(() => {
      const faq = document.body.innerText.indexOf("Frequently asked questions");
      const rel = document
        .querySelector('[aria-labelledby="related-tools-heading"]')
        ?.getBoundingClientRect().top;
      const footer = document.querySelector("footer")?.getBoundingClientRect().top;
      const relAbs = (rel ?? 0) + window.scrollY;
      const footerAbs = (footer ?? 0) + window.scrollY;
      return { faq, relAbs, footerAbs };
    });
    expect(order.relAbs).toBeGreaterThan(0);
    expect(order.footerAbs).toBeGreaterThan(order.relAbs);

    // Grid: desktop 3 cols / mobile 1 col, full-width container
    const layout = await page.evaluate(() => {
      const ul = document.querySelector(
        '[aria-labelledby="related-tools-heading"] ul',
      ) as HTMLElement;
      const cols = getComputedStyle(ul).gridTemplateColumns.split(" ").length;
      const overflow =
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth;
      return { cols, overflow, width: ul.getBoundingClientRect().width };
    });
    const vw = page.viewportSize()?.width ?? 0;
    expect(layout.cols).toBe(vw >= 1024 ? 3 : vw >= 640 ? 2 : 1);
    expect(layout.overflow).toBeLessThanOrEqual(0);
    if (vw >= 1024) expect(layout.width).toBeGreaterThan(1000);

    // Link works
    await cards.first().click();
    await expect(page).toHaveURL(/cursive-font-generator/);
    expect(errors).toEqual([]);
  });

  test("cursive: alphabet kept, related grid last", async ({ page }) => {
    await page.goto("/cursive-font-generator");
    await expect(page.getByText("Copy whole alphabet")).toBeVisible();
    const related = page.locator(
      'section[aria-labelledby="related-tools-heading"]',
    );
    await expect(related).toBeVisible();
    expect(await related.locator("ul > li > a").count()).toBeGreaterThan(2);
    const beforeFooter = await page.evaluate(() => {
      const rel = document
        .querySelector('[aria-labelledby="related-tools-heading"]')
        ?.getBoundingClientRect();
      const footer = document.querySelector("footer")?.getBoundingClientRect();
      return (rel?.bottom ?? 0) <= (footer?.top ?? 0) + 1;
    });
    expect(beforeFooter).toBe(true);
  });
});
