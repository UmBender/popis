// The guard's time limit, only in `npm run test:timing` (ADR-T66-1).
import { describe, expect, it } from "vitest";
import { systemClock } from "../../core/clock";
import committed from "./fingerprint.json";
import { RENAMED_DINIC } from "./fixtures";
import { checkCopies } from "./guard";

describe("copy guard timing", () => {
  it("guard checks a library of 150 long entries within 1 s", () => {
    const entries = Array.from({ length: 150 }, (_, i) => ({
      id: `e${i}`,
      code: RENAMED_DINIC,
      example: { code: RENAMED_DINIC },
    }));

    const start = systemClock.now();
    const failures = checkCopies(entries, committed, []);

    expect(systemClock.now() - start).toBeLessThan(1000);
    expect(failures).toHaveLength(150);
  });
});
