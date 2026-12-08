// Prints a popis profile link (T58, ADR-T58-1) from the app's localStorage in
// the Zen Browser profile, or from a backup file. Only the URL goes to stdout.
// The Zen profile is only read: SQLite opens a temporary copy of the database.
// The rules of the profile live in src/storage/profile.ts.
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { homedir as osHomedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { runnerImport } from "vite";

const ROOT = join(import.meta.dirname, "..");
const DEFAULT_ORIGIN = "https://umbender.github.io";

const zlibCodec = {
  deflate: (bytes) => Promise.resolve(new Uint8Array(deflateRawSync(bytes))),
  inflate: (bytes) => Promise.resolve(new Uint8Array(inflateRawSync(bytes))),
};

const load = async (path) => (await runnerImport(path, { root: ROOT, logLevel: "error" })).module;

/** The sections of an ini file, in order. */
function parseIni(text) {
  const sections = [];
  for (const line of text.split(/\r?\n/)) {
    const header = /^\[(.+)\]$/.exec(line);
    if (header !== null) {
      sections.push({ name: header[1], values: {} });
      continue;
    }
    const at = line.indexOf("=");
    const section = sections.at(-1);
    if (at > 0 && section !== undefined) section.values[line.slice(0, at)] = line.slice(at + 1);
  }
  return sections;
}

/** The profile Zen opens by default, as `profiles.ini` tells it. */
function defaultProfile(homedir = osHomedir) {
  const zen = join(homedir(), ".zen");
  const ini = join(zen, "profiles.ini");
  if (!existsSync(ini)) throw new Error(`não achei ${ini}; use --profile <dir>`);
  const sections = parseIni(readFileSync(ini, "utf8"));
  const installed = sections.find((s) => s.name.startsWith("Install") && s.values.Default);
  if (installed !== undefined) return resolve(zen, installed.values.Default);
  const profiles = sections.filter((s) => s.name.startsWith("Profile") && s.values.Path);
  const chosen = profiles.find((s) => s.values.Default === "1") ?? profiles[0];
  if (chosen === undefined) throw new Error(`nenhum perfil em ${ini}; use --profile <dir>`);
  // `resolve` keeps an absolute path (IsRelative=0) as it is.
  return resolve(zen, chosen.values.Path);
}

/** The text of a row of Firefox's `data` table. */
function textOf(row, snappyDecompress) {
  if (typeof row.value === "string") return row.value;
  const bytes = row.compression_type === 1 ? snappyDecompress(row.value) : row.value;
  return new TextDecoder(row.conversion_type === 1 ? "utf-8" : "utf-16le").decode(bytes);
}

function readRows(database) {
  const db = new DatabaseSync(database);
  try {
    return db
      .prepare(
        "SELECT key, conversion_type, compression_type, value FROM data WHERE key LIKE 'popis.%'",
      )
      .all();
  } finally {
    db.close();
  }
}

/** The popis values stored for `origin`, already read as JSON. */
function readOrigin(profileDir, origin, snappyDecompress) {
  const folder = origin.replace(/[:/]/g, "+");
  const source = join(profileDir, "storage", "default", folder, "ls", "data.sqlite");
  if (!existsSync(source)) throw new Error(`não achei ${source}`);
  const temp = mkdtempSync(join(tmpdir(), "popis-profile-"));
  try {
    const copy = join(temp, "data.sqlite");
    copyFileSync(source, copy);
    // With the browser open, the newest writes are still in the log.
    if (existsSync(`${source}-wal`)) copyFileSync(`${source}-wal`, `${copy}-wal`);
    const values = {};
    for (const row of readRows(copy)) {
      try {
        values[row.key] = JSON.parse(textOf(row, snappyDecompress));
      } catch {
        // A value that does not read as JSON is left out.
      }
    }
    return values;
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

/** The data and the export time of a backup file (T22). */
function readBackup(file) {
  const backup = JSON.parse(readFileSync(file, "utf8"));
  const { app, version, exportedAt, data } = backup ?? {};
  if (app !== "popis" || version !== 1 || typeof data !== "object" || data === null) {
    throw new Error(`${file} não é um backup do popis`);
  }
  if (!Number.isFinite(exportedAt)) throw new Error(`${file} não diz quando foi exportado`);
  return { values: data, takenAt: exportedAt };
}

export async function runCli(argv = process.argv.slice(2), deps = {}) {
  const { values: args } = parseArgs({
    args: argv,
    options: {
      profile: { type: "string" },
      origin: { type: "string", default: DEFAULT_ORIGIN },
      backup: { type: "string" },
      budget: { type: "string" },
    },
  });
  const rules = deps.rules ?? (await load("/src/storage/profile.ts"));
  const snappyDecompress =
    deps.snappyDecompress ?? (await load("/src/storage/snappy.ts")).snappyDecompress;
  const budget = args.budget === undefined ? rules.PROFILE_URL_BUDGET : Number(args.budget);
  if (!Number.isInteger(budget) || budget <= 0) {
    throw new Error(`--budget precisa ser um inteiro positivo: ${String(args.budget)}`);
  }
  const { values, takenAt } =
    args.backup === undefined
      ? {
          values: readOrigin(
            args.profile ?? defaultProfile(deps.homedir),
            args.origin,
            snappyDecompress,
          ),
          takenAt: Date.now(),
        }
      : readBackup(args.backup);
  const profile = rules.makeProfile(values, takenAt);
  if (Object.keys(profile.data).length === 0) {
    throw new Error(`nenhuma chave do popis em ${args.backup ?? args.origin}`);
  }
  const result = await rules.slimProfile(profile, zlibCodec, budget);
  if (!result.ok) {
    throw new Error(
      `perfil mínimo tem ${String(result.length)} caracteres; o limite é ${String(result.budget)}`,
    );
  }
  return `${result.url}\n`;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    process.stdout.write(await runCli());
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
