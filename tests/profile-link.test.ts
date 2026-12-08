import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { afterEach, describe, expect, it } from "vitest";
import * as profileRules from "../src/storage/profile";
import { decodeProfile, type DeflateCodec, type Profile } from "../src/storage/profile";
import { snappyDecompress } from "../src/storage/snappy";

type CliRunner = (
  argv: readonly string[],
  deps: {
    rules: typeof profileRules;
    snappyDecompress: typeof snappyDecompress;
    homedir: () => string;
  },
) => Promise<string>;

const ROOT = resolve(import.meta.dirname, "..");
const SCRIPT = join(ROOT, "scripts", "profile-link.mjs");
const SCRIPT_URL = pathToFileURL(SCRIPT).href;
const { runCli } = (await import(SCRIPT_URL)) as { runCli: CliRunner };
const URL_PATTERN = /^https:\/\/umbender\.github\.io\/popis\/#perfil=(v1\.[A-Za-z0-9_-]+)\n$/;

const zlibCodec: DeflateCodec = {
  deflate: (bytes) => Promise.resolve(new Uint8Array(deflateRawSync(bytes))),
  inflate: (bytes) => Promise.resolve(new Uint8Array(inflateRawSync(bytes))),
};

const PACE = { version: 1, enabled: true, goal: 0.8, targets: { "code:python": 87 } };
const SETTINGS = { mode: "sums", durationS: 60 };

type Row = {
  readonly key: string;
  readonly value: string;
  readonly snappy?: boolean;
};

const temps: string[] = [];

afterEach(() => {
  for (const dir of temps.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "popis-profile-link-"));
  temps.push(dir);
  return dir;
}

/** Raw Snappy with one literal element, which every decoder must accept. */
function snappyLiteral(bytes: Uint8Array): Uint8Array {
  const out: number[] = [];
  let n = bytes.length;
  while (n >= 0x80) {
    out.push((n & 0x7f) | 0x80);
    n >>>= 7;
  }
  out.push(n);
  const len = bytes.length - 1;
  out.push(63 << 2, len & 0xff, (len >>> 8) & 0xff, (len >>> 16) & 0xff, (len >>> 24) & 0xff);
  return new Uint8Array([...out, ...bytes]);
}

/** A Firefox `ls/data.sqlite` of `origin` inside `profile`, in the schema the task note records. */
function writeOrigin(profile: string, originDir: string, rows: readonly Row[]): void {
  const dir = join(profile, "storage", "default", originDir, "ls");
  mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(join(dir, "data.sqlite"));
  db.exec(
    "CREATE TABLE data (key TEXT PRIMARY KEY, utf16_length INTEGER NOT NULL, " +
      "conversion_type INTEGER NOT NULL, compression_type INTEGER NOT NULL, " +
      "last_access_time INTEGER NOT NULL DEFAULT 0, value BLOB NOT NULL)",
  );
  const insert = db.prepare(
    "INSERT INTO data (key, utf16_length, conversion_type, compression_type, value) VALUES (?, ?, 1, ?, ?)",
  );
  for (const row of rows) {
    const utf8 = new TextEncoder().encode(row.value);
    const value = row.snappy === true ? snappyLiteral(utf8) : utf8;
    insert.run(row.key, row.value.length, row.snappy === true ? 1 : 0, value);
  }
  db.close();
}

function runSubprocess(args: readonly string[], home = tempDir()) {
  return spawnSync(process.execPath, [SCRIPT, ...args], {
    cwd: ROOT,
    encoding: "utf8",
    env: { ...process.env, HOME: home },
  });
}

async function run(args: readonly string[], home = tempDir()) {
  try {
    const stdout = await runCli(args, {
      rules: profileRules,
      snappyDecompress,
      homedir: () => home,
    });
    return { status: 0, stdout, stderr: "" };
  } catch (error) {
    return {
      status: 1,
      stdout: "",
      stderr: `${error instanceof Error ? error.message : String(error)}\n`,
    };
  }
}

async function profileOf(stdout: string): Promise<Profile | null> {
  const match = URL_PATTERN.exec(stdout);
  expect(match, stdout).not.toBeNull();
  return decodeProfile((match as RegExpExecArray)[1] as string, zlibCodec);
}

const PUBLISHED = "https+++umbender.github.io";

