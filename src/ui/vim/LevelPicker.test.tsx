// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { VimLevelPicker, type VimLevelOption } from "./LevelPicker";

const OPTIONS: readonly VimLevelOption<1 | 2 | "all">[] = [
  {
    value: 1,
    label: "1 · Setas",
    tipTitle: "O nível 1 tem",
    items: [
      { code: "h", text: "move o cursor um caractere para a esquerda" },
      { code: "l", text: "move o cursor um caractere para a direita" },
    ],
  },
  {
    value: 2,
    label: "2 · Palavras",
    tipTitle: "O nível 2 acrescenta",
    items: [{ code: "w", text: "vai ao início da próxima palavra" }],
  },
  {
    value: "all",
    label: "Todos",
    tipTitle: "Todos os tipos",
    items: [{ text: "Os 36 tipos com a mesma chance." }],
  },
];

describe("T90 AC-9: VimLevelPicker", () => {
  it("renders OptionGroup with Nível (inclui os anteriores), radiogroup Nível, and calls onChange", () => {
    const onChange = vi.fn();
    render(
      <VimLevelPicker
        options={OPTIONS}
        value={1}
        hint="Passe o mouse num nível para ver os comandos dele."
        onChange={onChange}
      />,
    );

    expect(screen.getByRole("group", { name: "Nível (inclui os anteriores)" })).toBeTruthy();
    const group = screen.getByRole("radiogroup", { name: "Nível" });
    expect(group.className).toContain("levels");
    expect(within(group).getByRole<HTMLInputElement>("radio", { name: "1 · Setas" }).checked).toBe(
      true,
    );
    expect(screen.getByText("Passe o mouse num nível para ver os comandos dele.")).toBeTruthy();

    fireEvent.click(within(group).getByRole("radio", { name: "2 · Palavras" }));
    expect(onChange).toHaveBeenCalledWith(2);

    fireEvent.click(within(group).getByRole("radio", { name: "Todos" }));
    expect(onChange).toHaveBeenCalledWith("all");
  });

  it("shows level tooltip on hover and keyboard focus", () => {
    render(<VimLevelPicker options={OPTIONS} value={1} onChange={vi.fn()} />);

    const group = screen.getByRole("radiogroup", { name: "Nível" });
    const level2 = within(group).getByRole("radio", { name: "2 · Palavras" });
    const level1 = within(group).getByRole("radio", { name: "1 · Setas" });

    fireEvent.mouseEnter(level2.closest("label") ?? level2);
    const tipHover = screen.getByTestId("vim-level-tip");
    expect(tipHover.getAttribute("role")).toBe("tooltip");
    expect(tipHover.textContent).toContain("O nível 2 acrescenta");
    expect(tipHover.textContent).toContain("vai ao início da próxima palavra");
    fireEvent.mouseLeave(level2.closest("label") ?? level2);
    expect(screen.queryByTestId("vim-level-tip")).toBeNull();

    fireEvent.focus(level1);
    const tipFocus = screen.getByTestId("vim-level-tip");
    expect(tipFocus.getAttribute("role")).toBe("tooltip");
    expect(tipFocus.textContent).toContain("O nível 1 tem");
    fireEvent.blur(level1);
    expect(screen.queryByTestId("vim-level-tip")).toBeNull();
  });

  it("disables radios and applies .off when disabled is true, and suppresses plain Enter on radio", () => {
    render(<VimLevelPicker options={OPTIONS} value={1} disabled onChange={vi.fn()} />);

    const group = screen.getByRole("radiogroup", { name: "Nível" });
    expect(group.className).toContain("off");
    const radios = within(group).getAllByRole<HTMLInputElement>("radio");
    expect(radios.every((r) => r.disabled)).toBe(true);
    const enterEvent = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    });
    radios[0]!.dispatchEvent(enterEvent);
    expect(enterEvent.defaultPrevented).toBe(true);
  });
});
