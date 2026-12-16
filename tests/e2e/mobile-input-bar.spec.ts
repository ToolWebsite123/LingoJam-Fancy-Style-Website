import { expect, test } from "@playwright/test";

/**
 * Mobile tool input bar (Max screenshot, 16 Dec 2026): "LingoJam" was
 * truncated to "Ling…" because Copy All + Share squeezed the same row.
 * Mobile (<640): input full-width own row, Copy All + Share below it.
 * Desktop/tablet: original single row.
 */
const PAGES = [
  {
    path: "/fancy-text-generator",
    input: "generator-input",
    copyAll: "copy-all-button",
    share: "share-button",
  },
  {
    path: "/clan-name-generator",
    input: "clan-shared-input",
    copyAll: "clan-copy-all",
    share: "clan-share-button",
  },
  {
    path: "/whatsapp-fonts",
    input: "whatsapp-shared-input",
    copyAll: "whatsapp-copy-all",
    share: "whatsapp-share-button",
  },
] as const;

for (const { path, input, copyAll, share } of PAGES) {
  test(`input bar layout on ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(String(e)));

    await page.goto(path);
    const width = page.viewportSize()?.width ?? 0;
    const inputEl = page.getByTestId(input);
    await expect(inputEl).toBeVisible();
    await inputEl.fill("LingoJam");
    await expect(inputEl).toHaveValue("LingoJam");

    const inputBox = await inputEl.boundingBox();
    const copyBox = await page.getByTestId(copyAll).boundingBox();
    const shareBox = await page.getByTestId(share).boundingBox();
    expect(inputBox).not.toBeNull();
    expect(copyBox).not.toBeNull();
    expect(shareBox).not.toBeNull();

    // Input text fully visible: no horizontal clipping of the value.
    const clipped = await inputEl.evaluate(
      (el: HTMLInputElement) => el.scrollWidth > el.clientWidth + 1,
    );
    expect(clipped).toBe(false);

    if (width < 640) {
      // Input container spans (nearly) the full width on its own row
      // (the <input> itself shares it with the compact icon buttons).
      const containerWidth = await inputEl.evaluate(
        (el) => el.parentElement?.getBoundingClientRect().width ?? 0,
      );
      expect(containerWidth).toBeGreaterThan(width - 80);
      expect(inputBox!.width).toBeGreaterThan(150);
      // Copy All + Share sit below the input, side by side.
      expect(copyBox!.y).toBeGreaterThan(inputBox!.y + inputBox!.height - 4);
      expect(Math.abs(shareBox!.y - copyBox!.y)).toBeLessThan(4);
      expect(shareBox!.x).toBeGreaterThan(copyBox!.x);
      // Copy All takes the flexible space, Share stays an icon button.
      expect(copyBox!.width).toBeGreaterThan(shareBox!.width * 2);
    } else {
      // Desktop/tablet unchanged: one row.
      expect(Math.abs(copyBox!.y - inputBox!.y)).toBeLessThan(24);
      expect(copyBox!.x).toBeGreaterThan(inputBox!.x);
    }

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}
