// Bug: with nearly flat results between 47 and 67 WPM, Evolução showed
// "teto estimado ~307 WPM" (the upper limit of the asymptote search,
// 67 + 12 × 20). A fit that cannot support a ceiling must show none.
import { describe, expect, it } from "vitest";
import { fitPowerLaw, type RoundPoint } from "../../src/stats/learning";
import { DAY_MS } from "../../src/stats/summary";

// Synthetic WPM per round, in play order: nearly flat, min 47, max 67.
const FLAT_WPM = [56, 47, 47, 62, 62, 52, 57, 59, 55, 64, 56, 57, 53, 57, 55, 54, 59, 67, 58, 63];

describe("regression T61 progress-ceiling-estimate", () => {
  it("fitPowerLaw gives no ceiling for nearly flat results between 47 and 67 WPM", () => {
    const rounds: RoundPoint[] = FLAT_WPM.map((score, i) => ({ at: i * DAY_MS, score }));

    // T68: the fit now carries the curve. `ceiling` must be exactly `null`
    // (a number, or no fit at all, fails).
    expect(fitPowerLaw(rounds)?.ceiling).toBeNull();
  });
});
