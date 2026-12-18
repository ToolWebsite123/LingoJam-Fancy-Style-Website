import { expect, test } from "@playwright/test";

test.describe("Part B items 7-8: Urdu stylish text + Bio Builder", () => {
  test("7: Urdu page is RTL, kashida stretches joining letters, copy works", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/urdu-stylish-text");
    await expect(page).toHaveTitle(/Urdu Stylish Text Generator/);

    const input = page.getByTestId("urdu-input");
    await expect(input).toHaveAttribute("dir", "rtl");
    await expect(input).toHaveAttribute("lang", "ur");

    await input.fill("محبت");
    const kashida = page.getByTestId("urdu-output-kashida-medium");
    await expect(kashida).toHaveAttribute("dir", "rtl");
    await expect(kashida).toHaveAttribute("lang", "ur");
    await expect(kashida).toContainText("ـ"); // tatweel present

    // 60+ variant cards, then category filter narrows them.
    const cards = page.locator("[data-testid^='urdu-card-']");
    expect(await cards.count()).toBeGreaterThanOrEqual(60);
    await page.getByTestId("urdu-category-islamic").click();
    expect(await cards.count()).toBeLessThan(20);
    await page.getByTestId("urdu-category-all").click();

    // TRY preset fills the input.
    await page.getByTestId("urdu-try-پاکستان").click();
    await expect(input).toHaveValue("پاکستان");

    // Alphabet letter appends.
    await page.getByTestId("urdu-letter-ے").click();
    await expect(input).toHaveValue("پاکستانے");

    // Copy a card and verify the clipboard payload.
    await input.fill("احمد");
    await page.getByTestId("urdu-copy-frame-royal-wings").click();
    await expect(page.getByTestId("urdu-toast")).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("احمد");
    expect(copied).toContain("꧁");

    // Dark mode + no horizontal overflow.
    await page.getByTestId("theme-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("8: Bio Builder edits, reorders, counts per platform and copies", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/bio-builder");
    await expect(page).toHaveTitle(/Bio Builder/);

    // Default Instagram counter + exact output; no preview mockup panel.
    await expect(page.getByTestId("bio-counter")).toContainText("/ 150");
    await expect(page.getByTestId("platform-preview-output")).toHaveCount(0);
    await expect(page.getByTestId("bio-output")).toContainText("─ ✦ ─");

    // Platform switch updates limit.
    await page.getByTestId("bio-platform-tiktok").click();
    await expect(page.getByTestId("bio-counter")).toContainText("/ 80");
    await page.getByTestId("bio-platform-free-fire").click();
    await expect(page.getByTestId("bio-counter")).toContainText("/ 50");
    await expect(page.getByTestId("platform-preview-stage")).toHaveCount(0);
    await page.getByTestId("bio-platform-instagram").click();

    // Edit a line + change its style.
    await page.getByTestId("bio-text-0").fill("Ayesha");
    await page.getByTestId("bio-style-0").selectOption("bold-sans");
    await expect(page.getByTestId("bio-output")).toContainText("𝗔𝘆𝗲𝘀𝗵𝗮");

    // Emoji picker appends to the selected line.
    await page.getByTestId("bio-text-0").click();
    await page.getByTestId("bio-symbol-🌙").click();
    await expect(page.getByTestId("bio-text-0")).toHaveValue("Ayesha 🌙");

    // Add a line, insert a divider, reorder, delete.
    const lineCount = await page.locator("[data-testid^='bio-line-']").count();
    await page.getByTestId("bio-add-line").click();
    await expect(page.locator("[data-testid^='bio-line-']")).toHaveCount(
      lineCount + 1,
    );
    await page.getByTestId("bio-divider-insert-✦ ✦ ✦").click();
    await expect(page.getByTestId("bio-output")).toContainText("✦ ✦ ✦");

    // Fill the added line so the reorder is visible in the composed bio
    // (swapping with an empty line would not change the output).
    await page.getByTestId("bio-text-1").fill("new line");
    const before = await page.getByTestId("bio-output").innerText();
    await page.getByTestId("bio-move-down-0").click();
    const after = await page.getByTestId("bio-output").innerText();
    expect(after).not.toBe(before);

    // Preset after edits asks before overwriting.
    await page.getByTestId("bio-preset-ff-attitude").click();
    await expect(page.getByTestId("bio-preset-confirm")).toBeVisible();
    await page.getByTestId("bio-preset-replace").click();
    await expect(page.getByTestId("bio-output")).toContainText("𝗛𝗘𝗔𝗗𝗦𝗛𝗢𝗧");
    await expect(page.getByTestId("bio-counter")).toContainText("/ 50");

    // Copy whole bio.
    await page.getByTestId("bio-copy").click();
    await expect(page.getByTestId("bio-toast")).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("𝗛𝗘𝗔𝗗𝗦𝗛𝗢𝗧");
    expect(copied.split("\n").length).toBeGreaterThanOrEqual(3);

    // Dark mode + no horizontal overflow.
    await page.getByTestId("theme-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("7-8: both pages are in nav/tools/sitemap sources", async ({
    page,
    request,
  }) => {
    await page.goto("/tools");
    await expect(
      page.locator("a[href='/urdu-stylish-text']").first(),
    ).toBeVisible();
    await expect(page.locator("a[href='/bio-builder']").first()).toBeVisible();

    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/urdu-stylish-text");
    expect(sitemap).toContain("/bio-builder");
  });
});
