import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { normalizedTokens } from "./tokens";

const NAMES = ["Node", "n", "adj", "flow", "cap", "level"] as const;

const code = (names: readonly string[]): string => {
  const [type, n, adj, flow, cap, level] = names;
  return `struct ${type} { int ${n}; vector<int> ${adj};
    long long ${flow}(int ${cap}) { for (int ${level} = 0; ${level} < ${n}; ++${level})
      ${adj}.push_back(${level} + ${cap}); return ${adj}.size(); } };`;
};

// The prefix keeps a fresh name from being a keyword.
const freshName = fc.stringMatching(/^[a-zA-Z0-9_]{1,8}$/).map((s) => `q_${s}`);

describe("normalizedTokens properties", () => {
  it("normalizedTokens ignores a renaming of the identifiers", () => {
    const renaming = fc.uniqueArray(freshName, {
      minLength: NAMES.length,
      maxLength: NAMES.length,
    });

    fc.assert(
      fc.property(renaming, (names) => {
        expect(normalizedTokens(code(names))).toEqual(normalizedTokens(code(NAMES)));
      }),
    );
  });
});
