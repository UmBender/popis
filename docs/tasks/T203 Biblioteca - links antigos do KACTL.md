---
id: T203
title: Biblioteca - links antigos do KACTL
status: review
branch: task/T203-library-kactl-redirects
depends_on: [T172, T173, T174, T175, T176, T177, T178, T179, T180, T181, T182, T183, T184, T185, T186, T187, T188, T189, T190, T191, T192, T193, T194, T195, T196, T197, T198, T199, T200, T201, T202]
adrs: [ADR-T153-1]
tags: [task]
---

# T203 Biblioteca - links antigos do KACTL

## Goal

Os links antigos `#kactl/<tópico>/<id>` levam ao verbete próprio equivalente
também para os verbetes da T157 em diante. Hoje a maioria cai na capa da
Biblioteca, porque a tabela parou na T153.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: baixa.

## Spec

- **AC-1** — **Tabela:** `KACTL_REDIRECTS` ganha as linhas abaixo. Os destinos que já
  existem não mudam, fora os marcados. Se uma task da lista foi cortada, a linha
  dela sai daqui e o id sai de `depends_on`.

  | Endereço | Destino | Task do verbete |
  |----------|---------|-----------------|
  | `data-structures/orderstatistictree` | `structures/ordered-set` | T176 |
  | `data-structures/hashmap` | `structures/hash-map` | T176 |
  | `data-structures/unionfindrollback` | `structures/dsu-rollback` | já existe |
  | `data-structures/submatrix` | `structures/prefix-sum-2d` | T174 |
  | `data-structures/matrix` | `math/matrix` | já existe |
  | `data-structures/linecontainer` | `structures/line-container` | já existe |
  | `data-structures/treap` | `structures/treap` | já existe |
  | `data-structures/fenwicktree2d` | `structures/fenwick-2d-offline` | T174 |
  | `data-structures/moqueries` | `techniques/mo` | já existe |
  | `numerical/polynomial` | `math/polynomial` | T187 |
  | `numerical/polyroots` | `math/polynomial-roots` | T187 |
  | `numerical/polyinterpolate` | `math/lagrange-polynomial` | T186 |
  | `numerical/berlekampmassey` | `math/berlekamp-massey` | T186 |
  | `numerical/linearrecurrence` | `math/linear-recurrence` | T186 |
  | `numerical/goldensectionsearch` | `math/golden-section-search` | T189 |
  | `numerical/hillclimbing` | `math/hill-climbing` | T189 |
  | `numerical/integrate` | `math/simpson-integration` | T189 |
  | `numerical/integrateadaptive` | `math/simpson-integration` | T189 |
  | `numerical/simplex` | `math/simplex` | T189 |
  | `numerical/determinant` | `math/determinant` | T183 |
  | `numerical/intdeterminant` | `math/determinant` | T183 |
  | `numerical/solvelinear` | `math/gaussian-elimination` | já existe |
  | `numerical/solvelinear2` | `math/gaussian-elimination` | já existe |
  | `numerical/solvelinearbinary` | `math/solve-linear-binary` | T183 |
  | `numerical/matrixinverse` | `math/matrix-inverse` | T183 |
  | `numerical/tridiagonal` | `math/tridiagonal` | T183 |
  | `numerical/fastfouriertransform` | `math/fft` | já existe |
  | `numerical/fastfouriertransformmod` | `math/ntt` | já existe |
  | `numerical/numbertheoretictransform` | `math/ntt` | já existe |
  | `numerical/fastsubsettransform` | `math/subset-zeta` | T188 |
  | `numerical/matrixinverse-mod` | `math/matrix-inverse` | T183 |
  | `number-theory/modlog` | `math/discrete-log` | já existe |
  | `number-theory/modsum` | `math/floor-sum` | T184 |
  | `number-theory/modmulll` | `math/factorization` | já existe |
  | `number-theory/modsqrt` | `math/mod-sqrt` | T184 |
  | `number-theory/fasteratosthenes` | `math/segmented-sieve` | T185 (troca o destino atual) |
  | `number-theory/phifunction` | `math/euler-phi` | T184 |
  | `number-theory/continuedfractions` | `math/continued-fractions` | T185 |
  | `number-theory/fracbinarysearch` | `math/fraction-binary-search` | T185 |
  | `combinatorial/intperm` | `math/permutation-index` | T185 |
  | `graph/bellmanford` | `graphs/bellman-ford` | já existe |
  | `graph/floydwarshall` | `graphs/floyd-warshall` | T177 |
  | `graph/pushrelabel` | `graphs/push-relabel` | T178 |
  | `graph/mincostmaxflow` | `graphs/min-cost-flow` | já existe |
  | `graph/edmondskarp` | `graphs/edmonds-karp` | T178 |
  | `graph/mincut` | `graphs/dinic` | já existe |
  | `graph/globalmincut` | `graphs/global-min-cut` | T178 |
  | `graph/gomoryhu` | `graphs/gomory-hu` | T178 |
  | `graph/hopcroftkarp` | `graphs/hopcroft-karp` | já existe |
  | `graph/dfsmatching` | `graphs/kuhn` | T179 |
  | `graph/minimumvertexcover` | `graphs/hopcroft-karp` | já existe |
  | `graph/weightedmatching` | `graphs/hungarian` | já existe |
  | `graph/generalmatching` | `graphs/general-matching` | T179 |
  | `graph/biconnectedcomponents` | `graphs/block-cut-tree` | já existe |
  | `graph/2sat` | `graphs/two-sat` | já existe |
  | `graph/eulerwalk` | `graphs/eulerian-walk` | já existe |
  | `graph/edgecoloring` | `graphs/edge-coloring` | T179 |
  | `graph/maximalcliques` | `graphs/maximal-cliques` | T181 |
  | `graph/maximumclique` | `graphs/maximum-clique` | T181 |
  | `graph/maximumindependentset` | `graphs/maximum-clique` | T181 |
  | `graph/binarylifting` | `graphs/binary-lifting` | T181 |
  | `graph/compresstree` | `graphs/virtual-tree` | já existe |
  | `graph/hld` | `graphs/hld` | já existe |
  | `graph/linkcuttree` | `graphs/link-cut-tree` | T181 |
  | `graph/directedmst` | `graphs/directed-mst` | T180 |
  | `geometry/linedistance` | `geometry/line-distance` | T193 |
  | `geometry/segmentdistance` | `geometry/line-distance` | T193 |
  | `geometry/segmentintersection` | `geometry/segment-intersection` | já existe |
  | `geometry/lineintersection` | `geometry/line-intersection` | T193 |
  | `geometry/sideof` | `geometry/line-distance` | T193 |
  | `geometry/onsegment` | `geometry/segment-intersection` | já existe |
  | `geometry/lineartransformation` | `geometry/linear-transformation` | T193 |
  | `geometry/angle` | `geometry/angle-sort` | T193 |
  | `geometry/circleintersection` | `geometry/circle-circle` | T194 |
  | `geometry/circletangents` | `geometry/circle-tangents` | T194 |
  | `geometry/circlepolygonintersection` | `geometry/circle-polygon-area` | T192 |
  | `geometry/circumcircle` | `geometry/circumcircle` | T194 |
  | `geometry/minimumenclosingcircle` | `geometry/enclosing-circle` | T194 |
  | `geometry/insidepolygon` | `geometry/point-in-polygon` | já existe |
  | `geometry/polygoncenter` | `geometry/polygon-center` | T192 |
  | `geometry/polygoncut` | `geometry/polygon-cut` | T192 |
  | `geometry/hulldiameter` | `geometry/hull-diameter` | T192 |
  | `geometry/pointinsidehull` | `geometry/point-in-convex` | T192 |
  | `geometry/linehullintersection` | `geometry/line-hull-intersection` | T195 |
  | `geometry/closestpair` | `geometry/closest-pair` | já existe |
  | `geometry/kdtree` | `geometry/kd-tree` | T196 |
  | `geometry/fastdelaunay` | `geometry/delaunay` | T197 |
  | `geometry/polyhedronvolume` | `geometry/polyhedron-volume` | T198 |
  | `geometry/point3d` | `geometry/point-3d` | T198 |
  | `geometry/3dhull` | `geometry/hull-3d` | T198 |
  | `geometry/sphericaldistance` | `geometry/spherical-distance` | T198 |
  | `geometry/circleline` | `geometry/circle-line` | T194 |
  | `geometry/delaunaytriangulation` | `geometry/delaunay` | T197 |
  | `geometry/lineprojectionreflection` | `geometry/line-projection` | T193 |
  | `geometry/manhattanmst` | `geometry/manhattan-mst` | T196 |
  | `geometry/polygonunion` | `geometry/polygon-union` | T195 |
  | `strings/manacher` | `strings/manacher` | já existe |
  | `strings/minrotation` | `strings/min-rotation` | T190 |
  | `strings/suffixarray` | `strings/suffix-array` | já existe |
  | `strings/suffixtree` | `strings/suffix-tree` | T191 |
  | `strings/ahocorasick` | `strings/aho-corasick` | já existe |
  | `various/intervalcontainer` | `structures/interval-set` | T172 |
  | `various/intervalcover` | `techniques/interval-cover` | T201 |
  | `various/constantintervals` | `techniques/constant-intervals` | T201 |
  | `various/ternarysearch` | `techniques/ternary-search` | T199 |
  | `various/fastknapsack` | `techniques/bounded-subset-sum` | T200 (troca o destino atual) |
  | `various/knuthdp` | `techniques/knuth-dp` | T199 |
  | `various/divideandconquerdp` | `techniques/dnc-dp` | já existe |
  | `various/fastmod` | `math/fast-mod` | T185 |
  | `various/fastinput` | `infra/fast-input` | T202 |
  | `various/bumpallocator` | `infra/bump-allocator` | T202 |
  | `various/smallptr` | `infra/bump-allocator` | T202 |
  | `various/bumpallocatorstl` | `infra/bump-allocator` | T202 |
  | `various/simd` | `infra/simd-loops` | T202 |

  *Teste:* `src/lib/kactlRedirect.test.ts` — `every redirect target refers to an
  existing library entry` e `T203 AC-1 redirectKactlHash maps %j to %j`.
