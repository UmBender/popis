import { expect, test } from "@playwright/test";
import { MODE_IDS, MODES } from "../../src/modes";
import { pickItem } from "./tree";

test("AC-1: Configuração fits above 720px on 1280x720 and Desempenho sits below with hover tooltip", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const now = Date.now();
    const day = 86_400_000;
    const params = {
      operations: ["add", "mul"],
      addLeft: { min: 2, max: 100 },
      addRight: { min: 2, max: 100 },
      mulLeft: { min: 2, max: 12 },
      mulRight: { min: 2, max: 100 },
    };
    const sessions = Array.from({ length: 6 }, (_, idx) => ({
      version: 1,
      mode: "arithmetic",
      finishedAt: now - (12 - idx * 2) * day,
      durationMs: 120_000,
      seed: idx + 1,
      params,
      log: Array.from({ length: 12 + idx }, (__, j) => ({
        problem: {
          skill: "arithmetic.add",
          prompt: "2 + 2",
          answer: "4",
          seed: j,
          params,
        },
        outcome: "correct",
        timeMs: 1000,
        corrections: 0,
      })),
    }));
    localStorage.setItem("popis.history.v1", JSON.stringify(sessions));
  });

  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  await pickItem(page, "Aritmética");

  const configCard = page.getByRole("region", { name: "Configuração" });
  const perfCard = page.getByRole("region", { name: "Desempenho" });
  await expect(configCard).toBeVisible();
  await expect(perfCard).toBeVisible();

  const configBox = await configCard.boundingBox();
  const startBox = await page.getByRole("button", { name: "Começar" }).boundingBox();
  const perfBox = await perfCard.boundingBox();
  expect(configBox).not.toBeNull();
  expect(startBox).not.toBeNull();
  expect(perfBox).not.toBeNull();

  expect((configBox?.y ?? 0) + (configBox?.height ?? 0)).toBeLessThanOrEqual(720);
  expect((startBox?.y ?? 0) + (startBox?.height ?? 0)).toBeLessThanOrEqual(720);
  expect(perfBox?.y ?? 0).toBeGreaterThan((configBox?.y ?? 0) + (configBox?.height ?? 0));

  const scrollTop = await page.locator(".shell-main").evaluate((el) => el.scrollTop);
  expect(scrollTop).toBe(0);

  const chart = perfCard.getByRole("img", { name: "Acertos nas últimas 30 rodadas" });
  await expect(chart).toBeVisible();
  const firstPoint = perfCard.getByTestId("perf-point").first();
  await firstPoint.hover();
  await expect(perfCard.getByTestId("perf-tooltip")).toBeVisible();
  await expect(perfCard.getByTestId("perf-tooltip")).toContainText("acertos");
});

test("AC-5: all 7 Calculation modes and Revisar have no horizontal overflow at 390x844", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  for (const mode of MODE_IDS) {
    await page.getByRole("button", { name: "Menu" }).click();
    await pickItem(page, MODES[mode].label);
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth, `horizontal overflow on ${mode}`).toBeLessThanOrEqual(clientWidth);
  }
});
