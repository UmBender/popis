// Imports KACTL from a local clone at the pinned commit into src/ref/kactl/data.json
// (T63, ADR-T63-1).
//
//   npm run kactl:import -- /home/bender/repos/kactl
//
// The clone is only read as text: nothing in it is ever run. The pure logic lives
// in src/ref/kactl/ and is loaded through Vite's runnerImport.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { format, resolveConfig } from "prettier";
import { runnerImport } from "vite";

const OUT = resolve(import.meta.dirname, "..", "src", "ref", "kactl", "data.json");

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

/** Relative paths, with "/", of every regular file below `root`. */
function walk(root, prefix = "") {
  return readdirSync(join(root, prefix), { withFileTypes: true }).flatMap((item) => {
    const path = prefix === "" ? item.name : `${prefix}/${item.name}`;
    if (item.isDirectory()) return walk(root, path);
    return item.isFile() ? [path] : [];
  });
}

function countBy(values) {
  const counts = {};
  for (const value of values) counts[value] = (counts[value] ?? 0) + 1;
  return Object.entries(counts)
    .map(([key, n]) => `  ${key}: ${n}`)
    .join("\n");
}

async function load(module) {
  return (await runnerImport(`/src/ref/kactl/${module}.ts`)).module;
}

async function main() {
  const dir = process.argv[2];
  const content = dir === undefined ? undefined : join(resolve(dir), "content");
  if (content === undefined || !existsSync(content)) {
    fail("Usage: npm run kactl:import -- <path-to-kactl-clone>");
    return;
  }

  const { KACTL_COMMIT } = await load("source");
  const head = readFileSync(join(resolve(dir), ".git", "HEAD"), "utf8").trim();
  if (head !== KACTL_COMMIT) {
    fail(`The clone is at "${head}", but the pinned commit is "${KACTL_COMMIT}".`);
    return;
  }

  const { importKactl, isCodeFile } = await load("import");
  const { LINK_ONLY_BLURBS } = await load("blurbs");
  const { MAINTAINER_PERMITTED } = await load("license");
  const { allRows } = await load("query");
  const files = walk(content)
    .filter((path) => path === "kactl.tex" || path.endsWith("/chapter.tex") || isCodeFile(path))
    .sort()
    .map((path) => ({ path, content: readFileSync(join(content, path), "utf8") }));
  const data = importKactl(files, KACTL_COMMIT, LINK_ONLY_BLURBS, MAINTAINER_PERMITTED);

  const options = { ...(await resolveConfig(OUT)), parser: "json" };
  writeFileSync(OUT, await format(JSON.stringify(data), options), "utf8");

  const entries = allRows(data).map((row) => row.entry);
  const links = entries.filter((e) => e.kind === "link");
  console.log(`KACTL ${KACTL_COMMIT.slice(0, 7)}: ${entries.length} code files`);
  console.log(`published: ${entries.length - links.length}`);
  console.log(countBy(entries.filter((e) => e.kind === "full").map((e) => e.license)));
  console.log(`link-only: ${links.length}`);
  console.log(countBy(links.map((e) => e.reason)));
  for (const link of links) console.log(`  ${link.path} (${link.reason})`);
}

await main();
