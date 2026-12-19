import { expect, test, type Page } from "@playwright/test";
import { pickItem } from "./tree";

// T19 AC-10: uniform keys, panel order, compact Vim Edit and mobile game layout.

const PANEL_ORDER = ["title", "options", "area", "history", "reference"];
const CODE_CONFIG_PANEL_ORDER = ["title", "options", "reference", "history"];
const CODE_CONFIG_LABELS = new Set([
  "Movimento",
  "Edição",
  "Comandos",
  "Saída",
  "Sessão",
  "Comandos (Shell)",
  "Prática",
  "Ler o erro",
  "Caça ao WA",
  "STL",
  "Placar",
]);
const GROUP_BY_LABEL: Readonly<Record<string, string>> = {
  Código: "Digitação",
  Texto: "Digitação",
  "Pontos fracos": "Digitação",
  "Aprender (Digitação)": "Digitação",
  Notebook: "Digitação",
  Aprender: "Vim",
  Movimento: "Vim",
  Edição: "Vim",
  "Aprender (GDB)": "GDB",
  Comandos: "GDB",
  Saída: "GDB",
  Sessão: "GDB",
  "Aprender (Shell)": "Shell",
  "Comandos (Shell)": "Shell",
  "Aprender (Regex)": "Regex",
  Prática: "Regex",
  "C++": "Referência",
  Python: "Referência",
  KACTL: "Referência",
  Biblioteca: "Referência",
  "Ler o erro": "Maratona",
  "Caça ao WA": "Maratona",
  STL: "Maratona",
  Placar: "Maratona",
  Guia: "Maratona",
};

test("training keys work uniformly across calculation, typing, text and vim", async ({ page }) => {
  await page.goto("/");

  // Calculation (Fatoração)
  await pickItem(page, "Fatoração");
  await page.getByRole("button", { name: "Começar" }).click();
  const prompt1 = await page.getByTestId("prompt").textContent();
  await page.keyboard.press("Control+Enter");
  await expect(page.getByTestId("skipped")).toBeVisible();
  await expect(page.getByTestId("prompt")).not.toHaveText(prompt1 ?? "");
  await page.keyboard.press("Control+Shift+Enter");
  await expect(page.getByTestId("skipped")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Começar" })).toBeVisible();

  // Code typing
  await pickItem(page, "Código");
  await page.getByRole("button", { name: "Começar" }).click();
  await page.keyboard.type("a");
  await expect(page.getByRole("radiogroup", { name: "Treinos" })).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("radiogroup", { name: "Treinos" })).toBeVisible();

  // Text typing
  await pickItem(page, "Texto");
  await page.getByRole("button", { name: "Começar" }).click();
  await page.keyboard.type("a");
  await expect(page.getByRole("radiogroup", { name: "Treinos" })).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("radiogroup", { name: "Treinos" })).toBeVisible();

  // Vim Motion: Esc stays in Vim, :q + Enter exits
  await pickItem(page, "Movimento");
  await page.getByRole("button", { name: "Começar" }).click();
  await page.keyboard.type("l");
  await expect(page.getByRole("radiogroup", { name: "Treinos" })).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("radiogroup", { name: "Treinos" })).toBeHidden();
  await page.keyboard.type(":q");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("radiogroup", { name: "Treinos" })).toBeVisible();

  // Vim Edit: Esc stays in Vim, :q + Enter exits
  await pickItem(page, "Edição");
  await page.getByRole("button", { name: "Começar" }).click();
  await page.keyboard.type("l");
  await expect(page.getByRole("radiogroup", { name: "Treinos" })).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("radiogroup", { name: "Treinos" })).toBeHidden();
  await page.keyboard.type(":q");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("radiogroup", { name: "Treinos" })).toBeVisible();
});

test("every screen keeps panel order and unique h1", async ({ page }) => {
  await page.goto("/");
  const radios = page.getByRole("radiogroup", { name: "Treinos" }).getByRole("radio");
  const count = await radios.count();
  const headings = new Set<string>();

  for (let i = 0; i < count; i++) {
    const r = radios.nth(i);
    const label = (await r.getAttribute("aria-label")) ?? "";
    const visible = (
      (await r.locator("xpath=..").locator(".tree-name").textContent()) ?? ""
    ).trim();
    await pickItem(page, label);
    const groupTitle = GROUP_BY_LABEL[label];
    if (groupTitle !== undefined) {
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(groupTitle);
      await expect(
        page.getByRole("navigation", { name: groupTitle }).getByRole("button", { name: visible }),
      ).toHaveAttribute("aria-pressed", "true");
    } else {
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(visible);
    }
    headings.add(label);

    const blocks = await page
      .locator("[data-panel]")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-panel") ?? ""));
    const order = CODE_CONFIG_LABELS.has(label) ? CODE_CONFIG_PANEL_ORDER : PANEL_ORDER;
    const ranks = blocks.map((b) => order.indexOf(b));
    expect(ranks.every((rank) => rank >= 0)).toBe(true);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  }
  expect(headings.size).toBe(count);
});

test("vim edit fits 1280x800 with side-by-side buffers", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await pickItem(page, "Edição");
  await page.getByRole("button", { name: "Começar" }).click();

  const before = await page.getByTestId("vim-code").boundingBox();
  const after = await page.getByTestId("vim-after").boundingBox();
  expect(before).not.toBeNull();
  expect(after).not.toBeNull();
  if (before && after) {
    // Side by side: `after` sits to the right of `before` and starts on the same row.
    expect(after.x).toBeGreaterThan(before.x + before.width / 2);
    expect(Math.abs(after.y - before.y)).toBeLessThan(20);
    // Visible above the fold without scrolling.
    expect(before.y + before.height).toBeLessThanOrEqual(800);
  }
});

