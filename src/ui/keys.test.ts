import { describe, expect, it } from "vitest";
import * as keys from "./keys";
import { ROUND_EXIT_HINT, VIM_EXIT_HINT } from "./keys";

// T84 AC-3: during a round only the discrete exit hint is exported; legacy tables are removed.

describe("round exit hints", () => {
  it("round exit hints list Esc para sair and :q para sair without removed tables", () => {
    expect(ROUND_EXIT_HINT).toEqual(["Esc", "para sair"]);
    expect(VIM_EXIT_HINT).toEqual([":q", "para sair"]);
    for (const removed of [
      "MENU_HINTS",
      "RESULT_HINTS",
      "ROUND_HINTS",
      "VIM_ROUND_HINTS",
      "HELP_HINTS",
    ]) {
      expect(removed in keys).toBe(false);
    }
  });
});
