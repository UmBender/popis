import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig } from "vitest/config";

// Wall-clock limits, which the machine's load changes: only
// `npm run test:timing` (`--mode timing`) runs these files (ADR-T66-1).
const TIMING_TESTS = "src/**/*.timing.test.ts";
// Long-running stress simulations: only `npm run test:stress` (`--mode stress`)
// runs these files (ADR-0003).
const STRESS_TESTS = "src/storage/size.test.ts";

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  test: {
    include:
      mode === "timing"
        ? [TIMING_TESTS]
        : mode === "stress"
          ? [STRESS_TESTS]
          : ["src/**/*.test.{ts,tsx}", "tests/**/*.test.{ts,tsx}"],
    exclude: [
      ...configDefaults.exclude,
      ...(mode === "timing" || mode === "stress" ? [] : [TIMING_TESTS, STRESS_TESTS]),
    ],
    isolate: false,
    // One worker inside the 1 GiB / one CPU limit of the limit shell (ADR-T122-1).
    maxWorkers: 1,
    setupFiles: ["tests/setup.ts"],
    // Room for a slow, busy machine: limits are not what the tests check (ADR-T37-1).
    testTimeout: 20_000,
    // `.only` fails the run instead of silently skipping the rest.
    allowOnly: false,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.{ts,tsx}", "src/main.tsx"],
      reporter: ["text-summary", "text"],
      // Ratchet: raise these when coverage rises, never lower them without an ADR.
      thresholds: {
        "src/compile/**": { lines: 100, statements: 99, functions: 100, branches: 93 },
        "src/contests/**": { lines: 100, statements: 99, functions: 100, branches: 98 },
        "src/core/**": { lines: 100, statements: 100, functions: 100, branches: 92 },
        "src/gdb/**": { lines: 99, statements: 99, functions: 100, branches: 96 },
        "src/gen/**": { lines: 100, statements: 100, functions: 100, branches: 100 },
        "src/guide/**": { lines: 100, statements: 100, functions: 100, branches: 100 },
        "src/highlight/**": { lines: 99, statements: 98, functions: 100, branches: 92 },
        "src/icpc/**": { lines: 100, statements: 99, functions: 100, branches: 95 },
        "src/learn/**": { lines: 100, statements: 100, functions: 100, branches: 100 },
        "src/math/**": { lines: 99, statements: 99, functions: 100, branches: 96 },
        "src/regex/**": { lines: 100, statements: 99, functions: 100, branches: 98 },
        "src/ref/**": { lines: 100, statements: 100, functions: 100, branches: 100 },
        "src/session/**": { lines: 100, statements: 100, functions: 100, branches: 100 },
        "src/shell/**": { lines: 99, statements: 98, functions: 100, branches: 96 },
        "src/stats/**": { lines: 100, statements: 100, functions: 100, branches: 100 },
        "src/stl/**": { lines: 100, statements: 99, functions: 100, branches: 94 },
        "src/storage/**": { lines: 100, statements: 100, functions: 100, branches: 100 },
        "src/ui/**": { lines: 100, statements: 100, functions: 100, branches: 97 },
        "src/typing/**": { lines: 100, statements: 100, functions: 100, branches: 100 },
        "src/vim/**": { lines: 100, statements: 100, functions: 100, branches: 100 },
        "src/wa/**": { lines: 100, statements: 100, functions: 100, branches: 96 },
        "src/modes.ts": { lines: 100, statements: 100, functions: 100, branches: 100 },
      },
    },
  },
}));
