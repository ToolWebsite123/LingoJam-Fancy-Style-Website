import { expect, test } from "@playwright/test";

test.describe("Part B items 1-3", () => {
  test("1: header favorites drawer — badge, live preview, copy, remove, persistence, dark", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/fancy-text-generator");
    await page.getByTestId("generator-input").fill("Shadow King");

    // Favorite Bold from its card menu; header badge syncs.
    await page.getByTestId("style-menu-button-bold").click();
    await page.getByTestId("favorite-style-bold").click();
    await expect(page.getByTestId("header-favorites-count")).toHaveText("1");

    // Open drawer: preview uses the current input text.
    await page.getByTestId("header-favorites-button").click();
    const drawer = page.getByTestId("favorites-drawer");
    await expect(drawer).toBeVisible();
    await expect(page.getByTestId("favorite-drawer-preview-bold")).toHaveText(
      "𝐒𝐡𝐚𝐝𝐨𝐰 𝐊𝐢𝐧𝐠",
    );

    // Copy from the drawer.
    await page.getByTestId("favorite-drawer-copy-bold").click();
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe("𝐒𝐡𝐚𝐝𝐨𝐰 𝐊𝐢𝐧𝐠");

    // Close, change current text, reopen: preview follows live input.
    await page.getByTestId("favorites-drawer-close").click();
    await expect(drawer).toHaveCount(0);
    await page.getByTestId("generator-input").fill("Dream");
    await page.getByTestId("header-favorites-button").click();
    await expect(page.getByTestId("favorite-drawer-preview-bold")).toHaveText(
      "𝐃𝐫𝐞𝐚𝐦",
    );

    // Persistence across reload + dark mode drawer.
    await page.reload();
    await expect(page.getByTestId("header-favorites-count")).toHaveText("1");
    await page.getByTestId("theme-toggle").click();
    await page.getByTestId("header-favorites-button").click();
    await expect(page.getByTestId("favorites-drawer")).toBeVisible();
    await expect(page.getByTestId("favorite-drawer-item-bold")).toBeVisible();
    const drawerBg = await page
      .getByTestId("favorites-drawer")
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(drawerBg).not.toBe("rgb(255, 255, 255)");

    // Remove from drawer syncs badge + card heart.
    await page.getByTestId("favorite-drawer-remove-bold").click();
    await expect(page.getByTestId("favorites-drawer-empty")).toBeVisible();
    await expect(page.getByTestId("header-favorites-count")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("favorites-drawer")).toHaveCount(0);
    await page.getByTestId("style-menu-button-bold").click();
    await expect(page.getByTestId("favorite-style-bold")).toHaveAttribute(
      "data-favorited",
      "false",
    );

    // No horizontal scroll with the extra header button.
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("2: Share button copies ?text=&style= URL; opening prefills + highlights", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    // Force the copy fallback (native share covered by unit + mobile test).
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "share", {
        value: undefined,
        configurable: true,
      });
    });
    await page.goto("/fancy-text-generator");
    await page.getByTestId("generator-input").fill("Ali 2026");
    await page.getByTestId("share-button").click();
    await expect(page.getByTestId("copy-toast")).toContainText(
      "Share link copied",
    );
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toMatch(
      /\/fancy-text-generator\?text=Ali\+2026&style=[a-z0-9-]+$/,
    );

    // Opening the shared URL prefills and highlights the style card.
    const url = new URL(copied);
    await page.goto(`${url.pathname}${url.search}`);
    await expect(page.getByTestId("generator-input")).toHaveValue("Ali 2026");
    const highlighted = page.locator('[data-highlighted="true"]');
    await expect(highlighted).toHaveCount(1);
    await expect(highlighted).toBeVisible();
    await expect(page.getByTestId("surprise-pick-card")).toContainText(
      "Shared Style",
    );
  });

  test("2: shared deep-catalog style is rendered via windowed list and scrolled into view", async ({
    page,
  }) => {
    await page.goto(
      "/fancy-text-generator?text=Deep+Test&style=ig-music-bio",
    );
    await expect(page.getByTestId("generator-input")).toHaveValue("Deep Test");
    const card = page.getByTestId("style-card-ig-music-bio");
    await expect(card).toBeVisible({ timeout: 10_000 });
    await expect(card).toHaveAttribute("data-highlighted", "true");
    // Windowed renderer engaged instead of rendering the whole catalog.
    await expect(page.getByTestId("style-grid")).toHaveAttribute(
      "data-windowed",
      "true",
    );
    const rendered = await page
      .locator('[data-testid^="style-card-"]')
      .count();
    expect(rendered).toBeLessThan(240);
    // Card is inside the viewport after the scroll.
    await expect
      .poll(async () => {
        const box = await card.boundingBox();
        const viewport = page.viewportSize();
        if (!box || !viewport) return false;
        return box.y >= 0 && box.y + box.height <= viewport.height;
      })
      .toBe(true);
  });

  test("2: curated page Share button shares its own path + selected style", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "share", {
        value: undefined,
        configurable: true,
      });
    });
    await page.goto("/cursive-font-generator");
    await page.getByTestId("cursive-share-button").click();
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toMatch(
        /\/cursive-font-generator\?text=Hello\+Beautiful&style=bold-script$/,
      );
  });

  test("2: Web Share API used on coarse-pointer (mobile) devices", async ({
    page,
  }) => {
    const viewport = page.viewportSize();
    test.skip(
      !viewport || viewport.width >= 640,
      "coarse-pointer share path is mobile-only",
    );
    await page.addInitScript(() => {
      const w = window as unknown as { __shared?: unknown };
      Object.defineProperty(navigator, "share", {
        value: async (data: unknown) => {
          w.__shared = data;
        },
        configurable: true,
      });
    });
    await page.goto("/fancy-text-generator");
    await page.getByTestId("generator-input").fill("Mobile Share");
    await page.getByTestId("share-button").click();
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            (window as unknown as { __shared?: { url?: string } }).__shared
              ?.url ?? "",
        ),
      )
      .toMatch(/\/fancy-text-generator\?text=Mobile\+Share&style=[a-z0-9-]+$/);
  });

  test("3: service worker registers, caches pages, tool page works offline", async ({
    page,
    context,
  }) => {
    await page.goto("/");
    const scope = await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready;
      return registration.scope;
    });
    expect(scope).toContain("127.0.0.1");
    await expect
      .poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null))
      .toBe(true);

    // Visit a tool page online so it lands in the runtime page cache.
    await page.goto("/bold-font-generator");
    await expect(page.getByTestId("bold-shared-input")).toBeVisible();
    const cacheNames = await page.evaluate(() => caches.keys());
    expect(cacheNames).toContain("lingojam-pages-v1");

    await context.setOffline(true);
    try {
      await page.reload();
      await expect(page.getByTestId("bold-shared-input")).toBeVisible();
      // Precached fancy generator also loads offline.
      await page.goto("/fancy-text-generator");
      await expect(page.getByTestId("generator-input")).toBeVisible();
    } finally {
      await context.setOffline(false);
    }
  });

  test("3: Install app button appears only on beforeinstallprompt and prompts once", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByTestId("install-app-button")).toHaveCount(0);

    await page.evaluate(() => {
      const w = window as unknown as { __prompted?: boolean };
      const event = new Event("beforeinstallprompt") as Event & {
        prompt: () => Promise<void>;
        userChoice: Promise<{ outcome: string; platform: string }>;
      };
      event.prompt = async () => {
        w.__prompted = true;
      };
      event.userChoice = Promise.resolve({
        outcome: "accepted",
        platform: "web",
      });
      window.dispatchEvent(event);
    });

    const button = page.getByTestId("install-app-button");
    await button.scrollIntoViewIfNeeded();
    await expect(button).toBeVisible();
    await button.click();
    await expect
      .poll(() =>
        page.evaluate(
          () => (window as unknown as { __prompted?: boolean }).__prompted,
        ),
      )
      .toBe(true);
    await expect(button).toHaveCount(0);
  });
});
