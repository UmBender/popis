import { expect, test, type Page } from "@playwright/test";
import { pickItem } from "./tree";

// T25 AC-8: GDB Aprender (lesson + 3 exercises) and Comandos round on desktop and mobile.

async function chooseItem(page: Page, radioName: string) {
  const mobile = test.info().project.name === "mobile";
  if (mobile) {
    await page.getByRole("button", { name: "Menu" }).click();
  }
  await pickItem(page, radioName);
}

async function expectNoHorizontalScroll(page: Page, where: string) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll, `horizontal scroll on ${where}`).toBeLessThanOrEqual(client);
}

test("T25: open a lesson, complete all 3 exercises and play a Comandos round", async ({ page }) => {
  await page.clock.install();
  await page.goto("./");

  await chooseItem(page, "Aprender (GDB)");
  await expect(page.getByRole("heading", { level: 1, name: "GDB" })).toBeVisible();
  await expect(page.getByRole("list", { name: "Unidades" })).toBeVisible();
  await expectNoHorizontalScroll(page, "gdb learn list");

  // Open the first lesson of Unit 2 (break) so exercises are short gdb commands.
  await page.getByRole("button", { name: /Parar com break/ }).click();
  await expect(page.getByTestId("learn-explanation")).toBeVisible();
  await page.getByRole("button", { name: "Pular para Praticar" }).click();
  await expect(page.getByTestId("learn-step")).toContainText("1");
  await expectNoHorizontalScroll(page, "gdb learn lesson");

  const box = page.getByRole("textbox", { name: "Comando gdb" });
  const ref1 = (await page.getByTestId("learn-reference").textContent()) ?? "";
  const cmd1 = ref1.replace(/^.*?:\s*/, "").trim();

  // Miss once on exercise 1 so all 3 exercises are walked.
  await box.fill("zzz");
  await box.press("Enter");
  await expect(page.getByTestId("learn-feedback")).toBeVisible();

  await box.fill(cmd1);
  await box.press("Enter");
  await expect(page.getByTestId("learn-step")).toContainText("2");

  // Miss once on exercise 2, then answer cleanly -> goes to exercise 3.
  await box.fill("zzz");
  await box.press("Enter");
  const prompt2 = (await page.getByTestId("learn-exercise-prompt").textContent()) ?? "";
  const line2 = /linha (\d+)/.exec(prompt2)?.[1];
  const fn2 = /função `?(\w+)`?/.exec(prompt2)?.[1];
  await box.fill(line2 !== undefined ? `b ${line2}` : `b ${fn2 ?? "main"}`);
  await box.press("Enter");
  await expect(page.getByTestId("learn-step")).toContainText("3");

  // Complete exercise 3.
  const prompt3 = (await page.getByTestId("learn-exercise-prompt").textContent()) ?? "";
  const line3 = /linha (\d+)/.exec(prompt3)?.[1];
  const fn3 = /função `?(\w+)`?/.exec(prompt3)?.[1];
  await box.fill(line3 !== undefined ? `break ${line3}` : `break ${fn3 ?? "main"}`);
  await box.press("Enter");
  await expect(page.getByTestId("learn-done")).toBeVisible();

  // Jump to Comandos via Treinar -> opens ephemeral focused practice; Começar opens round.
  await page.getByRole("button", { name: "Treinar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "GDB" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Configuração" })).toBeVisible();
  await expect(page.getByTestId("gdb-practice-focus")).toContainText("Praticando:");
  await page.getByRole("button", { name: "Começar" }).click();
  await expect(page.getByTestId("gdb-code")).toBeVisible();
  await expectNoHorizontalScroll(page, "gdb commands");

  // Submit a wrong command to see canonical feedback and start the 60 s clock.
  const cmdBox = page.getByRole("textbox", { name: "Comando gdb" });
  await cmdBox.fill("zzz");
  await cmdBox.press("Enter");
  await expect(page.getByTestId("gdb-feedback")).toHaveAttribute("data-outcome", "wrong");

  // Finish the 60 s round on the fake clock, then return to config via Configurar.
  await page.clock.runFor(61_000);
  await expect(page.getByTestId("result")).toBeVisible();
  await expect(page.getByTestId("gdb-kind-table")).toBeVisible();
  await expectNoHorizontalScroll(page, "gdb results");
  await page.getByRole("button", { name: "Configurar" }).click();
  await expect(page.getByRole("region", { name: "Configuração" })).toBeVisible();
});

