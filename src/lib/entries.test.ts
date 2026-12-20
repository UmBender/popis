import { describe, expect, it } from "vitest";
import { joinEntries, libraryEntries } from "./entries";
import { GROUPS, type LibraryDraft, type LibraryGroup } from "./model";
import { rubric } from "./rubric";

const SPDX = "// SPDX-License-Identifier: MIT\n";

const draft = (id: string, group: LibraryGroup): LibraryDraft => ({
  id,
  group,
  title: id,
  archetype: "infra",
  origin: "popis",
  author: "author",
  date: "2026-12-19",
  code: "int f();",
  when: "quando",
  complexity: { time: "O(1)", memory: "O(1)" },
  example: { title: "ex", code: "int main() {}" },
  visuals: [],
  pitfalls: [],
});

const index = (group: string, ...entries: LibraryDraft[]) =>
  [`./entries/${group}/index.ts`, { entries }] as const;

const outputs = (group: string, values: Record<string, string>) =>
  [`./entries/${group}/outputs.ts`, { outputs: values }] as const;

describe("library registry", () => {
  it("library registry with no group files has no entries", () => {
    expect(joinEntries({}, {})).toEqual([]);
  });

  it("library registry joins each entry with its recorded output in group order", () => {
    const joined = joinEntries(
      Object.fromEntries([
        index("math", draft("sieve", "math"), draft("crt", "math")),
        index("infra", draft("template", "infra")),
      ]),
      Object.fromEntries([
        outputs("math", { crt: "8\n", sieve: "2 3\n" }),
        outputs("infra", { template: "" }),
      ]),
    );

    expect(joined).toEqual([
      { ...draft("template", "infra"), output: "" },
      { ...draft("sieve", "math"), output: "2 3\n" },
      { ...draft("crt", "math"), output: "8\n" },
    ]);
  });

  it("library registry rejects an entry in another group's folder", () => {
    const indexes = Object.fromEntries([index("math", draft("dsu", "structures"))]);
    const values = Object.fromEntries([outputs("math", { dsu: "" })]);

    expect(() => joinEntries(indexes, values)).toThrow("math/dsu: grupo structures");
  });

  it("library registry rejects a repeated id", () => {
    const indexes = Object.fromEntries([
      index("math", draft("same", "math")),
      index("strings", draft("same", "strings")),
    ]);
    const values = Object.fromEntries([
      outputs("math", { same: "" }),
      outputs("strings", { same: "" }),
    ]);

    expect(() => joinEntries(indexes, values)).toThrow("strings/same: id repetido");
  });

  it("library registry rejects an entry with no recorded output", () => {
    const indexes = Object.fromEntries([index("math", draft("sieve", "math"))]);

    expect(() => joinEntries(indexes, {})).toThrow("math/sieve: sem saída gravada");
  });

  it("library registry rejects an output with no entry", () => {
    const indexes = Object.fromEntries([index("math")]);
    const values = Object.fromEntries([outputs("math", { ghost: "1\n" })]);

    expect(() => joinEntries(indexes, values)).toThrow("math/ghost: saída sem verbete");
  });

  it("library registry rejects an unknown group folder", () => {
    const indexes = Object.fromEntries([index("trees")]);

    expect(() => joinEntries(indexes, {})).toThrow("trees: grupo desconhecido");
  });
});

describe("library entries", () => {
  it("every library entry passes the rubric", () => {
    const missing = libraryEntries.flatMap((e) => rubric(e).map((m) => `${e.id}: ${m}`));
    expect(missing).toEqual([]);
  });

  it("every library .cpp starts with the MIT SPDX line", () => {
    const unlicensed = libraryEntries.filter(
      (e) => !e.code.startsWith(SPDX) || !e.example.code.startsWith(SPDX),
    );
    expect(unlicensed.map((e) => e.id)).toEqual([]);
  });

  it("every group folder of the library is a known group", () => {
    const paths = Object.keys(import.meta.glob("./entries/*/*"));
    const unknown = paths.filter((p) => !(GROUPS as readonly string[]).includes(p.split("/")[2]!));
    expect(unknown).toEqual([]);
  });

  it("every entry file of a group folder is registered", () => {
    const files = Object.keys(import.meta.glob("./entries/*/*.ts"))
      .filter((p) => !/\/(index|outputs)\.ts$|\.test\.ts$/.test(p))
      .map((p) => p.slice("./entries/".length, -".ts".length));
    const registered = libraryEntries.map((e) => `${e.group}/${e.id}`);
    expect(files.filter((f) => !registered.includes(f))).toEqual([]);
  });
});
