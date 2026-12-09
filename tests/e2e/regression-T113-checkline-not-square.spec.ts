import { expect, test, type Page } from "@playwright/test";
import { pickItem } from "./tree";

// T113: CheckLine boxes were ovals because the global input padding reached
// the appearance:none checkbox. The box must be square on screen and in print.

async function boxes(page: Page) {
  return page.getByRole("checkbox").evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { w: r.width, h: r.height };
    }),
  );
}

test("T113: guide checkboxes are square on screen and in print", async ({ page }) => {
  const mobile = test.info().project.name === "mobile";
  await page.goto("./");
  if (mobile) await page.getByRole("button", { name: "Menu" }).click();
  await pickItem(page, "Guia");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Maratona");

  const screen = await boxes(page);
  expect(screen.length).toBeGreaterThan(0);
  for (const b of screen) expect(Math.abs(b.w - b.h)).toBeLessThan(0.5);

  await page.emulateMedia({ media: "print" });
  const print = await boxes(page);
  expect(print.length).toBeGreaterThan(0);
  for (const b of print) expect(Math.abs(b.w - b.h)).toBeLessThan(0.5);
});
