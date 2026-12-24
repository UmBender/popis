// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MODE_IDS, type Mode } from "../modes";
import { newCard } from "../stats/fsrs";
import { DEFAULT_SETTINGS, type AllMode, type StoredSettings } from "../storage/history";
import { ConfigScreen } from "./ConfigScreen";

const NOW = Date.UTC(2026, 9, 10, 12, 0, 0);

function renderConfig(
  overrides: Partial<StoredSettings> = {},
  props: Partial<Parameters<typeof ConfigScreen>[0]> = {},
) {
  const onChange = vi.fn();
  const onStart = vi.fn();
  const settings: StoredSettings = { ...DEFAULT_SETTINGS, ...overrides };
  const result = render(
    <ConfigScreen
      settings={settings}
      reviewCount={0}
      onChange={onChange}
      onStart={onStart}
      rounds={[]}
      now={NOW}
      {...props}
    />,
  );
  return { ...result, onChange, onStart, settings };
}

describe("T86 AC-1 & AC-5: ConfigScreen structure across all Calculation modes and Revisar", () => {
  it.each<Mode>(MODE_IDS)(
    "mode %s renders Configuração (with Começar last) and Desempenho cards without [x] boxes",
    (mode) => {
      const { container } = renderConfig({ mode }, { reviewCount: mode === "review" ? 2 : 0 });

      const configCard = screen.getByRole("region", { name: "Configuração" });
      const perfCard = screen.getByRole("region", { name: "Desempenho" });
      expect(configCard.className).toContain("config-card");
      expect(perfCard.className).toContain("perf-card");
      expect(
        configCard.lastElementChild?.contains(screen.getByRole("button", { name: "Começar" })),
      ).toBe(true);
      expect(screen.getByRole("radiogroup", { name: "Duração" })).toBeTruthy();

      // No old label.op checkboxes anywhere in Calculation/Review config screens.
      expect(container.querySelectorAll("label.op")).toHaveLength(0);
      for (const input of container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')) {
        expect(input.closest(".choice-card, .switch")).not.toBeNull();
      }
    },
  );

  it("renders VimReviewCard list inside Configuração when reviewing due Vim cards", () => {
    renderConfig(
      { mode: "review" },
      {
        reviewCount: 0,
        vimReviewCards: [
          {
            id: "vim.motion#1",
            kind: "vim-motion",
            kc: "w",
            level: 1,
            snippetId: "s1",
            lines: ["foo bar"],
            start: { line: 0, col: 0 },
            target: { line: 0, col: 4 },
            minimum: 1,
            solution: "w",
            label: "Avança com `w`",
            card: newCard(NOW - 86_400_000),
          },
        ],
        onMarkVimCard: vi.fn(),
      },
    );

    const configCard = screen.getByRole("region", { name: "Configuração" });
    expect(within(configCard).getByTestId("vim-review-cards")).toBeTruthy();
  });
});

describe("T86 AC-2: keyboard accessibility of ChoiceCard, Switch and Segmented", () => {
  it("supports Tab/Space on ChoiceCard and Switch and arrow keys on Segmented", async () => {
    const user = userEvent.setup();
    const onAutoLevelChange = vi.fn();
    const { onChange } = renderConfig(
      { mode: "arithmetic" },
      { autoLevel: false, onAutoLevelChange },
    );

    const autoSwitch = screen.getByRole("checkbox", { name: "Nível automático" });
    autoSwitch.focus();
    await user.keyboard(" ");
    expect(onAutoLevelChange).toHaveBeenCalledWith(true);

    const sub = screen.getByRole("checkbox", { name: "Subtração" });
    sub.focus();
    await user.keyboard(" ");
    const afterSub = onChange.mock.calls.at(-1)?.[0] as StoredSettings | undefined;
    expect(afterSub?.arithmetic.operations).toEqual(["add", "sub", "mul"]);

    const dur2Min = screen.getByRole("radio", { name: "2 min" });
    dur2Min.focus();
    await user.keyboard("{ArrowRight}");
    const afterDur = onChange.mock.calls.at(-1)?.[0] as StoredSettings | undefined;
    expect(afterDur?.durationS).toBe(300);
  });
});

