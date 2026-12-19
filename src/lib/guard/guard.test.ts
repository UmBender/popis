import { describe, expect, it } from "vitest";
import { libraryEntries } from "../entries";
import { ALLOWED } from "./allowed";
import { buildFingerprint, type Fingerprint } from "./fingerprint";
import committed from "./fingerprint.json";
import { BFS_LOOP, OTHER_DINIC, RENAMED_DINIC } from "./fixtures";
import { checkCopies, MAX_SHARED, MIN_PASSAGE, overlap } from "./guard";

const fingerprint: Fingerprint = committed;

const entry = (id: string, code: string, example = "int main() {}") => ({
  id,
  code,
  example: { code: example },
});

/** `count` tokens "1 , 3 , 5 …": every window of them is different. */
const tokens = (count: number): string =>
  Array.from({ length: count }, (_, i) => (i % 2 ? "," : String(i + 1))).join(" ");
const synthetic = buildFingerprint([tokens(400)]);
const FOREIGN = " ; return ; break ; continue ; return ; break ; continue ;";

describe("copy guard", () => {
  it("guard finds no library entry copied from the sources", () => {
    expect(checkCopies(libraryEntries, fingerprint, ALLOWED)).toEqual([]);
  });

  it.each([
    ["the KACTL Dinic renamed", RENAMED_DINIC, true],
    ["the same algorithm written another way", OTHER_DINIC, false],
    ["a short common passage", BFS_LOOP, false],
  ])("guard on %s fails: %s", (_, code, copied) => {
    const failures = checkCopies([entry("dinic", code)], fingerprint, []);

    expect(failures.length > 0).toBe(copied);
  });

  it("overlap reports the shared passage and the similarity", () => {
    const found = overlap(RENAMED_DINIC, fingerprint);

    expect(found.shared).toBeGreaterThan(MAX_SHARED);
    expect(found.similarity).toBeGreaterThan(0.8);
    expect(found.similarity).toBeLessThanOrEqual(1);
    expect(found.passages[0]?.text).toContain("MaxFlow");
  });

  it("overlap ignores a passage below the minimum size", () => {
    const below = overlap(tokens(MIN_PASSAGE - 1) + FOREIGN, synthetic);
    const at = overlap(tokens(MIN_PASSAGE) + FOREIGN, synthetic);

    expect(below).toEqual({ shared: 0, similarity: 0, passages: [] });
    expect(at.shared).toBe(MIN_PASSAGE - synthetic.n + 1);
    expect(at.passages).toEqual([{ text: tokens(MIN_PASSAGE), tokens: MIN_PASSAGE }]);
  });

  it("guard fails only above the threshold of shared n-grams", () => {
    const limit = MAX_SHARED + synthetic.n - 1;

    expect(checkCopies([entry("a", tokens(limit) + FOREIGN)], synthetic, [])).toEqual([]);
    expect(checkCopies([entry("a", tokens(limit + 1) + FOREIGN)], synthetic, [])).toEqual([
      expect.stringMatching(/^a: 101 n-gramas em comum \(\d+%\): 1 , 3/),
    ]);
  });

  it("guard checks the example code of an entry", () => {
    const failures = checkCopies([entry("a", "int x;", tokens(200))], synthetic, []);

    expect(failures).toEqual([expect.stringMatching(/^a: /)]);
  });

  it("guard releases an entry listed as an exception", () => {
    const allowed = [{ id: "a", reason: "the owner's own code" }];

    expect(checkCopies([entry("a", tokens(200))], synthetic, allowed)).toEqual([]);
  });

  it("guard points out an exception with no matching entry", () => {
    const allowed = [{ id: "gone", reason: "removed entry" }];

    expect(checkCopies([entry("a", "int x;")], synthetic, allowed)).toEqual([
      "gone: exceção sem verbete",
    ]);
  });
});
