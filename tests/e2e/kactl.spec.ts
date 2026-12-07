import { expect, test, type Page } from "@playwright/test";
import { pickItem } from "./tree";

// T63 AC-10: the KACTL area on desktop and phone: tree, topic, algorithm, search and the
// GFDL notice; T71 AC-7: a page published with the maintainer's permission.

async function expectNoHorizontalScroll(page: Page, where: string) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll, `horizontal scroll on ${where}`).toBeLessThanOrEqual(client);
}

test("T63: open KACTL from the tree, then a topic and an algorithm", async ({ page }) => {
  const mobile = test.info().project.name === "mobile";
  await page.goto("./");
  if (mobile) await page.getByRole("button", { name: "Menu" }).click();
  await pickItem(page, "KACTL");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Referência");
  await expect(
    page.getByRole("navigation", { name: "Referência" }).getByRole("button", { name: "KACTL" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("kactl-count")).toHaveText("145 algoritmos");
  await expectNoHorizontalScroll(page, "kactl topics");

  await page.getByRole("list", { name: "Tópicos" }).getByRole("link", { name: "Grafos" }).click();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText("Grafos");
  await expect(page).toHaveURL(/#kactl\/graph$/);
  await expectNoHorizontalScroll(page, "kactl topic");

  await page.getByRole("link", { name: "FloydWarshall", exact: true }).click();
  const floyd = page.getByRole("article", { name: "FloydWarshall", exact: true });
  await expect(floyd).toBeVisible();
  await expect(page).toHaveURL(/#kactl\/graph\/floydwarshall$/);
  await expect(floyd.getByTestId("kactl-code")).toContainText("floydWarshall");
  await expect(floyd.getByRole("button", { name: "copiar" })).toBeVisible();
  await expect(floyd.getByLabel("Créditos").getByRole("link", { name: "CC0" })).toBeVisible();
  await expectNoHorizontalScroll(page, "kactl algorithm");

  await page.goBack();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText("Grafos");
});

// T71 AC-7: the T63 link-only case has no real data left (ADR-T71-1); the former link-only
// pages now open with the maintainer's permission. The link-only page itself is proven with
// fixture data in src/ui/KactlScreen.link.test.tsx.
test("T71: a hash link opens an algorithm published with the maintainer permission", async ({
  page,
}) => {
  await page.goto("./#kactl/graph/mincut");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Referência");
  const minCut = page.getByRole("article", { name: "MinCut", exact: true });
  await expect(minCut).toBeVisible();
  await expect(minCut.getByTestId("kactl-link-only")).toHaveCount(0);
  await expect(minCut.getByTestId("kactl-permission")).toHaveText(
    "publicado com permissão do mantenedor do KACTL; licença do arquivo: ausente",
  );
  await expect(minCut.getByRole("link", { name: "ver no GitHub" })).toHaveAttribute(
    "href",
    "https://github.com/kth-competitive-programming/kactl/blob/a699a7a26a2e61d0fdac07fc3f062c7661420009/content/graph/MinCut.h",
  );

  await page.goto("./#kactl/numerical/simplex");
  const simplex = page.getByRole("article", { name: "Simplex", exact: true });
  await expect(simplex).toBeVisible();
  await expect(simplex.getByTestId("kactl-code")).toContainText("struct LPSolver {");
  await expect(simplex.getByTestId("kactl-permission")).toHaveText(
    "publicado com permissão do mantenedor do KACTL; licença do arquivo: MIT",
  );
  await expect(simplex.getByTestId("kactl-third-party")).toBeVisible();
  await expect(simplex.getByLabel("Créditos")).toContainText("Fonte: Stanford Notebook");
  await expectNoHorizontalScroll(page, "kactl maintainer permission");
});

test("T63: / searches every topic", async ({ page }) => {
  const mobile = test.info().project.name === "mobile";
  await page.goto("./#kactl");
  const box = page.getByRole("searchbox", { name: "Buscar no KACTL" });
  if (mobile) {
    await box.tap();
  } else {
    await page.keyboard.press("/");
    await expect(box).toBeFocused();
  }
  await box.fill("fourier");
  const results = page.getByRole("list", { name: "Resultados" });
  await expect(results.getByRole("link").first()).toHaveText("FastFourierTransform");
  await expectNoHorizontalScroll(page, "kactl search");
  await results.getByRole("link").first().click();
  await expect(
    page.getByRole("article", { name: "FastFourierTransform", exact: true }),
  ).toBeVisible();
  await expect(box).toHaveValue("");
});

test("T63: the GFDL algorithm shows the full licence text", async ({ page }) => {
  await page.goto("./#kactl/numerical/fastsubsettransform");
  const fst = page.getByRole("article", { name: "FastSubsetTransform", exact: true });
  await expect(fst).toBeVisible();
  await fst.getByText("texto da licença").click();
  const notice = fst.getByTestId("kactl-notice");
  await expect(notice).toBeVisible();
  await expect(notice).toContainText("GNU Free Documentation License");
  await expect(notice).toContainText("Version 1.2, November 2002");
  await expectNoHorizontalScroll(page, "kactl notice");
});

test("T101: KACTL quick filters and topic pager work without horizontal scroll", async ({
  page,
}) => {
  await page.goto("./#kactl");
  await page.getByRole("combobox", { name: "Filtrar por tópico" }).selectOption("graph");
  const results = page.getByRole("list", { name: "Resultados" });
  await expect(results.getByRole("link", { name: "FloydWarshall" })).toBeVisible();
  await expectNoHorizontalScroll(page, "kactl quick filter");

  await results.getByRole("link", { name: "FloydWarshall" }).click();
  await expect(page.getByRole("article", { name: "FloydWarshall", exact: true })).toBeVisible();
  const pager = page.getByRole("navigation", { name: "Navegação no tópico" });
  await expect(pager).toBeVisible();
  await expectNoHorizontalScroll(page, "kactl entry pager");
});
