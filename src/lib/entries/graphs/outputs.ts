// Recorded by `npm run lib:oracle` (ADR-T146-1). Do not edit by hand.
export const outputs = {
  dijkstra:
    "0: 0, caminho 0\n1: 3, caminho 0 2 1\n2: 1, caminho 0 2\n3: 8, caminho 0 2 1 3\n4: inalcançável\n",
  bfs01: "dist[0] = 0\ndist[1] = 0\ndist[2] = 0\ndist[3] = 1\ncaminho até 3: 0 2 3\n",
  "topo-sort": "menor ordem: 2 4 0 1 3\ncom ciclo, saíram 3 de 5\n",
  scc: "componentes: 2\n0 1 2 \n3 4 \nDAG: 0 -> 1\n",
  dinic:
    "fluxo máximo: 5\n0->1: 3/3\n0->2: 2/2\n1->2: 1/5\n1->3: 2/2\n2->3: 3/3\nlado da fonte no corte mínimo: 0\n",
  lca: "lca(3, 6) = 1\nlca(3, 5) = 0\ndist(6, 5) = 5\n1 é ancestral de 6: sim\n",
};
export const checks = {
  dijkstra: {
    source: "a731690d9a139e73a9d5b565c8f517d3b756333c19e78a83083641984eb97039",
    stress: "passed",
  },
  bfs01: {
    source: "4a1b2823fab80438f8cf3c8a0fa05266321a08ceeed03098311149f40e961306",
    stress: "passed",
  },
  "topo-sort": {
    source: "f37634249e2d75cc593da8e307d8afa50292a6a4f8f58926bf4b33dba18132e3",
    stress: "passed",
  },
  scc: {
    source: "56d344a892a645cd22cff1b0e724547fa8f11dd27f121b6821a7a0ea63d57498",
    stress: "passed",
  },
  dinic: {
    source: "5b92f0b8c42c15e000e3e42c3ce2a2518981b41dd4f2ebd57638d33cbdd929d0",
    stress: "passed",
  },
  lca: {
    source: "7c3559bdba2a4eabcc66b5f3fe51f150e4e360f6caa927cfb1ddfc7a7845fee0",
    stress: "passed",
  },
} as const;
