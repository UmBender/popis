import { expect, test } from "@playwright/test";
import { pickItem } from "./tree";

// T84 AC-2/AC-3: top bar link, menu toggle, Enter, Esc and Revisar erros button work without removed shortcuts.

test("top bar link, menu toggle, Enter, Esc and Revisar erros button work without removed shortcuts", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");

  await expect(page.getByTestId("shell-path")).toHaveCount(0);
  await expect(page.getByTestId("shell-status")).toHaveCount(0);

  const bar = page.getByTestId("shell-bar");
  await expect(bar.getByRole("button", { name: "Menu" })).toBeVisible();
  await expect(bar.getByRole("link", { name: "popis" })).toBeVisible();
  await expect(bar.getByTestId("brand-acronym")).toBeVisible();

  await pickItem(page, "Fatoração");
  await page.evaluate(() => {
    (document.activeElement as HTMLElement | null)?.blur();
  });

  // Enter starts the round and shows the discrete exit hint.
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("prompt")).toBeVisible();
  await expect(page.getByTestId("round-exit-hint")).toHaveText("Esc para sair");
  await expect(page.getByTestId("shell-status")).toHaveCount(0);

  // Esc exits back to configuration; Esc on a non-mode item returns to last mode.
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Começar" })).toBeVisible();
  await expect(page.getByTestId("round-exit-hint")).toHaveCount(0);

  await pickItem(page, "Dados");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("radio", { name: "Fatoração" })).toBeChecked();

  // Top bar link goes back to home.
  await bar.getByRole("link", { name: "popis" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Início" })).toBeVisible();

  // Finish a round: r does nothing, Revisar erros button opens Revisar.
  await pickItem(page, "Aritmética");
  await page.getByRole("button", { name: "Começar" }).click();
  await page.clock.runFor(121_000);
  await expect(page.getByTestId("results-solved")).toBeVisible();
  await expect(page.getByTestId("round-exit-hint")).toHaveCount(0);
  await page.keyboard.press("r");
  await expect(page.getByTestId("results-solved")).toBeVisible();
  await page.getByRole("button", { name: "Revisar erros" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Revisar" })).toBeVisible();
});
