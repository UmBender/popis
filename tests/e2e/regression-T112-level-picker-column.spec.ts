// The level picker rendered one level per row at 1280 px because an old
// `.levels { flex-direction: column }` rule in app.css reached it; the levels
// should sit side by side and wrap only when needed.
import { expect, test } from "@playwright/test";
import { pickItem } from "./tree";

test.describe("regression T112 level picker column", () => {
  test("level picker uses fewer rows than options at 1280px", async ({ page }) => {
    if (test.info().project.name === "mobile") return;
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("./");
    await pickItem(page, "Prática");

    const radios = page.getByRole("radiogroup", { name: "Nível" }).getByRole("radio");
    const count = await radios.count();
    expect(count).toBeGreaterThan(1);
    const tops = await radios.evaluateAll((els) =>
      els.map((el) => Math.round((el.closest("label") ?? el).getBoundingClientRect().top)),
    );
    const rows = new Set(tops).size;
    expect(rows).toBeLessThan(count);
  });
});
