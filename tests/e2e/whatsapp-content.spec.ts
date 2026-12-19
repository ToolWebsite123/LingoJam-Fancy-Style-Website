import { expect, test } from "@playwright/test";

test.describe("WhatsApp Fonts page content", () => {
  test("meta, H1, no hero intro, sections, tables, links, images, FAQ schema, related order, checker, tool, no overflow", async ({ page }) => {
    await page.goto("/whatsapp-fonts");
    await expect(page).toHaveTitle("WhatsApp Font Generator: Copy and Paste Stylish Name Text");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", "WhatsApp font generator copy and paste stylish text, whatsapp small text and symbols for whatsapp status.");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\/whatsapp-fonts\.png/);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("body")).not.toContainText("Style your WhatsApp profile name, About line, status and group names with 132 bold, script, aesthetic, cute, gothic and decorated Unicode fonts.");
    const content = page.getByTestId("whatsapp-content");
    for (const heading of ["WhatsApp Fonts","WhatsApp Font Generator: Copy and Paste Stylish Text","What is a WhatsApp font generator and how does it work?","How to use this whatsapp font generator","WhatsApp font styles you can make","Built-in WhatsApp formatting codes","Where styled text works on WhatsApp","Name, About and status rules","Symbols, names and ready-made ideas","Image fonts in this whatsapp font generator","Common WhatsApp font problems","Tips for readable WhatsApp fonts","Frequently asked questions"]) {
      await expect(content).toContainText(heading);
    }
    await expect(content.locator("table")).toHaveCount(3);
    for (const href of ["https://www.lingojam.online/small-text-generator","https://www.lingojam.online/fancy-text-generator","https://www.lingojam.online/instagram-fonts","#tool"]) {
      await expect(content.locator(`a[href="${href}"]`).first()).toBeVisible();
    }
    const order = await page.evaluate(() => {
      const c=document.querySelector('[data-testid="whatsapp-content"]');
      const r=document.querySelector('[aria-labelledby="related-tools-heading"]');
      const f=document.querySelector("footer");
      if(!c||!r||!f) return "missing";
      const pos=(a:Element,b:Element)=>Boolean(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING);
      return pos(c,r)&&pos(r,f)?"ok":"wrong";
    });
    expect(order).toBe("ok");
    const viewport=page.viewportSize();
    for (const testId of ["whatsapp-image-intro","whatsapp-image-status"]) {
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
    // name-limit checker defaults to WhatsApp name 25
    await page.goto("/whatsapp-fonts");
    await expect(page.getByTestId("name-limit-platform")).toHaveValue("whatsapp");
    await expect(page.getByTestId("name-limit-counts")).toContainText("/25");
    const input=page.locator("textarea, input[type='text']").first();
    await input.fill("Good Morning");
    await expect(page.locator("body")).toContainText(/𝐆𝐨𝐨𝐝|𝒢ℴℴ𝒹|Ⓖⓞⓞⓓ|𝔊𝔬𝔬𝔡/);
  });
});
