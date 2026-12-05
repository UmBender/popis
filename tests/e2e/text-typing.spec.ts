import { expect, test, type Page } from "@playwright/test";
import { pickItem } from "./tree";

async function openText(page: Page) {
  await page.goto("/");
  await pickItem(page, "Texto");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Digitação");
  await expect(page.getByRole("region", { name: "Configuração" })).toBeVisible();
}

async function shownWords(page: Page): Promise<string[]> {
  return page.getByTestId("text-words").locator("[data-word]").allTextContents();
}

test("typing a 10-word test in the real app (configure → type → result → Esc)", async ({
  page,
}) => {
  await openText(page);
  await page
    .getByRole("radiogroup", { name: "Terminar por" })
    .getByRole("radio", { name: "Quantidade" })
    .click();
  await page
    .getByRole("radiogroup", { name: "Palavras" })
    .getByRole("radio", { name: "10", exact: true })
    .click();
  await page.getByRole("button", { name: "Começar" }).click();
  await expect(page.getByRole("textbox", { name: "Texto digitado" })).toBeFocused();
  await expect(page.getByTestId("text-progress")).toHaveText("0/10");

  const words = await shownWords(page);
  expect(words).toHaveLength(10);
  await page.keyboard.type(words.join(" "));

  await expect(page.getByTestId("text-accuracy")).toHaveText("100%");
  await expect(page.getByTestId("text-wpm")).toHaveText(/^\d+$/);
  await expect(page.getByTestId("text-pace-result")).toContainText("das palavras certas no ritmo");
  await expect(page.getByTestId("text-pace-result")).toContainText("→");

  await page.keyboard.press("Escape");
  await expect(page.getByRole("region", { name: "Configuração" })).toBeVisible();
  await expect(page.getByTestId("text-summary")).toContainText("Melhor");
  await expect(page.getByTestId("text-summary")).toContainText("WPM");
});

test("typing a 15-second test in the real app ends with the time", async ({ page }) => {
  await page.clock.install();
  await openText(page);
  await page
    .getByRole("radiogroup", { name: "Tempo" })
    .getByRole("radio", { name: "15 s" })
    .click();
  await page.getByRole("button", { name: "Começar" }).click();
  await expect(page.getByTestId("text-progress")).toHaveText("15 s");

  const words = await shownWords(page);
  await page.keyboard.type(`${words.slice(0, 3).join(" ")} `);
  await expect(page.getByTestId("text-wpm")).toHaveCount(0);

  await page.clock.runFor(16_000);
  await expect(page.getByTestId("text-wpm")).toHaveText(/^\d+$/);
  await expect(page.getByTestId("text-accuracy")).toHaveText("100%");
  await expect(page.getByTestId("text-time")).toHaveText("15,00 s");
});
