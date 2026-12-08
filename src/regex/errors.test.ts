import { describe, expect, it } from "vitest";
import { checkExtrair } from "./check";
import { generateRegexItemByFamily } from "./drill/generate";
import { regexLevelOfFamily } from "./levels";
import type { ExtrairItem } from "./types";

describe("regex error paths", () => {
  it("family with no level is reported by name", () => {
    expect(() => regexLevelOfFamily("nope")).toThrow("Unknown regex family: nope");
  });

  it("generator asked for an unknown family is reported by name", () => {
    expect(() => generateRegexItemByFamily(1, 0, "python", "nope")).toThrow(
      "Unknown regex family: nope",
    );
  });

  it("extraction check returns the compile error of an invalid pattern", () => {
    const item: ExtrairItem = {
      id: "x",
      kind: "extrair",
      kc: "regex.extrair",
      family: "x",
      dialect: "python",
      mode: "search",
      prompt: "x",
      cases: [{ line: "a", expected: "a" }],
      canonical: "(a)",
      canonicalByDialect: { python: "(a)", ere: "(a)" },
      explanation: "x",
    };

    const result = checkExtrair("(", item);

    expect(result.ok).toBe(false);
  });
});