- **AC-2** — **Sem equivalente:** `number-theory/euclid-java`, `various/unrolling`,
  `tex/preprocessor-py` e endereços desconhecidos continuam caindo em `#lib`.
  *Teste:* `src/lib/kactlRedirect.test.ts` — `redirectKactlHash falls back to #lib
  for unmapped %j`. Os casos `graph/mincut` e `numerical/simplex` ganham destino:
  passam para o teste do AC-1, e os endereços acima entram no lugar deles. A
  troca é mudança de comportamento pedida aqui, não teste afrouxado.

## Out of scope

- Verbetes novos.

## Files owned

- `src/lib/kactlRedirect.ts`, `src/lib/kactlRedirect.test.ts`
- `src/ui/App.library.test.tsx`, `src/ui/LibraryScreen.test.tsx`,
  `tests/e2e/library.spec.ts` (só o endereço sem destino)

## Subtasks (one commit each)

- [x] spec — `docs(T203): specify the KACTL redirects`
- [x] tests — `test(T203): add failing tests for the KACTL redirects`
- [x] behaviour — `feat(T203): map old KACTL links to library entries`
- [x] quality — `refactor(T203): group the redirect table by KACTL topic`
- [x] docs — `docs(T203): record the KACTL redirects log`

Sem passo de modelos: nenhum tipo novo.

## Log

- **2026-12-24.** Nota criada a pedido do dono, junto com as T172 a T202. Fazer
  depois de integrar as que ficarem.
- **2026-12-25.** Spec (batch). *Files owned* ganhou `App.library.test.tsx`,
  `LibraryScreen.test.tsx` e `library.spec.ts`: os três usam
  `#kactl/numerical/simplex` como endereço sem destino, que passa a ter um.
  Trocam para `#kactl/various/unrolling` (AC-2), com todas as asserções.
  A tabela entra inteira (nenhuma task cortada). Sem passo de modelos.
- **2026-12-25.** Implementado (batch). As 114 linhas entraram: 112 novas e duas
  trocas de destino (`fasteratosthenes`, `fastknapsack`); todos os destinos
  existem na base. No passo de qualidade a tabela foi agrupada por tópico.
  Gates: `npm run check` verde (8091 testes, 2 ignorados já existentes) no
  commit do comportamento; depois do reagrupamento, só `kactlRedirect.test.ts`,
  `tsc`, ESLint e Prettier no arquivo. Cobertura de `kactlRedirect.ts` 100%;
  `tests/e2e/library.spec.ts` passou (2/2).
  Verificação manual: abrir um link antigo.
