import { expect, test } from "@playwright/test";

/** Complete gaps: regex, appearance, ordering, embed, analytics, suggestions, browse sort. */
test.describe("translator complete sweep", () => {
  test("regex + appearance + ordering + publish + suggest + approve + embed", async ({ page, request }) => {
    const name = `Complete Speak ${Date.now().toString(36)}`;
    await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.${Math.floor(Math.random()*250)}.${Math.floor(Math.random()*250)}.${Math.floor(Math.random()*250)}` }); // unique IP: publish limit is 5/hr/IP
    await page.goto("/create-translator");
    await page.getByLabel("Translator name").fill(name);

    // Regex tab: invalid pattern warning, then valid rule
    await page.getByRole("tab", { name: /Regex/ }).click();
    await page.getByTestId("rules-left").fill("(a+)+$");
    await page.getByTestId("rules-right").fill("boom");
    await expect(page.getByText(/Nested quantifiers/)).toBeVisible();
    await page.getByTestId("rules-left").fill("rain");
    await page.getByTestId("rules-right").fill("cake");
    await expect(page.getByText(/Nested quantifiers/)).toHaveCount(0);

    // Appearance + ordering
    await page.getByTestId("theme-ocean").click();
    await expect(page.getByTestId("theme-ocean")).toHaveAttribute("aria-checked", "true");
    await page.getByTestId("appearance-fontsize").selectOption("lg");
    await page.getByTestId("ordering-input").fill("{{2}} {{1}}");

    // Live preview: hello friend -> ordering swaps; rain -> cake via regex
    await page.getByTestId("preview-input").fill("hello friend rain");
    await expect(page.getByTestId("preview-forward")).toHaveText("fwiend hewwo cake");

    // Publish
    await page.getByRole("button", { name: /Publish — Get Public Page/ }).click();
    await expect(page.getByText("Your translator is published")).toBeVisible();
    const publicHref = await page.locator('a[href^="/t/"]').first().getAttribute("href");
    const editHref = await page.locator('a[href^="/create-translator?slug="]').first().getAttribute("href");
    expect(publicHref).toMatch(/^\/t\//);
    expect(editHref).toContain("edit=");
    const slug = publicHref!.replace("/t/", "");

    // Public page: theme applied, suggestion form works
    await page.goto(publicHref!);
    await page.getByTestId("public-input").fill("hello rain");
    await expect(page.getByTestId("public-output")).toHaveValue("cake hewwo");
    await page.getByTestId("suggest-from").fill("cat");
    await page.getByTestId("suggest-to").fill("kitty");
    await page.getByTestId("suggest-submit").click();
    await expect(page.getByText(/Suggestion sent/)).toBeVisible();

    // Suggestion API guards
    const noToken = await request.get(`/api/translators/${slug}/suggestions`);
    expect(noToken.status()).toBe(403);
    const spam = await request.post(`/api/translators/${slug}/suggestions`, {
      data: { fromWord: "x", toWord: "y", website: "spam" },
    });
    expect(spam.status()).toBe(400);

    // Embed page: translator present, site footer hidden
    await page.goto(`/embed/${slug}`);
    await expect(page.getByTestId("public-input")).toBeVisible();
    await expect(page.locator('[data-testid="site-footer"]')).toBeHidden();
    await page.getByTestId("public-input").fill("hello");
    await expect(page.getByTestId("public-output")).toHaveValue("hewwo");

    // Edit mode: analytics + approve suggestion
    await page.goto(editHref!);
    await expect(page.getByText("📊 Analytics")).toBeVisible();
    await expect(page.getByTestId("analytics-views")).toBeVisible();
    await expect(page.getByText("cat → kitty")).toBeVisible();
    await page.locator('[data-testid^="suggestion-approve-"]').first().click();
    await expect(page.getByText(/Suggestion approved/)).toBeVisible();

    // Approved word now translates on public page
    await page.goto(publicHref!);
    await page.getByTestId("public-input").fill("cat");
    await expect(page.getByTestId("public-output")).toHaveValue("kitty");

    // Browse: sort control + community lists it
    await page.goto("/translators");
    await page.getByTestId("browse-sort").selectOption("popular");
    await expect(page.getByRole("heading", { name })).toBeVisible();
    const list = await (await request.get("/api/translators?sort=popular&limit=5")).json();
    expect(Array.isArray(list.translators)).toBe(true);
    expect(typeof list.total).toBe("number");

    // Regression
    for (const [path, title] of [["/", /LingoJam/], ["/fancy-text-generator", /Fancy/], ["/tiktok-fonts", /TikTok/]] as const) {
      await page.goto(path);
      await expect(page).toHaveTitle(title);
    }
  });
});
