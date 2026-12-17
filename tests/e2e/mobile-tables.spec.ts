import { expect, test } from "@playwright/test";

const PAGES = [
  "/",
  "/fancy-text-generator",
  "/cursive-font-generator",
  "/bold-font-generator",
  "/italic-font-generator",
  "/gothic-font-generator",
  "/bubble-text-generator",
  "/small-text-generator",
  "/monospace-font-generator",
  "/binary-text-converter",
];

test.describe("Mobile content tables are stacked cards, not columns", () => {
  test("all content tables: no h-scroll; mobile rows stack label+value lines", async ({
    page,
  }) => {
    const width = page.viewportSize()?.width ?? 1440;
    for (const url of PAGES) {
      await page.goto(url);
      const tables = page.locator(".content-table");
      const count = await tables.count();
      expect(count, `${url} tables`).toBeGreaterThan(0);
      const report = await page.evaluate(() => {
        const out: {
          scrollW: number;
          clientW: number;
          wrapScrollW: number;
          wrapClientW: number;
          tableDisplay: string;
          firstRowCells: {
            x: number;
            y: number;
            w: number;
            display: string;
            label: string | null;
            beforeContent: string;
          }[];
          rowW: number;
        }[] = [];
        document.querySelectorAll(".content-table").forEach((t) => {
          const wrap = t.parentElement as HTMLElement;
          const firstRow = t.querySelector("tbody tr");
          const cells = firstRow
            ? Array.from(firstRow.querySelectorAll("th, td")).map((c) => {
                const el = c as HTMLElement;
                const r = el.getBoundingClientRect();
                return {
                  x: Math.round(r.x),
                  y: Math.round(r.y),
                  w: Math.round(r.width),
                  display: getComputedStyle(el).display,
                  label: el.getAttribute("data-label"),
                  beforeContent: getComputedStyle(el, "::before").content,
                };
              })
            : [];
          out.push({
            scrollW: (t as HTMLElement).scrollWidth,
            clientW: (t as HTMLElement).clientWidth,
            wrapScrollW: wrap.scrollWidth,
            wrapClientW: wrap.clientWidth,
            tableDisplay: getComputedStyle(t as HTMLElement).display,
            firstRowCells: cells,
            rowW: firstRow
              ? Math.round(firstRow.getBoundingClientRect().width)
              : 0,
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
      for (const t of report.tables) {
        expect(t.firstRowCells.length, `${url} first row cells`).toBeGreaterThan(1);
        // Every body cell carries its column header as data-label.
        for (const c of t.firstRowCells) {
          expect(c.label, `${url} cell data-label`).toBeTruthy();
        }
        if (width < 640) {
          // No horizontal scroll anywhere.
          expect(t.scrollW, `${url} table scrollWidth`).toBeLessThanOrEqual(t.clientW + 1);
          expect(t.wrapScrollW, `${url} wrap scrollWidth`).toBeLessThanOrEqual(t.wrapClientW + 1);
          expect(t.clientW, `${url} table width`).toBeLessThanOrEqual(width);
          // Stacked: table/rows/cells are blocks, each cell full row width,
          // same x, strictly increasing y (never 3 columns in one line),
          // and the header label is rendered above the value.
          expect(t.tableDisplay, `${url} table display`).toBe("block");
          const xs = new Set(t.firstRowCells.map((c) => c.x));
          expect(xs.size, `${url} stacked cells share one x`).toBe(1);
          for (let i = 0; i < t.firstRowCells.length; i++) {
            const c = t.firstRowCells[i]!;
            expect(c.display, `${url} cell display`).toBe("block");
            expect(c.w, `${url} cell full width`).toBeGreaterThanOrEqual(t.rowW - 40);
            expect(c.beforeContent, `${url} label shown`).toContain(c.label);
            if (i > 0) {
              expect(c.y, `${url} cells stack vertically`).toBeGreaterThan(
                t.firstRowCells[i - 1]!.y,
              );
            }
          }
        } else {
          // Desktop/tablet unchanged: real table, cells side by side.
          expect(t.tableDisplay, `${url} desktop table display`).toBe("table");
          for (let i = 1; i < t.firstRowCells.length; i++) {
            expect(
              t.firstRowCells[i]!.x,
              `${url} desktop cells side by side`,
            ).toBeGreaterThan(t.firstRowCells[i - 1]!.x);
          }
        }
      }
    }
  });
});