describe("T86 AC-3 & AC-4: Arithmetic pairs, texts, errors and autoLevel disabling", () => {
  it("groups Arithmetic into two pairs with letter examples, unique A/B ranges and revised texts", () => {
    const { container } = renderConfig({ mode: "arithmetic" });

    const addSub = screen.getByRole("group", { name: "Adição e subtração" });
    const mulDiv = screen.getByRole("group", { name: "Multiplicação e divisão" });
    expect(addSub.className).toContain("arith-pair");
    expect(mulDiv.className).toContain("arith-pair");

    expect(within(addSub).getByRole("checkbox", { name: "Adição" })).toBeTruthy();
    expect(within(addSub).getByText("A + B = C")).toBeTruthy();
    expect(within(addSub).getByRole("checkbox", { name: "Subtração" })).toBeTruthy();
    expect(within(addSub).getByText("C − A = B")).toBeTruthy();
    expect(
      within(addSub).getByRole("spinbutton", { name: "Adição e subtração: A mínimo" }),
    ).toBeTruthy();
    expect(
      within(addSub).getByRole("spinbutton", { name: "Adição e subtração: A máximo" }),
    ).toBeTruthy();
    expect(
      within(addSub).getByRole("spinbutton", { name: "Adição e subtração: B mínimo" }),
    ).toBeTruthy();
    expect(
      within(addSub).getByRole("spinbutton", { name: "Adição e subtração: B máximo" }),
    ).toBeTruthy();

    expect(within(mulDiv).getByRole("checkbox", { name: "Multiplicação" })).toBeTruthy();
    expect(within(mulDiv).getByText("A × B = C")).toBeTruthy();
    expect(within(mulDiv).getByRole("checkbox", { name: "Divisão" })).toBeTruthy();
    expect(within(mulDiv).getByText("C ÷ A = B")).toBeTruthy();
    expect(
      within(mulDiv).getByRole("spinbutton", { name: "Multiplicação e divisão: A mínimo" }),
    ).toBeTruthy();
    expect(
      within(mulDiv).getByRole("spinbutton", { name: "Multiplicação e divisão: A máximo" }),
    ).toBeTruthy();
    expect(
      within(mulDiv).getByRole("spinbutton", { name: "Multiplicação e divisão: B mínimo" }),
    ).toBeTruthy();
    expect(
      within(mulDiv).getByRole("spinbutton", { name: "Multiplicação e divisão: B máximo" }),
    ).toBeTruthy();

    expect(container.textContent).not.toContain("ao contrário");
    expect(container.textContent).toContain(
      "A e B são sorteados dentro dos intervalos; C é o resultado.",
    );

    const durGroup = screen.getByRole("radiogroup", { name: "Duração" });
    const labels = within(durGroup)
      .getAllByRole("radio")
      .map((r) => r.closest("label")?.textContent);
    expect(labels).toEqual(["30 s", "1 min", "2 min", "5 min", "10 min"]);
  });

  it("places range and division-by-zero errors inside their pair and no-operation below pairs", () => {
    const { rerender } = renderConfig({
      mode: "arithmetic",
      arithmetic: {
        ...DEFAULT_SETTINGS.arithmetic,
        operations: ["add", "div"],
        addLeft: { min: 10, max: 2 },
        mulLeft: { min: 0, max: 12 },
      },
    });

    const addSub = screen.getByRole("group", { name: "Adição e subtração" });
    const mulDiv = screen.getByRole("group", { name: "Multiplicação e divisão" });
    expect(within(addSub).getByRole("alert").textContent).toContain(
      "Uma faixa tem o mínimo maior que o máximo.",
    );
    expect(within(mulDiv).getByRole("alert").textContent).toBe(
      "Na divisão, o intervalo A não pode incluir 0.",
    );

    rerender(
      <ConfigScreen
        settings={{
          ...DEFAULT_SETTINGS,
          mode: "arithmetic",
          arithmetic: {
            ...DEFAULT_SETTINGS.arithmetic,
            operations: ["add", "mul"],
            addLeft: { min: Number.NaN, max: 10 },
            mulRight: { min: 2, max: 1_000_001 },
          },
        }}
        reviewCount={0}
        onChange={vi.fn()}
        onStart={vi.fn()}
        rounds={[]}
        now={NOW}
      />,
    );
    expect(within(addSub).getByRole("alert").textContent).toBe(
      "As faixas aceitam só números inteiros.",
    );
    expect(within(mulDiv).getByRole("alert").textContent).toBe("As faixas vão de 0 a 1.000.000.");

    rerender(
      <ConfigScreen
        settings={{
          ...DEFAULT_SETTINGS,
          mode: "arithmetic",
          arithmetic: { ...DEFAULT_SETTINGS.arithmetic, operations: [] },
        }}
        reviewCount={0}
        onChange={vi.fn()}
        onStart={vi.fn()}
        rounds={[]}
        now={NOW}
      />,
    );
    const alert = screen.getByRole("alert");
    expect(addSub.contains(alert)).toBe(false);
    expect(mulDiv.contains(alert)).toBe(false);
    expect(alert.textContent).toContain("Escolha pelo menos uma operação.");
  });

  it("disables Arithmetic ranges and Estimation/Sums types when autoLevel is enabled and shows level X of Y", () => {
    const { container, rerender } = render(
      <ConfigScreen
        settings={{ ...DEFAULT_SETTINGS, mode: "arithmetic" }}
        reviewCount={0}
        onChange={vi.fn()}
        onStart={vi.fn()}
        rounds={[]}
        now={NOW}
        autoLevel={false}
        autoLevelCurrent={4}
        autoLevelTotal={5}
        onAutoLevelChange={vi.fn()}
      />,
    );
    expect(container.textContent).toContain("Desligado: você escolhe os intervalos.");

    rerender(
      <ConfigScreen
        settings={{ ...DEFAULT_SETTINGS, mode: "arithmetic" }}
        reviewCount={0}
        onChange={vi.fn()}
        onStart={vi.fn()}
        rounds={[]}
        now={NOW}
        autoLevel
        autoLevelCurrent={4}
        autoLevelTotal={5}
        onAutoLevelChange={vi.fn()}
        onTargetAccuracyChange={vi.fn()}
      />,
    );
    expect(container.textContent).toContain("· nível 4 de 5");
    expect(container.textContent).toContain(
      "Depois de cada rodada o app troca os intervalos para você acertar perto da meta.",
    );
    for (const input of screen.getAllByRole<HTMLInputElement>("spinbutton")) {
      expect(input.disabled).toBe(true);
    }

    rerender(
      <ConfigScreen
        settings={{ ...DEFAULT_SETTINGS, mode: "estimation" }}
        reviewCount={0}
        onChange={vi.fn()}
        onStart={vi.fn()}
        rounds={[]}
        now={NOW}
        autoLevel
        autoLevelCurrent={2}
        autoLevelTotal={3}
        onAutoLevelChange={vi.fn()}
      />,
    );
    expect(container.textContent).toContain("· nível 2 de 3");
    expect(container.textContent).toContain(
      "Depois de cada rodada o app ajusta os tipos para você acertar perto da meta.",
    );
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Complexidade" }).disabled).toBe(
      true,
    );

    rerender(
      <ConfigScreen
        settings={{ ...DEFAULT_SETTINGS, mode: "sums" }}
        reviewCount={0}
        onChange={vi.fn()}
        onStart={vi.fn()}
        rounds={[]}
        now={NOW}
        autoLevel={false}
        autoLevelCurrent={1}
        autoLevelTotal={2}
        onAutoLevelChange={vi.fn()}
      />,
    );
    expect(container.textContent).toContain("Desligado: você escolhe os tipos.");
    rerender(
      <ConfigScreen
        settings={{ ...DEFAULT_SETTINGS, mode: "sums" }}
        reviewCount={0}
        onChange={vi.fn()}
        onStart={vi.fn()}
        rounds={[]}
        now={NOW}
        autoLevel
        autoLevelCurrent={2}
        autoLevelTotal={2}
        onAutoLevelChange={vi.fn()}
      />,
    );
    expect(container.textContent).toContain("· nível 2 de 2");
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Somatório Σ" }).disabled).toBe(
      true,
    );
  });

  it("shows the Primes limit explanation", () => {
    const { container } = renderConfig({ mode: "primes" });
    expect(screen.getByRole("radiogroup", { name: "Limite" })).toBeTruthy();
    expect(container.textContent).toContain(
      "Sorteia números de 2 até o limite escolhido; digite o menor fator primo.",
    );
    fireEvent.click(screen.getByRole("radio", { name: "10.000" }));
  });
});

