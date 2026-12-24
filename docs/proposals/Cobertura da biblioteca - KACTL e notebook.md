---
title: Cobertura da biblioteca - KACTL e notebook
date: 2026-12-24
tags: [proposal]
---

# Cobertura da biblioteca - KACTL e notebook

O dono pediu a lista exaustiva do que existe no KACTL ou no notebook do time e
não tem template próprio na biblioteca, já em tasks, para cortar depois. A
biblioteca tem 64 verbetes; as tasks abaixo somam mais 130, em 31 tasks, mais
a [[T203 Biblioteca - links antigos do KACTL\|T203]], dos links antigos.

As duas fontes servem só como lista de temas (ADR-T144-1). A comparação usou os
145 itens do KACTL que o popis importava (commit fixo da T63, no histórico do
git) e os 132 arquivos `.cpp` do notebook. Todo item aparece em *Conferência*.

Complementa [[Biblioteca e computação competitiva próprias]].

## Tasks

| Task | Tema | Verbetes | Dificuldade | Ids |
|------|------|----------|-------------|-----|
| [[T172 Biblioteca - estruturas, DSUs e intervalos\|T172]] | estruturas, DSUs e intervalos | 5 | média | `dsu-potential`, `dsu-range`, `interval-set`, `interval-map`, `monoid-deque` |
| [[T173 Biblioteca - segment trees especiais\|T173]] | segment trees especiais | 4 | alta | `max-add-segtree`, `segtree-beats`, `dynamic-segtree-beats`, `rollback-segtree` |
| [[T174 Biblioteca - consultas estáticas e offline\|T174]] | consultas estáticas e offline | 5 | média | `prefix-sum-2d`, `suffix-max`, `fenwick-2d-offline`, `cartesian-tree`, `xor-trie` |
| [[T175 Biblioteca - wavelet matrix e sequências persistentes\|T175]] | wavelet matrix e sequências persistentes | 4 | alta | `wavelet-matrix`, `wavelet-rectangle`, `persistent-treap`, `static-cht` |
| [[T176 Biblioteca - estruturas do GNU C++\|T176]] | estruturas do GNU C++ | 5 | baixa | `ordered-set`, `hash-map`, `mergeable-heap`, `rope`, `gnu-bitset` |
| [[T177 Biblioteca - grafos, caminhos e estrutura\|T177]] | grafos, caminhos e estrutura | 5 | média | `floyd-warshall`, `min-mean-cycle`, `functional-graph`, `complement-components`, `triangles` |
| [[T178 Biblioteca - fluxos e cortes\|T178]] | fluxos e cortes | 5 | média | `push-relabel`, `edmonds-karp`, `bounded-flow`, `global-min-cut`, `gomory-hu` |
| [[T179 Biblioteca - matching e coloração\|T179]] | matching e coloração | 4 | alta | `kuhn`, `general-matching`, `tutte-matching`, `edge-coloring` |
| [[T180 Biblioteca - arborescência e ordenações difíceis\|T180]] | arborescência e ordenações difíceis | 4 | alta | `directed-mst`, `dominator-tree`, `st-numbering`, `havel-hakimi` |
| [[T181 Biblioteca - cliques e árvores dinâmicas\|T181]] | cliques e árvores dinâmicas | 5 | alta | `maximal-cliques`, `maximum-clique`, `binary-lifting`, `link-cut-tree`, `tree-distance-histogram` |
| [[T182 Biblioteca - árvores\|T182]] | árvores | 5 | média | `tree-diameter`, `tree-matching`, `reroot-dp`, `kruskal-tree`, `tree-isomorphism` |
| [[T183 Biblioteca - álgebra linear\|T183]] | álgebra linear | 5 | média | `determinant`, `solve-linear-binary`, `matrix-inverse`, `tridiagonal`, `semiring-matrix` |
| [[T184 Biblioteca - teoria dos números\|T184]] | teoria dos números | 5 | média | `euler-phi`, `floor-sum`, `min-mod-linear`, `mod-sqrt`, `totient-mobius-sums` |
| [[T185 Biblioteca - frações, crivo segmentado e permutações\|T185]] | frações, crivo segmentado e permutações | 5 | média | `continued-fractions`, `fraction-binary-search`, `fast-mod`, `segmented-sieve`, `permutation-index` |
| [[T186 Biblioteca - interpolação e recorrências\|T186]] | interpolação e recorrências | 4 | média | `lagrange-interpolation`, `lagrange-polynomial`, `berlekamp-massey`, `linear-recurrence` |
| [[T187 Biblioteca - polinômios e séries\|T187]] | polinômios e séries | 4 | alta | `polynomial`, `polynomial-roots`, `power-series`, `bostan-mori` |
| [[T188 Biblioteca - transformadas de subconjuntos e divisores\|T188]] | transformadas de subconjuntos e divisores | 3 | média | `subset-zeta`, `divisor-zeta`, `subset-convolution` |
| [[T189 Biblioteca - otimização e integração numérica\|T189]] | otimização e integração numérica | 4 | média | `simplex`, `golden-section-search`, `hill-climbing`, `simpson-integration` |
| [[T190 Biblioteca - strings, rotação e palíndromos\|T190]] | strings, rotação e palíndromos | 4 | média | `min-rotation`, `lyndon`, `palindromic-tree`, `longest-common-substring` |
| [[T191 Biblioteca - árvore de sufixos, runs e hash por concatenação\|T191]] | árvore de sufixos, runs e hash por concatenação | 3 | alta | `suffix-tree`, `string-runs`, `concat-hash` |
| [[T192 Biblioteca - polígonos\|T192]] | polígonos | 5 | média | `polygon-cut`, `polygon-center`, `point-in-convex`, `hull-diameter`, `circle-polygon-area` |
| [[T193 Biblioteca - retas, distâncias e ângulos\|T193]] | retas, distâncias e ângulos | 5 | média | `line-distance`, `line-intersection`, `line-projection`, `linear-transformation`, `angle-sort` |
| [[T194 Biblioteca - círculos\|T194]] | círculos | 5 | média | `circumcircle`, `enclosing-circle`, `circle-line`, `circle-circle`, `circle-tangents` |
| [[T195 Biblioteca - convexos e união de polígonos\|T195]] | convexos e união de polígonos | 4 | alta | `halfplane-intersection`, `minkowski-sum`, `line-hull-intersection`, `polygon-union` |
| [[T196 Biblioteca - varreduras, árvore k-d e faces\|T196]] | varreduras, árvore k-d e faces | 4 | média | `rectangle-union`, `manhattan-mst`, `kd-tree`, `planar-faces` |
| [[T197 Biblioteca - triangulação de Delaunay\|T197]] | triangulação de Delaunay | 1 | alta | `delaunay` |
| [[T198 Biblioteca - geometria 3D\|T198]] | geometria 3D | 4 | alta | `point-3d`, `polyhedron-volume`, `hull-3d`, `spherical-distance` |
| [[T199 Biblioteca - busca ternária, Knuth e divisão no tempo\|T199]] | busca ternária, Knuth e divisão no tempo | 4 | média | `ternary-search`, `knuth-dp`, `offline-deletions`, `lis-3d` |
| [[T200 Biblioteca - mochilas e soma de subconjunto\|T200]] | mochilas e soma de subconjunto | 3 | média | `subset-sum-bitset`, `bounded-subset-sum`, `bounded-knapsack` |
| [[T201 Biblioteca - intervalos gulosos e maior retângulo\|T201]] | intervalos gulosos e maior retângulo | 4 | baixa | `interval-cover`, `constant-intervals`, `distinct-intervals`, `largest-rectangle` |
| [[T202 Biblioteca - entrada rápida, alocador e SIMD\|T202]] | entrada rápida, alocador e SIMD | 3 | baixa | `fast-input`, `bump-allocator`, `simd-loops` |

