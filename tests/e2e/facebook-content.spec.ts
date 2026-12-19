import { expect, test } from "@playwright/test";

test.describe("Facebook Fonts page content", () => {
  test("meta, H1, no hero intro, sections, tables, links, images, FAQ schema, related order, checker, tool, no overflow", async ({ page }) => {
    await page.goto("/facebook-fonts");
    await expect(page).toHaveTitle("Facebook Fonts: Facebook Font Generator Copy and Paste Text");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", "Facebook fonts copy and paste, facebook font generator for bold facebook text and facebook story text.");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\/facebook-fonts\.png/);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("body")).not.toContainText("Style your Facebook posts, 101-character intro bio, Page and group names with 132 bold, script, gothic, cute, aesthetic and decorated Unicode fonts.");
    const content = page.getByTestId("facebook-content");
    for (const heading of ["Facebook Fonts Generator", "Facebook Fonts: Copy and Paste Styles for Posts and Bios", "What are Facebook fonts and how do they work?", "How to use this facebook font generator", "Facebook font styles you can make", "Where styled text works on Facebook", "Name, username, bio and Page rules", "Bold, italic and native Facebook options", "What font does Facebook use?", "Symbols, ideas and ready-made lines", "Image fonts, safety and tool features", "Common Facebook font problems", "Tips for readable Facebook fonts", "Frequently asked questions"]) {
      await expect(content).toContainText(heading);
    }
    await expect(content.locator("table")).toHaveCount(2);
    for (const href of ["https://www.lingojam.online/fancy-text-generator","https://www.lingojam.online/instagram-fonts","#tool"]) {
      await expect(content.locator(`a[href="${href}"]`).first()).toBeVisible();
    }
    const order = await page.evaluate(() => {
      const c=document.querySelector('[data-testid="facebook-content"]');
      const r=document.querySelector('[aria-labelledby="related-tools-heading"]');
      const f=document.querySelector("footer");
      if(!c||!r||!f) return "missing";
      const pos=(a:Element,b:Element)=>Boolean(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING);
      return pos(c,r)&&pos(r,f)?"ok":"wrong";
    });
    expect(order).toBe("ok");
    const viewport=page.viewportSize();
    for (const testId of ["facebook-image-intro","facebook-image-group"]) {
      const img=page.getByTestId(testId);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      const box=await img.boundingBox();
      expect(box).not.toBeNull();
      if(viewport && viewport.width>=1024 && box){
        expect(box.x).toBeGreaterThan(viewport.width/2);
        expect(Math.round(box.width)).toBe(460);
      }
    }
    const faqCount = await page.evaluate(() => {
      const scripts=[...document.querySelectorAll('script[type="application/ld+json"]')];
      for(const s of scripts){ try{ const j=JSON.parse(s.textContent||"{}"); if(j["@type"]==="FAQPage") return j.mainEntity?.length||0; }catch{} }
      return 0;
    });
    expect(faqCount).toBe(11);
    if(viewport && viewport.width<640){
      const diffs=await content.locator("table").evaluateAll((tables)=>tables.map(t=>t.parentElement?t.parentElement.scrollWidth-t.parentElement.clientWidth:0));
      for(const d of diffs) expect(d).toBeLessThanOrEqual(0);
      const bodyOverflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
      expect(bodyOverflow).toBeLessThanOrEqual(0);
    }
    // checker defaults Facebook bio 101; no builder/preview panel (Max 18 Dec)
    await page.goto("/facebook-fonts");
    await expect(page.getByTestId("facebook-panel")).toHaveCount(0);
    await expect(page.getByTestId("facebook-post-preview")).toHaveCount(0);
    await expect(page.getByTestId("name-limit-platform")).toHaveValue("facebook-bio");
    await expect(page.getByTestId("name-limit-counts")).toContainText("/101");
    const input=page.locator("textarea, input[type='text']").first();
    await input.fill("Big Announcement");
    await expect(page.locator("body")).toContainText(/𝐁𝐢𝐠|ℬ𝒾ℊ|Ⓑⓘⓖ|𝔅𝔦𝔤/);
  });
});
