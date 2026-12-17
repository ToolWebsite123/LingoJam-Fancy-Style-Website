import { expect, test } from "@playwright/test";

const PAGES = [
  "/",
  "/fancy-text-generator",
  "/cursive-font-generator",
  "/bold-font-generator",
  "/binary-text-converter",
];

test.describe("Mobile content tables fit width, no horizontal scroll", () => {
  test("all content tables fit viewport with wrapped text", async ({ page }) => {
    const width = page.viewportSize()?.width ?? 1440;
    for (const url of PAGES) {
      await page.goto(url);
      const tables = page.locator(".content-table");
      const count = await tables.count();
      expect(count, `${url} tables`).toBeGreaterThan(0);
      const report = await page.evaluate(() => {
        const out: { scrollW: number; clientW: number; wrapScrollW: number; wrapClientW: number }[] = [];
        document.querySelectorAll(".content-table").forEach((t) => {
          const wrap = t.parentElement as HTMLElement;
          out.push({
            scrollW: (t as HTMLElement).scrollWidth,
            clientW: (t as HTMLElement).clientWidth,
            wrapScrollW: wrap.scrollWidth,
            wrapClientW: wrap.clientWidth,
          });
        });
        return {
          tables: out,
          pageOverflow:
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        };
      });
      expect(report.pageOverflow, `${url} page overflow`).toBeLessThanOrEqual(0);
      if (width < 640) {
        for (const t of report.tables) {
          expect(t.scrollW, `${url} table scrollWidth`).toBeLessThanOrEqual(t.clientW + 1);
          expect(t.wrapScrollW, `${url} wrap scrollWidth`).toBeLessThanOrEqual(t.wrapClientW + 1);
          expect(t.clientW, `${url} table width`).toBeLessThanOrEqual(width);
        }
      }
    }
  });
});
