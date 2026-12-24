import { describe, expect, it } from "vitest";
import type { DiagramSpec } from "../../../ref/visual";
import { layoutDiagram } from "../../../ref/visualLayout";
import { libraryEntries } from "../../entries";
import { rubric } from "../../rubric";

const CORE = [
  ["dijkstra", "graph/dijkstra.cpp"],
  ["bfs01", "graph/bfs01.cpp"],
  ["topo-sort", "graph/topo-sort.cpp"],
  ["scc", "graph/scc.cpp"],
  ["dinic", "graph/dinic.cpp"],
  ["lca", "tree/lca.cpp"],
] as const;

const EXTRA = [
  ["hld", "tree/hld.cpp", "structure", ["HLD"], "tree"],
  ["centroid-decomposition", "tree/centroid-decomp.cpp", "structure", ["CentroidTree"], "tree"],
  ["bridges", "graph/bridges.cpp", "algorithm", ["TwoEdgeCC"], "graph"],
  ["two-sat", "graph/2-sat.cpp", "algorithm", ["SCC", "TwoSat"], "graph"],
  ["hopcroft-karp", "graph/hopcroft-karp.cpp", "algorithm", ["HopcroftKarp"], "graph"],
  ["min-cost-flow", "graph/mcf.cpp", "algorithm", ["MinCostFlow"], "graph"],
] as const;

// The name each T165 template defines: a function, or a struct for BlockCutTree.
const MORE = [
  ["bellman-ford", /\bbellmanFord\s*\(/g],
  ["eulerian-walk", /\beulerianWalk\s*\(/g],
  ["block-cut-tree", /\bstruct\s+BlockCutTree\b/g],
  ["hungarian", /\bhungarian\s*\(/g],
  ["virtual-tree", /\bvirtualTree\s*\(/g],
] as const;

// What the text of each T165 entry has to mention.
const MORE_TEXT = [
  ["bellman-ford", /alcançável/i],
  ["bellman-ford", /dijkstra/i],
  ["eulerian-walk", /isolado/i],
  ["eulerian-walk", /sem arestas/i],
  ["block-cut-tree", /bridges/i],
  ["block-cut-tree", /isolado/i],
  ["hungarian", /negue|negar/i],
  ["hungarian", /transpo/i],
  ["hungarian", /hopcroft-karp/i],
  ["virtual-tree", /profundidade/i],
  ["virtual-tree", /\blca\b/i],
] as const;

const WITH_GRAPH = ["dijkstra", "topo-sort", "scc", "dinic"] as const;

const find = (id: string) => libraryEntries.find((e) => e.id === id);

const defines = (name: string) => new RegExp(`\\b(struct|class)\\s+${name}\\b`, "g");

/** The template without its line comments, so that the usage header does not count. */
const codeOf = (id: string) => (find(id)?.code ?? "").replace(/\/\/.*$/gm, "");

const textOf = (id: string) => {
  const entry = find(id);
  return [entry?.when, entry?.whenNot, entry?.io, ...(entry?.pitfalls ?? [])].join("\n");
};

const graphDiagrams = (id: string): readonly DiagramSpec[] =>
  (find(id)?.visuals ?? []).flatMap((block) =>
    block.kind === "diagram" && block.diagram.type === "graph" ? [block.diagram] : [],
  );

describe("graph library entries", () => {
  it.each(CORE)("T147 AC-1 entry %s is imported from %s with its stress test", (id, origin) => {
    expect(find(id)).toMatchObject({ group: "graphs", origin, stress: `graphs/${id}.cpp` });
  });

  it.each(CORE)("T147 AC-2 entry %s is complete for its archetype", (id) => {
    const entry = find(id);

    expect(entry).toBeDefined();
    expect(entry!.archetype).not.toBe("infra");
    expect(rubric(entry!)).toEqual([]);
    expect(entry!.output.trim().length).toBeGreaterThan(0);
  });

  it.each(WITH_GRAPH)("T147 AC-3 entry %s has a graph diagram that fits 390 px", (id) => {
    const diagrams = graphDiagrams(id);

    expect(diagrams.length).toBeGreaterThan(0);
    for (const diagram of diagrams) {
      expect(layoutDiagram(diagram).width).toBeLessThanOrEqual(390);
    }
  });

  it("graphs hold the seventeen entries in page order", () => {
    const ids = libraryEntries.filter((e) => e.group === "graphs").map((e) => e.id);

    expect(ids).toEqual([...CORE, ...EXTRA, ...MORE].map(([id]) => id));
  });

  it.each(EXTRA)("T157 AC-1 entry %s defines its template", (id, origin, archetype, names) => {
    const entry = find(id);

    expect(entry).toMatchObject({
      group: "graphs",
      origin,
      archetype,
      stress: `graphs/${id}.cpp`,
    });
    for (const name of names) {
      expect(entry!.code).toMatch(defines(name));
    }
    expect(entry!.code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
  });

  it("two-sat template carries SCC once and before TwoSat", () => {
    const code = find("two-sat")?.code ?? "";

    expect(code.match(defines("SCC"))).toHaveLength(1);
    expect(code.search(defines("SCC"))).toBeLessThan(code.search(defines("TwoSat")));
  });

  it.each(EXTRA)("T157 AC-2 entry %s has a diagram that fits 390 px", (id, _o, _a, _n, type) => {
    const diagrams = (find(id)?.visuals ?? []).flatMap((block) =>
      block.kind === "diagram" && block.diagram.type === type ? [block.diagram] : [],
    );

    expect(diagrams.length).toBeGreaterThan(0);
    for (const diagram of diagrams) {
      expect(layoutDiagram(diagram).width).toBeLessThanOrEqual(390);
    }
  });

  it.each(MORE)("T165 AC-1 entry %s defines its template", (id, definition) => {
    expect(find(id)).toMatchObject({
      group: "graphs",
      origin: "popis",
      archetype: "algorithm",
      stress: `graphs/${id}.cpp`,
    });
    expect(codeOf(id).match(definition)).toHaveLength(1);
    expect(find(id)!.code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
  });

  it("T165 AC-1 virtual-tree template embeds no lca", () => {
    const code = codeOf("virtual-tree");

    expect(code).toMatch(/\bvirtualTree\s*\(/);
    expect(code).not.toMatch(defines("LCA"));
  });

  it.each(MORE)("T165 AC-2 entry %s is complete for its archetype", (id) => {
    const entry = find(id);

    expect(entry).toBeDefined();
    expect(rubric(entry!)).toEqual([]);
    expect(entry!.output.trim().length).toBeGreaterThan(0);
  });

  it.each(MORE)("T165 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = find(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(MORE_TEXT)("T165 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });
});
