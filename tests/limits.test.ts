// T122 (ADR-T122-1, -2, -3): every npm script and npx command runs within a memory cap on two CPUs.
import { spawnSync } from "node:child_process";
import { accessSync, constants, mkdtempSync, writeFileSync } from "node:fs";
import { cpus, tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import viteConfig from "../vite.config";
import { read } from "./source-files";

const SHELL = "scripts/limit-shell.sh";

/** Two CPUs (ADR-T122-3), or one on a single-CPU machine. */
const EXPECTED_CPUS = String(Math.min(2, cpus().length));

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

  it("limit shell runs the command on two cpus with a capped node heap", () => {
    const r = limited(
      "echo \"$POPIS_LIMITED\"; node -e \"console.log(require('os').availableParallelism()); console.log(require('v8').getHeapStatistics().heap_size_limit)\"",
    );
    expect(r.status).toBe(0);
    const [flag, cpus, heap] = r.stdout.trim().split("\n");
    expect(flag).toBe("1");
    expect(cpus).toBe(EXPECTED_CPUS);
    expect(Number(heap)).toBeGreaterThanOrEqual(1024 * 1024 * 1024);
    expect(Number(heap)).toBeLessThanOrEqual(1200 * 1024 * 1024);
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
    "limit shell caps memory at 1.5 GiB without swap when systemd-run exists",
    () => {
      const r = limited(
        'd=/sys/fs/cgroup$(cut -d: -f3 /proc/self/cgroup); cat "$d/memory.max" "$d/memory.swap.max"',
      );
      expect(r.status).toBe(0);
      expect(r.stdout.trim().split("\n")).toEqual(["1610612736", "0"]);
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

  it("limit shell inside a session keeps its scope, caps the heap and is killed first", () => {
    const r = limited(
      "cat /proc/self/cgroup; cat /proc/self/oom_score_adj; node -e \"console.log(require('os').availableParallelism()); console.log(require('v8').getHeapStatistics().heap_size_limit)\"",
      { POPIS_LIMITED: "1", NODE_OPTIONS: "" },
    );
    const own = spawnSync("cat", ["/proc/self/cgroup"], { encoding: "utf8" }).stdout.trim();
    expect(r.status).toBe(0);
    const [cgroup, oom, cpus, heap] = r.stdout.trim().split("\n");
    expect(cgroup).toBe(own);
    expect(Number(oom)).toBeGreaterThanOrEqual(500);
    expect(cpus).toBe(EXPECTED_CPUS);
    expect(Number(heap)).toBeGreaterThanOrEqual(1024 * 1024 * 1024);
    expect(Number(heap)).toBeLessThanOrEqual(1200 * 1024 * 1024);
  });

  it.runIf(hasSystemdRun())(
    "session launcher caps the whole session at 1.5 GiB without swap",
    () => {
      const base = { ...process.env };
      delete base.POPIS_LIMITED;
      const r = spawnSync(
        "scripts/limited-session.sh",
        [
          "sh",
          "-c",
          'd=/sys/fs/cgroup$(cut -d: -f3 /proc/self/cgroup); cat "$d/memory.max" "$d/memory.high" "$d/memory.swap.max"; echo "$POPIS_LIMITED"; exit 4',
        ],
        { encoding: "utf8", env: base },
      );
      expect(r.status).toBe(4);
      expect(r.stdout.trim().split("\n")).toEqual(["1610612736", "1342177280", "0", "1"]);
    },
  );

  it("batch runner caps the whole batch at 1.5 GiB without swap", () => {
    const batch = read(".claude/skills/batch-tasks/batch.sh");
    const start = batch.indexOf("cmd_run() {");
    const run = batch.slice(start, batch.indexOf("systemd-inhibit", start));
    expect(run).toContain('MemoryHigh="${BATCH_MEMORY_HIGH:-1280M}"');
    expect(run).toContain('MemoryMax="${BATCH_MEMORY_MAX:-1536M}"');
    expect(run).toContain("MemorySwapMax=0");
    expect(run).toContain("export POPIS_LIMITED=1");
  });

  function sessionCheck(memoryMax: string): string {
    const dir = mkdtempSync(join(tmpdir(), "popis-limit-"));
    writeFileSync(join(dir, "memory.max"), `${memoryMax}\n`);
    const r = spawnSync("scripts/session-limit-check.sh", [], {
      encoding: "utf8",
      env: { ...process.env, POPIS_CGROUP_DIR: dir },
    });
    expect(r.status).toBe(0);
    return r.stdout;
  }

  it("session check warns when the session has no memory cap", () => {
    expect(sessionCheck("max")).toContain("scripts/limited-session.sh claude");
    expect(sessionCheck(String(2 * 1024 * 1024 * 1024))).toContain(
      "scripts/limited-session.sh claude",
    );
  });

  it("session check is silent under a cap of at most 1.5 GiB", () => {
    expect(sessionCheck("1610612736")).toBe("");
    expect(sessionCheck("1073741824")).toBe("");
  });

  it("project settings run the session check at start", () => {
    const settings = JSON.parse(read(".claude/settings.json")) as {
      hooks?: { SessionStart?: { hooks: { type: string; command: string }[] }[] };
    };
    const commands = (settings.hooks?.SessionStart ?? []).flatMap((h) =>
      h.hooks.map((x) => x.command),
    );
    expect(commands).toContainEqual(expect.stringContaining("scripts/session-limit-check.sh"));
  });
});