## Filas para o batch

As tasks de uma fila editam o mesmo `index.ts`, `outputs.ts` e teste do grupo.
Dentro da fila, cada uma parte da anterior (`after:<ID>`); a primeira parte de
`main`. Entre filas não há arquivo em comum. A `infra` fica na fila de
`structures` porque as duas usam `src/lib/outputs.test.ts`.

| Fila | Ordem |
|------|-------|
| `structures` | T172 → T173 → T174 → T175 → T176 → T202 |
| `graphs` | T177 → T178 → T179 → T180 → T181 → T182 |
| `math` | T183 → T184 → T185 → T186 → T187 → T188 → T189 |
| `strings` | T190 → T191 |
| `geometry` | T192 → T193 → T194 → T195 → T196 → T197 → T198 |
| `techniques` | T199 → T200 → T201 |

No batch, uma task que para faz as seguintes da mesma fila serem puladas; as
outras filas seguem. A T203 fica para depois da integração.

## Como cortar

- **Uma task inteira:** status `dropped`, com o motivo no *Log*. A seguinte da
  fila passa a partir da anterior. Tire o id do `depends_on` e da tabela da
  T203.
- **Um verbete:** apague a linha dele do AC-1, do AC-2 e do AC-3 da task, e a
  linha da tabela da T203, se houver.
