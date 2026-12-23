import type { LibraryDraft } from "../../model";
import { bfs01 } from "./bfs01";
import { bridges } from "./bridges";
import { centroidDecomposition } from "./centroid-decomposition";
import { dijkstra } from "./dijkstra";
import { dinic } from "./dinic";
import { hld } from "./hld";
import { hopcroftKarp } from "./hopcroft-karp";
import { lca } from "./lca";
import { minCostFlow } from "./min-cost-flow";
import { scc } from "./scc";
import { topoSort } from "./topo-sort";
import { twoSat } from "./two-sat";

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
];
