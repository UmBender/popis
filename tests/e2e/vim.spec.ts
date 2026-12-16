import { expect, test, type Page } from "@playwright/test";
import { curriculumLessonById, type CurriculumLesson } from "../../src/vim/curriculum";
import { parseKeys } from "../../src/vim/keys";
import { pickItem } from "./tree";

// T13 AC-10: a level 4 round where the test reads the optimal solution from
// the target and types it, so every target has efficiency 100%.

const SPECIAL: Record<string, string> = { "<CR>": "Enter", "<Esc>": "Escape", "<BS>": "Backspace" };

async function typeSolution(page: Page, solution: string) {
  for (const key of parseKeys(solution)) {
    const special = SPECIAL[key];
    const ctrl = /^<C-(.)>$/.exec(key);
    if (special !== undefined) await page.keyboard.press(special);
    else if (ctrl !== null) await page.keyboard.press(`Control+${ctrl[1] ?? ""}`);
    else await page.keyboard.type(key);
  }
}

test("a level 4 round typed with the optimal solutions has 100% efficiency", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await pickItem(page, "Movimento");
  await expect(page.getByRole("heading", { level: 1, name: "Vim" })).toBeVisible();
  await page
    .getByRole("radiogroup", { name: "Nível" })
    .getByRole("radio", { name: "4 · Caractere" })
    .check();
  await page.getByRole("button", { name: "Começar" }).click();
  const box = page.getByRole("textbox", { name: "Teclas do Vim" });
  await expect(box).toBeFocused();

  for (let index = 0; index < 3; index++) {
    await expect(page.getByTestId("vim-code")).toHaveAttribute("data-target-index", String(index));
    const solution = await page.getByTestId("vim-target").getAttribute("data-solution");
    expect(solution).toBeTruthy();
    await typeSolution(page, solution ?? "");
  }
  await expect(page.getByTestId("vim-last")).toContainText("ótimo");

  await page.clock.runFor(61_000);
  await expect(page.getByTestId("vim-reached")).toHaveText("3");
  await expect(page.getByTestId("vim-skipped")).toHaveText("0");
  await expect(page.getByTestId("vim-efficiency")).toHaveText("100%");

  await page.getByRole("button", { name: "Configurar" }).click();
  await expect(page.getByRole("region", { name: "Configuração" })).toBeVisible();
});

test("T14 AC-10: an edit round typed with the references has 100% efficiency", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await pickItem(page, "Edição");
  await page.getByRole("button", { name: "Começar" }).click();
  await expect(page.getByRole("textbox", { name: "Teclas do Vim" })).toBeFocused();

  for (let index = 0; index < 3; index++) {
    await expect(page.getByTestId("vim-code")).toHaveAttribute("data-edit-index", String(index));
    const reference = await page.getByTestId("vim-after").getAttribute("data-reference");
    expect(reference).toBeTruthy();
    await typeSolution(page, reference ?? "");
  }
  await expect(page.getByTestId("vim-last")).toContainText("referência");

  await page.clock.runFor(61_000);
  await expect(page.getByTestId("vim-reached")).toHaveText("3");
  await expect(page.getByTestId("vim-efficiency")).toHaveText("100%");
});

test("T15 AC-8: comment and rename edits typed with <C-v> and :s are completed", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "popis.vim-edit-settings",
      JSON.stringify({
        drill: "edit",
        durationS: 60,
        level: 5,
      }),
    );
  });
  await page.clock.install();
  await page.goto("/");
  await pickItem(page, "Edição");
  await page.getByRole("button", { name: "Começar" }).click();
  await expect(page.getByRole("textbox", { name: "Teclas do Vim" })).toBeFocused();

  for (let index = 0; index < 4; index++) {
    await expect(page.getByTestId("vim-code")).toHaveAttribute("data-edit-index", String(index));
    const reference = await page.getByTestId("vim-after").getAttribute("data-reference");
    expect(reference).toBeTruthy();
    await typeSolution(page, reference ?? "");
  }
  await page.clock.runFor(61_000);
  await expect(page.getByTestId("vim-reached")).toHaveText("4");
  await expect(page.getByTestId("vim-efficiency")).toHaveText("100%");
});

test("T16 AC-8: the number-lines edit is done with a macro and the panel shows it", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");
  await pickItem(page, "Aprender");
  const lesson = curriculumLessonById("number-lines") as CurriculumLesson;
  await page.getByRole("button", { name: new RegExp(lesson.title) }).click();
  await page.getByRole("button", { name: "Pular para Praticar" }).click();
  await typeSolution(page, lesson.exercises[0].reference);
  await typeSolution(page, lesson.exercises[2].reference);
  await page.getByRole("button", { name: "Treinar" }).click();
  await page.getByRole("button", { name: "Começar" }).click();
  await expect(page.getByRole("textbox", { name: "Teclas do Vim" })).toBeFocused();

  const reference = (await page.getByTestId("vim-after").getAttribute("data-reference")) ?? "";
  expect(reference).toMatch(/^qayyp<C-a>q\d*@a$/);
  await typeSolution(page, "qa");
  await expect(page.getByTestId("vim-status")).toContainText("gravando @a");
  await typeSolution(page, "yyp<C-a>q");
  await expect(page.getByTestId("vim-status")).not.toContainText("gravando");
  await expect(page.getByTestId("vim-registers").locator('li[data-register="a"]')).toContainText(
    "yyp^A",
  );
  await typeSolution(page, reference.slice("qayyp<C-a>q".length));
  await expect(page.getByTestId("vim-code")).toHaveAttribute("data-edit-index", "1");
});

