import { expect, test } from "@playwright/test";
import { pickItem } from "./tree";

// T48: the Notebook item types a template of the team's notebook, with credit.

test("typing the contest template from the Notebook item shows the result and the credit", async ({
  page,
}) => {
  await page.goto("/");
  await pickItem(page, "Notebook");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Digitação");

  const credit = page.getByTestId("notebook-credit");
  await expect(credit).toContainText("Templates do GEMPRO Notebook");
  await expect(credit.getByRole("link")).toHaveAttribute(
    "href",
    "https://github.com/GEMPRO-CODE/gempro-notebook",
  );

  await page.getByRole("searchbox", { name: "Buscar template" }).fill("template.cpp");
  await page.locator('[data-template-id="contest/template.cpp"]').click();

  const code = page.getByTestId("notebook-code");
  await expect(code).toHaveAttribute("data-template-id", "contest/template.cpp");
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
