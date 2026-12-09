// Bug: the challenge lobby and the copied result named some drills by a short
// tree label ("Comandos", "Prática"). Every one of the 19 challenge drills
// must have its own label, with the group name when the tree label is ambiguous.
import { describe, expect, it } from "vitest";
import { CHALLENGE_DRILLS } from "../../src/challenge/types";
import { challengeLabel } from "../../src/ui/App";

describe("regression T115 challenge-drill-label", () => {
  it("challenge labels are distinct for the 19 drills", () => {
    const labels = CHALLENGE_DRILLS.map((d) => challengeLabel(d));
    expect(CHALLENGE_DRILLS).toHaveLength(19);
    expect(new Set(labels).size).toBe(19);
  });

  it.each([
    ["gdb-commands", "GDB Comandos"],
    ["gdb-output", "GDB Saída"],
    ["regex-practice", "Regex Prática"],
    ["vim-motion", "Vim Movimento"],
    ["vim-edit", "Vim Edição"],
    ["typing", "Digitação Código"],
    ["text", "Digitação Texto"],
    ["icpc", "ICPC Placar"],
  ] as const)("challenge label of %s is %s", (drill, label) => {
    expect(challengeLabel(drill)).toBe(label);
  });

  it("challenge label keeps already unambiguous names", () => {
    expect(challengeLabel("arithmetic")).toBe("Aritmética");
    expect(challengeLabel("shell-commands")).toBe("Comandos (Shell)");
    expect(challengeLabel("stl")).toBe("STL");
  });
});
