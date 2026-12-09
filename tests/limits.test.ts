// T122 (ADR-T122-1): every npm script and npx command runs within 1 GiB of memory and one CPU.
import { spawnSync } from "node:child_process";
import { accessSync, constants } from "node:fs";
import { describe, expect, it } from "vitest";
import viteConfig from "../vite.config";
import { read } from "./source-files";

const SHELL = "scripts/limit-shell.sh";

/** Runs `script` through the limit shell from outside any limit (as npm would). */
function limited(script: string, env: Record<string, string> = {}) {
  const base = { ...process.env };
  delete base.POPIS_LIMITED;
  return spawnSync(SHELL, ["-c", script], { encoding: "utf8", env: { ...base, ...env } });
}

function hasSystemdRun(): boolean {
  const probe = spawnSync("systemd-run", ["--user", "--scope", "--quiet", "true"], {
    encoding: "utf8",
  });
  return probe.status === 0;
}

describe("resource limits (T122)", () => {
  it("npmrc runs every script through the limit shell", () => {
    expect(read(".npmrc")).toMatch(/^script-shell\s*=\s*\.\/scripts\/limit-shell\.sh$/m);
    expect(() => {
      accessSync(SHELL, constants.X_OK);
    }).not.toThrow();
  });

  it("limit shell runs the command on one cpu with a capped node heap", () => {
    const r = limited(
      "echo \"$POPIS_LIMITED\"; node -e \"console.log(require('os').availableParallelism()); console.log(require('v8').getHeapStatistics().heap_size_limit)\"",
    );
    expect(r.status).toBe(0);
    const [flag, cpus, heap] = r.stdout.trim().split("\n");
    expect(flag).toBe("1");
    expect(cpus).toBe("1");
    expect(Number(heap)).toBeLessThanOrEqual(800 * 1024 * 1024);
  });

  it("limit shell keeps the exit code", () => {
    expect(limited("exit 3").status).toBe(3);
  });

  it("limit shell runs nested commands in the same scope", () => {
    const r = limited("cat /proc/self/cgroup", { POPIS_LIMITED: "1" });
    const own = spawnSync("cat", ["/proc/self/cgroup"], { encoding: "utf8" });
    expect(r.status).toBe(0);
    expect(r.stdout).toBe(own.stdout);
  });

  it.runIf(hasSystemdRun())(
    "limit shell caps memory at 1 GiB without swap when systemd-run exists",
    () => {
      const r = limited(
        'd=/sys/fs/cgroup$(cut -d: -f3 /proc/self/cgroup); cat "$d/memory.max" "$d/memory.swap.max"',
      );
      expect(r.status).toBe(0);
      expect(r.stdout.trim().split("\n")).toEqual(["1073741824", "0"]);
    },
  );

  it("test runners use a single worker", () => {
    const resolved =
      typeof viteConfig === "function"
        ? viteConfig({ command: "serve", mode: "test", isSsrBuild: false, isPreview: false })
        : viteConfig;
    expect((resolved as { test?: { maxWorkers?: number } }).test?.maxWorkers).toBe(1);
    expect(read("playwright.config.ts")).toMatch(/^\s*workers: 1,$/m);
  });

  it("lint batches keep folders whole and fill up to the cap", async () => {
    const { lintBatches } = await import("../scripts/lint.mjs");
    const files = [
      "eslint.config.js",
      "vite.config.ts",
      "src/main.tsx",
      "src/gdb/session.ts",
      "src/gdb/cases/session.ts",
      "src/ui/App.tsx",
      "tests/limits.test.ts",
      "tests/e2e/gdb.spec.ts",
      "scripts/lint.mjs",
    ];
    expect(lintBatches(files, 3)).toEqual([
      ["eslint.config.js", "vite.config.ts", "src/main.tsx"],
      ["src/gdb/session.ts", "src/gdb/cases/session.ts", "src/ui/App.tsx"],
      ["tests/limits.test.ts", "tests/e2e/gdb.spec.ts", "scripts/lint.mjs"],
    ]);
    expect(lintBatches(files, 1)).toEqual([
      ["eslint.config.js", "vite.config.ts", "src/main.tsx"],
      ["src/gdb/session.ts", "src/gdb/cases/session.ts"],
      ["src/ui/App.tsx"],
      ["tests/limits.test.ts", "tests/e2e/gdb.spec.ts"],
      ["scripts/lint.mjs"],
    ]);
    expect(lintBatches(files).flat().sort()).toEqual([...files].sort());
    expect(lintBatches(files)).toHaveLength(1);
  });

  it("lint script runs the batches", () => {
    const scripts = (JSON.parse(read("package.json")) as { scripts: Record<string, string> })
      .scripts;
    expect(scripts.lint).toBe("node scripts/lint.mjs");
  });
});