- **Menções:** alguns textos do AC-2 mandam usar outro verbete desta lista (por
  exemplo, `ternary-search` cita `golden-section-search`). Se ele sair, troque a menção.

Candidatos a corte, por serem cobertos na prática por outro verbete:

- `edmonds-karp` e `push-relabel` (por `dinic`), `kuhn` (por `hopcroft-karp`);
- `max-add-segtree` (por `lazy-segtree`), `suffix-tree` (por `suffix-array`);
- `tutte-matching` (por `general-matching`);
- `hill-climbing`, `simd-loops`, `bump-allocator`, `rope` e
  `spherical-distance`, de uso raro.

## O que não virou task

- As fórmulas e os teoremas do apêndice do notebook (`content/extra/`), que são
  texto e não template.
- Variantes já cobertas por um verbete, que aparecem na *Conferência* como "já
  existe".

## Conferência

### Prova

| KACTL | Verbete | Situação |
|-------|---------|----------|
| template.cpp | `contest-template` | já existe |
| hash.sh | `file-hash` | já existe |

### Estruturas de dados

| KACTL | Verbete | Situação |
|-------|---------|----------|
| OrderStatisticTree | `ordered-set` | T176 |
| HashMap | `hash-map` | T176 |
| SegmentTree | `segtree` | já existe |
| LazySegmentTree | `lazy-segtree` | já existe |
| UnionFindRollback | `dsu-rollback` | já existe |
| SubMatrix | `prefix-sum-2d` | T174 |
| Matrix | `matrix` | já existe |
| LineContainer | `line-container` | já existe |
| Treap | `treap` | já existe |
| FenwickTree | `fenwick-tree` | já existe |
| FenwickTree2d | `fenwick-2d-offline` | T174 |
| RMQ | `sparse-table` | já existe |
| MoQueries | `mo` | já existe |
| UnionFind | `dsu` | já existe |

### Numérico

| KACTL | Verbete | Situação |
|-------|---------|----------|
| Polynomial | `polynomial` | T187 |
| PolyRoots | `polynomial-roots` | T187 |
| PolyInterpolate | `lagrange-polynomial` | T186 |
| BerlekampMassey | `berlekamp-massey` | T186 |
| LinearRecurrence | `linear-recurrence` | T186 |
| GoldenSectionSearch | `golden-section-search` | T189 |
| HillClimbing | `hill-climbing` | T189 |
| Integrate | `simpson-integration` | T189 |
| IntegrateAdaptive | `simpson-integration` | T189 |
| Simplex | `simplex` | T189 |
| Determinant | `determinant` | T183 |
| IntDeterminant | `determinant` | T183 |
| SolveLinear | `gaussian-elimination` | já existe |
| SolveLinear2 | `gaussian-elimination` | já existe |
| SolveLinearBinary | `solve-linear-binary` | T183 |
| MatrixInverse | `matrix-inverse` | T183 |
| Tridiagonal | `tridiagonal` | T183 |
| FastFourierTransform | `fft` | já existe |
| FastFourierTransformMod | `ntt` | já existe |
| NumberTheoreticTransform | `ntt` | já existe |
| FastSubsetTransform | `subset-zeta` | T188 |
| MatrixInverse-mod | `matrix-inverse` | T183 |

