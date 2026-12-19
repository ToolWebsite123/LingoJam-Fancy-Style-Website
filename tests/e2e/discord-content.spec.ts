import { expect, test } from "@playwright/test";

test.describe("Discord Fonts page content", () => {
  test("meta, H1, no hero intro, sections, tables, links, images, FAQ schema, related order, checker, tool, no overflow", async ({ page }) => {
    await page.goto("/discord-fonts");
    await expect(page).toHaveTitle("Discord Fonts: Discord Fonts Copy and Paste Name Generator");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", "Discord fonts copy and paste for discord name fonts and discord channel fonts, with discord font commands.");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\/discord-fonts\.png/);
    await expect(page.locator("h1")).toHaveCount(1);
    // hero intro hidden
    await expect(page.locator("body")).not.toContainText("132 gaming, gothic, bold and cute Unicode styles for your Discord display name, nickname, bio and channels.");
    const content = page.getByTestId("discord-content");
    for (const heading of ["Discord Fonts","Discord Fonts: Discord Font Generator Copy and Paste","What are Discord fonts?","How to use this generator","Discord font styles you can make","Discord Markdown: formatting inside messages","Coloured text with ANSI code blocks","Where styled text works on Discord","Character limits and counting","Nitro name styles and server tags","Symbols, names and ready-made ideas","Image fonts for server graphics","Common Discord font problems","Tips for readable styled names","Frequently asked questions"]) {
      await expect(content).toContainText(heading);
    }
    await expect(content.locator("table")).toHaveCount(3);
    for (const href of ["https://www.lingojam.online/small-text-generator","https://www.lingojam.online/fancy-text-generator","https://www.lingojam.online/instagram-fonts","#tool"]) {
      await expect(content.locator(`a[href="${href}"]`).first()).toBeVisible();
    }
    const order = await page.evaluate(() => {
      const c=document.querySelector('[data-testid="discord-content"]');
      const r=document.querySelector('[aria-labelledby="related-tools-heading"]');
      const f=document.querySelector("footer");
      if(!c||!r||!f) return "missing";
      const pos=(a:Element,b:Element)=>Boolean(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING);
      return pos(c,r)&&pos(r,f)?"ok":"wrong";
    });
    expect(order).toBe("ok");
    const viewport=page.viewportSize();
    for (const testId of ["discord-image-intro","discord-image-channels"]) {
      const img=page.getByTestId(testId);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      const box=await img.boundingBox();
      expect(box).not.toBeNull();
      if(viewport && viewport.width>=1024 && box){
        // right-side column, 460px wide on desktop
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
    // name-limit checker defaults to Discord, limit 32
    await page.goto("/discord-fonts");
    await expect(page.getByTestId("name-limit-platform")).toHaveValue("discord");
    await expect(page.getByTestId("name-limit-counts")).toContainText("/32");
    // tool still works: type and see a styled output
    const input=page.locator("textarea, input[type='text']").first();
    await input.fill("Nova");
    await expect(page.locator("body")).toContainText(/𝐍𝐨𝐯𝐚|𝕹𝖔𝖛𝖆|Ⓝⓞⓥⓐ|𝔑𝔬𝔳𝔞|Ｎｏｖａ/);
  });
});
