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

const WITH_GRAPH = ["dijkstra", "topo-sort", "scc", "dinic"] as const;

const find = (id: string) => libraryEntries.find((e) => e.id === id);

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
});
