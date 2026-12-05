import { expect, test, type Locator, type Page } from "@playwright/test";
import { pickItem } from "./tree";
import { playWeakSpotsRound } from "./weak-spots";

const DESKTOP_VIEWPORTS = [
  { width: 1280, height: 720 },
  { width: 1600, height: 1000 },
] as const;

type Box = { x: number; y: number; width: number; height: number };

async function boxOf(locator: Locator, label: string): Promise<Box> {
  const box = await locator.boundingBox();
  expect(box, `${label} bounding box`).not.toBeNull();
  if (box === null) throw new Error(`${label} missing bounding box`);
  return box;
}

async function expectHorizontallyCenteredInMain(
  page: Page,
  target: Locator,
  label: string,
  tolerance = 6,
) {
  const main = await boxOf(page.locator(".shell-main"), `${label} .shell-main`);
  const box = await boxOf(target, label);
  const mainCenterX = main.x + main.width / 2;
  const boxCenterX = box.x + box.width / 2;
  expect(Math.abs(boxCenterX - mainCenterX), `${label} horizontally centered`).toBeLessThanOrEqual(
    tolerance,
  );
}

async function expectLeftAligned(locator: Locator, label: string) {
  const align = await locator.evaluate((el) => getComputedStyle(el).textAlign);
  expect(["left", "start"], `${label} text-align (${align})`).toContain(align);
}

async function expectNoHorizontalScroll(page: Page, where: string) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll, `horizontal scroll on ${where}`).toBeLessThanOrEqual(client);
}

async function seedWeakSpotsStorage(page: Page, now: number) {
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
  await page.addInitScript((json) => {
    window.localStorage.setItem("popis.events.v1", json);
  }, JSON.stringify(events));
}

async function openDesktopItem(page: Page, radioName: string) {
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Menu" });
  if ((await menu.getAttribute("aria-expanded")) === "false") await menu.click();
  await pickItem(page, radioName);
  const start = page.getByRole("button", { name: "Começar" });
  const hasStart = await start
    .waitFor({ state: "visible", timeout: 1000 })
    .then(() => true)
    .catch(() => false);
  if (hasStart) await start.click();
}

async function startDrillRound(page: Page, radio: string, choicesTestId?: string) {
  await openDesktopItem(page, radio);
  const hint = page.getByTestId("round-exit-hint");
  if (choicesTestId !== undefined) {
    await page.getByRole("button", { name: "Linha 1", exact: true }).click();
    await page.getByTestId(choicesTestId).getByRole("button").first().click();
    await expect(hint, radio).toBeVisible();
    return;
  }
  await expect(async () => {
    if ((await hint.count()) === 0) {
      const line = page.getByTestId("regex-line").first().getByRole("checkbox");
      if ((await line.count()) > 0) await line.check();
      else await page.keyboard.type("x");
    }
    await expect(hint).toBeVisible({ timeout: 500 });
  }, radio).toPass({ timeout: 8000 });
}

function solveArithmetic(prompt: string): string {
  const match = /^(\d+) ([+−×÷]) (\d+)$/.exec(prompt);
  if (match === null) throw new Error(`unexpected prompt: ${prompt}`);
  const [a, b] = [Number(match[1]), Number(match[3])];
  return String({ "+": a + b, "−": a - b, "×": a * b, "÷": a / b }[match[2] as "+"]);
}

async function typeShownCode(page: Page) {
  const code = page.getByTestId("typing-code");
  const text = (await code.textContent()) ?? "";
  expect(text.length).toBeGreaterThan(0);
  const lines = text.split("\n");
  for (const [i, line] of lines.entries()) {
    await page.keyboard.type(line.trimStart());
    if (i < lines.length - 1) await page.keyboard.press("Enter");
  }
}

