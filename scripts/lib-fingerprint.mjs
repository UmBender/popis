// Writes the fingerprint of the sources the library must not copy (ADR-T145-1).
// Usage: npm run lib:fingerprint
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runnerImport } from "vite";

const file = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const { module } = await runnerImport(file("src/lib/guard/fingerprint.ts"));
const data = ["src/ref/kactl/data.json", "src/typing/notebook/data/notebook.json"].map((path) =>
  JSON.parse(readFileSync(file(path), "utf8")),
);
const fingerprint = module.buildFingerprint(module.sourceCodes(data));

writeFileSync(file("src/lib/guard/fingerprint.json"), `${JSON.stringify(fingerprint, null, 2)}\n`);
console.log(`${fingerprint.hashes.length / 8} hashes`);
