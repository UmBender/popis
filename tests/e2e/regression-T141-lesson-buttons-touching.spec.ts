// Bug: in a lesson, the stacked button rows (Enviar, Recomeçar exercício, Etapa
// anterior) and the step buttons under the title had no space between them.
// Consecutive rows must be at least 8 px apart.
import { expect, test } from "@playwright/test";
import { pickItem } from "./tree";

test("regression T141 lesson buttons touching", async ({ page }, info) => {
  await page.goto("./");
  if (info.project.name === "mobile") await page.getByRole("button", { name: "Menu" }).click();
  await pickItem(page, "Aprender (Regex)");
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "3/3 Praticar" }).click();

  const box = async (name: string) => {
    const rect = await page.getByRole("button", { name, exact: true }).boundingBox();
    if (rect === null) throw new Error(`${name} is not visible`);
    return rect;
  };
  const rows = [
    "Voltar à trilha",
    "3/3 Praticar",
    "Enviar",
    "Recomeçar exercício",
    "Etapa anterior",
  ];
  for (let i = 1; i < rows.length; i++) {
    const above = await box(rows[i - 1]!);
    const below = await box(rows[i]!);
    expect(below.y - (above.y + above.height), `${rows[i]!} gap`).toBeGreaterThanOrEqual(8);
  }
});
