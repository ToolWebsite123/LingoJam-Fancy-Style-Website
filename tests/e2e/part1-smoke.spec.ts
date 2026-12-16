import { expect, test } from "@playwright/test";

/**
 * Part 1 smoke: centralized config effects, true tool count, /tools page,
 * home category aria/scroll, footer social hidden, Terms of Use label,
 * single-brand 404 title. Translator system restored — menu links + URLs live.
 */

test("home: tool count, explore link, translator menu links, footer", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("hero-badge")).toContainText("31 Free Text Tools");
  const explore = page.getByTestId("hero-explore-all-tools");
  await expect(explore).toContainText("Explore all 31 text tools");
  await expect(explore).toHaveAttribute("href", "/tools");

  await expect(page.getByTestId("popular-translators-section")).toHaveCount(0);
  await expect(page.locator('a[href="/create-translator"]').first()).toBeAttached();
  await expect(page.locator('a[href="/translators"]').first()).toBeAttached();

  // Footer: All Tools -> /tools, Terms of Use, no social/share links.
  const footer = page.getByTestId("site-footer");
  await expect(footer.getByRole("link", { name: "All Tools" })).toHaveAttribute(
    "href",
    "/tools",
  );
  await expect(footer.getByRole("link", { name: "Terms of Use" })).toBeVisible();
  await expect(footer.locator('a[href*="sharer"], a[href*="intent/tweet"], a[href*="pin/create"]')).toHaveCount(0);
  await expect(footer.getByText("Connect With Us")).toHaveCount(0);
});

test("home category card: aria-expanded/controls + panel opens", async ({ page }) => {
  await page.goto("/");
  const card = page.getByTestId("home-category-fancy-text-tools");
  await expect(card).toHaveAttribute("aria-expanded", "false");
  await expect(card).toHaveAttribute("aria-controls", "home-category-tools-panel");
  await card.click();
  await expect(card).toHaveAttribute("aria-expanded", "true");
  const panel = page.getByTestId("home-category-tools-panel");
  await expect(panel).toBeVisible();
  await expect(panel).toContainText("10 tools");
  await expect(panel).toBeInViewport();
});

test("/tools: grouped directory with working filter", async ({ page }) => {
  await page.goto("/tools");
  await expect(page).toHaveTitle(/All Text Tools \| LingoJam/);
  await expect(page.getByTestId("tools-filter-count")).toContainText("31 tools");
  await expect(page.locator('[data-testid^="tools-link-"]')).toHaveCount(31);

  await page.getByTestId("tools-filter-input").fill("morse");
  await expect(page.locator('[data-testid^="tools-link-"]')).toHaveCount(1);
  await expect(page.getByTestId("tools-link-morse-code-translator")).toBeVisible();

  await page.getByTestId("tools-filter-input").fill("zzzz-no-match");
  await expect(page.getByTestId("tools-filter-empty")).toBeVisible();
});

test("404 title has a single brand suffix", async ({ page }) => {
  await page.goto("/this-page-does-not-exist-part1");
  await expect(page).toHaveTitle("Page Not Found | LingoJam");
});

test("terms page title + heading say Terms of Use", async ({ page }) => {
  await page.goto("/terms");
  await expect(page).toHaveTitle(/Terms of Use \| LingoJam/);
  await expect(page.getByRole("heading", { name: "Terms of Use" })).toBeVisible();
});

test("restored translator URLs return 200", async ({ request }) => {
  for (const url of ["/create-translator", "/translators", "/translator", "/api/translators"]) {
    expect((await request.get(url)).status(), url).toBe(200);
  }
});

test("360px: style search >=180px, filter bar wraps, output wraps to 2 lines", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/fancy-text-generator");
  const search = page.getByTestId("style-search-input").first();
  await search.scrollIntoViewIfNeeded();
  const searchBox = await search.evaluate((el) => {
    const wrap = el.parentElement as HTMLElement;
    return { width: wrap.getBoundingClientRect().width };
  });
  expect(searchBox.width).toBeGreaterThanOrEqual(180);

  // No horizontal page overflow at 360px.
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  // Long input: compact card output wraps (taller than one line), not ellipsis.
  const input = page.getByTestId("generator-input").first();
  await input.fill("A very long stylish name for testing wrap behaviour today");
  const output = page.locator('[data-testid^="style-output-"]').first();
  await output.scrollIntoViewIfNeeded();
  const metrics = await output.evaluate((el) => ({
    height: el.getBoundingClientRect().height,
    lineHeight: parseFloat(getComputedStyle(el).lineHeight),
    textOverflow: getComputedStyle(el).textOverflow,
  }));
  expect(metrics.height).toBeGreaterThan(metrics.lineHeight * 1.5);
  expect(metrics.textOverflow).not.toBe("ellipsis");
});
