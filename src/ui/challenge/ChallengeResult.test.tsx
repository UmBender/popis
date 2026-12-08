// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Score } from "../../challenge/types";
import { ChallengeResult } from "./ChallengeResult";

function setup(rival?: Score, delayS = 0) {
  const onCopy = vi.fn<(text: string) => void>();
  const onChallenge = vi.fn<(name: string) => void>();
  const onAgain = vi.fn();
  render(
    <ChallengeResult
      score={20}
      detail="20/22"
      rival={rival}
      delayS={delayS}
      drillLabel="Aritmética"
      configLabel="2 min"
      onCopy={onCopy}
      onChallenge={onChallenge}
      onAgain={onAgain}
    />,
  );
  return { onCopy, onChallenge, onAgain };
}

describe("ChallengeResult", () => {
  it("challenge result compares side by side with the rival", () => {
    setup({ name: "Ana", score: 18, detail: "18/19" });
    const region = screen.getByRole("region", { name: "Resultado do desafio" });
    const rows = within(within(region).getByRole("table", { name: "Comparação" })).getAllByRole(
      "row",
    );
    const body = rows.filter((row) => within(row).queryAllByRole("cell").length > 0);
    expect(
      body.map((row) =>
        within(row)
          .getAllByRole("cell")
          .map((c) => c.textContent),
      ),
    ).toEqual([
      ["Desafiante", "20", "20/22"],
      ["Ana", "18", "18/19"],
    ]);
  });

  it("challenge result without rival has no comparison", () => {
    setup();
    expect(screen.queryByRole("table", { name: "Comparação" })).toBeNull();
    expect(screen.queryByText(/Atraso/)).toBeNull();
  });

  it("challenge result copies the chat text with nickname and delay", () => {
    const { onCopy } = setup({ name: "Ana", score: 18, detail: "18/19" }, 14);
    expect(screen.getByText("Atraso: +14s")).toBeTruthy();
    const nick = screen.getByRole<HTMLInputElement>("textbox", { name: "Apelido (opcional)" });
    expect(nick.maxLength).toBe(24);
    fireEvent.change(nick, { target: { value: "Bia" } });
    fireEvent.click(screen.getByRole("button", { name: "Copiar resultado" }));
    expect(onCopy).toHaveBeenCalledWith(
      "popis · desafio Aritmética (2 min)\nBia: 20 · 20/22 · +14s\nAna: 18 · 18/19",
    );
  });

  it("challenge result challenges with the score and plays again", () => {
    const { onChallenge, onAgain } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Desafiar com meu placar" }));
    expect(onChallenge).toHaveBeenCalledWith("Desafiante");
    fireEvent.click(screen.getByRole("button", { name: "Jogar de novo" }));
    expect(onAgain).toHaveBeenCalledTimes(1);
  });
});
