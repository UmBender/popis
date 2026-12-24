import { expect, test } from "@playwright/test";
import { pickItem } from "./tree";

// T170 AC-6: the longest prompt of the absolute value mode fits a small phone.
test("a four-point minimum of absolute values does not scroll sideways at 360px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await pickItem(page, "Valor absoluto");
  for (const name of [/^Distância/, /^Equação/, /^Contagem/, /^Manhattan/]) {
    await page.getByRole("checkbox", { name }).click();
  }
  await page.getByRole("button", { name: "Começar" }).click();

  const prompt = page.getByTestId("prompt");
  const answer = page.getByRole("textbox", { name: "Resposta" });
  const terms = async () => ((await prompt.textContent()) ?? "").split("|x").length - 1;
  // Half of the questions have four points; skip until one shows up.
  for (let i = 0; i < 40 && (await terms()) < 4; i++) await answer.press("Enter");
  expect(await terms()).toBe(4);

  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
});
