import { expect, test } from "@playwright/test";

test.describe("Small Caps Generator page content", () => {
  test("meta, H1, sections, tables, links, images, FAQ schema, related order, tool, no overflow", async ({ page }) => {
    await page.goto("/small-caps-generator");
    await expect(page).toHaveTitle("Small Caps Generator: Small Caps Font Copy and Paste Text");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", "Small caps generator for small caps copy and paste, small caps fonts and small caps text online free.");
    await expect(page.locator("h1")).toHaveCount(1);
    const content = page.getByTestId("small-caps-content");
    for (const heading of ["Small Caps Generator","What is small caps text?","How to use the small caps generator","Small caps styles you can make","Small caps alphabet, letters and numbers","Why do Q and X look different?","Where small caps works","Character limits and how small caps count","Small caps vs a real font","Common small caps problems","Tips for using small caps well","Frequently asked questions"]) {
      await expect(content).toContainText(heading);
    }
    await expect(content.locator("table")).toHaveCount(5);
    for (const href of ["/bold-font-generator","/instagram-fonts","/fancy-text-generator","#tool"]) {
      await expect(content.locator(`a[href="${href}"]`).first()).toBeVisible();
    }
    await expect(content).not.toContainText("For platform-ready lines");
    const order = await page.evaluate(() => {
      const c=document.querySelector('[data-testid="small-caps-content"]');
      const r=document.querySelector('[aria-labelledby="related-tools-heading"]');
      const f=document.querySelector("footer");
      if(!c||!r||!f) return "missing";
      const pos=(a:Element,b:Element)=>Boolean(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING);
      return pos(c,r)&&pos(r,f)?"ok":"wrong";
    });
    expect(order).toBe("ok");
    for (const testId of ["small-caps-image-intro","small-caps-image-bio"]) {
      const img=page.getByTestId(testId);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
    }
    const faqCount = await page.evaluate(() => {
      const scripts=[...document.querySelectorAll('script[type="application/ld+json"]')];
      for(const s of scripts){ try{ const j=JSON.parse(s.textContent||"{}"); if(j["@type"]==="FAQPage") return j.mainEntity?.length||0; }catch{} }
      return 0;
    });
    expect(faqCount).toBe(11);
    const viewport=page.viewportSize();
    if(viewport && viewport.width<640){
      const diffs=await content.locator("table").evaluateAll((tables)=>tables.map(t=>t.parentElement?t.parentElement.scrollWidth-t.parentElement.clientWidth:0));
      for(const d of diffs) expect(d).toBeLessThanOrEqual(0);
      const bodyOverflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
      expect(bodyOverflow).toBeLessThanOrEqual(0);
    }
    // tool still works: type and see small caps output
    await page.goto("/small-caps-generator");
    const input=page.locator("textarea, input[type='text']").first();
    await input.fill("Hello");
    await expect(page.locator("body")).toContainText("ʜᴇʟʟᴏ");
  });
});
