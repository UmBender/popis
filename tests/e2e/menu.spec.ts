import { expect, test } from "@playwright/test";
import { pickItem } from "./tree";

// T79 AC-4: the group body opens in 180 ms (none with reduced motion), and
// no open group makes the page scroll at 1280x720.
// T84 AC-1: the menu opens, collapses and picks items by click and Tab with Enter/Space,
// without numeric shortcuts or Vim-style keys.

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

test("the menu opens, collapses and picks items by click and Tab with Enter and Space", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");

  // No item shows a shortcut number.
  await page.getByRole("button", { name: "▸ Cálculo" }).click();
  await expect(page.locator(".tree .tree-item kbd")).toHaveCount(0);

  // Pick by click, collapse and reopen with ☰ (persists across reload).
  await page.getByRole("radio", { name: "Fatoração" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fatoração");

  const menu = page.getByRole("button", { name: "Menu" });
  const tree = page.getByRole("radiogroup", { name: "Treinos" });
  await menu.click();
  await expect(tree).toBeHidden();
  await page.reload();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await menu.click();
  await expect(tree).toBeVisible();

  // Tab walks from the group button to each radio inside the open group; Enter picks without starting.
  await page.getByRole("button", { name: "▸ Cálculo" }).click();
  const calcBtn = page.getByRole("button", { name: "▾ Cálculo" });
  await calcBtn.focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("radio", { name: "Aritmética" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("radio", { name: "Álgebra" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("radio", { name: "Álgebra" })).toBeChecked();
  await expect(page.getByTestId("prompt")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Álgebra");

  // Space on a group button opens it; Space on a radio picks it.
  const maratonaBtn = page.getByRole("button", { name: "▸ Maratona" });
  await maratonaBtn.focus();
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: "▾ Maratona" })).toBeVisible();
  const placar = page.getByRole("radio", { name: "Placar" });
  await placar.focus();
  await page.keyboard.press("Space");
  await expect(placar).toBeChecked();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Maratona");
});

test("removed menu shortcuts (j, k, h, l, arrows, digits, m, ?) do nothing", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  await pickItem(page, "Aritmética");
  await page.evaluate(() => {
    (document.activeElement as HTMLElement | null)?.blur();
  });

  for (const key of [
    "j",
    "k",
    "h",
    "l",
    "ArrowDown",
    "ArrowUp",
    "ArrowLeft",
    "ArrowRight",
    "1",
    "3",
    "7",
    "9",
    "m",
    "?",
  ]) {
    await page.keyboard.press(key);
  }

  await expect(page.getByRole("radio", { name: "Aritmética" })).toBeChecked();
  await expect(page.getByRole("button", { name: "▾ Cálculo" })).toBeVisible();
  await expect(page.getByRole("radiogroup", { name: "Treinos" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Atalhos" })).toHaveCount(0);
});
