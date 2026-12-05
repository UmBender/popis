import { expect, test, type Page } from "@playwright/test";
import { pickItem } from "./tree";

test("the served app has the POPIS title and a Portuguese description", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("POPIS — Practice Of Problem-solving In Sprints");
  const description = await page.locator('meta[name="description"]').getAttribute("content");
  expect(description).toBe(
    "Treino rápido de cálculo mental, lógica e digitação para programação competitiva.",
  );
});

test("reload shows the home and one enter starts the daily plan", async ({ page }) => {
  // T75 AC-1. Six wrong division answers yesterday give the daily plan a block.
  const now = Date.UTC(2026, 10, 26, 12, 0, 0);
  const events = Array.from({ length: 6 }, (_, i) => [
    now - 86_400_000,
    "calc",
    "division",
    "division.floor",
    0,
    1700,
    { seed: i + 40, i: i + 40 },
  ]);
  await page.clock.install({ time: now });
  await page.addInitScript((json) => {
    localStorage.setItem("popis.events.v1", json);
  }, JSON.stringify(events));
  const home = page.getByRole("heading", { level: 1, name: "Início" });

  await page.goto("/");
  await expect(home).toBeVisible();
  await pickItem(page, "Aritmética");
  await expect(home).toBeHidden();
  await page.reload();
  await expect(home).toBeVisible();

  await page.keyboard.press("Enter");
  await expect(home).toBeHidden();
  await expect(page.getByRole("heading", { level: 1, name: "Treino do dia" })).toBeVisible();
  await expect(page.getByTestId("daily-progress")).toHaveText(/^Bloco 1 de \d+: /);
});

/** Families (without quotes) of the document's FontFaces whose status is loaded. */
async function loadedFamilies(page: Page): Promise<string[]> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const out: string[] = [];
    document.fonts.forEach((face) => {
      if (face.status === "loaded") out.push(face.family.replace(/["']/g, ""));
    });
    return out;
  });
}

test("interface uses Inter and code uses Hack without ligatures from the app origin", async ({
  page,
  baseURL,
}) => {
  // T80 AC-1 (ADR-T80-1).
  const origin = new URL(baseURL ?? "").origin;
  const requests: string[] = [];
  page.on("request", (request) => {
    const url = request.url();
    if (!url.startsWith("data:") && !url.startsWith("blob:")) requests.push(url);
  });

  await page.goto("/");
  const body = await page.locator("body").evaluate((el) => getComputedStyle(el).fontFamily);
  expect(body).toMatch(/^"?Inter"?(,|$)/);

  await pickItem(page, "Código");
  await page.getByRole("button", { name: "Começar" }).click();
  const pre = page.locator("pre").filter({ visible: true }).first();
  await expect(pre).toBeVisible();
  const code = await pre.evaluate((el) => {
    const style = getComputedStyle(el);
    return { family: style.fontFamily, ligatures: style.fontVariantLigatures };
  });
  expect(code.family).toMatch(/^"?Hack"?(,|$)/);
  expect(code.ligatures).toBe("none");

  const loaded = await loadedFamilies(page);
  expect(loaded).toContain("Inter");
  expect(loaded).toContain("Hack");
  expect(requests.length).toBeGreaterThan(0);
  for (const url of requests) expect(new URL(url).origin, url).toBe(origin);
});

test("home cards have the direction B surface and rounded corners", async ({ page }) => {
  // T80 AC-2: the cards of inicio.html, on --surface with 1rem corners.
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Início" })).toBeVisible();
  const cards = page.locator(".home .card");
  await expect(cards).toHaveCount(3);
  for (const card of await cards.all()) {
    await expect(card).toHaveCSS("background-color", "rgb(13, 12, 12)");
    await expect(card).toHaveCSS("border-radius", "16px");
  }
});
