import { describe, expect, it } from "vitest";
import { NOTEBOOK_REPOSITORY } from "./import";
import { NOTEBOOK_DATA } from "./index";
import type { NotebookTemplate } from "./types";

// T69 AC-2: the data committed by `npm run notebook:import` from the gempro-notebook
// at commit 97f9028 (ADR-T69-1).

const TEMPLATES = NOTEBOOK_DATA.templates;

const byId = (id: string): NotebookTemplate => {
  const found = TEMPLATES.find((t) => t.id === id);
  if (found === undefined) throw new Error(`no template ${id}`);
  return found;
};

describe("notebook data", () => {
  it("data carries the source commit and repository link", () => {
    expect(NOTEBOOK_DATA.source).toEqual({
      repository: "https://github.com/GEMPRO-CODE/gempro-notebook",
      commit: "97f9028f4127176272cfd14bd679506592c73b88",
    });
    expect(NOTEBOOK_DATA.source.repository).toBe(NOTEBOOK_REPOSITORY);
  });

  it("every core template of the data has code", () => {
    const core = TEMPLATES.filter((t) => t.edition === "core");

    expect(core.length).toBe(80);
    for (const t of core) expect(t.code.trim(), t.id).not.toBe("");
  });

  it("every template has a unique id, a title, an edition and code", () => {
    expect(TEMPLATES.length).toBe(134);
    expect(new Set(TEMPLATES.map((t) => t.id)).size).toBe(TEMPLATES.length);
    for (const t of TEMPLATES) {
      expect(t.title.trim(), t.id).not.toBe("");
      expect(["core", "extended"], t.id).toContain(t.edition);
      expect(t.code.trim(), t.id).not.toBe("");
      expect(t.code, t.id).not.toContain("// begin template //");
      expect(t.code, t.id).not.toContain("// end template //");
    }
  });

  it("categories follow the order of the book", () => {
    const categories = [...new Set(TEMPLATES.map((t) => t.category))];

    expect(categories).toEqual([
      "contest",
      "math",
      "dsa",
      "graph",
      "tree",
      "strings",
      "geometry",
      "problems",
    ]);
  });

  it("contest files enter whole and belong to the core edition", () => {
    const contest = TEMPLATES.filter((t) => t.category === "contest");

    expect(contest.map((t) => t.id)).toEqual([
      "contest/template.cpp",
      "contest/.vimrc",
      "contest/.bashrc",
      "contest/gen.py",
    ]);
    expect(contest.every((t) => t.edition === "core")).toBe(true);
    const template = byId("contest/template.cpp").code;
    expect(template.startsWith("#include <bits/stdc++.h>\n")).toBe(true);
    expect(template.endsWith("int main() {\n\tcin.tie(0)->sync_with_stdio(0);\n}")).toBe(true);
  });

  it("marked templates keep only the code between the markers", () => {
    const fenwick = byId("dsa/fenwick-tree.cpp");

    expect(fenwick.title).toBe("Árvore de Fenwick");
    expect(fenwick.edition).toBe("extended");
    expect(fenwick.code.startsWith("struct Fenwick {\n")).toBe(true);
    expect(fenwick.code.endsWith("};")).toBe(true);
    expect(fenwick.code).not.toContain("#include");
  });

  it("templates inside ifextended are extended and the others are core", () => {
    expect(byId("dsa/binary-search.cpp").edition).toBe("extended");
    expect(byId("tree/tree-matching.cpp").edition).toBe("extended");
    expect(byId("dsa/fast-subset-sum.cpp")).toMatchObject({ title: "Subset sum", edition: "core" });
    expect(byId("dsa/sparse-table.cpp").edition).toBe("core");
  });

  it("subproblems are extended because the book gates the whole section", () => {
    const problems = TEMPLATES.filter((t) => t.category === "problems");

    expect(problems.length).toBe(10);
    expect(problems.every((t) => t.edition === "extended")).toBe(true);
  });

  it("notebook entries, bare addtemplate and minted entries become templates", () => {
    expect(byId("graph/dinic.cpp")).toMatchObject({
      title: "Fluxo máximo (Dinic)",
      edition: "core",
    });
    expect(byId("graph/mcf.cpp")).toMatchObject({
      title: "Fluxo de custo mínimo",
      edition: "core",
    });
    expect(byId("dsa/fft.cpp")).toMatchObject({ title: "FFT", edition: "core" });
    expect(byId("dsa/ntt.cpp")).toMatchObject({ title: "NTT", edition: "core" });
    const gnu = byId("dsa/gnu-extensions.cpp");
    expect(gnu).toMatchObject({ title: "Extensões GNU", edition: "core" });
    expect(gnu.code).toContain("#include");
  });
});
