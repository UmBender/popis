// Compiles and runs every library example and stress test with g++ and records the
// results in src/lib/entries/<group>/outputs.ts (ADR-T146-1).
// Usage: npm run lib:oracle [-- <group>]
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { format, resolveConfig } from "prettier";
import { createServer } from "vite";

const root = resolve(import.meta.dirname, "..");
const lib = join(root, "src/lib");
const scratch = mkdtempSync(join(tmpdir(), "lib-oracle-"));
const HEADERS = "#include <bits/stdc++.h>\nusing namespace std;\n";
const EXAMPLE_FLAGS = ["-std=gnu++20", "-O2", "-Wall"];
const STRESS_FLAGS = [
  "-std=gnu++20",
  "-O1",
  "-g",
  "-fsanitize=address,undefined",
  "-fno-sanitize-recover=all",
  "-I",
  join(lib, "entries"),
  "-I",
  join(lib, "stress"),
];

function run(name, command, args, input = "") {
  const result = spawnSync(command, args, { input, encoding: "utf8", timeout: 300_000 });
  if (result.status !== 0) {
    throw new Error(`${name}: ${result.error?.message ?? result.signal ?? ""}\n${result.stderr}`);
  }
  return result;
}

/** Compiles `source` (a path); any diagnostic fails the entry. */
function compile(name, source, flags) {
  const binary = join(scratch, "a.out");
  const { stderr } = run(name, "g++", [...flags, source, "-o", binary]);
  if (stderr.trim()) throw new Error(`${name}: diagnóstico do compilador\n${stderr}`);
  return binary;
}

function record(entry) {
  const name = `${entry.group}/${entry.id}`;
  const { code, input } = entry.example;
  const unit = join(scratch, "example.cpp");
  // an example with includes is a whole program; otherwise it follows the template
  writeFileSync(unit, /^#include/m.test(code) ? code : `${HEADERS}${entry.code}\n${code}`);
  const output = run(name, compile(name, unit, EXAMPLE_FLAGS), [], input).stdout;

  const stress = join(lib, "stress", entry.stress ?? "");
  if (!entry.stress || !existsSync(stress)) throw new Error(`${name}: sem teste de estresse`);
  run(name, compile(name, stress, STRESS_FLAGS), []);

  const parts = [
    entry.code,
    code,
    input ?? "",
    readFileSync(stress, "utf8"),
    readFileSync(join(lib, "stress/test.h"), "utf8"),
  ];
  const source = createHash("sha256").update(parts.join("\0")).digest("hex");
  return { output, check: { source, stress: "passed" } };
}

const server = await createServer({
  root,
  logLevel: "error",
  server: { middlewareMode: true, hmr: false, watch: null },
});
try {
  const { GROUPS } = await server.ssrLoadModule("/src/lib/model.ts");
  const only = process.argv[2];
  if (only && !GROUPS.includes(only)) throw new Error(`${only}: grupo desconhecido`);
  const prettier = await resolveConfig(join(lib, "entries.ts"));

  for (const group of only ? [only] : GROUPS) {
    const index = `/src/lib/entries/${group}/index.ts`;
    if (!existsSync(join(root, index))) continue;
    const { entries } = await server.ssrLoadModule(index);
    const outputs = {};
    const checks = {};
    for (const entry of entries) {
      console.log(`${group}/${entry.id}`);
      const { output, check } = record(entry);
      outputs[entry.id] = output;
      checks[entry.id] = check;
    }
    const file = join(lib, "entries", group, "outputs.ts");
    const text = [
      "// Recorded by `npm run lib:oracle` (ADR-T146-1). Do not edit by hand.",
      `export const outputs = ${JSON.stringify(outputs)};`,
      `export const checks = ${JSON.stringify(checks)} as const;`,
    ].join("\n");
    writeFileSync(file, await format(text, { ...prettier, parser: "typescript" }));
  }
} finally {
  await server.close();
  rmSync(scratch, { recursive: true, force: true });
}
