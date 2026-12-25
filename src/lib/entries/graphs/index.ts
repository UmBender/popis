import type { LibraryDraft } from "../../model";
import { bellmanFord } from "./bellman-ford";
import { bfs01 } from "./bfs01";
import { blockCutTree } from "./block-cut-tree";
import { bridges } from "./bridges";
import { centroidDecomposition } from "./centroid-decomposition";
import { complementComponents } from "./complement-components";
import { dijkstra } from "./dijkstra";
import { dinic } from "./dinic";
import { eulerianWalk } from "./eulerian-walk";
import { floydWarshall } from "./floyd-warshall";
import { functionalGraph } from "./functional-graph";
import { hld } from "./hld";
import { hopcroftKarp } from "./hopcroft-karp";
import { hungarian } from "./hungarian";
import { lca } from "./lca";
import { minCostFlow } from "./min-cost-flow";
import { minMeanCycle } from "./min-mean-cycle";
import { scc } from "./scc";
import { topoSort } from "./topo-sort";
import { triangles } from "./triangles";
import { twoSat } from "./two-sat";
import { virtualTree } from "./virtual-tree";
import { pushRelabel } from "./push-relabel";
import { edmondsKarp } from "./edmonds-karp";
import { boundedFlow } from "./bounded-flow";
import { globalMinCut } from "./global-min-cut";
import { gomoryHu } from "./gomory-hu";
import { kuhn } from "./kuhn";
import { generalMatching } from "./general-matching";
import { tutteMatching } from "./tutte-matching";
import { edgeColoring } from "./edge-coloring";
import { directedMst } from "./directed-mst";
import { dominatorTree } from "./dominator-tree";
import { stNumbering } from "./st-numbering";
import { havelHakimi } from "./havel-hakimi";
import { maximalCliques } from "./maximal-cliques";
import { maximumClique } from "./maximum-clique";
import { binaryLifting } from "./binary-lifting";
import { linkCutTree } from "./link-cut-tree";
import { treeDistanceHistogram } from "./tree-distance-histogram";
import { treeDiameter } from "./tree-diameter";
import { treeMatching } from "./tree-matching";
import { rerootDp } from "./reroot-dp";
import { kruskalTree } from "./kruskal-tree";
import { treeIsomorphism } from "./tree-isomorphism";

export const entries: readonly LibraryDraft[] = [
  dijkstra,
  bfs01,
  topoSort,
  scc,
  dinic,
  lca,
  hld,
  centroidDecomposition,
  bridges,
  twoSat,
  hopcroftKarp,
  minCostFlow,
  bellmanFord,
  eulerianWalk,
  blockCutTree,
  hungarian,
  virtualTree,
  floydWarshall,
  minMeanCycle,
  functionalGraph,
  complementComponents,
  triangles,
  pushRelabel,
  edmondsKarp,
  boundedFlow,
  globalMinCut,
  gomoryHu,
  kuhn,
  generalMatching,
  tutteMatching,
  edgeColoring,
  directedMst,
  dominatorTree,
  stNumbering,
  havelHakimi,
  maximalCliques,
  maximumClique,
  binaryLifting,
  linkCutTree,
  treeDistanceHistogram,
  treeDiameter,
  treeMatching,
  rerootDp,
  kruskalTree,
  treeIsomorphism,
];
