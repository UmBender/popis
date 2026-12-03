import { expect, test } from "@playwright/test";

test("the served app has the POPIS title and a Portuguese description", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("POPIS — Practice Of Problem-solving In Sprints");
  const description = await page.locator('meta[name="description"]').getAttribute("content");
  expect(description).toBe(
    "Treino rápido de cálculo mental, lógica e digitação para programação competitiva.",
  );
});

test("reload shows the home and one enter starts the daily plan", async ({ page }) => {
  // T75 AC-1. Six wrong division answers yesterday give the daily plan a block.
  const now = Date.UTC(2026, 10, 26, 12, 0, 0);
  const events = Array.from({ length: 6 }, (_, i) => [
    now - 86_400_000,
    "calc",
    "division",
    "division.floor",
    0,
    1700,
    { seed: i + 40, i: i + 40 },
  ]);
  await page.clock.install({ time: now });
  await page.addInitScript((json) => {
    localStorage.setItem("popis.events.v1", json);
  }, JSON.stringify(events));
  const home = page.getByRole("heading", { level: 1, name: "Início" });

  await page.goto("/");
  await expect(home).toBeVisible();
  await page.getByRole("radio", { name: "Aritmética", exact: true }).click();
  await expect(home).toBeHidden();
  await page.reload();
  await expect(home).toBeVisible();

  await page.keyboard.press("Enter");
  await expect(home).toBeHidden();
  await expect(page.getByRole("radio", { name: "Treino do dia", exact: true })).toBeChecked();
  await expect(page.getByTestId("daily-progress")).toHaveText(/^Bloco 1 de \d+: /);
});