### Teoria dos números

| KACTL | Verbete | Situação |
|-------|---------|----------|
| ModularArithmetic | `modint` | já existe |
| ModInverse | `mod-inverse` | já existe |
| ModPow | `pow-mod` | já existe |
| ModLog | `discrete-log` | já existe |
| ModSum | `floor-sum` | T184 |
| ModMulLL | `factorization` | já existe |
| ModSqrt | `mod-sqrt` | T184 |
| FastEratosthenes | `segmented-sieve` | T185 |
| MillerRabin | `factorization` | já existe |
| Factor | `factorization` | já existe |
| euclid | `mod-inverse` | já existe |
| CRT | `crt` | já existe |
| phiFunction | `euler-phi` | T184 |
| ContinuedFractions | `continued-fractions` | T185 |
| FracBinarySearch | `fraction-binary-search` | T185 |
| Eratosthenes | `sieve` | já existe |
| Euclid.java | — | fora: código em Java; a biblioteca é só C++ |

### Combinatória

| KACTL | Verbete | Situação |
|-------|---------|----------|
| IntPerm | `permutation-index` | T185 |
| multinomial | `binomials` | já existe |

### Grafos

| KACTL | Verbete | Situação |
|-------|---------|----------|
| BellmanFord | `bellman-ford` | já existe |
| FloydWarshall | `floyd-warshall` | T177 |
| TopoSort | `topo-sort` | já existe |
| PushRelabel | `push-relabel` | T178 |
| MinCostMaxFlow | `min-cost-flow` | já existe |
| EdmondsKarp | `edmonds-karp` | T178 |
| MinCut | `dinic` | já existe |
| GlobalMinCut | `global-min-cut` | T178 |
| GomoryHu | `gomory-hu` | T178 |
| HopcroftKarp | `hopcroft-karp` | já existe |
| DFSMatching | `kuhn` | T179 |
| MinimumVertexCover | `hopcroft-karp` | já existe |
| WeightedMatching | `hungarian` | já existe |
| GeneralMatching | `general-matching` | T179 |
| SCC | `scc` | já existe |
| BiconnectedComponents | `block-cut-tree` | já existe |
| 2sat | `two-sat` | já existe |
| EulerWalk | `eulerian-walk` | já existe |
| EdgeColoring | `edge-coloring` | T179 |
| MaximalCliques | `maximal-cliques` | T181 |
| MaximumClique | `maximum-clique` | T181 |
| MaximumIndependentSet | `maximum-clique` | T181 |
| BinaryLifting | `binary-lifting` | T181 |
| LCA | `lca` | já existe |
| CompressTree | `virtual-tree` | já existe |
| HLD | `hld` | já existe |
| LinkCutTree | `link-cut-tree` | T181 |
| DirectedMST | `directed-mst` | T180 |
| Dinic | `dinic` | já existe |

### Geometria

