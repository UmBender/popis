import { expect, test } from "@playwright/test";

// T79 AC-4: the group body opens in 180 ms (none with reduced motion), and
// no open group makes the page scroll at 1280x720.

const GROUPS = ["Hoje", "Cálculo", "Código", "Maratona", "Referência", "Agenda"];

const duration = (page: import("@playwright/test").Page) =>
  page
    .locator(".tree .group-body")
    .first()
    .evaluate((el) => getComputedStyle(el).transitionDuration);

test("group bodies animate their height in 0.18s", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "▸ Hoje" })).toBeVisible();
  expect(await duration(page)).toBe("0.18s");
});

test("group bodies do not animate with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "▸ Hoje" })).toBeVisible();
  expect(await duration(page)).toBe("0s");
});

test("each group opened alone fits 1280x720 without scrolling the page", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  for (const label of GROUPS) {
    await page.getByRole("button", { name: `▸ ${label}` }).click();
    await expect(page.getByRole("button", { name: `▾ ${label}` })).toBeVisible();
    await expect(page.locator(".tree button.folder[aria-expanded='true']")).toHaveCount(1);
    const overflow = await page.evaluate(() => {
      const root = document.scrollingElement ?? document.documentElement;
      return root.scrollHeight - window.innerHeight;
    });
    expect(overflow, `${label} open`).toBeLessThanOrEqual(0);
    await page.getByRole("button", { name: `▾ ${label}` }).click();
  }
});