test("calculation round is centered horizontally and vertically at 1280x720 and 1600x1000 with metrics near prompt", async ({
  page,
}) => {
  for (const viewport of DESKTOP_VIEWPORTS) {
    await page.setViewportSize(viewport);
    await openDesktopItem(page, "Aritmética");

    const main = await boxOf(page.locator(".shell-main"), "main");
    const game = await boxOf(page.locator(".screen.game"), "game");
    const bar = await boxOf(page.getByTestId("round-bar"), "round-bar");
    const problem = await boxOf(page.locator(".game .problem"), "problem");
    const hint = await boxOf(page.getByTestId("round-exit-hint"), "round-exit-hint");

    const mainCenterX = main.x + main.width / 2;
    const mainCenterY = main.y + main.height / 2;

    expect(Math.abs(game.x + game.width / 2 - mainCenterX)).toBeLessThanOrEqual(6);
    expect(Math.abs(hint.x + hint.width / 2 - mainCenterX)).toBeLessThanOrEqual(6);
    expect(Math.abs(problem.x + problem.width / 2 - mainCenterX)).toBeLessThanOrEqual(8);

    const metrics = page.getByTestId("round-bar").locator(".round-metric");
    await expect(metrics).toHaveCount(2);
    const m0 = await boxOf(metrics.nth(0), "metric tempo");
    const m1 = await boxOf(metrics.nth(1), "metric acertos");
    const metricsMidX = (m0.x + (m1.x + m1.width)) / 2;
    expect(Math.abs(metricsMidX - mainCenterX)).toBeLessThanOrEqual(12);

    // Metrics stay close to each other and close to the prompt instead of spanning 80ch.
    expect(m1.x - (m0.x + m0.width)).toBeLessThanOrEqual(80);
    expect(problem.y - (bar.y + bar.height)).toBeLessThanOrEqual(64);
    expect(hint.y - (game.y + game.height)).toBeLessThanOrEqual(64);

    // The combined block (game + exit hint) is vertically centered inside .shell-main.
    const groupCenterY = (game.y + (hint.y + hint.height)) / 2;
    expect(Math.abs(groupCenterY - mainCenterY)).toBeLessThanOrEqual(16);
  }

  // Overflow safety: when content exceeds available height, the top is never clipped.
  await page.setViewportSize({ width: 1280, height: 220 });
  await openDesktopItem(page, "Estimativa");
  const mainEl = page.locator(".shell-main");
  // autoFocus on the answer input scrolls .shell-main down in a 220px viewport;
  // scroll back to 0 to verify CSS does not clip the top above scrollTop = 0.
  const overflow = await mainEl.evaluate((el) => {
    el.scrollTop = 0;
    return {
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
      scrollTop: el.scrollTop,
    };
  });
  expect(overflow.scrollHeight).toBeGreaterThan(overflow.clientHeight);
  expect(overflow.scrollTop).toBe(0);
  const mainBox = await boxOf(mainEl, "short .shell-main");
  const barBox = await boxOf(page.getByTestId("round-bar"), "short round-bar");
  expect(barBox.y).toBeGreaterThanOrEqual(mainBox.y);
});

