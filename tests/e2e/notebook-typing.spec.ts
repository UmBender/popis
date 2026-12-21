import { expect, test } from "@playwright/test";
import { pickItem } from "./tree";

// T152: the Notebook item types templates from the own library, and each library
// entry has a "Treinar digitação" button that opens the round on that template.

test("typing the contest template from the Notebook item uses the own library", async ({
  page,
}) => {
  await page.goto("/");
  await pickItem(page, "Notebook");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Digitação");
  await expect(page.getByTestId("notebook-credit")).toHaveCount(0);

  await page.getByRole("searchbox", { name: "Buscar template" }).fill("contest-template");
  await page.locator('[data-template-id="contest-template"]').click();

  const code = page.getByTestId("notebook-code");
  await expect(code).toHaveAttribute("data-template-id", "contest-template");
  await expect(page.getByRole("textbox", { name: "Código digitado" })).toBeFocused();

  const lines = ((await code.textContent()) ?? "").split("\n");
  expect(lines.length).toBeGreaterThan(5);
  for (const [i, line] of lines.entries()) {
    await page.keyboard.type(line.trimStart());
    if (i < lines.length - 1) await page.keyboard.press("Enter");
  }

  await expect(page.getByTestId("cpm")).toBeVisible();
  await expect(page.getByTestId("accuracy")).toHaveText("100%");
  await expect(page.getByTestId("errors")).toHaveText("0");
});

test("clicking Treinar digitação on a library entry opens Notebook typing on that template", async ({
  page,
}) => {
  await page.goto("./#lib/structures/dsu");

  const entry = page.getByRole("article", { name: "DSU (union-find)" });
  await entry.getByRole("button", { name: "Treinar digitação" }).click();

  const code = page.getByTestId("notebook-code");
  await expect(code).toBeVisible();
  await expect(code).toHaveAttribute("data-template-id", "dsu");
  await expect(page.getByRole("textbox", { name: "Código digitado" })).toBeFocused();
});
