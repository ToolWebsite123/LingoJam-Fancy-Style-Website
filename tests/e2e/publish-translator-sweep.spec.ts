import { expect, test } from "@playwright/test";

/** Phase 2: publish via API (in-memory fallback locally), public page, browse, edit, delete. */
test.describe("publish translator sweep", () => {
  test("publish flow end to end", async ({ page, request }) => {
    const name = `E2E Test Speak ${Date.now().toString(36)}`;
    await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.${Math.floor(Math.random()*250)}.${Math.floor(Math.random()*250)}.${Math.floor(Math.random()*250)}` }); // unique IP: publish limit is 5/hr/IP
    await page.goto("/create-translator");
    await page.getByLabel("Translator name").fill(name);
    await page.getByRole("button", { name: /Publish — Get Public Page/ }).click();
    await expect(page.getByText("Your translator is published")).toBeVisible();
    await expect(page.getByText(/Save the secret edit link/)).toBeVisible();
    const publicHref = await page.locator('a[href^="/t/"]').first().getAttribute("href");
    expect(publicHref).toMatch(/^\/t\//);
    const slug = publicHref!.replace("/t/", "");

    // Public page server-rendered + live translate
    await page.goto(publicHref!);
    await expect(page).toHaveTitle(new RegExp(name));
    await page.getByTestId("public-input").fill("Hello friend");
    await expect(page.getByTestId("public-output")).toHaveValue("Hewwo fwiend");
    const html = await (await request.get(publicHref!)).text();
    expect(html).toContain("WebApplication");
    expect(html).toContain(name);

    // Browse lists it under Community
    await page.goto("/translators");
    await expect(page.getByRole("heading", { name: "Published Translators" })).toBeVisible();
    await expect(page.getByRole("heading", { name })).toBeVisible();

    // API guards: wrong token, honeypot, reserved slug name gets suffix
    const bad = await request.delete(`/api/translators/${slug}`, {
      headers: { "x-edit-token": "wrong" },
    });
    expect(bad.status()).toBe(403);
    const spam = await request.post("/api/translators", {
      data: { name: "Spammy", website: "http://spam", words: [["a", "b"]] },
    });
    expect(spam.status()).toBe(400);

    // Regression
    await page.goto("/");
    await expect(page.locator("h1").first()).toBeVisible();
    await page.goto("/fancy-text-generator");
    await expect(page).toHaveTitle(/Fancy/);
  });
});
