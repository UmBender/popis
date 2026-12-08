import { expect, test, type Page } from "@playwright/test";
import { pickItem } from "./tree";

async function openMenuAndPick(page: Page, name: string) {
  await page.getByRole("button", { name: "Menu" }).click();
  await pickItem(page, name);
}

async function expectNoOverflowAndNoBracketCheckboxes(page: Page, where: string) {
  const { scroll, client, brackets } = await page.evaluate(() => {
    const found: string[] = [];
    for (const label of document.querySelectorAll("label")) {
      const before = getComputedStyle(label, "::before").content;
      if (before.includes("[x]") || before.includes("[ ]")) {
        found.push(before);
      }
    }
    return {
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
      brackets: found,
    };
  });
  expect(scroll, `horizontal scroll on ${where}`).toBeLessThanOrEqual(client);
  expect(brackets, `bracket checkboxes on ${where}`).toEqual([]);
}

test("T91: remaining screens use ChoiceCard, Switch and flat CheckLine without [x] styles or horizontal overflow at 390 px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");

  // 1. CompileScreen: ChoiceCard inside compile-groups-details
  await openMenuAndPick(page, "Ler o erro");
  const compileDetails = page.getByTestId("compile-groups-details");
  await compileDetails.locator("summary").click();
  await expect(compileDetails.locator(".choice-grid label.choice-card")).toHaveCount(6);
  await compileDetails.getByRole("checkbox", { name: "Avisos" }).click();
  await expectNoOverflowAndNoBracketCheckboxes(page, "CompileScreen");

  // 2. WaScreen: ChoiceCard inside wa-classes-details
  await openMenuAndPick(page, "Caça ao WA");
  const waDetails = page.getByTestId("wa-classes-details");
  await waDetails.locator("summary").click();
  await expect(waDetails.locator(".choice-grid label.choice-card")).toHaveCount(8);
  await waDetails.getByRole("checkbox", { name: "Armadilha da STL" }).click();
  await expectNoOverflowAndNoBracketCheckboxes(page, "WaScreen");

  // 3. IcpcScreen: Switch for "CE conta penalidade"
  await openMenuAndPick(page, "Placar");
  const ceBox = page.getByRole("checkbox", { name: "CE conta penalidade" });
  expect(await ceBox.evaluate((el) => el.closest("label")?.classList.contains("switch"))).toBe(
    true,
  );
  await ceBox.click();
  await expect(ceBox).toBeChecked();
  await expectNoOverflowAndNoBracketCheckboxes(page, "IcpcScreen");

  // 4. DailyScreen: Switch for "Bloco de digitação"
  await openMenuAndPick(page, "Treino do dia");
  const dailyBox = page.getByRole("checkbox", { name: "Bloco de digitação" });
  expect(await dailyBox.evaluate((el) => el.closest("label")?.classList.contains("switch"))).toBe(
    true,
  );
  await dailyBox.click();
  await expect(dailyBox).not.toBeChecked();
  await expectNoOverflowAndNoBracketCheckboxes(page, "DailyScreen");

  // 5. GuideScreen: flat CheckLine with drawn square + ✓, Space/Tab support
  await openMenuAndPick(page, "Guia");
  const firstGuideLabel = page.locator("label.check-line.guide-check").first();
  const firstGuideBox = firstGuideLabel.locator('input[type="checkbox"]');
  const secondGuideBox = page
    .locator("label.check-line.guide-check")
    .nth(1)
    .locator('input[type="checkbox"]');

  await firstGuideBox.focus();
  await page.keyboard.press("Space");
  await expect(firstGuideBox).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Digitação" }).first()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(secondGuideBox).toBeFocused();

  const guideStyles = await firstGuideLabel.evaluate((label) => {
    const labelStyle = getComputedStyle(label);
    const input = label.querySelector('input[type="checkbox"]')!;
    const inputStyle = getComputedStyle(input);
    const afterStyle = getComputedStyle(input, "::after");
    return {
      boxShadow: labelStyle.boxShadow,
      labelBorderWidth: parseFloat(labelStyle.borderTopWidth),
      inputBorderWidth: parseFloat(inputStyle.borderTopWidth),
      afterContent: afterStyle.content,
    };
  });
  expect(guideStyles.boxShadow).toBe("none");
  expect(guideStyles.labelBorderWidth).toBe(0);
  expect(guideStyles.inputBorderWidth).toBeGreaterThan(0);
  expect(guideStyles.afterContent).toContain("✓");
  await expectNoOverflowAndNoBracketCheckboxes(page, "GuideScreen");

  // 6. RegexScreen (ler mode via Unit 4 exercise 3): flat CheckLine on LerLines
  await openMenuAndPick(page, "Aprender (Regex)");
  await page.getByRole("button", { name: /Fronteira de palavra/ }).click();
  await page.getByRole("button", { name: "Pular para Praticar" }).click();
  const regexLearnBox = page.getByRole("textbox", { name: "Expressão regular" });
  await regexLearnBox.fill("\\bint\\b");
  await regexLearnBox.press("Enter");
  const firstLerLabel = page.locator("label.check-line.regex-ler-label").first();
  await expect(firstLerLabel).toBeVisible();
  const firstLerBox = firstLerLabel.locator('input[type="checkbox"]');
  const secondLerBox = page
    .locator("label.check-line.regex-ler-label")
    .nth(1)
    .locator('input[type="checkbox"]');
  await firstLerLabel.click();
  await expect(firstLerBox).toBeChecked();
  await firstLerBox.focus();
  await page.keyboard.press("Tab");
  await expect(secondLerBox).toBeFocused();
  const lerStyles = await firstLerLabel.evaluate((label) => {
    const labelStyle = getComputedStyle(label);
    return {
      boxShadow: labelStyle.boxShadow,
      labelBorderWidth: parseFloat(labelStyle.borderTopWidth),
    };
  });
  expect(lerStyles.boxShadow).toBe("none");
  expect(lerStyles.labelBorderWidth).toBe(0);
  await expectNoOverflowAndNoBracketCheckboxes(page, "RegexScreen");
});
