import { expect, test } from "@playwright/test";
import { pickItem } from "./tree";

test("typing path lesson in the real app (continue → type → passed → next unlocked)", async ({
  page,
}) => {
  await page.goto("/");
  await pickItem(page, "Texto");
  await page
    .getByRole("navigation", { name: "Digitação" })
    .getByRole("button", { name: "Aprender" })
    .click();
  const path = page.getByRole("region", { name: "Trilha" });
  await expect(path).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();
  const text = (await page.getByTestId("typing-learn-text").textContent()) ?? "";
  expect(text.length).toBeGreaterThan(0);
  for (const ch of text) await page.keyboard.press(ch === " " ? "Space" : ch);
  const result = page.getByRole("region", { name: "Resultado" });
  await expect(result.getByText("Aprovada")).toBeVisible();
  await result.getByRole("button", { name: "Voltar à trilha" }).click();
  const unit = path.getByRole("listitem").first();
  await expect(unit.getByRole("button").nth(1)).toBeEnabled();
  await expect(unit.getByRole("button").nth(2)).toBeDisabled();
});
