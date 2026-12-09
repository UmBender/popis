// npm run lint (ADR-T122-1): ESLint over the repository in folder batches, one process at a
// time, so each run fits the 768 MB Node heap of the limit shell. Same rules as `eslint .`.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const LINTED = /\.(?:[cm]?js|[cm]?ts|tsx)$/;

/**
 * Groups files into ESLint batches: each folder of src/, each top-level folder and the loose
 * files stay whole, and they fill batches in order up to `maxFiles` files.
 */
export function lintBatches(files, maxFiles = 160) {
  const units = new Map();
  for (const file of files) {
    const parts = file.split("/");
    const loose = parts.length === 1 || (parts[0] === "src" && parts.length === 2);
    const key = loose ? "" : parts[0] === "src" ? `src/${parts[1]}` : parts[0];
    if (!units.has(key)) units.set(key, []);
    units.get(key).push(file);
  }
  const batches = [];
  for (const unit of units.values()) {
    const last = batches.at(-1);
    if (last !== undefined && last.length + unit.length <= maxFiles) last.push(...unit);
    else batches.push([...unit]);
  }
  return batches;
}

function main() {
  const listed = spawnSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  if (listed.status !== 0) {
    process.stderr.write(listed.stderr);
    process.exit(1);
  }
  const files = listed.stdout.split("\n").filter((f) => LINTED.test(f) && existsSync(f));
  const eslint = fileURLToPath(new URL("../node_modules/eslint/bin/eslint.js", import.meta.url));
  let failed = false;
  for (const batch of lintBatches(files)) {
    const run = spawnSync(
      process.execPath,
      [eslint, "--max-warnings", "0", "--no-warn-ignored", "--", ...batch],
      { stdio: "inherit" },
    );
    if (run.status !== 0) failed = true;
  }
  process.exit(failed ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
