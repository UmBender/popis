import { describe, expect, it } from "vitest";
import { HELP_HINTS, ROUND_HINTS, VIM_ROUND_HINTS } from "./keys";

// T76 AC-1: during a round the status line shows only the exit key.

describe("round hints", () => {
  it("round hints list only the exit key", () => {
    expect(ROUND_HINTS).toEqual([["Esc", "sair"]]);
  });

  it("vim round hints list only the exit command", () => {
    expect(VIM_ROUND_HINTS).toEqual([[":q", "sair"]]);
  });

  it("help hints still list skip and restart", () => {
    const keys = HELP_HINTS.map(([k]) => k);
    expect(keys).toContain("Ctrl+Enter");
    expect(keys).toContain("Ctrl+Shift+Enter");
  });
});
