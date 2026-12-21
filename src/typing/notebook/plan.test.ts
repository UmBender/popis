import { describe, expect, it } from "vitest";
import { libraryEntries } from "../../lib/entries";
import type { NotebookResult } from "../../storage/notebook";
import { NOTEBOOK_DATA, type LibraryTemplate, type NotebookTemplate } from "./index";
import {
  categoriesOf,
  contestStart,
  hasContestStart,
  libraryTemplates,
  pickSlowest,
  plainLatex,
  searchTemplates,
  slowestIds,
  templatesOf,
} from "./plan";

// T48 AC-3a, AC-3c, AC-3d, T152 AC-1: choosing what to type.

function tpl(id: string, extra: Partial<NotebookTemplate> = {}): NotebookTemplate {
  const category = id.split("/")[0] ?? "";
  return { id, category, title: id, summary: "", edition: "core", code: "x;", ...extra };
}

const SAMPLE: readonly NotebookTemplate[] = [
  tpl("dsa/fenwick-tree.cpp", { title: "Árvore de Fenwick", summary: "Soma em prefixo." }),
  tpl("dsa/segtree.cpp", { title: "Segment Tree", edition: "extended" }),
  tpl("math/modpow.cpp", {
    title: "Potência módulo \\texttt{mod}",
    summary: "$a^b \\bmod m$",
  }),
  tpl("graph/dijkstra.cpp", { title: "Dijkstra", edition: "extended" }),
];

function result(templateId: string, cpm: number, finishedAt = 1): NotebookResult {
  return { version: 1, templateId, cpm, accuracy: 1, errors: 0, timeMs: 1000, finishedAt };
}

describe("libraryTemplates", () => {
  it("libraryTemplates maps LibraryEntry fields into typing templates", () => {
    const mapped: LibraryTemplate[] = libraryTemplates(libraryEntries);
    expect(mapped).toHaveLength(libraryEntries.length);

    const dsu = libraryEntries.find((e) => e.id === "dsu");
    expect(dsu).toBeDefined();
    expect(mapped.find((t) => t.id === "dsu")).toEqual({
      id: "dsu",
      category: "structures",
      title: dsu?.title,
      summary: dsu?.when,
      code: dsu?.code,
    });
  });
});

describe("templatesOf", () => {
  it("templatesOf core lists only core templates", () => {
    expect(templatesOf(SAMPLE, "core").map((t) => t.id)).toEqual([
      "dsa/fenwick-tree.cpp",
      "math/modpow.cpp",
    ]);
  });

  it("templatesOf extended lists every template", () => {
    expect(templatesOf(SAMPLE, "extended")).toEqual(SAMPLE);
  });

  it("templatesOf extended lists more templates than core in the committed data", () => {
    const all = NOTEBOOK_DATA.templates;
    expect(templatesOf(all, "extended").length).toBe(all.length);
    expect(templatesOf(all, "core").length).toBeLessThan(all.length);
  });
});

describe("categoriesOf", () => {
  it("categoriesOf keeps the order of first appearance", () => {
    expect(categoriesOf(SAMPLE)).toEqual(["dsa", "math", "graph"]);
  });
});

describe("searchTemplates", () => {
  it("searchTemplates with an empty query returns everything", () => {
    expect(searchTemplates(SAMPLE, "  ")).toEqual(SAMPLE);
  });

  it("searchTemplates matches title, id and summary ignoring case and accents", () => {
    expect(searchTemplates(SAMPLE, "FENWICK").map((t) => t.id)).toEqual(["dsa/fenwick-tree.cpp"]);
    expect(searchTemplates(SAMPLE, "arvore fenwick").map((t) => t.id)).toEqual([
      "dsa/fenwick-tree.cpp",
    ]);
    expect(searchTemplates(SAMPLE, "segtree").map((t) => t.id)).toEqual(["dsa/segtree.cpp"]);
    expect(searchTemplates(SAMPLE, "prefixo").map((t) => t.id)).toEqual(["dsa/fenwick-tree.cpp"]);
    expect(searchTemplates(SAMPLE, "potência mod").map((t) => t.id)).toEqual(["math/modpow.cpp"]);
  });

  it("searchTemplates requires every word", () => {
    expect(searchTemplates(SAMPLE, "tree fenwick").map((t) => t.id)).toEqual([
      "dsa/fenwick-tree.cpp",
    ]);
    expect(searchTemplates(SAMPLE, "fenwick dijkstra")).toEqual([]);
  });
});

describe("plainLatex", () => {
  it("plainLatex unwraps texttt and math", () => {
    expect(plainLatex("Potência módulo \\texttt{mod}")).toBe("Potência módulo mod");
    expect(plainLatex("\\texttt{rr(l,r)} sorteia em $[l,r)$.")).toBe("rr(l,r) sorteia em [l,r).");
  });

  it("plainLatex leaves plain text alone", () => {
    expect(plainLatex("Segment Tree")).toBe("Segment Tree");
  });
});

describe("contestStart", () => {
  it("contestStart returns contest-template and file-hash in order", () => {
    const templates = libraryTemplates(libraryEntries);
    const ids = contestStart(templates).map((t) => t.id);
    expect(ids).toEqual(["contest-template", "file-hash"]);
    expect(hasContestStart(templates)).toBe(true);
  });

  it("contestStart throws and hasContestStart is false when an infra file is missing", () => {
    const templates = libraryTemplates(libraryEntries).filter((t) => t.id !== "file-hash");
    expect(hasContestStart(templates)).toBe(false);
    expect(() => contestStart(templates)).toThrow(/file-hash/);
  });
});

describe("slowestIds", () => {
  it("slowestIds returns the five templates with the lowest best CPM", () => {
    const results = [
      result("a", 100),
      result("a", 300),
      result("b", 150),
      result("c", 200),
      result("d", 250),
      result("e", 120),
      result("f", 400),
      result("g", 90),
    ];
    // Best CPM per template: a 300, b 150, c 200, d 250, e 120, f 400, g 90.
    expect(slowestIds(results)).toEqual(["g", "e", "b", "c", "d"]);
  });

  it("slowestIds takes fewer when the history is short and ignores the contest start", () => {
    expect(slowestIds([result("a", 10), result("contest:start", 1)])).toEqual(["a"]);
    expect(slowestIds([])).toEqual([]);
  });
});

describe("pickSlowest", () => {
  const results = ["a", "b", "c", "d", "e", "f"].map((id, i) => result(id, 100 + i));
  const templates = ["a", "b", "c", "d", "e", "f"].map((id) => tpl(`x/${id}.cpp`, { id }));

  it("pickSlowest is deterministic for a seed", () => {
    expect(pickSlowest(results, templates, 7)).toEqual(pickSlowest(results, templates, 7));
  });

  it("pickSlowest picks only among the five slowest", () => {
    for (let seed = 0; seed < 40; seed++) {
      expect(["a", "b", "c", "d", "e"]).toContain(pickSlowest(results, templates, seed)?.id);
    }
  });

  it("pickSlowest skips templates that the edition does not list", () => {
    const only = templates.filter((t) => t.id === "f");
    expect(pickSlowest(results, only, 1)?.id).toBe("f");
  });

  it("pickSlowest returns null without history", () => {
    expect(pickSlowest([], templates, 1)).toBeNull();
  });
});
