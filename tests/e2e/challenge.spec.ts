import { expect, test } from "@playwright/test";
import { pickItem } from "./tree";

// T93: create a challenge in Aritmética, open its link, play and see the result.
test("desafio criado em Aritmética abre pelo link, joga e mostra o resultado", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.clock.install();
  await page.goto("/");
  await pickItem(page, "Aritmética");

  await page.getByRole("button", { name: "Desafiar" }).click();
  await page.getByRole("textbox", { name: "Apelido (opcional)" }).fill("Ana");
  await page.getByRole("button", { name: "Copiar link" }).click();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toContain("#challenge=");

  // Another player opens the link: the hash is cleared and the lobby shows.
  await page.goto(link);
  await expect(page.getByRole("heading", { level: 1, name: "Desafio" })).toBeVisible();
  await expect(page.getByText("Desafiante: Ana")).toBeVisible();
  expect(page.url()).not.toContain("#challenge=");

  await page.getByRole("button", { name: "Começar desafio" }).click();
  await expect(page.getByTestId("prompt")).toBeVisible();
  await page.clock.runFor(130_000);

  const result = page.getByRole("region", { name: "Resultado do desafio" });
  await expect(result).toBeVisible();
  await result.getByRole("textbox", { name: "Apelido (opcional)" }).fill("Bia");
  await result.getByRole("button", { name: "Copiar resultado" }).click();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toContain("popis · desafio Aritmética");
  expect(text).toContain("Bia:");

  await result.getByRole("button", { name: "Jogar de novo" }).click();
  await expect(page.getByRole("region", { name: "Resultado do desafio" })).toHaveCount(0);
});
