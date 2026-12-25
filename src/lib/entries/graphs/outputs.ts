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
  "push-relabel":
    "fluxo máximo: 5\n0->1: 3/3\n0->2: 2/2\n1->2: 1/5\n1->3: 2/2\n2->3: 3/3\nlado da fonte no corte mínimo: 0\n",
  "edmonds-karp":
    "fluxo máximo: 5\n0->1: 3/3\n0->2: 2/2\n1->2: 1/5\n1->3: 2/2\n2->3: 3/3\nlado da fonte no corte mínimo: 0\n",
  "bounded-flow":
    "circulação viável: não\nfluxo máximo: 5\n0->1: 3 em [1, 3]\n0->2: 2 em [0, 2]\n1->2: 1 em [1, 2]\n1->3: 2 em [0, 2]\n2->3: 3 em [1, 3]\n",
  "global-min-cut": "corte mínimo: 3\num lado: 3 4\n",
  "gomory-hu": "1 - 0 (corte 9)\n2 - 1 (corte 11)\n3 - 2 (corte 3)\n4 - 3 (corte 7)\n",
  kuhn: "emparelhamento: 3\nL1 - R0\nL0 - R1\nL2 - R2\n",
  "general-matching": "0 - 1\n2 - 3\n4 - 5\n",
  "tutte-matching": "triângulo: 1\ntriângulo com caudas: 3\n",
  "edge-coloring": "0 - 1: cor 1\n1 - 2: cor 0\n2 - 0: cor 2\n0 - 3: cor 0\n",
  "directed-mst": "custo: 14\npais: -1 0 1 1\nraiz 3 sem a aresta 3-0: não existe\n",
  "dominator-tree": "idom: 0 0 1 1 1 4 -1\nobrigatórios até o 5: 4 1\n",
  "st-numbering": "ordem de 0 a 2: 0 4 3 1 2\nestrela: não existe\n",
  "havel-hakimi": "arestas: 0-3 0-2 0-1 4-3 2-1\n3 3 1 1: não é gráfica\n",
  "maximal-cliques": "clique: 2 0 1\nclique: 2 3\nclique: 4 3\n",
  "maximum-clique": "clique máxima: 0 1 2 3\nindependente máximo: 2 vértices\n",
  "binary-lifting":
    "2º ancestral de 5: 1\nlca(5, 4) = 1\nprimeiro ancestral de 5 com peso >= 25: 1\n",
  "link-cut-tree": "cbd dbc\n0 e 2 ligados: não\nabdc\n",
  "tree-distance-histogram":
    "distância 1: 5 pares\ndistância 2: 6 pares\ndistância 3: 4 pares\ndistância 4: 0 pares\ndistância 5: 0 pares\n",
  "tree-diameter": "comprimento 10\ncaminho 0 1 3 4\n",
  "tree-matching": "0 livre\n1 com 2\n3 com 4\n5 com 6\n",
  "reroot-dp":
    "vértice 0: soma 11\nvértice 1: soma 7\nvértice 2: soma 11\nvértice 3: soma 7\nvértice 4: soma 11\nvértice 5: soma 11\n",
  "kruskal-tree":
    "árvore geradora mínima: 13\nnó 5: filhos 1 2, peso 1, folhas 2\nnó 6: filhos 3 4, peso 2, folhas 2\nnó 7: filhos 0 5, peso 3, folhas 3\nnó 8: filhos 7 6, peso 7, folhas 5\nde 0 com peso até 3: 3 vértices\n",
  "tree-isomorphism": "folhas na mesma classe: sim\ng e h: isomorfas\ng e caminho: diferentes\n",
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
    source: "b7a5a435a935c5d49d546d5d990de45f883b9634f99b2526a0deab27888ad6ca",
    stress: "passed",
  },
  "min-mean-cycle": {
    source: "f145c15d4ad0525ba146c7753ccd29b858ac8bab3a114b052670b069af2ff0fc",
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
  "push-relabel": {
    source: "149f4012a9465cbf6414732fdad2adfdaa5915841e69a3af1615aab5ba873d93",
    stress: "passed",
  },
  "edmonds-karp": {
    source: "26e25e8b4050dfb72ffbe4bc5a199dd45d1f190318d7c5e6066aad5b45e0b628",
    stress: "passed",
  },
  "bounded-flow": {
    source: "c5340054da4c354650bd412e87c2c917abfab326a7d5ec2eeba5d215bd73c792",
    stress: "passed",
  },
  "global-min-cut": {
    source: "272e1534222ef4dfd711629ec357e0e6863d0c925644770729d5d545a3fcb189",
    stress: "passed",
  },
  "gomory-hu": {
    source: "cd3b7cc070e16ed25f94cabea47fa49e197726a889d6e7d61bc5c59a3f017683",
    stress: "passed",
  },
  kuhn: {
    source: "5910380e19813d233610ffdd9a12af7d8d908b4d33ed49c2102b61f5577d2438",
    stress: "passed",
  },
  "general-matching": {
    source: "2927bcb39b696082324fd70e7e07b8ea68444ea05c82c5b31ee12bdec0557388",
    stress: "passed",
  },
  "tutte-matching": {
    source: "efee5c600126c0efbc85cf64b28e110cd60e3c8b1c43df5443c9e4a326ac0a66",
    stress: "passed",
  },
  "edge-coloring": {
    source: "4f9f036aa78c65be847874580f54a4c0fbab9a56daf49861da8e5544b9549877",
    stress: "passed",
  },
  "directed-mst": {
    source: "12509a2ce0309cb15b144a9986eddd059af52ae4d8269bd9b2344c2041f1ef9c",
    stress: "passed",
  },
  "dominator-tree": {
    source: "4b297bfce4bed4ed1f586b2d8a7a1cfde7cc197fdfd0fa79334ce3061f793314",
    stress: "passed",
  },
  "st-numbering": {
    source: "b8b17f50fa6d8445aba28c1b483fc72708e4b9af4252b6af96a4a83ce8ae1632",
    stress: "passed",
  },
  "havel-hakimi": {
    source: "149ac4fa9273ed14960c101c77a40a3ecd1b4a0d4f3fcb93e7c84d84e658f882",
    stress: "passed",
  },
  "maximal-cliques": {
    source: "446986ff5be664c1bd48c307644b050c4a938e6668bed1a224b846c9d08536bb",
    stress: "passed",
  },
  "maximum-clique": {
    source: "cb1b1796c1144543257c539650efeb5d4c02b53d0c103cec94d52ddff3ad4fb9",
    stress: "passed",
  },
  "binary-lifting": {
    source: "3d215cd48e1ab574ddf9bcd0da881281a6b5c6cb870f0dee74f9b3e3688ead41",
    stress: "passed",
  },
  "link-cut-tree": {
    source: "deb10375131aec1caad914626b8c51f3165464cb46e2db3e089c20393021e411",
    stress: "passed",
  },
  "tree-distance-histogram": {
    source: "e38cdbdc9bff41e28d2e4e7117c21f7eee533ed9197188ea192561f961785da9",
    stress: "passed",
  },
  "tree-diameter": {
    source: "e9322447c75e795ab209fccd4a9e2d302be00f22f03703391f698e09bff469d3",
    stress: "passed",
  },
  "tree-matching": {
    source: "7d27e8d7599e439014942d6441bebd034dd14935f6d8b58a7da879c39f1366bb",
    stress: "passed",
  },
  "reroot-dp": {
    source: "4a375e3fc87c0414c2b0e8831e802b3c79e5355921fc9183e354cf4128976153",
    stress: "passed",
  },
  "kruskal-tree": {
    source: "2a783ef0f8406c7c7eba2c49e37d5795e1e804f093b2ce85d07026ac193f5b11",
    stress: "passed",
  },
  "tree-isomorphism": {
    source: "00099b56365403cf44905c19142d1e4dd3e043335472b1ef1e62d75807fdc96b",
    stress: "passed",
  },
} as const;