const OTHER_ROUNDS: readonly {
  readonly radio: string;
  readonly screenClass: string;
  readonly choices?: string;
  readonly leftAlignedTestIds: readonly string[];
}[] = [
  { radio: "Código", screenClass: ".screen.typing", leftAlignedTestIds: ["typing-code"] },
  { radio: "Texto", screenClass: ".screen.text-typing", leftAlignedTestIds: ["text-words"] },
  {
    radio: "Pontos fracos",
    screenClass: ".screen.weak-typing",
    leftAlignedTestIds: ["weak-words"],
  },
  { radio: "Comandos", screenClass: ".screen.gdb", leftAlignedTestIds: ["gdb-code"] },
  {
    radio: "Saída",
    screenClass: ".screen.gdb",
    leftAlignedTestIds: ["gdb-out-code", "gdb-out-session"],
  },
  {
    radio: "Comandos (Shell)",
    screenClass: ".screen.shell-drill",
    leftAlignedTestIds: ["shell-terminal"],
  },
  { radio: "Prática", screenClass: ".screen.regex", leftAlignedTestIds: ["regex-line"] },
  {
    radio: "Ler o erro",
    screenClass: ".screen.compile",
    choices: "compile-choices",
    leftAlignedTestIds: ["compile-code", "compile-output"],
  },
  {
    radio: "Caça ao WA",
    screenClass: ".screen.wa",
    choices: "wa-choices",
    leftAlignedTestIds: ["wa-code"],
  },
  { radio: "STL", screenClass: ".screen.stl", leftAlignedTestIds: ["stl-code"] },
  { radio: "Placar", screenClass: ".screen.icpc", leftAlignedTestIds: ["icpc-board"] },
  { radio: "Movimento", screenClass: ".screen.vim", leftAlignedTestIds: ["vim-code"] },
  {
    radio: "Edição",
    screenClass: ".screen.vim.vim-edit",
    leftAlignedTestIds: ["vim-code", "vim-after"],
  },
];

test("other round screens are centered horizontally while keeping wide code and output blocks left-aligned", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const now = Date.UTC(2026, 10, 22, 12);
  await page.clock.install({ time: now });
  await seedWeakSpotsStorage(page, now);

  await page.setViewportSize({ width: 1280, height: 720 });
  for (const item of OTHER_ROUNDS) {
    await startDrillRound(page, item.radio, item.choices);
    await expectHorizontallyCenteredInMain(
      page,
      page.locator(item.screenClass),
      `${item.radio} 1280x720`,
    );
    await expectHorizontallyCenteredInMain(
      page,
      page.getByTestId("round-exit-hint"),
      `${item.radio} exit hint 1280x720`,
    );
    for (const testId of item.leftAlignedTestIds) {
      await expectLeftAligned(page.getByTestId(testId).first(), `${item.radio} ${testId}`);
    }
  }

  // Also verify wider desktop (1600x1000) on standard 80ch and wide 120ch screens.
  await page.setViewportSize({ width: 1600, height: 1000 });
  for (const item of OTHER_ROUNDS.filter((r) =>
    ["Código", "Edição", "Ler o erro", "Comandos"].includes(r.radio),
  )) {
    await startDrillRound(page, item.radio, item.choices);
    await expectHorizontallyCenteredInMain(
      page,
      page.locator(item.screenClass),
      `${item.radio} 1600x1000`,
    );
    await expectHorizontallyCenteredInMain(
      page,
      page.getByTestId("round-exit-hint"),
      `${item.radio} exit hint 1600x1000`,
    );
  }
});

test("calculation and other rounds have no horizontal scroll at 390px and keep input in top half", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const now = Date.UTC(2026, 10, 22, 12);
  await page.clock.install({ time: now });
  await seedWeakSpotsStorage(page, now);
  await page.setViewportSize({ width: 390, height: 844 });

  for (const radio of ["Aritmética", "Estimativa"]) {
    await openDesktopItem(page, radio);
    await expectNoHorizontalScroll(page, `${radio} 390px`);
    for (const [label, locator] of [
      ["prompt", page.getByTestId("prompt")],
      ["answer", page.getByRole("textbox", { name: "Resposta" })],
    ] as const) {
      const box = await boxOf(locator, `${radio} ${label}`);
      expect(box.y + box.height, `${radio} ${label} in top half`).toBeLessThanOrEqual(844 / 2);
    }
    const choices = page.getByRole("list", { name: "Opções" });
    if ((await choices.count()) > 0) {
      const box = await boxOf(choices, `${radio} choices`);
      expect(box.y + box.height, `${radio} choices in top half`).toBeLessThanOrEqual(844 / 2);
    }
  }

  for (const item of OTHER_ROUNDS) {
    await startDrillRound(page, item.radio, item.choices);
    await expectNoHorizontalScroll(page, `${item.radio} 390px`);
  }
});

