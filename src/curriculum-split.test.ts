import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as gdb from "./gdb/curriculum";
import * as regex from "./regex/curriculum";
import * as shell from "./shell/curriculum";
import * as vim from "./vim/curriculum";

// T60: each curriculum.ts is split into one file per unit. The export names, ids
// and content hashes were recorded before the split and must not change.

type UnitShape = {
  readonly id: string;
  readonly number: number;
  readonly lessons: readonly { readonly id: string }[];
};

/** Deterministic text of a data value, keeping key order. Throws on anything unhashable. */
function serialize(value: unknown): string {
  if (value === undefined) return "undefined";
  if (value === null || typeof value === "boolean" || typeof value === "string") {
    return JSON.stringify(value);
  }
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) return `[${value.map(serialize).join(",")}]`;
  if (value instanceof RegExp) return `regexp:${String(value)}`;
  if (value instanceof Map) return `map:${serialize([...value])}`;
  if (value instanceof Set) return `set:${serialize([...value])}`;
  if (typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    const entries = Object.entries(value).map(([k, v]) => `${JSON.stringify(k)}:${serialize(v)}`);
    return `{${entries.join(",")}}`;
  }
  throw new Error(`cannot serialise a ${typeof value}`);
}

/** Hash of every exported value that is data (functions are the lookup API). */
function contentHash(mod: Record<string, unknown>): string {
  const text = Object.keys(mod)
    .sort()
    .filter((name) => typeof mod[name] !== "function")
    .map((name) => `${name}=${serialize(mod[name])}`)
    .join("\n");
  return createHash("sha256").update(text).digest("hex");
}

function outline(units: readonly UnitShape[]): string[] {
  return units.map((u) => `${String(u.number)} ${u.id}: ${u.lessons.map((l) => l.id).join(" ")}`);
}

const MODULES = [
  { name: "regex", mod: regex, units: regex.REGEX_UNITS },
  { name: "shell", mod: shell, units: shell.SHELL_UNITS },
  { name: "vim", mod: vim, units: vim.UNITS },
  { name: "gdb", mod: gdb, units: gdb.GDB_UNITS },
] as const;

describe("curriculum split", () => {
  for (const { name, mod, units } of MODULES) {
    it(`${name} curriculum directory has one file per unit plus shared helpers`, () => {
      const dir = `src/${name}/curriculum`;
      const files = existsSync(dir) ? readdirSync(dir).sort() : [];
      const expected = [...units.map((u: UnitShape) => `${u.id}.ts`), "shared.ts"].sort();
      expect(files).toEqual(expected);
    });

    it(`${name} curriculum index stays below 200 lines`, () => {
      const lines = readFileSync(`src/${name}/curriculum.ts`, "utf8").split("\n").length;
      expect(lines).toBeLessThan(200);
    });

    it(`${name} curriculum index keeps the public export names`, () => {
      expect(Object.keys(mod).sort().join(" ")).toMatchSnapshot();
    });

    it(`${name} curriculum keeps unit and lesson ids in order`, () => {
      expect(outline(units).join("\n")).toMatchSnapshot();
    });

    it(`${name} curriculum serialised content matches the pinned hash`, () => {
      expect(contentHash(mod)).toMatchSnapshot();
    });
  }
});
