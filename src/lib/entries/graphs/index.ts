import type { LibraryDraft } from "../../model";
import { bellmanFord } from "./bellman-ford";
import { bfs01 } from "./bfs01";
import { blockCutTree } from "./block-cut-tree";
import { bridges } from "./bridges";
import { centroidDecomposition } from "./centroid-decomposition";
import { dijkstra } from "./dijkstra";
import { dinic } from "./dinic";
import { eulerianWalk } from "./eulerian-walk";
import { hld } from "./hld";
import { hopcroftKarp } from "./hopcroft-karp";
import { hungarian } from "./hungarian";
import { lca } from "./lca";
import { minCostFlow } from "./min-cost-flow";
import { scc } from "./scc";
import { topoSort } from "./topo-sort";
import { twoSat } from "./two-sat";
import { virtualTree } from "./virtual-tree";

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
];
