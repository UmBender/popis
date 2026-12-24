// Shows how much each pending library entry shares with the sources it must not
// copy, for the owner's review at integration (ADR-T163-1). Exits with code 1
// when a pending entry is over the limit.
// Usage: npm run lib:similarity
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createServer } from "vite";

const root = resolve(import.meta.dirname, "..");
const server = await createServer({
  root,
  logLevel: "error",
  server: { middlewareMode: true, hmr: false, watch: null },
});
try {
  const load = (path) => server.ssrLoadModule(`/src/lib/${path}`);
  const { libraryEntries } = await load("entries.ts");
  const { PENDING } = await load("guard/pendingIds.ts");
  const { similarityReport } = await load("guard/similarity.ts");
  const fingerprint = JSON.parse(
    readFileSync(join(root, "src/lib/guard/fingerprint.json"), "utf8"),
  );

  const report = similarityReport(libraryEntries, fingerprint, PENDING);
  if (report.length === 0) console.log("Nenhum verbete pendente.");
  for (const { id, limit, over, code, example } of report) {
    console.log(`\n${id}: ${over ? "ACIMA do limite" : "dentro do limite"} (${limit} n-gramas)`);
    for (const [part, { shared, percent, passages }] of [
      ["code", code],
      ["example.code", example],
    ]) {
      console.log(`  ${part}: ${shared} n-gramas em comum (${percent}%)`);
      for (const { text, tokens } of passages) {
        console.log(`  --- ${tokens} tokens\n${text.replace(/^/gm, "    ")}`);
      }
    }
  }
  if (report.some((line) => line.over)) process.exitCode = 1;
} finally {
  await server.close();
}