test("T92: level selector shows level details on hover/focus and selects levels", async ({
  page,
}) => {
  await page.goto("/");
  await pickItem(page, "Edição");
  const group = page.getByRole("radiogroup", { name: "Nível" });
  await expect(group).toBeVisible();

  const level2 = group.getByRole("radio", { name: /2.*Objetos/ });
  await level2.locator("..").hover();
  await expect(page.getByTestId("vim-level-tip")).toBeVisible();

  const level5 = group.getByRole("radio", { name: /5.*Linhas/ });
  await level5.focus();
  await expect(page.getByTestId("vim-level-tip")).toBeVisible();

  const level4 = group.getByRole("radio", { name: /4.*Visual/ });
  await level4.check();
  await expect(level4).toBeChecked();

  const all = group.getByRole("radio", { name: "Todos" });
  await all.check();
  await expect(all).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Nível automático" })).toBeDisabled();
});

test("T92 AC-4: level 7 works directly without unlocking in Aprender", async ({ page }) => {
  await page.goto("/");
  await pickItem(page, "Edição");
  const group = page.getByRole("radiogroup", { name: "Nível" });
  const level7 = group.getByRole("radio", { name: /7.*Macros/ });
  await expect(level7).toBeEnabled();
  await level7.check();
  await expect(level7).toBeChecked();
  await page.getByRole("button", { name: "Começar" }).click();

  const reference = (await page.getByTestId("vim-after").getAttribute("data-reference")) ?? "";
  await typeSolution(page, reference);
  await expect(page.getByTestId("vim-code")).toHaveAttribute("data-edit-index", "1");
});

test("T92 AC-5: Treinar from an edit lesson opens focused practice and Voltar aos níveis restores level mode", async ({
  page,
}) => {
  await page.goto("/");
  await pickItem(page, "Edição");
  const group = page.getByRole("radiogroup", { name: "Nível" });
  await group.getByRole("radio", { name: /4.*Visual/ }).check();

  await pickItem(page, "Aprender");
  const lesson = curriculumLessonById("edit-line-ops") as CurriculumLesson;
  await page.getByRole("button", { name: new RegExp(lesson.title) }).click();
  await page.getByRole("button", { name: "Pular para Praticar" }).click();
  await typeSolution(page, lesson.exercises[0].reference);
  await typeSolution(page, lesson.exercises[2].reference);
  await page.getByRole("button", { name: "Treinar" }).click();

  await expect(page.getByTestId("vim-practice-focus")).toContainText(`Praticando: ${lesson.title}`);
  await expect(page.getByRole("radiogroup", { name: "Nível" })).toHaveCount(0);

  await page.getByRole("button", { name: "Voltar aos níveis" }).click();
  await expect(page.getByTestId("vim-practice-focus")).toHaveCount(0);
  await expect(
    page.getByRole("radiogroup", { name: "Nível" }).getByRole("radio", { name: /4.*Visual/ }),
  ).toBeChecked();
});

test("a blocked key shows which one and does not move the cursor", async ({ page }) => {
  await page.goto("/");
  await pickItem(page, "Movimento");
  await page
    .getByRole("radiogroup", { name: "Nível" })
    .getByRole("radio", { name: "1 · Setas" })
    .check();
  await page.getByRole("button", { name: "Começar" }).click();
  const cursor = page.getByTestId("vim-cursor");
  const before = [await cursor.getAttribute("data-line"), await cursor.getAttribute("data-col")];
  await page.keyboard.type("w");
  await expect(page.getByTestId("vim-blocked")).toHaveText("bloqueado neste nível: w");
  expect([await cursor.getAttribute("data-line"), await cursor.getAttribute("data-col")]).toEqual(
    before,
  );
});

