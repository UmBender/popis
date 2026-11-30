// Bug: `npm run coverage` failed by chance on the 16 ms wall-clock test of
// `recalculateOptimal` (cpp-sieve, level 7: 18.2 ms), because V8
// instrumentation and the parallel suite make the same code several times
// slower. The gates must give the same verdict however slow the machine is:
// they judge a count of the solver's work, and the 16 ms limit runs apart,
// in `npm run test:timing`.
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ViteUserConfig } from "vitest/config";
import { recalculateOptimal, type SolverWork } from "../../src/vim/optimal";
import { createState } from "../../src/vim/state";
import viteConfig from "../../vite.config";
import { read } from "../source-files";

/** The snippet that failed, as it was then. */
const SIEVE = [
  "vector<bool> composite(n + 1, false);",
  "vector<int> primes;",
  "for (int i = 2; i <= n; i++) {",
  "    if (composite[i]) continue;",
  "    primes.push_back(i);",
  "    for (long long j = 1LL * i * i; j <= n; j += i) {",
  "        composite[j] = true;",
  "    }",
  "}",
];
const TARGET = { line: 4, col: 12 };
/** The commands budget of this snippet (ADR-T66-1). */
const SIEVE_COMMANDS = 938;

const TIMING_TESTS = "src/**/*.timing.test.ts";

/** The `test` block that Vitest gets from vite.config.ts in `mode`. */
function testConfig(mode: string): ViteUserConfig["test"] {
  const exported: unknown = viteConfig;
  const config =
    typeof exported === "function"
      ? (exported as (env: { mode: string; command: "serve" }) => unknown)({
          mode,
          command: "serve",
        })
      : exported;
  return (config as ViteUserConfig).test;
}

/** Solves the failing case and reports the keys and the work they took. */
function solve(): { keys: string; work: SolverWork } {
  const work = { commands: 0, scans: 0 };
  const from = createState([...SIEVE], { line: 0, col: 0 });
  const { keys } = recalculateOptimal(from, TARGET, 7, undefined, work);
  return { keys, work };
}

describe("regression T66 vim-optimal-timing-flake", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("the gates judge cpp-sieve by a work count that a slow machine does not change", () => {
    // Arrange: the same solve on this machine and on one where every reading
    // of the clock is 100 ms after the last.
    const normal = solve();
    let now = 0;
    vi.spyOn(performance, "now").mockImplementation(() => (now += 100));

    // Act
    const slow = solve();

    // Assert
    expect(slow).toEqual(normal);
    expect(normal.keys).toBe("/us<CR>");
    expect(normal.work.commands).toBeGreaterThan(0);
    expect(normal.work.commands).toBeLessThanOrEqual(SIEVE_COMMANDS);
  });

  it("check and coverage leave the wall-clock limit to npm run test:timing", () => {
    // Arrange
    const name = "recalculateOptimal answers in under 16 ms on level 7 worst-case corpus snippets";

    // Act
    const gates = testConfig("test");
    const timing = testConfig("timing");
    const scripts = (JSON.parse(read("package.json")) as { scripts: Record<string, string> })
      .scripts;

    // Assert: the gates leave the file out, and the script runs only it.
    expect(gates?.exclude).toContain(TIMING_TESTS);
    expect(timing?.include).toEqual([TIMING_TESTS]);
    expect(timing?.exclude).not.toContain(TIMING_TESTS);
    expect(scripts["test:timing"]).toBe("vitest run --mode timing");
    expect(read("src/vim/optimal.test.ts")).not.toContain(name);

    // The limit, the snippets and the 5 runs are the ones of before.
    const limit = read("src/vim/optimal.timing.test.ts");
    expect(limit).toContain(name);
    expect(limit).toContain("toBeLessThan(16)");
    expect(limit).toContain(".slice(0, 6)");
    expect(limit).toContain("fastest(5,");
  });
});
