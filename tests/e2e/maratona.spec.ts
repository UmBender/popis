import { expect, test, type Page } from "@playwright/test";
import { pickItem } from "./tree";

// T96 AC-2, AC-9: the five Maratona pages share the "Maratona" tabs and fit a 390 px screen.

const TABS = ["Ler o erro", "Caça ao WA", "STL", "Placar", "Guia"];

async function expectNoHorizontalScroll(page: Page, where: string) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll, `horizontal scroll on ${where}`).toBeLessThanOrEqual(client);
}

test("T96: the Maratona tabs switch between the five pages without horizontal scroll at 390 px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  await page.getByRole("button", { name: "Menu" }).click();
  await pickItem(page, "Ler o erro");

  const nav = page.getByRole("navigation", { name: "Maratona" });
  for (const tab of TABS) {
    await nav.getByRole("button", { name: tab, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Maratona");
    await expect(nav.getByRole("button", { name: tab, exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expectNoHorizontalScroll(page, `${tab} page`);
  }
});

test("T96: Começar opens the round, Esc returns to the config page", async ({ page }) => {
  await page.goto("./");
  if (test.info().project.name === "mobile") {
    await page.getByRole("button", { name: "Menu" }).click();
  }
  await pickItem(page, "Placar");
  await expect(page.getByRole("region", { name: "Configuração" })).toBeVisible();

  await page.getByRole("button", { name: "Começar" }).click();
  await expect(page.getByRole("navigation", { name: "Maratona" })).toHaveCount(0);
  await expect(page.getByRole("textbox", { name: "Resposta" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.getByRole("region", { name: "Configuração" })).toBeVisible();
});