test("mobile game stacks prompt above answer box", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Menu" });
  if ((await menu.getAttribute("aria-expanded")) === "false") await menu.click();
  await pickItem(page, "Aritmética");
  await page.getByRole("button", { name: "Começar" }).click();

  const prompt = await page.getByTestId("prompt").boundingBox();
  const answer = await page.getByRole("textbox", { name: "Resposta" }).boundingBox();
  expect(prompt).not.toBeNull();
  expect(answer).not.toBeNull();
  if (prompt && answer) {
    expect(answer.y).toBeGreaterThanOrEqual(prompt.y + prompt.height - 2);
  }
});

// T76 AC-1: one item of each round screen, started the way its own spec does.
const ROUND_ITEMS: readonly {
  readonly radio: string;
  readonly exit: string;
  /** Test id of the cause buttons: the round starts on a line plus a cause pick. */
  readonly choices?: string;
}[] = [
  { radio: "Aritmética", exit: "Esc para sair" },
  { radio: "Código", exit: "Esc para sair" },
  { radio: "Texto", exit: "Esc para sair" },
  { radio: "Pontos fracos", exit: "Esc para sair" },
  { radio: "Movimento", exit: ":q para sair" },
  { radio: "Edição", exit: ":q para sair" },
  { radio: "Comandos", exit: "Esc para sair" },
  { radio: "Saída", exit: "Esc para sair" },
  { radio: "Comandos (Shell)", exit: "Esc para sair" },
  { radio: "Prática", exit: "Esc para sair" },
  { radio: "Ler o erro", exit: "Esc para sair", choices: "compile-choices" },
  { radio: "Caça ao WA", exit: "Esc para sair", choices: "wa-choices" },
  { radio: "STL", exit: "Esc para sair" },
  { radio: "Placar", exit: "Esc para sair" },
];

/** Two weak n-grams in the last days, so Pontos fracos has a round to start (as in weak-spots.ts). */
async function seedWeakSpots(page: Page) {
  const now = Date.UTC(2026, 10, 22, 12);
  const events = ["qu", "->"].flatMap((w, n) =>
    Array.from({ length: 6 }, (_, k) => [
      now - (n + 1) * 86_400_000 + k * 1000,
      "typing.text",
      "en-30s",
      "word",
      1,
      360 - n * 70,
      { seed: 500 + n * 100 + k, i: 0, w, iv: [360 - n * 70], bad: [] },
    ]),
  );
  await page.clock.install({ time: now });
  await page.addInitScript((json) => {
    window.localStorage.setItem("popis.events.v1", json);
  }, JSON.stringify(events));
}

test("round screens show only question, field, options, time, hits and the exit hint", async ({
  page,
}) => {
  test.setTimeout(120_000); // fourteen screens in one test
  for (const item of ROUND_ITEMS) {
    if (item.radio === "Pontos fracos") await seedWeakSpots(page);
    await page.goto("/");
    const menu = page.getByRole("button", { name: "Menu" });
    if ((await menu.getAttribute("aria-expanded")) === "false") await menu.click();
    await pickItem(page, item.radio);
    const start = page.getByRole("button", { name: "Começar" });
    // The screen may mount a moment after the click: give the button a short wait.
    const hasStart = await start
      .waitFor({ state: "visible", timeout: 1500 })
      .then(() => true)
      .catch(() => false);
    if (hasStart) {
      await start.click();
      if (item.radio === "Código" || item.radio === "Texto" || item.radio === "Pontos fracos") {
        await page.keyboard.type("x");
      }
    }
    const hint = page.getByTestId("round-exit-hint");
    if (item.choices !== undefined) {
      await page.getByRole("button", { name: "Linha 1", exact: true }).click();
      await page.getByTestId(item.choices).getByRole("button").first().click();
      await expect(hint, item.radio).toBeVisible();
    } else {
      // Regex Prática may open on a "ler" item (random seed): it starts on a line checkbox, not on typing.
      await expect(async () => {
        if ((await hint.count()) === 0) {
          const line = page.getByTestId("regex-line").first().getByRole("checkbox");
          if ((await line.count()) > 0) await line.check();
          else await page.keyboard.type("x");
        }
        await expect(hint).toBeVisible({ timeout: 500 });
      }, item.radio).toPass({ timeout: 8000 });
    }

    await expect(page.getByTestId("shell-status"), item.radio).toHaveCount(0);
    const hintText = ((await hint.textContent()) ?? "").replace(/\s+/g, " ").trim();
    expect(hintText, item.radio).toBe(item.exit);

    for (const panel of ["options", "history", "reference"]) {
      await expect(page.locator(`[data-panel="${panel}"]:visible`), item.radio).toHaveCount(0);
    }
    await expect(page.locator('ol[aria-label="Submissões"]'), item.radio).toHaveCount(0);

    const labels = await page
      .getByTestId("round-bar")
      .locator(".round-label")
      .evaluateAll((els) => els.map((el) => (el.textContent ?? "").trim()));
    expect(labels, item.radio).toContain("tempo");
    expect(
      labels.every((l) => l === "tempo" || l === "acertos"),
      item.radio,
    ).toBe(true);
  }
});
