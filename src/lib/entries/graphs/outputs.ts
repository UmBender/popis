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
  hld: "lca(3, 2) = 0\ncaminho 4 -> 2: 4 1 0 2\narestas de 4 a 2: 3\n",
  "centroid-decomposition":
    "0: pai 1, nível 2\n1: pai 2, nível 1\n2: pai -1, nível 0\n3: pai 2, nível 1\n4: pai 3, nível 2\n",
  bridges: "ponte: 2-3\nponte: 4-5\ncomponentes: 3\n",
  "two-sat": "x0 = 0\nx1 = 1\nx2 = 0\ninsatisfazível\n",
  "hopcroft-karp": "emparelhamento: 2\nL0 - R1\nL1 - R0\ncobertura: L0 R0\n",
  "min-cost-flow": "fluxo 3, custo 7\nsaem da fonte: 2 e 1\n",
  "bellman-ford":
    "0: 0, pai -1\n1: 2, pai 2\n2: 5, pai 0\n3: ciclo negativo\n4: ciclo negativo\n5: inalcançável\n",
  "eulerian-walk":
    "vértices: 0 1 2 3 4 2 0\ndirigido, a partir de 3: 6 arestas\ncom uma ponta solta: 0 arestas\n",
  "block-cut-tree":
    "bloco 0: 3 4 5\nbloco 1: 2 3\nbloco 2: 0 1 2\nbloco 3: 6\narticulações: 2 3\nnós da árvore: 6\n",
  hungarian: "mínimo 5, colunas 1 0 2\nmáximo 11\n",
  "virtual-tree":
    "1 é a raiz\n2 pende de 1, aresta de 1\n3 pende de 1, aresta de 1\n4 pende de 3, aresta de 1\n5 pende de 3, aresta de 1\n",
  "floyd-warshall": "dist(0, 1) = -1, caminho 0 2 1\n0 até 3: sem mínimo\n1 até 0: inalcançável\n",
  "min-mean-cycle": "menor média: 5/3\nsem ciclo: sim\n",
  "functional-graph":
    "ciclos: 2\n1 2 3 \n5 \n0: cauda 1, entra em 1\nf^2(4) = 1\nf^(10^18)(0) = 1\n",
  "complement-components": "componentes no complementar: 2\n0 1 \n2 3 4 \n",
  triangles: "triângulos: 2\n0 1 2\n0 2 3\n",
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
  hld: {
    source: "6cf158ae2328e41b8b8ca19be0b60fbdbd2465328b441586527f9c4303a41ed5",
    stress: "passed",
  },
  "centroid-decomposition": {
    source: "20588854e95db488281550514485c9867c339c9b70b93e3da2fefcf5600a309e",
    stress: "passed",
  },
  bridges: {
    source: "8ac3d18a64141bebae095c8448f7f2a9ec784b3caae8511a7a6a4a0e07318050",
    stress: "passed",
  },
  "two-sat": {
    source: "9ffafd49dd519027f5c1aa8dda7e80f87a18ffe0c8dd7d64c5c4e40c20369550",
    stress: "passed",
  },
  "hopcroft-karp": {
    source: "52dc3103b6ae49dfc5a2302e8faf12e3e41f3616a4206bfeb87f87c8e8130d71",
    stress: "passed",
  },
  "min-cost-flow": {
    source: "5a52da25d1a4a7e5010bc538a7e7f32c03c69f4c943751d45b6e957e9e7cd709",
    stress: "passed",
  },
  "bellman-ford": {
    source: "69c42b55208ad0ca6c96195291debded9bac66843c60a72f217c94c546c9a656",
    stress: "passed",
  },
  "eulerian-walk": {
    source: "18959297aa57a9c87820fb09db11aa8b9533e1c32b5503c249baa4c2e23190c5",
    stress: "passed",
  },
  "block-cut-tree": {
    source: "b0a9de4c8f8999eabfa647c2ab78a407269eaf14a7745ca6b6f09bb7dd7415a1",
    stress: "passed",
  },
  hungarian: {
    source: "5d6c20f1740eddc6ca78e7122945c13bf7eed9396fc6eaed3e439c68536c9324",
    stress: "passed",
  },
  "virtual-tree": {
    source: "12df36f4cb62a92e1d56d7c641964c9693a12c02dfbb63180745729f4f04677d",
    stress: "passed",
  },
  "floyd-warshall": {
    source: "fb15ffb99e5786e91264f9b63148fa0d3f5a434edd90a439f1ddb00fbab09162",
    stress: "passed",
  },
  "min-mean-cycle": {
    source: "1142a2352f5fee4999231ed92d97a3e5d8b2ce20badb9b9bcf38b2f2c08ed53a",
    stress: "passed",
  },
  "functional-graph": {
    source: "4fc6d27ffd052afb6ccfd0b83b4f88745dc1f49aba609e98e0e9a92ffc0ccad5",
    stress: "passed",
  },
  "complement-components": {
    source: "1a20624ffbc848d025f0ae7759142b38ea4df4a0493566094189a885ccf8406f",
    stress: "passed",
  },
  triangles: {
    source: "5e066ccd8bd093673fdc74d14cbfb5a5844ddaadd2fe25652fb3b97b0026b658",
    stress: "passed",
  },
} as const;
