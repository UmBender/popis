import { expect, test, type Page } from "@playwright/test";
import { pickItem } from "./tree";

// T46 & T101 AC-9: three-level reference navigation, GroupTabs, search, quick filters,
// pair links, print removal and responsive layout on desktop and mobile.

async function expectNoHorizontalScroll(page: Page, where: string) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll, `horizontal scroll on ${where}`).toBeLessThanOrEqual(client);
}

test("T101: open C++ cover from the tree, browse topic and entry with pager, and search", async ({
  page,
}) => {
  const mobile = test.info().project.name === "mobile";
  await page.goto("./");
  if (mobile) await page.getByRole("button", { name: "Menu" }).click();
  await pickItem(page, "C++");

  await expect(page.getByRole("heading", { level: 1, name: "Referência" })).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Referência" }).getByRole("button", { name: "C++" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("list", { name: "Tópicos" })).toBeVisible();
  await expect(page.getByRole("button", { name: "imprimir" })).toHaveCount(0);
  await expectNoHorizontalScroll(page, "cpp cover");

  // Level 1 -> Level 2 (topic)
  await page
    .getByRole("list", { name: "Tópicos" })
    .getByRole("link", { name: /Contêineres/ })
    .click();
  await expect(page).toHaveURL(/#cpp\/containers$/);
  await expect(page.getByRole("heading", { level: 2, name: "Contêineres" })).toBeVisible();
  await expectNoHorizontalScroll(page, "cpp topic");

  // Level 2 -> Level 3 (entry) and pager
  await page
    .getByRole("list", { name: /Verbetes de Contêineres/ })
    .getByRole("link")
    .first()
    .click();
  await expect(page.getByRole("heading", { name: "Quando usar" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Como utilizar" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Exemplos completos" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Armadilhas" })).toBeVisible();
  await expectNoHorizontalScroll(page, "cpp entry");

  const pager = page.getByRole("navigation", { name: "Navegação no tópico" });
  const next = pager.getByRole("link").last();
  const nextHref = (await next.getAttribute("href")) ?? "";
  await next.click();
  await expect(page).toHaveURL(new RegExp(`${nextHref.replace("#", "#")}$`));

  // Search with / and Escape
  const box = page.getByRole("searchbox", { name: "Buscar na referência" });
  if (mobile) {
    await box.tap();
  } else {
    await page.keyboard.press("/");
    await expect(box).toBeFocused();
  }
  await box.fill("busca binaria");
  const results = page.getByRole("list", { name: "Resultados" });
  await expect(results.getByRole("link").first()).toHaveText("lower_bound");
  await expectNoHorizontalScroll(page, "cpp search");
  await results.getByRole("link").first().click();
  await expect(page.getByRole("article", { name: "lower_bound", exact: true })).toBeVisible();
  await expect(box).toHaveValue("");

  // Quick filters (WF badge)
  const wfBtn = page.getByRole("button", { name: "não existe na WF" });
  await wfBtn.click();
  await expect(wfBtn).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("list", { name: "Resultados" })).toBeVisible();
  await expectNoHorizontalScroll(page, "cpp quick filters");
});

test("T101: hash links open cover, topic and entry directly", async ({ page }) => {
  await page.goto("./#cpp/priority_queue");
  await expect(page.getByRole("heading", { level: 1, name: "Referência" })).toBeVisible();
  const pq = page.getByRole("article", { name: "priority_queue", exact: true });
  await expect(pq).toBeVisible();
  await expect(pq.getByTestId("ref-output")).not.toBeEmpty();
  await expectNoHorizontalScroll(page, "cpp entry hash");

  await page.goto("./#cpp/algorithms");
  await expect(page.getByRole("heading", { level: 2, name: "Algoritmos" })).toBeVisible();
  await expectNoHorizontalScroll(page, "cpp topic hash");
});

test("T101: reference no longer renders a two-column print sheet", async ({ page }) => {
  await page.goto("./#cpp/sort");
  await expect(page.getByRole("article", { name: "sort", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "imprimir" })).toHaveCount(0);
  await page.emulateMedia({ media: "print" });
  const columnCount = await page
    .getByTestId("ref-screen")
    .evaluate((el) => getComputedStyle(el).columnCount);
  expect(columnCount).toBe("auto");
});

test("T101: Python navigation, GroupTabs switching and pair links", async ({ page }) => {
  const mobile = test.info().project.name === "mobile";
  await page.goto("./");
  if (mobile) await page.getByRole("button", { name: "Menu" }).click();
  await pickItem(page, "Python");
  await expect(page.getByRole("heading", { level: 1, name: "Referência" })).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Referência" }).getByRole("button", { name: "Python" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("list", { name: "Tópicos" })).toBeVisible();
  await expectNoHorizontalScroll(page, "python cover");

  const box = page.getByRole("searchbox", { name: "Buscar na referência" });
  if (mobile) {
    await box.tap();
  } else {
    await page.keyboard.press("/");
    await expect(box).toBeFocused();
  }
  await box.fill("busca binaria");
  const results = page.getByRole("list", { name: "Resultados" });
  await expect(results.getByRole("link").first()).toHaveText("bisect_left");
  await results.getByRole("link").first().click();

  const pyBisect = page.getByRole("article", { name: "bisect_left", exact: true });
  await expect(pyBisect).toBeVisible();
  await pyBisect.getByRole("link", { name: "em C++" }).click();

  await expect(
    page.getByRole("navigation", { name: "Referência" }).getByRole("button", { name: "C++" }),
  ).toHaveAttribute("aria-pressed", "true");
  const cppLb = page.getByRole("article", { name: "lower_bound", exact: true });
  await expect(cppLb).toBeVisible();

  await cppLb.getByRole("link", { name: "em Python" }).click();
  await expect(
    page.getByRole("navigation", { name: "Referência" }).getByRole("button", { name: "Python" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(pyBisect).toBeVisible();
  await expectNoHorizontalScroll(page, "pair navigation");
});