| KACTL | Verbete | Situação |
|-------|---------|----------|
| Point | `point` | já existe |
| lineDistance | `line-distance` | T193 |
| SegmentDistance | `line-distance` | T193 |
| SegmentIntersection | `segment-intersection` | já existe |
| lineIntersection | `line-intersection` | T193 |
| sideOf | `line-distance` | T193 |
| OnSegment | `segment-intersection` | já existe |
| linearTransformation | `linear-transformation` | T193 |
| Angle | `angle-sort` | T193 |
| CircleIntersection | `circle-circle` | T194 |
| CircleTangents | `circle-tangents` | T194 |
| CirclePolygonIntersection | `circle-polygon-area` | T192 |
| circumcircle | `circumcircle` | T194 |
| MinimumEnclosingCircle | `enclosing-circle` | T194 |
| InsidePolygon | `point-in-polygon` | já existe |
| PolygonArea | `polygon-area` | já existe |
| PolygonCenter | `polygon-center` | T192 |
| PolygonCut | `polygon-cut` | T192 |
| ConvexHull | `convex-hull` | já existe |
| HullDiameter | `hull-diameter` | T192 |
| PointInsideHull | `point-in-convex` | T192 |
| LineHullIntersection | `line-hull-intersection` | T195 |
| ClosestPair | `closest-pair` | já existe |
| kdTree | `kd-tree` | T196 |
| FastDelaunay | `delaunay` | T197 |
| PolyhedronVolume | `polyhedron-volume` | T198 |
| Point3D | `point-3d` | T198 |
| 3dHull | `hull-3d` | T198 |
| sphericalDistance | `spherical-distance` | T198 |
| CircleLine | `circle-line` | T194 |
| DelaunayTriangulation | `delaunay` | T197 |
| LineProjectionReflection | `line-projection` | T193 |
| ManhattanMST | `manhattan-mst` | T196 |
| PolygonUnion | `polygon-union` | T195 |

### Strings

| KACTL | Verbete | Situação |
|-------|---------|----------|
| KMP | `kmp` | já existe |
| Zfunc | `z-function` | já existe |
| Manacher | `manacher` | já existe |
| MinRotation | `min-rotation` | T190 |
| SuffixArray | `suffix-array` | já existe |
| SuffixTree | `suffix-tree` | T191 |
| Hashing | `string-hashing` | já existe |
| AhoCorasick | `aho-corasick` | já existe |
| Hashing-codeforces | `string-hashing` | já existe |

### Diversos

| KACTL | Verbete | Situação |
|-------|---------|----------|
| IntervalContainer | `interval-set` | T172 |
| IntervalCover | `interval-cover` | T201 |
| ConstantIntervals | `constant-intervals` | T201 |
| TernarySearch | `ternary-search` | T199 |
| LIS | `lis` | já existe |
| FastKnapsack | `bounded-subset-sum` | T200 |
| KnuthDP | `knuth-dp` | T199 |
| DivideAndConquerDP | `dnc-dp` | já existe |
| FastMod | `fast-mod` | T185 |
| FastInput | `fast-input` | T202 |
| BumpAllocator | `bump-allocator` | T202 |
| SmallPtr | `bump-allocator` | T202 |
| BumpAllocatorSTL | `bump-allocator` | T202 |
| SIMD | `simd-loops` | T202 |
| Unrolling | — | fora: dica de otimização que o compilador já aplica; citada em `simd-loops` |

### Ferramentas

| KACTL | Verbete | Situação |
|-------|---------|----------|
| preprocessor.py | — | fora: ferramenta de impressão do KACTL, não é algoritmo |

### Notebook do time

