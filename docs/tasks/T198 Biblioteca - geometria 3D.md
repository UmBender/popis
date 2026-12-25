---
id: T198
title: Biblioteca - geometria 3D
status: review
branch: task/T198-library-geometry-9
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T198 Biblioteca - geometria 3D

## Goal

A biblioteca ganha 4 verbetes: ponto 3D, volume de poliedro, casco 3D e
distância na esfera.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: alta.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `geometry`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `point-3d` | `math` | `Point3<T>`: soma, produto por escalar, `dot`, `cross`, `dist2`, `dist`, `unit`, `normal` e `rotate(ângulo, eixo)` |
  | `polyhedron-volume` | `math` | `polyhedronVolume(ps, faces)`: o volume com sinal de um poliedro de faces triangulares orientadas para fora |
  | `hull-3d` | `algorithm` | `hull3d(ps)`: as faces triangulares do casco, por índice e orientadas para fora, em O(n²); vazio se todos os pontos são coplanares |
  | `spherical-distance` | `math` | `sphericalDistance(lat1, lon1, lat2, lon2, r)`: a distância pela superfície da esfera, em radianos |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato.
  Assinaturas fixadas:

  ```cpp
  // point-3d
  template <class T> struct Point3;            // T x, y, z; + - * /, <=>, >> <<
  T dot(Point3 o) const;
  Point3 cross(Point3 o) const;
  T dist2() const;                             // comprimento ao quadrado
  long double dist() const;
  Point3 unit() const;                         // só T real
  Point3 normal(Point3 a, Point3 b) const;     // (a - this) x (b - this), sem normalizar
  Point3 rotate(long double angle, Point3 axis) const; // só T real; eixo pela origem
  // polyhedron-volume: Volume<T> é long double (T real) ou __int128 (T inteiro)
  Volume<T> volume6(const vector<Point3<T>> &ps, const vector<array<int, 3>> &faces);
  long double polyhedronVolume(const vector<Point3<T>> &ps, const vector<array<int, 3>> &faces);
  // hull-3d: T inteiro, |coordenada| até 1e9
  vector<array<int, 3>> hull3d(const vector<Point3<T>> &ps);
  // spherical-distance
  long double sphericalDistance(long double lat1, long double lon1, long double lat2, long double lon2, long double r);
  ```

  *Teste:* `src/lib/entries/geometry/geometry.test.ts` — a lista do grupo, renomeada
  e com 4 linhas a mais, e `T198 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `point-3d`: regra da mão direita; `cross` perpendicular aos dois; exato em inteiros, `rotate` só
    em real;
  - `polyhedron-volume`: orientação coerente das faces; a origem pode ficar fora; `volume6` em
    inteiros é exato;
  - `hull-3d`: coplanares na mesma face viram vários triângulos; repetidos; achar quatro pontos não
    coplanares; estouro com coordenadas acima de 5e5 sem `__int128`;
  - `spherical-distance`: graus contra radianos; pontos próximos e opostos perdem precisão no
    `acos`; a corda é outra distância.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/geometry/geometry.test.ts` —
  `T198 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T198 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/geometry/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `point-3d`: identidades do produto vetorial e misto em inteiros e a rotação que preserva
    distâncias;
  - `polyhedron-volume`: caixas e tetraedros de volume conhecido, transladados e com a orientação
    invertida;
  - `hull-3d`: nenhum ponto fora de nenhuma face, cada aresta em duas faces e V − E + F = 2, com
    cubos e coplanares;
  - `spherical-distance`: contra a rotação de pontos com ângulo conhecido, inclusive iguais e
    antípodas.

  `npm run lib:oracle -- geometry` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T198.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Dependências e cuidados

Os três outros verbetes embutem `point-3d` onde usam o tipo, num auxiliar como o
`with-point.ts`.

Quem embute outro verbete importa o `.cpp` dele com `?raw`, como `two-sat` faz
com `scc`, sem copiar o código para o arquivo novo, e o template mostrado
compila sozinho, com uma só linha SPDX.

`point-3d` não precisa do `Point` de duas dimensões. O auxiliar fica em
`src/lib/entries/with-point-3d.ts`, fora da pasta do grupo.

### Ordem do trabalho

Até um commit de comportamento por verbete, na ordem da tabela, com a lista do
que falta no *Log*.

Esta task divide `src/lib/entries/geometry/index.ts`,
`src/lib/entries/geometry/outputs.ts` e
`src/lib/entries/geometry/geometry.test.ts` com as outras da fila `geometry` de
[[Cobertura da biblioteca - KACTL e notebook]]. No batch, esta task parte de
`after:T197`, a anterior da mesma fila (se ela for cortada, da que vier antes).
Não é dependência de código: por isso `depends_on` fica vazio.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.
- Links antigos do KACTL ([[T203 Biblioteca - links antigos do KACTL]]).

## Files owned

- `src/lib/entries/geometry/*`: os arquivos dos verbetes novos, `index.ts` e
  `outputs.ts`
- `src/lib/entries/geometry/geometry.test.ts`: os testes do grupo
- `src/lib/stress/geometry/*`: os estresses novos
- `src/lib/guard/pending/T198.ts`
- `src/lib/entries/with-point-3d.ts` (novo)

## Subtasks (one commit each)

- [x] spec — `docs(T198): specify library geometry 9`
- [x] tests — `test(T198): add failing tests for library geometry 9`
- [x] behaviour — `feat(T198): implement library geometry 9`
- [x] quality — `chore(T198): polish library geometry 9`
- [x] docs — `docs(T198): record library geometry 9 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-25.** UNATTENDED CHOICE: `normal(a, b)` devolve a normal (não
  normalizada) do plano por `this`, `a` e `b`, exata em inteiros; a unitária é
  `p.normal(a, b).unit()`.
- **2026-12-25.** UNATTENDED CHOICE: `hull3d` só aceita coordenadas inteiras
  (predicado exato, sem EPS), e `polyhedron-volume` expõe também `volume6`.
- **2026-12-25.** Sem passo de modelos: os tipos das entradas vêm da T144. Os
  testes novos falham porque os quatro verbetes não existem (24 casos).
  Falta, um commit por verbete: `point-3d` (com `with-point-3d.ts`),
  `polyhedron-volume`, `hull-3d`, `spherical-distance`; cada um com exemplo,
  estresse, `index.ts`, `guard/pending/T198.ts` e `lib:oracle -- geometry`.
- **2026-12-25** — TEST REPAIR: `T198 AC-1 entry point-3d defines its
  template`, a posição do tipo era a de `struct Point3`, que começa dentro da
  própria assinatura `template <class T> struct Point3` exigida pela AC-1 (a
  asserção não podia passar); agora é a posição da declaração inteira.
- **2026-12-25.** Os quatro verbetes foram feitos, um commit cada, escritos do
  zero, com estresse e `lib:oracle -- geometry`. O commit do
  `polyhedron-volume` saiu sem as saídas do oráculo; elas estão no commit do
  `hull-3d`. `spherical-distance` usa `atan2` do produto vetorial e do escalar,
  e por isso também embute o `point-3d`.
- **2026-12-25.** Qualidade: `npm run check` verde (7353 testes, 2 pulados);
  cobertura de 100% das linhas nos `.ts` de `entries/geometry` e no
  `with-point-3d.ts`. Sem E2E: nenhuma tela mudou. Depois do `check`, o
  auxiliar do `volume6` saiu do laço; estresse, oráculo, testes da biblioteca e
  Prettier foram rodados de novo. Nenhum ADR novo.
- Para o dono: olhar os quatro verbetes no app (quadros de passos em 390 px) e
  rodar `npm run lib:similarity` na integração.
