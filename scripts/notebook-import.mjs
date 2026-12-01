// Imports the templates of the gempro-notebook into src/typing/notebook/data/
// and writes the report at docs/architecture/Templates do notebook.md.
//
//   npm run notebook:import -- /home/bender/gempro-notebook
//
// The notebook is only read, through git and the file system: nothing in it
// is ever executed. The output depends only on its commit (ADR-T69-1).
import { execFileSync } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { format, resolveConfig } from "prettier";
import { runnerImport } from "vite";

const REPO_ROOT = resolve(import.meta.dirname, "..");
const DATA_PATH = join(REPO_ROOT, "src", "typing", "notebook", "data", "notebook.json");
const REPORT_PATH = join(REPO_ROOT, "docs", "architecture", "Templates do notebook.md");
const USAGE = "Usage: npm run notebook:import -- <path-to-gempro-notebook>";

function runGit(repoDir, args) {
  return execFileSync("git", ["-C", repoDir, ...args], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
}

function loadNotebookFiles(repoDir) {
  const files = [];
  for (const path of runGit(repoDir, ["ls-files", "-z", "--", "content"]).split("\0")) {
    if (path.length === 0) continue;
    const fullPath = join(repoDir, path);
    // Symbolic links are skipped, so nothing outside the notebook is read.
    if (!lstatSync(fullPath).isFile()) continue;
    const buffer = readFileSync(fullPath);
    if (buffer.includes(0)) continue;
    files.push({ path, content: buffer.toString("utf8") });
  }
  return files;
}

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

async function main() {
  const repoArg = process.argv[2];
  if (!repoArg) return fail(USAGE);
  const repoDir = resolve(repoArg);
  if (!existsSync(join(repoDir, ".git"))) return fail(USAGE);
  if (runGit(repoDir, ["status", "--porcelain", "--", "content"]).trim() !== "") {
    return fail("The notebook's working tree is dirty: commit or stash content/ first.");
  }

  const commit = runGit(repoDir, ["rev-parse", "HEAD"]).trim();
  const files = loadNotebookFiles(repoDir);
  const { module: extractor } = await runnerImport("/src/typing/notebook/extract.ts");
  const { module: importer } = await runnerImport("/src/typing/notebook/import.ts");
  const extract = extractor.extractNotebook(files);

  const data = await format(JSON.stringify(importer.buildNotebookData(extract, commit)), {
    ...(await resolveConfig(DATA_PATH)),
    parser: "json",
  });
  mkdirSync(dirname(DATA_PATH), { recursive: true });
  writeFileSync(DATA_PATH, data, "utf8");
  writeFileSync(REPORT_PATH, importer.buildNotebookReport(extract, commit), "utf8");

  const core = extract.templates.filter((t) => t.edition === "core").length;
  console.log(
    `gempro-notebook ${commit.slice(0, 7)}: ${extract.templates.length} templates ` +
      `(${core} core, ${extract.templates.length - core} extended), ` +
      `${extract.warnings.length} warnings`,
  );
}

await main();
