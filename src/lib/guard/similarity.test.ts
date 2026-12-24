import { describe, expect, it } from "vitest";
import { buildFingerprint } from "./fingerprint";
import { MAX_SHARED } from "./guard";
import { similarityReport } from "./similarity";

const entry = (id: string, code: string, example = "int main() {}") => ({
  id,
  code,
  example: { code: example },
});

/** `count` tokens "1 , 3 , 5 …": every window of them is different. */
const tokens = (count: number): string =>
  Array.from({ length: count }, (_, i) => (i % 2 ? "," : String(i + 1))).join(" ");
const synthetic = buildFingerprint([tokens(400)]);

describe("similarity report", () => {
  it("similarity report lists pending entries from the most to the least similar", () => {
    const entries = [
      entry("low", tokens(50)),
      entry("example", "int x;", tokens(300)),
      entry("mid", tokens(120)),
      entry("other", tokens(400)),
    ];

    const report = similarityReport(entries, synthetic, ["low", "example", "mid"]);

    expect(report.map((line) => line.id)).toEqual(["example", "mid", "low"]);
    expect(report[0]?.code).toEqual({ shared: 0, percent: 0, passages: [] });
    expect(report[0]?.example).toEqual({
      shared: 300 - synthetic.n + 1,
      percent: 100,
      passages: [{ text: tokens(300), tokens: 300 }],
    });
  });

  it("similarity report marks the entries over the limit", () => {
    const limit = MAX_SHARED + synthetic.n - 1;
    const entries = [entry("at", tokens(limit)), entry("over", tokens(limit + 1))];

    const report = similarityReport(entries, synthetic, ["at", "over"]);

    expect(report.map(({ id, limit: max, over }) => [id, max, over])).toEqual([
      ["over", MAX_SHARED, true],
      ["at", MAX_SHARED, false],
    ]);
  });

  it("similarity report with nothing pending is empty", () => {
    expect(similarityReport([entry("a", tokens(200))], synthetic, [])).toEqual([]);
  });
});