describe("T94 AC-1, AC-5 & AC-6: Todos toggle across configurable drills", () => {
  it.each<AllMode>(["arithmetic", "factoring", "estimation", "sums"])(
    "mode %s offers Todos off by default and disables manual controls when enabled",
    (mode) => {
      renderConfig({ mode });
      const todos = screen.getByRole<HTMLInputElement>("checkbox", { name: "Todos" });
      expect(todos.checked).toBe(false);

      const { onChange } = renderConfig({
        mode,
        all: { ...DEFAULT_SETTINGS.all, [mode]: true },
      });
      const activeTodos = screen
        .getAllByRole<HTMLInputElement>("checkbox", { name: "Todos" })
        .at(-1)!;
      expect(activeTodos.checked).toBe(true);
      fireEvent.click(activeTodos);
      const next = onChange.mock.calls.at(-1)?.[0] as StoredSettings | undefined;
      expect(next?.all[mode]).toBe(false);
    },
  );

  it.each<Mode>(["division", "algebra", "primes", "review"])(
    "mode %s without progression does not offer Todos",
    (mode) => {
      renderConfig({ mode }, { reviewCount: mode === "review" ? 1 : 0 });
      expect(screen.queryByRole("checkbox", { name: "Todos" })).toBeNull();
    },
  );

  it("disables operations, ranges, levels, types and autoLevel when Todos is on, preserves saved config, and allows starting even with invalid manual config", () => {
    const onStart = vi.fn();
    const invalidManual: StoredSettings = {
      ...DEFAULT_SETTINGS,
      mode: "arithmetic",
      arithmetic: { ...DEFAULT_SETTINGS.arithmetic, operations: [] },
      all: { ...DEFAULT_SETTINGS.all, arithmetic: true },
    };
    render(
      <ConfigScreen
        settings={invalidManual}
        reviewCount={0}
        onChange={vi.fn()}
        onStart={onStart}
        rounds={[]}
        now={NOW}
        autoLevel
        onAutoLevelChange={vi.fn()}
      />,
    );

    const autoSwitch = screen.getByRole<HTMLInputElement>("checkbox", { name: "Nível automático" });
    expect(autoSwitch.checked).toBe(false);
    expect(autoSwitch.disabled).toBe(true);

    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Adição" }).disabled).toBe(true);
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Subtração" }).checked).toBe(
      true,
    );
    for (const input of screen.getAllByRole<HTMLInputElement>("spinbutton")) {
      expect(input.disabled).toBe(true);
    }
    const startBtn = screen.getByRole<HTMLButtonElement>("button", { name: "Começar" });
    expect(startBtn.disabled).toBe(false);
    fireEvent.click(startBtn);
    expect(onStart).toHaveBeenCalledTimes(1);

    // Same for factoring, estimation, sums.
    const { rerender } = render(
      <ConfigScreen
        settings={{
          ...DEFAULT_SETTINGS,
          mode: "factoring",
          factoring: { levels: [] },
          all: { ...DEFAULT_SETTINGS.all, factoring: true },
        }}
        reviewCount={0}
        onChange={vi.fn()}
        onStart={onStart}
        rounds={[]}
        now={NOW}
      />,
    );
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: /Nível 1:/ }).disabled).toBe(
      true,
    );
    expect(
      screen.getAllByRole<HTMLButtonElement>("button", { name: "Começar" }).at(-1)?.disabled,
    ).toBe(false);

    rerender(
      <ConfigScreen
        settings={{
          ...DEFAULT_SETTINGS,
          mode: "estimation",
          estimation: { kinds: [] },
          all: { ...DEFAULT_SETTINGS.all, estimation: true },
        }}
        reviewCount={0}
        onChange={vi.fn()}
        onStart={onStart}
        rounds={[]}
        now={NOW}
        autoLevel
        onAutoLevelChange={vi.fn()}
      />,
    );
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Complexidade" }).disabled).toBe(
      true,
    );
    expect(
      screen.getAllByRole<HTMLInputElement>("checkbox", { name: "Nível automático" }).at(-1)
        ?.disabled,
    ).toBe(true);

    rerender(
      <ConfigScreen
        settings={{
          ...DEFAULT_SETTINGS,
          mode: "sums",
          sums: { kinds: [] },
          all: { ...DEFAULT_SETTINGS.all, sums: true },
        }}
        reviewCount={0}
        onChange={vi.fn()}
        onStart={onStart}
        rounds={[]}
        now={NOW}
        autoLevel
        onAutoLevelChange={vi.fn()}
      />,
    );
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Somatório Σ" }).disabled).toBe(
      true,
    );
  });
});

describe("T170 AC-5: absolute value settings", () => {
  it("offers the five kinds, all checked, without Todos", () => {
    renderConfig({ mode: "absolute" });
    for (const name of [/^Distância/, /^Equação/, /^Contagem/, /^Mínimo/, /^Manhattan/]) {
      expect(screen.getByRole<HTMLInputElement>("checkbox", { name }).checked).toBe(true);
    }
    expect(screen.queryByRole("checkbox", { name: "Todos" })).toBeNull();
  });

  it("unchecking a kind reports the remaining ones", () => {
    const { onChange } = renderConfig({ mode: "absolute" });
    fireEvent.click(screen.getByRole("checkbox", { name: /^Contagem/ }));
    const next = onChange.mock.calls.at(-1)?.[0] as StoredSettings | undefined;
    expect(next?.absolute.kinds).toEqual(["distance", "solve", "min-sum", "manhattan"]);
  });
});
