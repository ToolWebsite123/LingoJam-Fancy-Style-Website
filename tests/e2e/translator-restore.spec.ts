import { expect, test } from "@playwright/test";

/**
 * Translator restore (frontend): privacy radios + category/about/samples in
 * the editor, browse filter/sort/pagination, and the public /t page
 * (two boxes, random sentence, copy/clear/swap/share, report, about
 * read-more, related). Seeds its own translators via the publish API so it
 * does not depend on official translators existing locally.
 */
test.describe("translator restore", () => {
  test("editor visibility radios, category, about and sample sentences", async ({ page }) => {
    await page.goto("/create-translator");

    const unlisted = page.getByTestId("visibility-unlisted");
    const publicRadio = page.getByTestId("visibility-public");
    await expect(unlisted).toBeVisible();
    await expect(publicRadio).toBeVisible();
    await expect(page.getByText("Unlisted", { exact: true })).toBeVisible();
    await expect(page.getByText(/not in Browse/i)).toBeVisible();
    await expect(page.getByText(/Listed in Browse for everyone/i)).toBeVisible();

    await unlisted.check();
    await expect(unlisted).toBeChecked();
    await expect(publicRadio).not.toBeChecked();
    await publicRadio.check();
    await expect(publicRadio).toBeChecked();
    await expect(unlisted).not.toBeChecked();

    const category = page.getByTestId("translator-category");
    await expect(category).toBeVisible();
    expect(await category.locator("option").count()).toBeGreaterThan(0);

    await expect(page.getByTestId("translator-about")).toBeVisible();
    await expect(page.getByText(/300–600 words/)).toBeVisible();
    await page.getByTestId("sample-sentences").fill("Hello friend\nThank you very much");
    await expect(page.getByText(/2\/30 sentences/)).toBeVisible();
  });

  test("browse filter, sort and pagination controls", async ({ page }) => {
    await page.goto("/translators");

    await expect(page.getByTestId("browse-search")).toBeVisible();
    const filter = page.getByTestId("browse-filter");
    const sort = page.getByTestId("browse-sort");
    await expect(filter).toBeVisible();
    await expect(sort).toBeVisible();
    await expect(filter.locator("option")).toHaveCount(3);
    await expect(sort.locator("option")).toHaveCount(2);

    await filter.selectOption("official");
    await expect(filter).toHaveValue("official");
    await filter.selectOption("community");
    await expect(filter).toHaveValue("community");
    await filter.selectOption("all");

    await sort.selectOption("newest");
    await expect(sort).toHaveValue("newest");
    await sort.selectOption("popular");
    await expect(sort).toHaveValue("popular");

    await expect(page.getByTestId("browse-page-info")).toContainText(/Page 1/);
    await expect(page.getByTestId("browse-prev")).toBeDisabled();
    await expect(page.getByTestId("browse-next")).toBeVisible();
    // My / Samples sections are still present.
    await expect(page.getByRole("heading", { name: "My Translators" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Sample Translators" })).toBeVisible();
  });

  test("public page boxes, random, report, about and related", async ({ page, request }) => {
    const stamp = Date.now().toString(36);
    const name = `Restore Speak ${stamp}`;
    const about = Array.from(
      { length: 30 },
      (_, i) => `Sentence ${i + 1} explains how this restore test translator works for visitors.`,
    ).join(" ");

    // Use a real category value from the editor so related-matching works.
    await page.goto("/create-translator");
    const category = await page
      .getByTestId("translator-category")
      .locator("option")
      .first()
      .getAttribute("value");

    const seed = async (seedName: string) => {
      const res = await request.post("/api/translators", {
        headers: { "x-forwarded-for": `10.${Math.floor(Math.random()*250)}.${Math.floor(Math.random()*250)}.${Math.floor(Math.random()*250)}` },
        data: {
          name: seedName,
          subtitle: "Restore test translator",
          lang1: "English",
          lang2: "Restore Speak",
          description: "Seeded by the translator-restore e2e spec.",
          isPrivate: false,
          reverse: true,
          category: category ?? undefined,
          about,
          sampleSentences: ["Hello friend, thank you!"],
          words: [["hello", "hewwo"], ["friend", "fwiend"], ["thank", "fank"], ["you", "yuw"]],
          phrases: [["thank you", "fank yuw"]],
          prefixes: [],
          suffixes: [],
          infix: [],
          regex: [],
          website: "",
        },
      });
      expect(res.ok(), `seed publish failed: ${res.status()}`).toBeTruthy();
      const data = await res.json();
      const slug = data.slug ?? String(data.url ?? "").replace("/t/", "");
      expect(slug).toBeTruthy();
      return slug as string;
    };

    // A sibling in the same category so Related has something to show.
    await seed(`Restore Sibling ${stamp}`);
    const slug = await seed(name);

    await page.goto(`/t/${slug}`);
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
    await expect(page.getByText(/\d+ rules?/).first()).toBeVisible();

    // Two large boxes + action buttons.
    const input = page.getByTestId("public-input");
    const output = page.getByTestId("public-output");
    await expect(input).toBeVisible();
    await expect(output).toBeVisible();
    await expect(page.getByTestId("public-copy")).toBeVisible();
    await expect(page.getByTestId("public-clear")).toBeVisible();
    await expect(page.getByTestId("public-swap")).toBeVisible();
    await expect(page.getByTestId("public-share")).toBeVisible();

    // Random sentence fills the input and translates it.
    await page.getByTestId("random-sentence").click();
    await expect(input).toHaveValue("Hello friend, thank you!");
    await expect(output).not.toHaveValue("");
    await expect(output).toHaveValue(/hewwo/i);

    // Swap direction, then clear.
    await page.getByTestId("public-swap").click();
    await expect(input).not.toHaveValue("Hello friend, thank you!");
    await page.getByTestId("public-clear").click();
    await expect(input).toHaveValue("");

    // About is present, collapsed, and expands with Read more.
    const aboutSection = page.getByTestId("translator-about");
    await expect(aboutSection).toBeVisible();
    const toggle = page.getByTestId("about-toggle");
    await expect(toggle).toContainText(/Read more/);
    const collapsedLength = (await aboutSection.innerText()).length;
    await toggle.click();
    await expect(toggle).toContainText(/Read less/);
    expect((await aboutSection.innerText()).length).toBeGreaterThan(collapsedLength);

    // Related translators section is present.
    await expect(page.getByTestId("related-translators")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Related translators" }),
    ).toBeVisible();

    // Report flow.
    await page.getByTestId("report-open").click();
    await expect(page.getByTestId("report-form")).toBeVisible();
    await page.getByTestId("report-reason").selectOption("spam");
    await page.getByTestId("report-note").fill("Restore e2e report");
    await page.getByTestId("report-submit").click();
    await expect(page.getByText(/Report sent/)).toBeVisible();

    // Browse finds the seeded translator under Community, not Official.
    await page.goto("/translators");
    await page.getByTestId("browse-search").fill(name);
    await page.getByTestId("browse-filter").selectOption("community");
    await expect(page.getByRole("heading", { name })).toBeVisible();
    await page.getByTestId("browse-filter").selectOption("official");
    await expect(page.getByRole("heading", { name })).toHaveCount(0);
  });
});
