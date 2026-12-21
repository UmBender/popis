import { expect, test, type Page } from "@playwright/test";

// T151 AC-4: an entry opened by its direct link, the example opened and the
// template copied, without horizontal scroll on the phone.

async function expectNoHorizontalScroll(page: Page, where: string) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll, `horizontal scroll on ${where}`).toBeLessThanOrEqual(client);
}

test("T151: open an entry by link, open its example and copy the template", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./#lib/structures/dsu");

  const entry = page.getByRole("article", { name: "DSU (union-find)" });
  await expect(entry).toBeVisible();
  await expect(entry.getByTestId("lib-output")).toBeHidden();
  await expectNoHorizontalScroll(page, "library entry");

  await entry.getByTestId("lib-example").locator("summary").click();
  await expect(entry.getByTestId("lib-output")).toBeVisible();
  await expectNoHorizontalScroll(page, "library entry with the example open");

  const copy = entry.getByTestId("lib-template").getByRole("button", { name: "copiar" });
  await copy.click();
  await expect(entry.getByTestId("lib-template").getByRole("button")).toHaveText("copiado");
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toContain("struct");
});

test("T153: #kactl links redirect to Biblioteca or its equivalent entry", async ({ page }) => {
  await page.goto("./#kactl/graph/dinic");
  await expect(page).toHaveURL(/#lib\/graphs\/dinic$/);
  await expect(page.getByRole("article", { name: "Dinic (fluxo máximo)" })).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Referência" }).getByRole("button", { name: "KACTL" }),
  ).toHaveCount(0);

  await page.goto("./#kactl/numerical/simplex");
  await expect(page).toHaveURL(/#lib$/);
  await expect(page.getByRole("list", { name: "Tópicos" })).toBeVisible();
});