| Notebook | Verbete | Situação |
|----------|---------|----------|
| `contest/template` | `contest-template` | já existe |
| `dsa/binary-search` | `binary-search` | já existe |
| `dsa/cartesian-tree` | `cartesian-tree` | T174 |
| `dsa/dsu` | `dsu-rollback` | já existe |
| `dsa/dynamic-segtree-beats` | `dynamic-segtree-beats` | T173 |
| `dsa/fast-subset-sum` | `subset-sum-bitset` | T200 |
| `dsa/fenwick-tree` | `fenwick-tree` | já existe |
| `dsa/fft` | `fft` | já existe |
| `dsa/gnu-extensions` | `ordered-set`, `hash-map`, `mergeable-heap`, `rope`, `gnu-bitset` | T176 |
| `dsa/lazy-segtree` | `lazy-segtree` | já existe |
| `dsa/li-chao` | `li-chao` | já existe |
| `dsa/li-chao-extended` | `li-chao` | já existe |
| `dsa/lis` | `lis` | já existe |
| `dsa/max-add-segtree` | `max-add-segtree` | T173 |
| `dsa/mo-queries` | `mo` | já existe |
| `dsa/monoid-deque` | `monoid-deque` | T172 |
| `dsa/ntt` | `ntt` | já existe |
| `dsa/offline-deletions` | `offline-deletions` | T199 |
| `dsa/range-unionfind` | `dsu-range` | T172 |
| `dsa/rbst` | `persistent-treap` | T175 |
| `dsa/rollback-segtree` | `rollback-segtree` | T173 |
| `dsa/segtree` | `segtree` | já existe |
| `dsa/segtree-beats` | `segtree-beats` | T173 |
| `dsa/simple-segtree` | `segtree` | já existe |
| `dsa/simplex` | `simplex` | T189 |
| `dsa/sparse-table` | `sparse-table` | já existe |
| `dsa/static-cht` | `static-cht` | T175 |
| `dsa/subset-convolution` | `subset-convolution` | T188 |
| `dsa/suffix-max` | `suffix-max` | T174 |
| `dsa/ternary-search` | `ternary-search` | T199 |
| `dsa/treap` | `treap` | já existe |
| `dsa/wavelet-matrix` | `wavelet-matrix` | T175 |
| `dsa/wavelet-matrix-extended` | `wavelet-rectangle` | T175 |
| `dsa/xor-convolution` | `xor-convolution` | já existe |
| `dsa/xor-trie` | `xor-trie` | T174 |
| `dsa/zeta` | `subset-zeta`, `divisor-zeta` | T188 |
| `geometry/circle-circle` | `circle-circle` | T194 |
| `geometry/circle-line` | `circle-line` | T194 |
| `geometry/circle-polygon-area` | `circle-polygon-area` | T192 |
| `geometry/circle-tangents` | `circle-tangents` | T194 |
| `geometry/closest-pair` | `closest-pair` | já existe |
| `geometry/convex-hull` | `convex-hull` | já existe |
| `geometry/core` | `point` | já existe |
| `geometry/delaunay` | `delaunay` | T197 |
| `geometry/enclosing-circle` | `enclosing-circle` | T194 |
| `geometry/halfplane-intersection` | `halfplane-intersection` | T195 |
| `geometry/hull-3d` | `hull-3d` | T198 |
| `geometry/line-intersection` | `line-intersection` | T193 |
| `geometry/manhattan-mst` | `manhattan-mst` | T196 |
| `geometry/minkowski` | `minkowski-sum` | T195 |
| `geometry/planar-graph-faces` | `planar-faces` | T196 |
| `geometry/point-in-polygon` | `point-in-convex` | T192 |
| `geometry/polygon-area` | `polygon-area` | já existe |
| `geometry/polygon-cut` | `polygon-cut` | T192 |
| `geometry/segment-intersection` | `segment-intersection` | já existe |
| `graph/2-sat` | `two-sat` | já existe |
| `graph/bfs01` | `bfs01` | já existe |
| `graph/block-cut-tree` | `block-cut-tree` | já existe |
| `graph/bridges` | `bridges` | já existe |
| `graph/complement-components` | `complement-components` | T177 |
| `graph/dijkstra` | `dijkstra` | já existe |
| `graph/dinic` | `dinic` | já existe |
| `graph/directed-mst` | `directed-mst` | T180 |
| `graph/dominator-tree` | `dominator-tree` | T180 |
| `graph/edge-coloring` | `edge-coloring` | T179 |
| `graph/eulerian-walk` | `eulerian-walk` | já existe |
| `graph/functional-forest` | `functional-graph` | T177 |
| `graph/gomory-hu` | `gomory-hu` | T178 |
| `graph/havel-hakimi` | `havel-hakimi` | T180 |
| `graph/hopcroft-karp` | `hopcroft-karp` | já existe |
| `graph/hungarian` | `hungarian` | já existe |
| `graph/matching` | `general-matching` | T179 |
| `graph/matching-size` | `tutte-matching` | T179 |
| `graph/mcf` | `min-cost-flow` | já existe |
| `graph/min-mean-cycle` | `min-mean-cycle` | T177 |
| `graph/scc` | `scc` | já existe |
| `graph/st-numbering` | `st-numbering` | T180 |
| `graph/triangles` | `triangles` | T177 |
| `math/berlekamp-massey` | `berlekamp-massey` | T186 |
| `math/bostan-mori` | `bostan-mori` | T187 |
| `math/crt` | `crt` | já existe |
| `math/discrete-log` | `discrete-log` | já existe |
| `math/egcd` | `mod-inverse` | já existe |
| `math/factor` | `factorization` | já existe |
| `math/floor-sum` | `floor-sum` | T184 |
| `math/gaussian-elimination` | `gaussian-elimination`, `determinant` | já existe, T183 |
| `math/integrate` | `simpson-integration` | T189 |
| `math/lagrangian-interpolation` | `lagrange-interpolation` | T186 |
| `math/lagrangian-polynomial` | `lagrange-polynomial` | T186 |
| `math/linear-recurrence` | `linear-recurrence` | T186 |
| `math/matrix` | `matrix`, `semiring-matrix` | já existe, T183 |
| `math/min-mod` | `min-mod-linear` | T184 |
| `math/mod-sqrt` | `mod-sqrt` | T184 |
| `math/perm-int` | `permutation-index` | T185 |
| `math/power-series` | `power-series` | T187 |
| `math/powm` | `pow-mod` | já existe |
| `math/primality` | `factorization` | já existe |
| `math/sieve` | `sieve` | já existe |
| `math/summatory-functions` | `totient-mobius-sums` | T184 |
| `math/xor-basis` | `xor-basis` | já existe |
| `problems/bounded-flow` | `bounded-flow` | T178 |
| `problems/bounded-knapsack` | `bounded-knapsack` | T200 |
| `problems/distinct-intervals` | `distinct-intervals` | T201 |
| `problems/fenwick-2d` | `fenwick-2d-offline` | T174 |
| `problems/interval-assignment` | `interval-map` | T172 |
| `problems/largest-rectangle` | `largest-rectangle` | T201 |
| `problems/lis-3d` | `lis-3d` | T199 |
| `problems/potential-dsu` | `dsu-potential` | T172 |
| `problems/rectangle-union` | `rectangle-union` | T196 |
| `problems/reroot` | `reroot-dp` | T182 |
| `strings/aho-corasick` | `aho-corasick` | já existe |
| `strings/hashing` | `concat-hash` | T191 |
| `strings/kmp` | `kmp` | já existe |
| `strings/longest-common-substring` | `longest-common-substring` | T190 |
| `strings/lyndon` | `lyndon` | T190 |
| `strings/manacher` | `manacher` | já existe |
| `strings/palindromic-tree` | `palindromic-tree` | T190 |
| `strings/runs` | `string-runs` | T191 |
| `strings/suffix-array` | `suffix-array` | já existe |
| `strings/suffix-automaton` | `suffix-automaton` | já existe |
| `strings/suffix-tree` | `suffix-tree` | T191 |
| `strings/z-function` | `z-function` | já existe |
| `tree/centroid-decomp` | `centroid-decomposition` | já existe |
| `tree/dist-hist` | `tree-distance-histogram` | T181 |
| `tree/hld` | `hld` | já existe |
| `tree/isomorphism` | `tree-isomorphism` | T182 |
| `tree/kruskal-tree` | `kruskal-tree` | T182 |
| `tree/lca` | `lca` | já existe |
| `tree/link-cut` | `link-cut-tree` | T181 |
| `tree/tree-diameter` | `tree-diameter` | T182 |
| `tree/tree-matching` | `tree-matching` | T182 |
| `tree/virtual-tree` | `virtual-tree` | já existe |