describe("profile-link cli", () => {
  it("reader decodes a fixture sqlite with compressed and plain values", async () => {
    const profile = tempDir();
    writeOrigin(profile, "http+++localhost+4173", [
      { key: "popis.typing-pace", value: JSON.stringify(PACE), snappy: true },
      { key: "popis.settings.v1", value: JSON.stringify(SETTINGS) },
      { key: "popis.events.v1", value: JSON.stringify([{ at: 1 }]) },
      { key: "popis.goals.v1", value: "{not json" },
      { key: "other.key", value: "1" },
    ]);

    const result = await run(["--profile", profile, "--origin", "http://localhost:4173"]);

    expect(result.status, result.stderr).toBe(0);
    const decoded = await profileOf(result.stdout);
    expect(decoded?.data).toEqual({ "popis.typing-pace": PACE, "popis.settings.v1": SETTINGS });
  });

  it("cli prints only the url on stdout", () => {
    const profile = tempDir();
    writeOrigin(profile, PUBLISHED, [{ key: "popis.typing-pace", value: JSON.stringify(PACE) }]);

    const result = runSubprocess(["--profile", profile]);

    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toMatch(URL_PATTERN);
  });

  it("cli exits non-zero when the origin has no popis keys", async () => {
    const profile = tempDir();
    writeOrigin(profile, PUBLISHED, [{ key: "other.key", value: "1" }]);

    const result = await run(["--profile", profile]);

    expect(result.status).not.toBe(0);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("nenhuma chave do popis em https://umbender.github.io");
  });

  it("cli exits non-zero when the profile has no storage for the origin", async () => {
    const result = await run(["--profile", tempDir()]);

    expect(result.status).not.toBe(0);
    expect(result.stdout).toBe("");
    expect(result.stderr.length).toBeGreaterThan(0);
  });

  it("cli finds the default profile through profiles.ini", async () => {
    const home = tempDir();
    const zen = join(home, ".zen");
    mkdirSync(zen, { recursive: true });
    writeFileSync(
      join(zen, "profiles.ini"),
      [
        "[Profile1]",
        "Name=other",
        "IsRelative=1",
        "Path=abc.other",
        "",
        "[Profile0]",
        "Name=Default (release)",
        "IsRelative=1",
        "Path=xyz.Default (release)",
        "Default=1",
        "",
        "[Install4F96D1932A9F858E]",
        "Default=xyz.Default (release)",
        "Locked=1",
        "",
        "[General]",
        "StartWithLastProfile=1",
        "Version=2",
        "",
      ].join("\n"),
    );
    writeOrigin(join(zen, "abc.other"), PUBLISHED, [
      { key: "popis.settings.v1", value: JSON.stringify({ mode: "arithmetic", durationS: 60 }) },
    ]);
    writeOrigin(join(zen, "xyz.Default (release)"), PUBLISHED, [
      { key: "popis.settings.v1", value: JSON.stringify(SETTINGS) },
    ]);

    const result = await run([], home);

    expect(result.status, result.stderr).toBe(0);
    expect((await profileOf(result.stdout))?.data).toEqual({ "popis.settings.v1": SETTINGS });
  });

  it("cli builds the link from a backup file", async () => {
    const file = join(tempDir(), "popis-2026-11-27.json");
    const exportedAt = Date.UTC(2026, 10, 27, 9);
    writeFileSync(
      file,
      JSON.stringify({
        app: "popis",
        version: 1,
        exportedAt,
        data: {
          "popis.typing-pace": PACE,
          "popis.events.v1": [{ at: 1 }],
          "popis.vim-learn": { unlocked: ["x"] },
        },
      }),
    );

    const result = await run(["--backup", file]);

    expect(result.status, result.stderr).toBe(0);
    const decoded = await profileOf(result.stdout);
    expect(decoded?.takenAt).toBe(exportedAt);
    expect(decoded?.data).toEqual({ "popis.typing-pace": PACE });
  });

  it("cli reports the reached size when the budget is too small", async () => {
    const profile = tempDir();
    writeOrigin(profile, PUBLISHED, [{ key: "popis.typing-pace", value: JSON.stringify(PACE) }]);

    const result = await run(["--profile", profile, "--budget", "50"]);

    expect(result.status).not.toBe(0);
    expect(result.stdout).toBe("");
    expect(result.stderr).toMatch(/perfil mínimo tem \d+ caracteres; o limite é 50/);
  });
});
