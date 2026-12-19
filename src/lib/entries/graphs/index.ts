import type { LibraryDraft } from "../../model";
import { bfs01 } from "./bfs01";
import { dijkstra } from "./dijkstra";
import { dinic } from "./dinic";
import { lca } from "./lca";
import { scc } from "./scc";
import { topoSort } from "./topo-sort";

export const entries: readonly LibraryDraft[] = [dijkstra, bfs01, topoSort, scc, dinic, lca];
