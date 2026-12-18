import { expect, test } from "@playwright/test";

test.describe("Part A items 1-9 and 12", () => {
  test("1-2: search autofocus, / and Ctrl+K, Esc returns focus, no Home in Popular", async ({
    page,
  }) => {
    await page.goto("/");
    const trigger = page.getByTestId("header-search-button");
    await trigger.click();
    const modal = page.getByTestId("header-search-modal");
    await expect(modal).toBeVisible();
    await expect(modal).toContainText("Popular Live Tools");
    await expect(modal).not.toContainText("LingoJam Home");
    await expect(page.getByTestId("header-search-input")).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(modal).toHaveCount(0);
    await expect(trigger).toBeFocused();

    // "/" opens when not typing
    await page.keyboard.press("/");
    await expect(modal).toBeVisible();
    await expect(page.getByTestId("header-search-input")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(modal).toHaveCount(0);
    await expect(trigger).toBeFocused();

    // Ctrl+K opens, Ctrl+K again closes with focus return
    await page.keyboard.press("Control+k");
    await expect(modal).toBeVisible();
    await page.keyboard.press("Control+k");
    await expect(modal).toHaveCount(0);
    await expect(trigger).toBeFocused();

    // "/" while typing in the hero mini input must not open search
    const mini = page.getByTestId("hero-mini-input");
    await mini.click();
    await page.keyboard.press("/");
    await expect(modal).toHaveCount(0);
    await expect(mini).toHaveValue("/");
  });

  test("3+12: back-to-top offset, hides for toast and cookie banner, toast aria-live", async ({
    page,
  }) => {
    await page.goto("/fancy-text-generator");
    await page.evaluate(() => window.scrollTo(0, 1600));
    const backToTop = page.getByTestId("back-to-top-button");
    await expect(backToTop).toBeVisible();
    const viewport = page.viewportSize();
    if (viewport && viewport.width < 640) {
      const box = await backToTop.boundingBox();
      expect(box).toBeTruthy();
      // Raised clear of copy buttons on mobile
      expect(viewport.height - (box!.y + box!.height)).toBeGreaterThanOrEqual(
        80,
      );
    }

    // Simulated cookie banner hides it; removing the banner restores it
    await page.evaluate(() => {
      const el = document.createElement("aside");
      el.dataset.testid = "consent-banner";
      el.textContent = "cookies";
      document.body.appendChild(el);
    });
    await expect(backToTop).toHaveCount(0);
    await page.evaluate(() =>
      document.querySelector('[data-testid="consent-banner"]')?.remove(),
    );
    await expect(backToTop).toBeVisible();

    // Copying shows an aria-live toast and hides back-to-top meanwhile
    await page.locator('[data-testid^="copy-style-"]').first().click();
    const toast = page.getByTestId("copy-toast");
    await expect(toast).toBeVisible();
    await expect(toast).toHaveAttribute("aria-live", "polite");
    await expect(backToTop).toHaveCount(0);
  });

  test("4-6: tablet hero two columns, mobile illustration cap, mini generator, centered categories", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 900, height: 1100 });
    await page.goto("/");
    const heading = page.locator("#hero-heading");
    const illustration = page.getByTestId("home-hero-illustration");
    const headingBox = await heading.boundingBox();
    const illustrationBox = await illustration.boundingBox();
    expect(headingBox && illustrationBox).toBeTruthy();
    // Centered heading/intro first; tool + illustration below at 768-1024
    expect(Math.abs(headingBox!.x + headingBox!.width / 2 - 450)).toBeLessThan(2);
    expect(illustrationBox!.y).toBeGreaterThan(headingBox!.y + headingBox!.height);
    await expect(page.locator(".hero-ambient-wave")).toHaveCount(0);
    await expect(page.getByTestId("hero-intro")).toContainText(
      "Type any name or sentence and see it in bold, cursive, gothic, bubble and other styles.",
    );

    // Mini live generator
    await page.getByTestId("hero-mini-input").fill("Alex");
    await expect(page.getByTestId("hero-mini-output-bold-sans")).not.toHaveText(
      "Alex",
    );
    await expect(page.getByTestId("hero-mini-output-script")).toBeVisible();
    const seeAll = page.getByTestId("hero-mini-see-all");
    await expect(seeAll).toHaveAttribute(
      "href",
      "/fancy-text-generator?text=Alex",
    );
    await seeAll.click();
    await expect(page).toHaveURL(/\/fancy-text-generator\?text=Alex/);
    await expect(page.getByTestId("generator-input")).toHaveValue("Alex");

    // Mobile: illustration capped ~200px; categories section removed
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const mobileIllustration = await page
      .getByTestId("home-hero-illustration")
      .boundingBox();
    expect(mobileIllustration).toBeTruthy();
    expect(mobileIllustration!.height).toBeLessThanOrEqual(205);

    await expect(page.getByTestId("explore-categories-section")).toHaveCount(0);
  });

  test("7: Image Fonts preload first 4 and mark fonts loaded", async ({
    page,
  }) => {
    await page.goto("/fancy-text-generator");
    await page.getByTestId("fancy-tab-image").click();
    await expect(page.getByTestId("cursive-image-fonts")).toBeVisible();
    const preloads = page.locator(
      'link[rel="preload"][as="font"][href^="/fonts/"]',
    );
    await expect(preloads).toHaveCount(4);
    // First visible cards finish loading (skeleton clears)
    await expect
      .poll(
        async () =>
          page.locator('[data-font-loaded="true"]').count(),
        { timeout: 15000 },
      )
      .toBeGreaterThanOrEqual(4);
    await expect(page.getByTestId("image-font-preview").first()).toBeVisible();
  });

  test("8: long output single-line ellipsis with title tooltip", async ({
    page,
  }) => {
    await page.goto("/fancy-text-generator");
    const longText =
      "Alexandra The Great Creative Stylish Name For Every Social Profile";
    await page.getByTestId("generator-input").fill(longText);
    const output = page.locator('[data-testid^="style-output-"]').first();
    await expect(output).toBeVisible();
    const styles = await output.evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        whiteSpace: cs.whiteSpace,
        textOverflow: cs.textOverflow,
        overflow: cs.overflow,
        fontSize: parseFloat(cs.fontSize),
        title: el.getAttribute("title") ?? "",
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      };
    });
    expect(styles.whiteSpace).toBe("nowrap");
    expect(styles.textOverflow).toBe("ellipsis");
    expect(styles.fontSize).toBeLessThanOrEqual(17);
    expect(styles.title.length).toBeGreaterThan(20);
    expect(styles.scrollWidth).toBeGreaterThan(styles.clientWidth);
  });

  test("9+12: footer 44px mobile links and no hscroll at key widths", async ({
    page,
  }) => {
    for (const width of [320, 360, 390, 414, 768]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ["/", "/fancy-text-generator"]) {
        await page.goto(path);
        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          bodyScrollWidth: document.body.scrollWidth,
        }));
        expect(
          overflow.scrollWidth,
          `${path} @${width} documentElement`,
        ).toBeLessThanOrEqual(overflow.innerWidth + 1);
        expect(overflow.bodyScrollWidth, `${path} @${width} body`).toBeLessThanOrEqual(
          overflow.innerWidth + 1,
        );
      }
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const footerLinks = page.locator(
      '[data-testid="site-footer"] ul a, [data-testid="site-footer"] [data-testid="cookie-preferences-button"]',
    );
    const count = await footerLinks.count();
    expect(count).toBeGreaterThanOrEqual(10);
    for (let i = 0; i < count; i += 1) {
      const box = await footerLinks.nth(i).boundingBox();
      expect(box, `footer link ${i}`).toBeTruthy();
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }
  });
});
