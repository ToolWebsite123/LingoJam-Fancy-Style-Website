import { expect, test } from "@playwright/test";

test.describe("TikTok Fonts page content", () => {
  test("meta, H1, no hero intro, sections, tables, links, images, FAQ schema, related order, checker, tool, no overflow", async ({ page }) => {
    await page.goto("/tiktok-fonts");
    await expect(page).toHaveTitle("TikTok Fonts: TikTok Font Generator Name Fonts Nickname");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", "TikTok fonts generator for tiktok name fonts, tiktok nickname text, tiktok caption font and fonts for tiktok name.");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\/tiktok-fonts\.png/);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("body")).not.toContainText("Style your TikTok name, 80-character bio, captions and comments with 132 aesthetic, cute, bold, script, gaming and decorated Unicode fonts.");
    const content = page.getByTestId("tiktok-content");
    for (const heading of ["TikTok Fonts","TikTok Fonts: TikTok Font Generator Copy and Paste","What are TikTok fonts?","How to use this generator","TikTok font styles you can make","Where styled text works on TikTok","Username, nickname and bio rules","Symbols, names and ready-made ideas","What font does TikTok use?","Image fonts for covers and graphics","Common TikTok font problems","Tips for readable TikTok fonts","Frequently asked questions"]) {
      await expect(content).toContainText(heading);
    }
    await expect(content.locator("table")).toHaveCount(2);
    for (const href of ["https://www.lingojam.online/instagram-fonts","https://www.lingojam.online/fancy-text-generator","https://www.lingojam.online/small-text-generator","#tool"]) {
      await expect(content.locator(`a[href="${href}"]`).first()).toBeVisible();
    }
    const order = await page.evaluate(() => {
      const c=document.querySelector('[data-testid="tiktok-content"]');
      const r=document.querySelector('[aria-labelledby="related-tools-heading"]');
      const f=document.querySelector("footer");
      if(!c||!r||!f) return "missing";
      const pos=(a:Element,b:Element)=>Boolean(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING);
      return pos(c,r)&&pos(r,f)?"ok":"wrong";
    });
    expect(order).toBe("ok");
    const viewport=page.viewportSize();
    for (const testId of ["tiktok-image-intro","tiktok-image-caption"]) {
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
    // name-limit checker defaults to TikTok nickname 30, bio 80 option exists
    await page.goto("/tiktok-fonts");
    await expect(page.getByTestId("name-limit-platform")).toHaveValue("tiktok-nickname");
    await expect(page.getByTestId("name-limit-counts")).toContainText("/30");
    await page.getByTestId("name-limit-platform").selectOption("tiktok-bio");
    await expect(page.getByTestId("name-limit-counts")).toContainText("/80");
    const input=page.locator("textarea, input[type='text']").first();
    await input.fill("daily edits");
    await expect(page.locator("body")).toContainText(/𝐝𝐚𝐢𝐥𝐲|𝒹𝒶𝒾𝓁𝓎|ⓓⓐⓘⓛⓨ|ｄａｉｌｙ/);
  });
});