test("T20: curriculum lesson with adaptive fading opens Motion at its level via Treinar", async ({
  page,
}) => {
  await page.goto("/");
  await pickItem(page, "Aprender");
  await expect(page.getByRole("region", { name: "Trilha" })).toBeVisible();
  const firstBand = page.getByRole("listitem", { name: /^1\. / });
  await expect(firstBand).toContainText(/0\/\d+ concluídas/);

  await page.getByRole("button", { name: /Mover com h j k l/ }).click();
  await page.getByRole("button", { name: "Pular para Praticar" }).click();
  await expect(page.getByTestId("learn-step")).toContainText("1");
  await expect(page.getByRole("textbox", { name: "Teclas do Vim" })).toBeFocused();
  await typeSolution(page, "jll");
  // Optimal on step 1 skips step 2 -> step 3.
  await expect(page.getByTestId("learn-step")).toContainText("3");
  await typeSolution(page, "jhh");
  await expect(page.getByTestId("learn-done")).toBeVisible();
  await page.getByRole("button", { name: "Voltar à trilha" }).click();
  await expect(firstBand).toContainText(/1\/\d+ concluídas/);
  await page.getByRole("button", { name: /Mover com h j k l/ }).click();

  await page.getByRole("button", { name: "Treinar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Vim" })).toBeVisible();
  await expect(
    page.getByRole("radiogroup", { name: "Nível" }).getByRole("radio", { name: "1 · Setas" }),
  ).toBeChecked();
});

test("T21: optimal preview guides, recalculates off-path, pauses on lesson and separates assisted history", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");
  await pickItem(page, "Movimento");
  await page
    .getByRole("radiogroup", { name: "Nível" })
    .getByRole("radio", { name: "4 · Caractere" })
    .check();

  // Fresh user defaults to "Automática"; start round and verify preview blocks above the code.
  await expect(
    page
      .getByRole("radiogroup", { name: "Prévia da melhor solução" })
      .getByRole("radio", { name: "Automática" }),
  ).toBeChecked();
  await page.getByRole("button", { name: "Começar" }).click();
  const preview = page.getByTestId("vim-preview");
  await expect(preview).toBeVisible();

  // Start clock and open a lesson from a preview block: time pauses while modal is open.
  await page.keyboard.press("Escape");
  await page.clock.runFor(5_000);
  await expect(page.getByTestId("vim-time")).toHaveText("55 s");
  await preview.getByTestId("vim-preview-block").first().click();
  await expect(page.getByTestId("vim-lesson-modal")).toBeVisible();
  await page.clock.runFor(10_000);
  await expect(page.getByTestId("vim-time")).toHaveText("55 s");
  await page.getByRole("button", { name: /Voltar para a rodada/i }).click();
  await expect(page.getByTestId("vim-lesson-modal")).toHaveCount(0);

  // T76 AC-1: the options leave the screen during the round; leave it with :q to change the preview.
  await expect(page.getByRole("radiogroup", { name: "Prévia da melhor solução" })).toHaveCount(0);
  await page.keyboard.type(":q");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("radiogroup", { name: "Prévia da melhor solução" })).toBeVisible();

  // Switch to Desligada, start round, trigger Ctrl+P once on target 0, finish target 0 assisted and target 1 unassisted.
  await page
    .getByRole("radiogroup", { name: "Prévia da melhor solução" })
    .getByRole("radio", { name: "Desligada" })
    .check();
  await page.getByRole("button", { name: "Começar" }).click();
  await expect(preview).toHaveCount(0);
  await page.keyboard.press("Control+p");
  await expect(preview).toBeVisible();
  const sol0 = (await page.getByTestId("vim-target").getAttribute("data-solution")) ?? "";
  await typeSolution(page, sol0);
  await expect(page.getByTestId("vim-code")).toHaveAttribute("data-target-index", "1");
  await expect(preview).toHaveCount(0);

  const sol1 = (await page.getByTestId("vim-target").getAttribute("data-solution")) ?? "";
  await typeSolution(page, sol1);
  await expect(page.getByTestId("vim-code")).toHaveAttribute("data-target-index", "2");

  await page.clock.runFor(61_000);
  await expect(page.getByTestId("vim-with-preview")).toHaveText("1");
  await expect(page.getByTestId("vim-without-preview")).toHaveText("1");
});

test("T90 AC-9 & AC-10: Vim Motion level tooltip, auto-level switch, and Tab+Enter on reference opens Aprender", async ({
  page,
}) => {
  await page.goto("/");
  await pickItem(page, "Movimento");

  const levelGroup = page.getByRole("radiogroup", { name: "Nível" });
  const level2 = levelGroup.getByRole("radio", { name: "2 · Palavras" });
  await level2.locator("..").hover();
  await expect(page.getByTestId("vim-level-tip")).toBeVisible();
  const level3 = levelGroup.getByRole("radio", { name: "3 · Linha" });
  await level3.focus();
  await expect(page.getByTestId("vim-level-tip")).toBeVisible();

  const autoSwitch = page.getByRole("checkbox", { name: "Nível automático" });
  await autoSwitch.check();
  await expect(autoSwitch).toBeChecked();
  await expect(page.getByRole("radiogroup", { name: "Meta de acerto" })).toBeVisible();
  await autoSwitch.uncheck();

  const ref = page.getByRole("group", { name: "Comandos deste nível" });
  await ref.locator("summary").click();
  const firstCmd = ref.locator("button.cmd").first();
  await firstCmd.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("learn-explanation")).toBeVisible();
});
