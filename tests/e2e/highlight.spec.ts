import { expect, test } from "@playwright/test";
import { pickItem } from "./tree";

// T70 AC-12: the syn-* classes take the colours of the --syn-* tokens in the
// real app, and Typing paints only the code still to be typed (ADR-T70-2).

test("T70: the C++ reference paints keywords, types and numbers with the syntax tokens", async ({
  page,
}) => {
  await page.goto("./#cpp/sort");
  const examples = page.locator(".ref-entry .ref-code");
  await expect(examples.locator(".syn-keyword").first()).toHaveCSS("color", "rgb(170, 136, 172)");
  await expect(examples.locator(".syn-type").first()).toHaveCSS("color", "rgb(130, 176, 171)");
  await expect(examples.locator(".syn-number").first()).toHaveCSS("color", "rgb(194, 143, 111)");
  await expect(page.getByTestId("ref-output").locator('[class*="syn-"]')).toHaveCount(0);
});

test("T70: pending code in Typing takes the colour of its syntax token", async ({ page }) => {
  await page.goto("/");
  await pickItem(page, "Código");
  await page.getByRole("checkbox", { name: "Python" }).uncheck();
  await page.getByRole("button", { name: "Começar" }).click();
  const code = page.getByTestId("typing-code");

  const pending = code.locator('.mark-pending[class*="syn-"]').first();
  await expect(pending).toBeAttached();
  const { color, token } = await pending.evaluate((el) => {
    const kind = [...el.classList].find((c) => c.startsWith("syn-")) ?? "";
    const probe = document.createElement("span");
    probe.style.color = `var(--${kind})`;
    document.body.append(probe);
    const tokenColor = getComputedStyle(probe).color;
    probe.remove();
    return { color: getComputedStyle(el).color, token: tokenColor };
  });
  expect(color).toBe(token);

  const first = code.locator("span[data-mark]").first();
  const char = (await first.textContent()) ?? "";
  await page.keyboard.type(char);
  await expect(first).toHaveAttribute("data-mark", "correct");
  await expect(first).not.toHaveClass(/syn-/);
  await expect(first).toHaveCSS("color", "rgb(197, 201, 197)");
});
