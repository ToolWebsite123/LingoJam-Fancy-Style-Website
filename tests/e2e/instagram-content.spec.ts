import { expect, test } from "@playwright/test";

test.describe("Instagram Fonts page content", () => {
  test("meta, sections, tables, images, FAQ, checker, overflow", async ({ page }) => {
    await page.goto("/instagram-fonts");
    await expect(page).toHaveTitle("Instagram Fonts: Instagram Font Generator Copy and Paste");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", "Instagram fonts for instagram bio fonts, insta fonts, ig fonts and fonts for instagram copy and paste text.");
    await expect(page.locator("h1")).toHaveCount(1);
    const content = page.getByTestId("instagram-content");
    for (const heading of ["Instagram Fonts", "What are styled letters on Instagram?", "How to use the Instagram font generator", "Styles you can make for Instagram", "Where styled text works on Instagram", "Character limits and how styled letters count", "Name field versus username", "Common problems with styled Instagram text", "Tips for using styled text well", "Frequently asked questions"]) {
      await expect(content).toContainText(heading);
    }
    await expect(content.locator("table")).toHaveCount(5);
    for (const href of ["https://www.lingojam.online/fancy-symbols", "https://www.lingojam.online/bio-builder", "https://www.lingojam.online/fancy-text-generator", "#tool"]) {
      await expect(content.locator(`a[href="${href}"]`).first()).toBeVisible();
    }
    const order = await page.evaluate(() => {
      const c = document.querySelector('[data-testid="instagram-content"]');
      const r = document.querySelector('[aria-labelledby="related-tools-heading"]');
      const f = document.querySelector("footer");
      if (!c || !r || !f) return "missing";
      const pos = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      return pos(c, r) && pos(r, f) ? "ok" : "wrong";
    });
    expect(order).toBe("ok");
    const viewport = page.viewportSize();
    for (const testId of ["instagram-image-intro", "instagram-image-caption"]) {
      const img = page.getByTestId(testId);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      const box = await img.boundingBox();
      expect(box).not.toBeNull();
      if (viewport && viewport.width >= 1024 && box) {
        expect(box.x).toBeGreaterThan(viewport.width / 2);
        expect(Math.round(box.width)).toBe(460);
      }
    }
    const faqCount = await page.evaluate(() => {
      for (const s of document.querySelectorAll('script[type="application/ld+json"]')) {
        try { const j = JSON.parse(s.textContent || "{}"); if (j["@type"] === "FAQPage") return j.mainEntity?.length || 0; } catch {}
      }
      return 0;
    });
    expect(faqCount).toBe(10);
    if (viewport && viewport.width < 640) {
      const diffs = await content.locator("table").evaluateAll((tables) => tables.map((t) => (t.parentElement ? t.parentElement.scrollWidth - t.parentElement.clientWidth : 0)));
      for (const d of diffs) expect(d).toBeLessThanOrEqual(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    }
    await page.goto("/instagram-fonts");
    await expect(page.getByTestId("name-limit-platform")).toHaveValue("instagram-bio");
    await expect(page.getByTestId("name-limit-counts")).toContainText("/150");
    await expect(page.getByTestId("hero-band")).toContainText("144");
  });
});