test("T26: play a Saída round on desktop and mobile", async ({ page }) => {
  await page.clock.install();
  await page.goto("./");

  await chooseItem(page, "Saída");
  await expect(page.getByRole("heading", { level: 1, name: "GDB" })).toBeVisible();
  await page.getByRole("button", { name: "Começar" }).click();
  await expect(page.getByTestId("gdb-out-code")).toBeVisible();
  await expect(page.getByTestId("gdb-out-command")).toBeVisible();
  await expectNoHorizontalScroll(page, "gdb output");

  // Submit a wrong output to start the clock and verify real output + reason feedback.
  const outBox = page.getByRole("textbox", { name: "Saída do gdb" });
  await outBox.fill("resposta-errada");
  await outBox.press("Enter");
  await expect(page.getByTestId("gdb-out-feedback")).toHaveAttribute("data-outcome", "wrong");

  // Finish the 60 s round on the fake clock.
  await page.clock.runFor(61_000);
  await expect(page.getByTestId("result")).toBeVisible();
  await expect(page.getByTestId("gdb-out-kind-table")).toBeVisible();
  await expectNoHorizontalScroll(page, "gdb output results");
});

test("T95 AC-3 & T90 AC-10: GDB config fits 1280x720, shows LevelPicker tooltip on hover/focus, and Tab+Enter opens Aprender", async ({
  page,
}) => {
  if (test.info().project.name === "mobile") return;
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  await pickItem(page, "Comandos");

  const startBox = await page.getByRole("button", { name: "Começar" }).boundingBox();
  expect(startBox).not.toBeNull();
  expect((startBox?.y ?? 0) + (startBox?.height ?? 0)).toBeLessThanOrEqual(720);

  const levelGroup = page.getByRole("radiogroup", { name: "Nível" });
  const level2 = levelGroup.getByRole("radio", { name: /2 · Andar/ });
  await level2.locator("..").hover();
  await expect(page.getByTestId("gdb-level-tip")).toBeVisible();
  await level2.focus();
  await expect(page.getByTestId("gdb-level-tip")).toBeVisible();

  const ref = page.getByRole("group", { name: "Comandos" });
  await ref.locator("summary").click();
  await ref.locator("summary").focus();
  await page.keyboard.press("Tab");
  await expect(ref.locator("button.cmd").first()).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("learn-explanation")).toBeVisible();
});

test("T98 AC-3: GDB Saída config fits 1280x720 and shows LevelPicker tooltip on hover/focus", async ({
  page,
}) => {
  if (test.info().project.name === "mobile") return;
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  await pickItem(page, "Saída");

  const startBox = await page.getByRole("button", { name: "Começar" }).boundingBox();
  expect(startBox).not.toBeNull();
  expect((startBox?.y ?? 0) + (startBox?.height ?? 0)).toBeLessThanOrEqual(720);

  const levelGroup = page.getByRole("radiogroup", { name: "Nível" });
  const level4 = levelGroup.getByRole("radio", { name: /4 · Structs e ponteiros/ });
  await level4.locator("..").hover();
  await expect(page.getByTestId("gdb-out-level-tip")).toBeVisible();
  await level4.focus();
  await expect(page.getByTestId("gdb-out-level-tip")).toBeVisible();
});

test("T53: play a full Sessão on desktop and mobile", async ({ page }) => {
  await page.clock.install();
  await page.goto("./");

  await chooseItem(page, "Sessão");
  await expect(page.getByRole("heading", { level: 1, name: "GDB" })).toBeVisible();
  await page.getByRole("button", { name: "Começar" }).click();
  const cmd = page.getByRole("textbox", { name: "Comando gdb" });
  await cmd.fill("break main");
  await cmd.press("Enter");
  await expect(page.getByText(/Breakpoint 1 at ADDR/)).toBeVisible();
  await cmd.fill("run");
  await cmd.press("Enter");
  await expect(page.getByText(/Breakpoint 1, main \(\)/)).toBeVisible();
  await expectNoHorizontalScroll(page, "gdb session");

  const answer = page.getByRole("textbox", { name: "Resposta" });
  await answer.fill("resposta-errada");
  await answer.press("Enter");
  await expect(page.getByText("Errou")).toBeVisible();
  await expect(page.getByText(/2 comandos \(referência: \d+\)/)).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  // chooseItem only opens the menu in the mobile project; this viewport is narrow in both.
  if (test.info().project.name !== "mobile") {
    await page.getByRole("button", { name: "Menu" }).click();
  }
  await pickItem(page, "Sessão");
  await expect(page.getByRole("button", { name: "Começar" })).toBeVisible();
});
