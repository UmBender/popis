// Bug: after T48 and T53 were merged, `npm run typecheck` died with "JavaScript heap out of
// memory": the limit shell gave Node a 768 MB heap and tsc --noEmit needs about 940 MB (it
// finishes with a 1024 MB heap, peak RSS 938 MB). The limit must give Node at least 1024 MB.
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("regression T123 typecheck-memory", () => {
  it("the limit shell gives node a heap of at least 1024 MB", () => {
    const env: NodeJS.ProcessEnv = { ...process.env, NODE_OPTIONS: "" };
    delete env.POPIS_LIMITED;
    const r = spawnSync(
      "scripts/limit-shell.sh",
      ["-c", "node -p \"require('v8').getHeapStatistics().heap_size_limit\""],
      { encoding: "utf8", env },
    );
    expect(r.status).toBe(0);
    expect(Number(r.stdout.trim())).toBeGreaterThanOrEqual(1024 * 1024 * 1024);
  });
});
