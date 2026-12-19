import { expect, test } from "@playwright/test";

test.describe("X / Twitter Fonts page content", () => {
  test("meta, H1, no hero intro, sections, tables, links, images, FAQ schema, related order, checker, no panel, tool, no overflow", async ({ page }) => {
    await page.goto("/x-fonts");
    await expect(page).toHaveTitle("Twitter Fonts: Twitter Font Generator Copy and Paste Text");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", "Twitter fonts copy and paste for twitter name font and fonts for twitter, with twitter bold text and twitter italics.");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\/x-fonts\.png/);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("body")).not.toContainText("Style your X posts, display name and bio with 132 bold, script, gothic, aesthetic, cute and decorated Unicode fonts");
    const content = page.getByTestId("x-content");
    for (const heading of ["X Fonts Generator", "Twitter Fonts: Copy and Paste Styles for Posts and Bios", "What are twitter fonts and how do they work?", "How to use this twitter font generator", "Twitter font styles you can make", "Where styled text works on X", "Name, username, bio and post limits", "Bold, italic and native X options", "What font does Twitter use?", "Symbols, ideas and ready-made lines", "Image fonts, safety and tool features", "Common twitter font problems", "Tips for readable twitter fonts", "Frequently asked questions"]) {
      await expect(content).toContainText(heading);
    }
    await expect(content.locator("table")).toHaveCount(2);
    for (const href of ["https://www.lingojam.online/bold-font-generator", "https://www.lingojam.online/instagram-fonts", "#tool"]) {
      await expect(content.locator(`a[href="${href}"]`).first()).toBeVisible();
    }
    const order = await page.evaluate(() => {
      const c = document.querySelector('[data-testid="x-content"]');
      const r = document.querySelector('[aria-labelledby="related-tools-heading"]');
      const f = document.querySelector("footer");
      if (!c || !r || !f) return "missing";
      const pos = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      return pos(c, r) && pos(r, f) ? "ok" : "wrong";
    });
    expect(order).toBe("ok");
    const viewport = page.viewportSize();
    for (const testId of ["x-image-intro", "x-image-bio"]) {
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
      const scripts = [...document.querySelectorAll('script[type="application/ld+json"]')];
      for (const s of scripts) { try { const j = JSON.parse(s.textContent || "{}"); if (j["@type"] === "FAQPage") return j.mainEntity?.length || 0; } catch {} }
      return 0;
    });
    expect(faqCount).toBe(11);
    if (viewport && viewport.width < 640) {
      const diffs = await content.locator("table").evaluateAll((tables) => tables.map((t) => (t.parentElement ? t.parentElement.scrollWidth - t.parentElement.clientWidth : 0)));
      for (const d of diffs) expect(d).toBeLessThanOrEqual(0);
      const bodyOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(bodyOverflow).toBeLessThanOrEqual(0);
    }
    // checker defaults X bio 160, X display name 50 option present; no panel
    await page.goto("/x-fonts");
    await expect(page.getByTestId("x-panel")).toHaveCount(0);
    await expect(page.getByTestId("name-limit-platform")).toHaveValue("x-bio");
    await expect(page.getByTestId("name-limit-counts")).toContainText("/160");
    await page.getByTestId("name-limit-platform").selectOption("x-name");
    await expect(page.getByTestId("name-limit-counts")).toContainText("/50");
    const input = page.locator("textarea, input[type='text']").first();
    await input.fill("Building in Public");
    await expect(page.locator("body")).toContainText(/𝐁𝐮𝐢𝐥𝐝𝐢𝐧𝐠|ℬ𝓊𝒾𝓁𝒹𝒾𝓃ℊ|Ⓑⓤⓘⓛⓓⓘⓝⓖ|𝔅𝔲𝔦𝔩𝔡𝔦𝔫𝔤/);
  });
});
