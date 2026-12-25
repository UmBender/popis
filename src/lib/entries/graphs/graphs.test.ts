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

// The signature each T177 template defines and what its example has to call.
const PATHS = [
  [
    "floyd-warshall",
    [
      /\bAllPairs\s+floydWarshall\s*\(\s*vector<vector<long long>>\s+d\s*\)/g,
      /\bstruct\s+AllPairs\b/g,
      /\bvector<int>\s+path\s*\(\s*int\s+u\s*,\s*int\s+v\s*\)\s*const\b/g,
      /\bFW_INF\s*=/g,
      /\bFW_NEG_INF\s*=/g,
    ],
    [/\bfloydWarshall\s*\(/, /\.path\s*\(/],
  ],
  [
    "min-mean-cycle",
    [
      /\boptional<pair<long long,\s*long long>>\s+minMeanCycle\s*\(\s*int\s+n\s*,\s*const\s+vector<tuple<int,\s*int,\s*long long>>\s*&\s*edges\s*\)/g,
    ],
    [/\bminMeanCycle\s*\(/],
  ],
  [
    "functional-graph",
    [
      /\bstruct\s+FunctionalGraph\b/g,
      /\bFunctionalGraph\s*\(\s*const\s+vector<int>\s*&\s*f\s*\)/g,
      /\bint\s+jump\s*\(\s*int\s+v\s*,\s*long long\s+k\s*\)\s*const\b/g,
      /\bvector<vector<int>>\s+cycles\b/g,
    ],
    [/\bFunctionalGraph\s+\w+\s*[({]/, /\.jump\s*\(/],
  ],
  [
    "complement-components",
    [
      /\bvector<vector<int>>\s+complementComponents\s*\(\s*const\s+vector<vector<int>>\s*&\s*g\s*\)/g,
    ],
    [/\bcomplementComponents\s*\(/],
  ],
  [
    "triangles",
    [
      /\btemplate\s*<\s*class\s+F\s*>\s*void\s+triangles\s*\(\s*const\s+vector<vector<int>>\s*&\s*g\s*,\s*F\s*&&\s*f\s*\)/g,
    ],
    [/\btriangles\s*\(/],
  ],
] as const;

// What the text of each T177 entry has to mention.
const PATHS_TEXT = [
  ["floyd-warshall", /ordem dos laços/i],
  ["floyd-warshall", /diagonal/i],
  ["floyd-warshall", /ciclo negativo/i],
  ["floyd-warshall", /uma (só )?(origem|fonte)/i],
  ["floyd-warshall", /dijkstra/i],
  ["floyd-warshall", /bellman-ford/i],
  ["min-mean-cycle", /peso total/i],
  ["min-mean-cycle", /(quantidade|número) de arestas/i],
  ["min-mean-cycle", /O\(n · m\)/],
  ["min-mean-cycle", /memória/i],
  ["min-mean-cycle", /desconex/i],
  ["min-mean-cycle", /bellman-ford/i],
  ["functional-graph", /grau de saída 1/i],
  ["functional-graph", /laço/i],
  ["functional-graph", /tamanho 1\b/i],
  ["functional-graph", /O\(log n\)/],
  ["functional-graph", /salto/i],
  ["complement-components", /não visitados/i],
  ["complement-components", /amortiz/i],
  ["complement-components", /sem arestas/i],
  ["complement-components", /completo/i],
  ["complement-components", /simples/i],
  ["complement-components", /não dirigid/i],
  ["triangles", /orient/i],
  ["triangles", /grau (menor|maior)|(menor|maior) grau/i],
  ["triangles", /uma (única )?vez/i],
  ["triangles", /long long/],
] as const;

// The signatures each T178 template defines and what its example has to call.
const FLOWS = [
  [
    "push-relabel",
    [
      /\bstruct\s+PushRelabel\b/g,
      /\bPushRelabel\s*\(\s*int\s+n_?\s*\)/g,
      /\bint\s+addEdge\s*\(\s*int\s+u\s*,\s*int\s+v\s*,\s*T\s+cap\s*\)/g,
      /\bT\s+flow\s*\(\s*int\s+s\s*,\s*int\s+t\s*\)/g,
      /\bT\s+flowOn\s*\(\s*int\s+id\s*\)\s*const\b/g,
      /\bvector<char>\s+minCut\s*\(\s*\)/g,
    ],
    [/\bPushRelabel\b/, /\.addEdge\s*\(/, /\.flow\s*\(/, /\.flowOn\s*\(/, /\.minCut\s*\(/],
  ],
  [
    "edmonds-karp",
    [
      /\bstruct\s+EdmondsKarp\b/g,
      /\bEdmondsKarp\s*\(\s*int\s+n_?\s*\)/g,
      /\bint\s+addEdge\s*\(\s*int\s+u\s*,\s*int\s+v\s*,\s*T\s+cap\s*\)/g,
      /\bT\s+flow\s*\(\s*int\s+s\s*,\s*int\s+t\s*,\s*T\s+limit\s*=\s*numeric_limits<T>::max\(\)\s*\)/g,
      /\bT\s+flowOn\s*\(\s*int\s+id\s*\)\s*const\b/g,
      /\bvector<char>\s+minCut\s*\(\s*\)/g,
    ],
    [/\bEdmondsKarp\b/, /\.addEdge\s*\(/, /\.flow\s*\(/, /\.flowOn\s*\(/, /\.minCut\s*\(/],
  ],
  [
    "bounded-flow",
    [
      /\bstruct\s+Dinic\b/g,
      /\bstruct\s+BoundedFlow\b/g,
      /\bBoundedFlow\s*\(\s*int\s+n_?\s*\)/g,
      /\bint\s+addEdge\s*\(\s*int\s+u\s*,\s*int\s+v\s*,\s*T\s+lo\s*,\s*T\s+hi\s*\)/g,
      /\bbool\s+feasible\s*\(\s*\)/g,
      /\bT\s+flow\s*\(\s*int\s+s\s*,\s*int\s+t\s*\)/g,
    ],
    [/\bBoundedFlow\b/, /\.addEdge\s*\(/, /\.feasible\s*\(/, /\.flow\s*\(/, /\.flowOn\s*\(/],
  ],
  [
    "global-min-cut",
    [/\bpair<long long,\s*vector<int>>\s+globalMinCut\s*\(\s*vector<vector<long long>>\s+w\s*\)/g],
    [/\bglobalMinCut\s*\(/],
  ],
  [
    "gomory-hu",
    [
      /\bstruct\s+Dinic\b/g,
      /\bvector<pair<int,\s*long long>>\s+gomoryHu\s*\(\s*int\s+n\s*,\s*const\s+vector<tuple<int,\s*int,\s*long long>>\s*&\s*edges\s*\)/g,
    ],
    [/\bgomoryHu\s*\(/],
  ],
] as const;

// What the text of each T178 entry has to mention.
const FLOWS_TEXT = [
  ["push-relabel", /derrub/i],
  ["push-relabel", /excesso/i],
  ["push-relabel", /volt\S* (à|para a) (origem|fonte)/i],
  ["push-relabel", /dinic/i],
  ["edmonds-karp", /simples/i],
  ["edmonds-karp", /lembrar/i],
  ["edmonds-karp", /BFS/],
  ["edmonds-karp", /aumento/i],
  ["edmonds-karp", /grafos? grandes?/i],
  ["edmonds-karp", /dinic/i],
  ["bounded-flow", /(fonte|origem) e (um )?sorvedouro extras/i],
  ["bounded-flow", /t → s/],
  ["bounded-flow", /limite inferior/i],
  ["bounded-flow", /dinic/i],
  ["global-min-cut", /`?s`? nem `?t`?/],
  ["global-min-cut", /desconex/i],
  ["global-min-cut", /\b0\b/],
  ["global-min-cut", /n (≥|>=) 2/],
  ["global-min-cut", /dinic/i],
  ["gomory-hu", /não dirigid/i],
  ["gomory-hu", /todos os pares/i],
  ["gomory-hu", /não (o|os) cortes?/i],
  ["gomory-hu", /um par/i],
  ["gomory-hu", /dinic/i],
] as const;

// The signatures each T179 template defines and what its example has to call.
const MATCHING = [
  [
    "kuhn",
    [
      /\bpair<int,\s*vector<int>>\s+kuhn\s*\(\s*const\s+vector<vector<int>>\s*&\s*g\s*,\s*int\s+m\s*\)/g,
    ],
    [/\bkuhn\s*\(/],
  ],
  [
    "general-matching",
    [/\bvector<int>\s+generalMatching\s*\(\s*const\s+vector<vector<int>>\s*&\s*g\s*\)/g],
    [/\bgeneralMatching\s*\(/],
  ],
  [
    "tutte-matching",
    [
      /\bint\s+tutteMatchingSize\s*\(\s*int\s+n\s*,\s*const\s+vector<pair<int,\s*int>>\s*&\s*edges\s*\)/g,
    ],
    [/\btutteMatchingSize\s*\(/],
  ],
  [
    "edge-coloring",
    [
      /\bvector<int>\s+edgeColoring\s*\(\s*int\s+n\s*,\s*const\s+vector<pair<int,\s*int>>\s*&\s*edges\s*\)/g,
    ],
    [/\bedgeColoring\s*\(/],
  ],
] as const;

// What the text of each T179 entry has to mention.
const MATCHING_TEXT = [
  ["kuhn", /mais curto/i],
  ["kuhn", /guloso/i],
  ["kuhn", /(1e4|10⁴|10\^4|10 ?000)/],
  ["kuhn", /hopcroft-karp/i],
  ["general-matching", /ciclos? ímpar/i],
  ["general-matching", /contra(i|ç|ir)/i],
  ["general-matching", /bipartido/i],
  ["general-matching", /laços?[^.]*ignorad/i],
  ["tutte-matching", /Monte Carlo/i],
  ["tutte-matching", /para menos/i],
  ["tutte-matching", /n ?\/ ?p/],
  ["tutte-matching", /(só|apenas) o tamanho/i],
  ["tutte-matching", /general-matching/i],
  ["edge-coloring", /Vizing/],
  ["edge-coloring", /Δ ?\+ ?1/],
  ["edge-coloring", /não garante o mínimo/i],
  ["edge-coloring", /bipartido[^.]*Δ cores/i],
] as const;

// The signatures each T180 template defines and what its example has to call.
const ORDERS = [
  [
    "directed-mst",
    [
      /\boptional<pair<long long,\s*vector<int>>>\s+directedMst\s*\(\s*int\s+n\s*,\s*int\s+r\s*,\s*const\s+vector<tuple<int,\s*int,\s*long long>>\s*&\s*edges\s*\)/g,
    ],
    [/\bdirectedMst\s*\(/],
  ],
  [
    "dominator-tree",
    [
      /\bvector<int>\s+dominatorTree\s*\(\s*const\s+vector<vector<int>>\s*&\s*g\s*,\s*int\s+s\s*\)/g,
    ],
    [/\bdominatorTree\s*\(/],
  ],
  [
    "st-numbering",
    [
      /\bvector<int>\s+stNumbering\s*\(\s*const\s+vector<vector<int>>\s*&\s*g\s*,\s*int\s+s\s*,\s*int\s+t\s*\)/g,
    ],
    [/\bstNumbering\s*\(/],
  ],
  [
    "havel-hakimi",
    [
      /\boptional<vector<pair<int,\s*int>>>\s+havelHakimi\s*\(\s*const\s+vector<int>\s*&\s*deg\s*\)/g,
    ],
    [/\bhavelHakimi\s*\(/],
  ],
] as const;

// What the text of each T180 entry has to mention.
const ORDERS_TEXT = [
  ["directed-mst", /contra(i|ç|ir)[^.]*ciclo|ciclos?[^.]*contra(i|ç|ir)/i],
  ["directed-mst", /desfa(z|ç)/i],
  ["directed-mst", /negativo/i],
  ["directed-mst", /kruskal/i],
  ["dominator-tree", /domina /i],
  ["dominator-tree", /todo caminho/i],
  ["dominator-tree", /inalcançáve/i],
  ["dominator-tree", /block-cut-tree/i],
  ["st-numbering", /biconexo/i],
  ["st-numbering", /aresta s ?[–-] ?t/i],
  ["st-numbering", /acíclic/i],
  ["st-numbering", /(uma|única) (só )?fonte/i],
  ["st-numbering", /sorvedouro/i],
  ["st-numbering", /n ?= ?2/],
  ["havel-hakimi", /soma ímpar/i],
  ["havel-hakimi", /n ?[−-] ?1/],
  ["havel-hakimi", /não é único/i],
  ["havel-hakimi", /Erd[őo]s.{1,3}Gallai/i],
] as const;

// The signatures each T181 template defines and what its example has to call.
const DYNAMIC = [
  [
    "maximal-cliques",
    "algorithm",
    [
      /\btemplate\s*<size_t\s+N,\s*class\s+F>\s*void\s+maximalCliques\s*\(\s*const\s+vector<bitset<N>>\s*&\s*g\s*,\s*F\s+f\s*\)/g,
    ],
    [/\bmaximalCliques\s*\(/],
  ],
  [
    "maximum-clique",
    "algorithm",
    [
      /\bvector<int>\s+maximumClique\s*\(\s*const\s+vector<bitset<N>>\s*&\s*g\s*\)/g,
      /\bvector<int>\s+maximumIndependentSet\s*\(\s*const\s+vector<bitset<N>>\s*&\s*g\s*\)/g,
    ],
    [/\bmaximumClique\s*\(/, /\bmaximumIndependentSet\s*\(/],
  ],
  [
    "binary-lifting",
    "algorithm",
    [
      /\bstruct\s+BinaryLifting\b/g,
      /\bBinaryLifting\s*\(\s*const\s+vector<int>\s*&\s*par\s*\)/g,
      /\bint\s+kth\s*\(\s*int\s+v\s*,\s*int\s+k\s*\)\s*const/g,
      /\bint\s+lca\s*\(\s*int\s+u\s*,\s*int\s+v\s*\)\s*const/g,
      /\bint\s+firstTrue\s*\(\s*int\s+v\s*,\s*P\s+pred\s*\)\s*const/g,
    ],
    [/\bBinaryLifting\b/, /\.kth\s*\(/, /\.lca\s*\(/, /\.firstTrue\s*\(/],
  ],
  [
    "link-cut-tree",
    "structure",
    [
      /\btemplate\s*<class\s+T,\s*T\s*\(\*op\)\(T,\s*T\),\s*T\s*\(\*e\)\(\)>\s*struct\s+LinkCutTree\b/g,
      /\bbool\s+link\s*\(\s*int\s+u\s*,\s*int\s+v\s*\)/g,
      /\bbool\s+cut\s*\(\s*int\s+u\s*,\s*int\s+v\s*\)/g,
      /\bbool\s+connected\s*\(\s*int\s+u\s*,\s*int\s+v\s*\)/g,
      /\bvoid\s+set\s*\(\s*int\s+u\s*,\s*const\s+T\s*&\s*x\s*\)/g,
      /\bT\s+query\s*\(\s*int\s+u\s*,\s*int\s+v\s*\)/g,
    ],
    [/\bLinkCutTree</, /\.link\s*\(/, /\.cut\s*\(/, /\.connected\s*\(/, /\.query\s*\(/],
  ],
  [
    "tree-distance-histogram",
    "algorithm",
    [
      /\bvector<long long>\s+distanceHistogram\s*\(\s*const\s+vector<vector<int>>\s*&\s*g\s*\)/g,
      /\bstruct\s+CentroidTree\b/g,
      /\bvoid\s+fft\s*\(/g,
    ],
    [/\bdistanceHistogram\s*\(/],
  ],
] as const;

// What the text of each T181 entry has to mention.
const DYNAMIC_TEXT = [
  ["maximal-cliques", /maximal não é (a )?máxima/i],
  ["maximal-cliques", /explod/i],
  ["maximal-cliques", /maximum-clique/],
  ["maximum-clique", /150/],
  ["maximum-clique", /dens[oa]/i],
  ["maximum-clique", /bipartido/i],
  ["maximum-clique", /hopcroft-karp/],
  ["binary-lifting", /floresta/i],
  ["binary-lifting", /qualquer ordem/i],
  ["binary-lifting", /O\(n log n\)/],
  ["binary-lifting", /`lca`/],
  ["binary-lifting", /`hld`/],
  ["link-cut-tree", /amortiza/i],
  ["link-cut-tree", /invertid/i],
  ["link-cut-tree", /subárvore/i],
  ["link-cut-tree", /não muda/i],
  ["link-cut-tree", /`hld`/],
  ["tree-distance-histogram", /centroide/i],
  ["tree-distance-histogram", /convolu/i],
  ["tree-distance-histogram", /mesma subárvore/i],
  ["tree-distance-histogram", /precisão/i],
  ["tree-distance-histogram", /2e5/],
  ["tree-distance-histogram", /(uma|única) (só |única )?distância/i],
] as const;

// The signatures each T182 template defines and what its example has to call.
const TREES = [
  [
    "tree-diameter",
    "algorithm",
    [
      /\bpair<long long,\s*vector<int>>\s+treeDiameter\s*\(\s*const\s+vector<vector<pair<int,\s*long long>>>\s*&\s*g\s*\)/g,
    ],
    [/\btreeDiameter\s*\(/],
  ],
  [
    "tree-matching",
    "algorithm",
    [/\bvector<int>\s+treeMatching\s*\(\s*const\s+vector<vector<int>>\s*&\s*g\s*\)/g],
    [/\btreeMatching\s*\(/],
  ],
  [
    "reroot-dp",
    "algorithm",
    [
      /\btemplate\s*<class\s+T,\s*class\s+Merge,\s*class\s+AddVertex,\s*class\s+AddEdge>\s*vector<T>\s+reroot\s*\(\s*const\s+vector<vector<int>>\s*&\s*g\s*,\s*Merge\s+merge\s*,\s*const\s+T\s*&\s*e\s*,\s*AddVertex\s+addVertex\s*,\s*AddEdge\s+addEdge\s*\)/g,
    ],
    [/\breroot</],
  ],
  [
    "kruskal-tree",
    "algorithm",
    [
      /\bstruct\s+KruskalTree\b/g,
      /\bKruskalTree\s*\(\s*int\s+n\s*,\s*const\s+vector<tuple<int,\s*int,\s*long long>>\s*&\s*edges\s*\)/g,
      /\bvector<int>\s+par\s*,\s*leaves\s*;/g,
      /\bvector<array<int,\s*2>>\s+child\s*;/g,
      /\bvector<long long>\s+weight\s*;/g,
      /\blong long\s+total\b/g,
    ],
    [/\bKruskalTree\b/, /\.weight\b/, /\.leaves\b/, /\.total\b/],
  ],
  [
    "tree-isomorphism",
    "algorithm",
    [
      /\bstruct\s+TreeIsomorphism\b/g,
      /\bvector<int>\s+classify\s*\(\s*const\s+vector<vector<int>>\s*&\s*g\s*,\s*int\s+root\s*\)/g,
      /\bbool\s+isomorphic\s*\(\s*const\s+vector<vector<int>>\s*&\s*g\s*,\s*const\s+vector<vector<int>>\s*&\s*h\s*\)/g,
    ],
    [/\bTreeIsomorphism\b/, /\.classify\s*\(/, /\.isomorphic\s*\(/],
  ],
] as const;

// What the text of each T182 entry has to mention.
const TREES_TEXT = [
  ["tree-diameter", /duas buscas/i],
  ["tree-diameter", /negativ/i],
  ["tree-diameter", /\bDP\b/],
  ["tree-diameter", /(um|único|só) vértice/i],
  ["tree-matching", /gulos/i],
  ["tree-matching", /folhas/i],
  ["tree-matching", /ótimo/i],
  ["tree-matching", /peso/i],
  ["tree-matching", /\bDP\b/],
  ["tree-matching", /general-matching/],
  ["reroot-dp", /prefixo/i],
  ["reroot-dp", /sufixo/i],
  ["reroot-dp", /inversa/i],
  ["reroot-dp", /associativ/i],
  ["reroot-dp", /soma/i],
  ["reroot-dp", /máxim[oa]/i],
  ["reroot-dp", /distâncias/i],
  ["kruskal-tree", /\bLCA\b/i],
  ["kruskal-tree", /limiar/i],
  ["kruskal-tree", /floresta/i],
  ["kruskal-tree", /até `?x`?/i],
  ["tree-isomorphism", /sem hash/i],
  ["tree-isomorphism", /sem raiz/i],
  ["tree-isomorphism", /centros/i],
  ["tree-isomorphism", /dois/i],
  ["tree-isomorphism", /recursão/i],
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

  it("graphs hold the forty-five entries in page order", () => {
    const ids = libraryEntries.filter((e) => e.group === "graphs").map((e) => e.id);

    expect(ids).toEqual(
      [
        ...CORE,
        ...EXTRA,
        ...MORE,
        ...PATHS,
        ...FLOWS,
        ...MATCHING,
        ...ORDERS,
        ...DYNAMIC,
        ...TREES,
      ].map(([id]) => id),
    );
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

  it.each(PATHS)("T177 AC-1 entry %s defines its template", (id, signatures, calls) => {
    expect(find(id)).toMatchObject({
      group: "graphs",
      origin: "popis",
      archetype: "algorithm",
      stress: `graphs/${id}.cpp`,
    });
    for (const signature of signatures) {
      expect(codeOf(id).match(signature)).toHaveLength(1);
    }
    expect(find(id)!.code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
    for (const call of calls) {
      expect(find(id)!.example.code).toMatch(call);
    }
  });

  it.each(PATHS)("T177 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = find(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(PATHS_TEXT)("T177 AC-2 entry %s text covers %s", (id, topic) => {
    const complexity = find(id)?.complexity;

    expect([textOf(id), complexity?.time, complexity?.memory].join("\n")).toMatch(topic);
  });

  it.each(FLOWS)("T178 AC-1 entry %s defines its template", (id, signatures, calls) => {
    expect(find(id)).toMatchObject({
      group: "graphs",
      origin: "popis",
      archetype: "algorithm",
      stress: `graphs/${id}.cpp`,
    });
    for (const signature of signatures) {
      expect(codeOf(id).match(signature)).toHaveLength(1);
    }
    expect(find(id)!.code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
    for (const call of calls) {
      expect(find(id)!.example.code).toMatch(call);
    }
  });

  it.each(FLOWS)("T178 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = find(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(FLOWS_TEXT)("T178 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it.each(MATCHING)("T179 AC-1 entry %s defines its template", (id, signatures, calls) => {
    expect(find(id)).toMatchObject({
      group: "graphs",
      origin: "popis",
      archetype: "algorithm",
      stress: `graphs/${id}.cpp`,
    });
    for (const signature of signatures) {
      expect(codeOf(id).match(signature)).toHaveLength(1);
    }
    expect(find(id)!.code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
    for (const call of calls) {
      expect(find(id)!.example.code).toMatch(call);
    }
  });

  it.each(MATCHING)("T179 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = find(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(MATCHING_TEXT)("T179 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it.each(ORDERS)("T180 AC-1 entry %s defines its template", (id, signatures, calls) => {
    expect(find(id)).toMatchObject({
      group: "graphs",
      origin: "popis",
      archetype: "algorithm",
      stress: `graphs/${id}.cpp`,
    });
    for (const signature of signatures) {
      expect(codeOf(id).match(signature)).toHaveLength(1);
    }
    expect(find(id)!.code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
    for (const call of calls) {
      expect(find(id)!.example.code).toMatch(call);
    }
  });

  it.each(ORDERS)("T180 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = find(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(ORDERS_TEXT)("T180 AC-2 entry %s text covers %s", (id, topic) => {
    expect(textOf(id)).toMatch(topic);
  });

  it.each(DYNAMIC)(
    "T181 AC-1 entry %s defines its template",
    (id, archetype, signatures, calls) => {
      expect(find(id)).toMatchObject({
        group: "graphs",
        origin: "popis",
        archetype,
        stress: `graphs/${id}.cpp`,
      });
      for (const signature of signatures) {
        expect(codeOf(id).match(signature)).toHaveLength(1);
      }
      expect(find(id)!.code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
      for (const call of calls) {
        expect(find(id)!.example.code).toMatch(call);
      }
    },
  );

  it.each(DYNAMIC)("T181 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = find(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(DYNAMIC_TEXT)("T181 AC-2 entry %s text covers %s", (id, topic) => {
    const complexity = find(id)?.complexity;

    expect([textOf(id), complexity?.time, complexity?.memory].join("\n")).toMatch(topic);
  });

  it.each(TREES)("T182 AC-1 entry %s defines its template", (id, archetype, signatures, calls) => {
    expect(find(id)).toMatchObject({
      group: "graphs",
      origin: "popis",
      archetype,
      stress: `graphs/${id}.cpp`,
    });
    for (const signature of signatures) {
      expect(codeOf(id).match(signature)).toHaveLength(1);
    }
    expect(find(id)!.code.match(/SPDX-License-Identifier/g)).toHaveLength(1);
    for (const call of calls) {
      expect(find(id)!.example.code).toMatch(call);
    }
  });

  it.each(TREES)("T182 AC-2 entry %s has a visual that fits 390 px", (id) => {
    const visuals = find(id)?.visuals ?? [];

    expect(visuals.length).toBeGreaterThan(0);
    for (const block of visuals) {
      if (block.kind === "diagram") {
        expect(layoutDiagram(block.diagram).width).toBeLessThanOrEqual(390);
      }
    }
  });

  it.each(TREES_TEXT)("T182 AC-2 entry %s text covers %s", (id, topic) => {
    const complexity = find(id)?.complexity;

    expect([textOf(id), complexity?.time, complexity?.memory].join("\n")).toMatch(topic);
  });
});
