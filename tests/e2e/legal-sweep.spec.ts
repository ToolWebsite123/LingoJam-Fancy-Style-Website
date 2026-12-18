import { test, expect } from "@playwright/test";
const slugs=["about","contact","privacy-policy","cookie-policy","terms","disclaimer","accessibility"];
for(const slug of slugs){
 test(slug, async({page})=>{
  const errors:string[]=[]; page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await page.goto("/"+slug);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByText("On this page", { exact: true })).toBeVisible();
  expect(await page.locator("article table").count()).toBeGreaterThanOrEqual(2);
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
  if(slug==="privacy-policy") await page.screenshot({path:`/home/hatch/workspace/your_files/legal-privacy-${test.info().project.name}.png`,fullPage:false});
 });
}
