import { describe, expect, it } from "vitest";
import { LINK_ONLY_BLURBS } from "./blurbs";

// T63 AC-3: every link-only file gets one sentence written by us, in Portuguese.
// T71 AC-4: the pinned commit has no link-only file left (ADR-T71-1), so there are no blurbs.

describe("link-only blurbs", () => {
  it("blurbs are empty for the pinned commit", () => {
    expect(LINK_ONLY_BLURBS).toEqual({});
  });

  it("each blurb is one short sentence ending with a period", () => {
    for (const [path, blurb] of Object.entries(LINK_ONLY_BLURBS)) {
      expect(blurb.length, path).toBeGreaterThanOrEqual(10);
      expect(blurb.length, path).toBeLessThanOrEqual(160);
      expect(blurb.endsWith("."), path).toBe(true);
      expect(blurb, path).toBe(blurb.trim());
      expect(blurb.includes("\n"), path).toBe(false);
    }
  });

  it("blurbs are all different", () => {
    const values = Object.values(LINK_ONLY_BLURBS);
    expect(new Set(values).size).toBe(values.length);
  });
});
