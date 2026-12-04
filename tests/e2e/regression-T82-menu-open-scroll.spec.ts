// While a menu group was opening, focusing or scrolling to a still clipped item
// scrolled the group body, so the item jumped back when the animation ended and
// a click aimed at it was lost; the items should stay put and only be revealed.
import { expect, test } from "@playwright/test";

test.describe("regression T82 menu open scroll", () => {
  test("opening group does not scroll its body to a clipped item", async ({ page }) => {
    await page.goto("./");
    // A long transition keeps the group partly open while the test looks at it.
    await page.addStyleTag({ content: ".group-body { transition-duration: 60s !important; }" });

    await page.getByRole("button", { name: "▸ Hoje" }).click();
    const scrolled = await page
      .getByRole("radio", { name: "Evolução", exact: true })
      .evaluate((radio) => {
        radio.focus();
        radio.scrollIntoView({ block: "nearest" });
        const body = radio.closest(".group-body > div");
        return body === null ? null : body.scrollTop;
      });

    expect(scrolled).toBe(0);
  });
});
