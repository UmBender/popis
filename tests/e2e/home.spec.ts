import { expect, test } from "@playwright/test";

// T75 AC-5: on a computer the home fills the window in columns, without scrolling.

const REGIONS = ["Próximo treino", "Resumo da semana", "Próximos contests"];

test("home fills 1280x720 in columns without scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Início" })).toBeVisible();

  const boxes = [];
  for (const name of REGIONS) {
    const box = await page.getByRole("region", { name }).boundingBox();
    expect(box, `${name} is visible`).not.toBeNull();
    if (box) boxes.push(box);
  }
  for (let i = 1; i < boxes.length; i++) {
    const [left, right] = [boxes[i - 1], boxes[i]];
    if (!left || !right) throw new Error("missing region box");
    // Side by side: same row, each to the right of the previous one.
    expect(Math.abs(right.y - left.y), `${REGIONS[i]} on the same row`).toBeLessThan(2);
    expect(right.x, `${REGIONS[i]} right of ${REGIONS[i - 1]}`).toBeGreaterThanOrEqual(
      left.x + left.width - 1,
    );
  }
  for (const [i, box] of boxes.entries()) {
    expect(box.y + box.height, `${REGIONS[i]} above the fold`).toBeLessThanOrEqual(720);
  }

  // Fills the window: the home reaches the bottom of the panel.
  const main = await page.locator("main.home").boundingBox();
  expect(main).not.toBeNull();
  expect((main?.y ?? 0) + (main?.height ?? 0)).toBeGreaterThan(720 - 64);

  const { scrollW, clientW, scrollH, clientH } = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
    scrollH: document.documentElement.scrollHeight,
    clientH: document.documentElement.clientHeight,
  }));
  expect(scrollW, "no horizontal scroll").toBeLessThanOrEqual(clientW);
  expect(scrollH, "no vertical scroll").toBeLessThanOrEqual(clientH);
});
