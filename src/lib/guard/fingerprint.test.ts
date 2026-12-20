import { describe, expect, it } from "vitest";
import { buildFingerprint, gramHashes, NGRAM, sourceCodes } from "./fingerprint";
import committed from "./fingerprint.json";

// A glob, so T153 can delete the sources and keep the committed fingerprint.
const sources = Object.values(
  import.meta.glob<unknown>(
    ["../../ref/kactl/data.json", "../../typing/notebook/data/notebook.json"],
    { eager: true, import: "default" },
  ),
);

const CODE = "for (int i = 0; i < n; i++) { total += values[i] * weights[i]; }";

describe("fingerprint", () => {
  it("fingerprint committed matches what the current sources generate", () => {
    if (sources.length === 0) {
      expect(committed.hashes.length).toBeGreaterThan(0);
      return;
    }

    const built = buildFingerprint(sourceCodes(sources));

    expect(committed.n).toBe(NGRAM);
    expect(committed).toEqual(built);
  });

  it("sourceCodes collects every code string of nested data", () => {
    const data = { topics: [{ code: "a;", more: { code: "b;" } }], code: 3, name: "c" };

    expect(sourceCodes(data)).toEqual(["a;", "b;"]);
  });

  it("gramHashes gives one hash per window and none for a short code", () => {
    expect(gramHashes("a = b + c ;", 4)).toHaveLength(3);
    expect(gramHashes("a = b", 4)).toEqual([]);
  });

  it("gramHashes of a passage do not depend on the identifiers before it", () => {
    const later = gramHashes(`int unrelated = other; ${CODE}`, NGRAM);

    expect(later).toEqual(expect.arrayContaining([...gramHashes(CODE, NGRAM)]));
  });

  it("buildFingerprint is sorted, unique and independent of the source order", () => {
    const other = "while (lo < hi) { mid = (lo + hi) / 2; }";

    const built = buildFingerprint([CODE, other, CODE], NGRAM);
    const hashes = built.hashes.match(/.{8}/g) ?? [];

    expect(built).toEqual(buildFingerprint([other, CODE], NGRAM));
    expect(hashes).toEqual([...new Set(hashes)].sort());
    expect(built.hashes).toMatch(/^([0-9a-f]{8})+$/);
  });
});
