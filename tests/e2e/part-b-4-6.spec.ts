import { expect, test } from "@playwright/test";

test.describe("Part B items 4-6", () => {
  test("4: contact keeps direct email and the feedback form submits honestly", async ({
    page,
  }) => {
    await page.goto("/contact");

    // Existing direct-email route is unchanged.
    await expect(page.getByTestId("contact-email-link")).toBeVisible();
    await expect(page.getByTestId("copy-contact-email")).toBeVisible();

    const form = page.getByTestId("feedback-form");
    await expect(form).toBeVisible();
    // Name optional: leave it empty. Type chips switch selection.
    await page.getByTestId("feedback-email").fill("visitor@example.com");
    await page.getByText("Suggestion", { exact: true }).click();
    await expect(page.getByTestId("feedback-type-suggestion")).toBeChecked();
    await page
      .getByTestId("feedback-message")
      .fill("Please add a strikethrough generator.");

    const [request] = await Promise.all([
      page.waitForRequest(
        (req) => req.url().endsWith("/api/feedback") && req.method() === "POST",
      ),
      page.getByTestId("feedback-submit").click(),
    ]);
    const sent = request.postDataJSON() as Record<string, string>;
    expect(sent.type).toBe("suggestion");
    expect(sent.pageUrl).toContain("/contact");
    expect(sent.device).toBeTruthy();
    expect(sent.os).toBeTruthy();
    expect(sent.browser).toBeTruthy();
    expect(sent.website).toBe("");

    // No webhook/email is configured in the test env, so the UI must say
    // "received" (accepted + logged), never claim an email was sent.
    const success = page.getByTestId("feedback-success");
    await expect(success).toBeVisible();
    await expect(success).toContainText("your feedback was received");
    await expect(success).not.toContainText("was sent");

    // Dark mode + no horizontal overflow with the form present.
    await page.getByTestId("theme-toggle").click();
    await page.getByTestId("feedback-send-another").click();
    await expect(page.getByTestId("feedback-form")).toBeVisible();
    await expect
      .poll(() =>
        page
          .getByTestId("feedback-form")
          .evaluate((el) => getComputedStyle(el).backgroundColor),
      )
      .not.toBe("rgb(255, 255, 255)");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("4/5: API validation, honeypot, and style-report acceptance", async ({
    request,
  }) => {
    const invalid = await request.post("/api/feedback", {
      data: { email: "bad", type: "bug", message: "hi" },
    });
    expect(invalid.status()).toBe(400);
    expect((await invalid.json()).errors.email).toBeTruthy();

    const honeypot = await request.post("/api/feedback", {
      data: {
        email: "bot@example.com",
        type: "other",
        message: "spam",
        website: "https://spam.example",
      },
    });
    expect(honeypot.status()).toBe(202);

    const badReport = await request.post("/api/report-style", {
      data: { styleId: "../nope" },
    });
    expect(badReport.status()).toBe(400);

    const report = await request.post("/api/report-style", {
      data: { styleId: "bold", pageUrl: "/fancy-text-generator", website: "" },
    });
    expect(report.status()).toBe(202);
    expect(await report.json()).toEqual({ ok: true, delivery: "logged" });

    const wrongMethod = await request.get("/api/feedback");
    expect(wrongMethod.status()).toBe(405);
  });

  test("5: card ... menu 'Looks broken on my device' reports and toasts", async ({
    page,
  }) => {
    await page.goto("/fancy-text-generator");
    await page.getByTestId("style-menu-button-bold").click();
    const item = page.getByTestId("report-style-bold");
    await expect(item).toBeVisible();
    await expect(item).toContainText("Looks broken on my device");

    const [request] = await Promise.all([
      page.waitForRequest(
        (req) =>
          req.url().endsWith("/api/report-style") && req.method() === "POST",
      ),
      item.click(),
    ]);
    const sent = request.postDataJSON() as Record<string, string>;
    expect(sent.styleId).toBe("bold");
    expect(sent.pageUrl).toContain("/fancy-text-generator");

    await expect(page.getByTestId("copy-toast")).toContainText(
      "broken-style report received",
    );

    // Reopening the menu shows the reported state and blocks duplicate sends.
    await page.getByTestId("style-menu-button-bold").click();
    await expect(page.getByTestId("report-style-bold")).toContainText("Reported");
    await expect(page.getByTestId("report-style-bold")).toBeDisabled();
    await page.keyboard.press("Escape");
  });

  test("6: blog listing covers, category chips, and client search", async ({
    page,
  }) => {
    await page.goto("/blog");

    const grid = page.getByTestId("blog-post-grid");
    await expect(grid).toBeVisible();
    const cards = grid.locator('[data-testid^="blog-post-"]');
    const total = await cards.count();
    expect(total).toBeGreaterThan(1);
    await expect(page.getByTestId("blog-result-count")).toContainText(
      `${total} articles`,
    );

    // Every card has a cover image (existing OG art) that actually loads.
    const firstCover = cards.first().locator("img");
    await expect(firstCover).toBeVisible();
    await expect
      .poll(() =>
        firstCover.evaluate((img) => (img as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0);

    // Category chip narrows to the gaming guide only.
    await page.getByTestId("blog-category-gaming").click();
    await expect(cards).toHaveCount(1);
    await expect(page.getByTestId("blog-post-free-fire-stylish-name-guide")).toBeVisible();
    await page.getByTestId("blog-category-all").click();
    await expect(cards).toHaveCount(total);

    // Search matches description text; empty state can be cleared.
    await page.getByTestId("blog-search").fill("tofu");
    await expect(cards).toHaveCount(1);
    await expect(page.getByTestId("blog-post-why-fancy-text-shows-as-boxes")).toBeVisible();
    await page.getByTestId("blog-search").fill("zzzz-no-match");
    await expect(page.getByTestId("blog-empty")).toBeVisible();
    await page.getByTestId("blog-clear-filters").click();
    await expect(cards).toHaveCount(total);

    // Dark mode card surface + no horizontal overflow.
    await page.getByTestId("theme-toggle").click();
    await expect
      .poll(() =>
        cards
          .first()
          .evaluate((el) => getComputedStyle(el).backgroundColor),
      )
      .not.toBe("rgb(255, 255, 255)");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    // Card still opens the article.
    await page.getByTestId("blog-post-how-unicode-fancy-text-works").click();
    await expect(page).toHaveURL(/\/blog\/how-unicode-fancy-text-works$/);
  });
});
