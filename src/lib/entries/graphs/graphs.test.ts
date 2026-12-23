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

const WITH_GRAPH = ["dijkstra", "topo-sort", "scc", "dinic"] as const;

const find = (id: string) => libraryEntries.find((e) => e.id === id);

const defines = (name: string) => new RegExp(`\\b(struct|class)\\s+${name}\\b`, "g");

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

  it("graphs hold the twelve entries in page order", () => {
    const ids = libraryEntries.filter((e) => e.group === "graphs").map((e) => e.id);

    expect(ids).toEqual([...CORE, ...EXTRA].map(([id]) => id));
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
});