test("long calculation prompt wraps within viewport without horizontal overflow at 1280x720 and 390px", async ({
  page,
}) => {
  for (const viewport of [
    { width: 1280, height: 720 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);

    // Long text prompt (Estimativa).
    await openDesktopItem(page, "Estimativa");
    const estPrompt = page.getByTestId("prompt");
    await expect(estPrompt).toHaveClass(/long/);
    const estBox = await boxOf(estPrompt, `Estimativa prompt ${viewport.width}`);
    expect(estBox.x).toBeGreaterThanOrEqual(0);
    expect(estBox.x + estBox.width).toBeLessThanOrEqual(viewport.width);
    await expectNoHorizontalScroll(page, `Estimativa ${viewport.width}`);

    // Long algebraic prompt (Álgebra).
    await openDesktopItem(page, "Álgebra");
    const algPrompt = page.getByTestId("prompt");
    const algBox = await boxOf(algPrompt, `Álgebra prompt ${viewport.width}`);
    expect(algBox.x).toBeGreaterThanOrEqual(0);
    expect(algBox.x + algBox.width).toBeLessThanOrEqual(viewport.width);
    await expectNoHorizontalScroll(page, `Álgebra ${viewport.width}`);

    // Code prompt (Somatórios loop): keeps pre, left alignment and overflow-x: auto.
    await page.goto("/");
    const menu = page.getByRole("button", { name: "Menu" });
    if ((await menu.getAttribute("aria-expanded")) === "false") await menu.click();
    await pickItem(page, "Somatórios");
    await page.getByRole("checkbox", { name: /^Somatório Σ/ }).uncheck();
    await page.getByRole("button", { name: "Começar" }).click();
    const codePrompt = page.getByTestId("prompt");
    await expect(codePrompt).toHaveClass(/code/);
    const codeCss = await codePrompt.evaluate((el) => {
      const css = getComputedStyle(el);
      return {
        whiteSpace: css.whiteSpace,
        textAlign: css.textAlign,
        overflowX: css.overflowX,
      };
    });
    expect(codeCss.whiteSpace).toBe("pre");
    expect(codeCss.textAlign).toBe("left");
    expect(codeCss.overflowX).toBe("auto");
    await expectNoHorizontalScroll(page, `Somatórios code ${viewport.width}`);
  }
});

test("calculation results screen is centered horizontally at 1280x720 and 1600x1000 with left-aligned tables", async ({
  page,
}) => {
  await page.clock.install();

  for (const viewport of DESKTOP_VIEWPORTS) {
    await page.setViewportSize(viewport);
    await openDesktopItem(page, "Aritmética");
    const answer = page.getByRole("textbox", { name: "Resposta" });
    const prompt = (await page.getByTestId("prompt").textContent()) ?? "";
    await answer.pressSequentially(solveArithmetic(prompt));
    await expect(page.getByTestId("score")).toHaveText("1");

    await page.clock.runFor(121_000);
    await expect(page.getByTestId("final-score")).toHaveText("1");

    // Tree is hidden on calculation results, so .shell-main spans the full window width.
    const main = await boxOf(page.locator(".shell-main"), `results main ${viewport.width}`);
    expect(Math.abs(main.width - viewport.width)).toBeLessThanOrEqual(2);
    await expectHorizontallyCenteredInMain(
      page,
      page.locator(".screen.results"),
      `results ${viewport.width}`,
    );

    const slowest = page.getByRole("table", { name: "Mais lentas" });
    await expect(slowest).toBeVisible();
    await expectLeftAligned(slowest.locator("caption"), "Mais lentas caption");
    await expectLeftAligned(slowest.locator("th").first(), "Mais lentas th");
    await expectLeftAligned(slowest.locator("td").first(), "Mais lentas td");
  }
});

test("drill results screens are centered horizontally within main area with left-aligned tables and code", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const now = Date.UTC(2026, 10, 22, 12);

  for (const viewport of DESKTOP_VIEWPORTS) {
    await page.setViewportSize(viewport);
    // 1. Código (completes on typing the snippet).
    await page.goto("/");
    await openDesktopItem(page, "Código");
    await typeShownCode(page);
    await expect(page.getByTestId("result")).toBeVisible();
    await expectHorizontallyCenteredInMain(
      page,
      page.locator(".screen.typing"),
      `Código results ${viewport.width}`,
    );
  }

  // Install clock once for timed drills at 1280x720 and 1600x1000.
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.clock.install({ time: now });

  // 2. Texto
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Menu" });
  if ((await menu.getAttribute("aria-expanded")) === "false") await menu.click();
  await pickItem(page, "Texto");
  await page
    .getByRole("radiogroup", { name: "Tempo" })
    .getByRole("radio", { name: "15 s" })
    .click();
  await page.getByRole("button", { name: "Começar" }).click();
  await page.getByRole("textbox", { name: "Texto digitado" }).focus();
  await page.keyboard.type("a");
  await page.clock.runFor(16_000);
  await expect(page.getByTestId("result")).toBeVisible();
  await expectHorizontallyCenteredInMain(
    page,
    page.locator(".screen.text-typing"),
    "Texto results",
  );

  // 3. Movimento
  await openDesktopItem(page, "Movimento");
  await page.keyboard.type("l");
  await page.clock.runFor(61_000);
  await expect(page.getByTestId("result")).toBeVisible();
  await expectHorizontallyCenteredInMain(page, page.locator(".screen.vim"), "Movimento results");

  // 4. Edição (120ch wide)
  await openDesktopItem(page, "Edição");
  await page.keyboard.type("l");
  await page.clock.runFor(61_000);
  await expect(page.getByTestId("result")).toBeVisible();
  await expectHorizontallyCenteredInMain(
    page,
    page.locator(".screen.vim.vim-edit"),
    "Edição results 1280x720",
  );

  // 5. Comandos (GDB)
  await openDesktopItem(page, "Comandos");
  await page.getByRole("textbox", { name: "Comando gdb" }).fill("zzz");
  await page.getByRole("textbox", { name: "Comando gdb" }).press("Enter");
  await page.clock.runFor(61_000);
  await expect(page.getByTestId("result")).toBeVisible();
  await expectHorizontallyCenteredInMain(page, page.locator(".screen.gdb"), "GDB Comandos results");
  await expectLeftAligned(
    page.getByTestId("gdb-kind-table").locator("td").first(),
    "GDB Comandos table td",
  );

  // 6. Saída (GDB)
  await openDesktopItem(page, "Saída");
  await page.getByRole("textbox", { name: "Saída do gdb" }).fill("zzz");
  await page.getByRole("textbox", { name: "Saída do gdb" }).press("Enter");
  await page.clock.runFor(61_000);
  await expect(page.getByTestId("result")).toBeVisible();
  await expectHorizontallyCenteredInMain(page, page.locator(".screen.gdb"), "GDB Saída results");
  await expectLeftAligned(
    page.getByTestId("gdb-out-kind-table").locator("td").first(),
    "GDB Saída table td",
  );

  // 7. Comandos (Shell)
  await openDesktopItem(page, "Comandos (Shell)");
  await page.getByRole("textbox", { name: "Comando bash" }).fill("zzz");
  await page.getByRole("textbox", { name: "Comando bash" }).press("Enter");
  await page.clock.runFor(61_000);
  await expect(page.getByTestId("result")).toBeVisible();
  await expectHorizontallyCenteredInMain(
    page,
    page.locator(".screen.shell-drill"),
    "Shell results",
  );
  await expectLeftAligned(
    page.getByTestId("shell-kind-table").locator("td").first(),
    "Shell table td",
  );

  // 8. Prática (Regex)
  await openDesktopItem(page, "Prática");
  for (let i = 0; i < 5; i++) {
    await page.getByRole("button", { name: "Pular" }).click();
    await page.getByRole("button", { name: "Próximo" }).click();
  }
  await expect(page.getByTestId("result")).toBeVisible();
  await expectHorizontallyCenteredInMain(page, page.locator(".screen.regex"), "Regex results");
  await expectLeftAligned(
    page.getByTestId("regex-result-table").locator("td").first(),
    "Regex table td",
  );

  // 9. Ler o erro (Compile)
  await openDesktopItem(page, "Ler o erro");
  await page.getByRole("button", { name: "Linha 1", exact: true }).click();
  await page.getByTestId("compile-choices").getByRole("button").first().click();
  await page.clock.runFor(91_000);
  await expect(page.getByTestId("result")).toBeVisible();
  await expectHorizontallyCenteredInMain(page, page.locator(".screen.compile"), "Compile results");
  await expectLeftAligned(
    page.getByTestId("compile-group-table").locator("td").first(),
    "Compile table td",
  );
  await expectLeftAligned(page.getByTestId("compile-wrong-list"), "Compile wrong list");

  // 10. Caça ao WA
  await openDesktopItem(page, "Caça ao WA");
  for (let i = 1; i <= 5; i++) {
    await page.getByRole("button", { name: "Linha 1", exact: true }).click();
    await page.getByTestId("wa-choices").getByRole("button").first().click();
    await page.getByRole("button", { name: i < 5 ? /Próximo/ : /Ver resultado/ }).click();
  }
  await expect(page.getByTestId("result")).toBeVisible();
  await expectHorizontallyCenteredInMain(page, page.locator(".screen.wa"), "WA results");
  await expectLeftAligned(page.getByTestId("wa-class-table").locator("td").first(), "WA table td");

  // 11. STL
  await openDesktopItem(page, "STL");
  await page.getByRole("textbox", { name: "Saída do programa" }).fill("zzz");
  await page.getByRole("textbox", { name: "Saída do programa" }).press("Enter");
  await page.clock.runFor(121_000);
  await expect(page.getByTestId("result")).toBeVisible();
  await expectHorizontallyCenteredInMain(page, page.locator(".screen.stl"), "STL results");
  await expectLeftAligned(
    page.getByTestId("stl-model-table").locator("td").first(),
    "STL table td",
  );
  await expectLeftAligned(page.getByTestId("stl-wrong-list"), "STL wrong list");

  // 12. Placar (ICPC)
  await openDesktopItem(page, "Placar");
  await page.getByRole("textbox", { name: "Resposta" }).fill("99999");
  await page.getByRole("textbox", { name: "Resposta" }).press("Enter");
  await page.clock.runFor(91_000);
  await expect(page.getByTestId("result")).toBeVisible();
  await expectHorizontallyCenteredInMain(page, page.locator(".screen.icpc"), "Placar results");
  await expectLeftAligned(
    page.getByTestId("icpc-kind-table").locator("td").first(),
    "Placar table td",
  );

  // Also check 1600x1000 on a wide drill result.
  await page.setViewportSize({ width: 1600, height: 1000 });
  await openDesktopItem(page, "Edição");
  await page.keyboard.type("l");
  await page.clock.runFor(61_000);
  await expect(page.getByTestId("result")).toBeVisible();
  await expectHorizontallyCenteredInMain(
    page,
    page.locator(".screen.vim.vim-edit"),
    "Edição results 1600x1000",
  );
});

test("Pontos fracos results screen is centered horizontally with left-aligned table", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await playWeakSpotsRound(page);
  await expect(page.getByTestId("result")).toBeVisible();
  await expectHorizontallyCenteredInMain(
    page,
    page.locator(".screen.weak-typing"),
    "Pontos fracos results",
  );
  await expectLeftAligned(
    page.getByTestId("weak-results-table").locator("td").first(),
    "Pontos fracos table td",
  );
});
