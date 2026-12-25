---
id: T180
title: Biblioteca - arborescência e ordenações difíceis
status: review
branch: task/T180-library-graphs-7
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T180 Biblioteca - arborescência e ordenações difíceis

## Goal

A biblioteca ganha 4 verbetes: arborescência mínima, árvore de dominadores,
numeração st e grafo por sequência de graus.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: alta.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `graphs`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `directed-mst` | `algorithm` | `directedMst(n, r, arestas)`: custo mínimo e o pai de cada vértice numa arborescência com raiz `r`, em `optional`, vazio se não alcança todos, em O(E log V) |
  | `dominator-tree` | `algorithm` | `dominatorTree(g, s)`: o dominador imediato de cada vértice; `s` na raiz e `-1` para inalcançáveis, em O((V + E) log V) (Lengauer-Tarjan) |
  | `st-numbering` | `algorithm` | `stNumbering(g, s, t)`: uma ordem com `s` primeiro e `t` último em que todo vértice interno tem um vizinho antes e outro depois; vazia se não existe |
  | `havel-hakimi` | `algorithm` | `havelHakimi(deg)`: as arestas de um grafo simples com esses graus, em `optional`, vazio se a sequência não é gráfica |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato.

  Assinaturas exatas em C++ (fixadas no passo de spec):

  - `directed-mst`: `optional<pair<long long, vector<int>>> directedMst(int n, int r,
    const vector<tuple<int, int, long long>>& edges)`, com arestas `(de, para, peso)`; devolve o custo
    e os pais, com `-1` na raiz. Laços e arestas que entram em `r` não mudam o resultado.
  - `dominator-tree`: `vector<int> dominatorTree(const vector<vector<int>>& g, int s)`, grafo
    dirigido; `idom[s] == s` e `-1` para inalcançáveis.
  - `st-numbering`: `vector<int> stNumbering(const vector<vector<int>>& g, int s, int t)`, com `g` a
    adjacência não dirigida (cada aresta nas duas listas) e `s != t`; devolve os vértices na ordem.
    Com `n = 2` a resposta é `{s, t}`, com ou sem a aresta.
  - `havel-hakimi`: `optional<vector<pair<int, int>>> havelHakimi(const vector<int>& deg)`; grau
    negativo também devolve vazio, e a sequência vazia devolve uma lista vazia de arestas.

  *Teste:* `src/lib/entries/graphs/graphs.test.ts` — a lista do grupo, renomeada
  e com 4 linhas a mais, e `T180 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `directed-mst`: contração de ciclos; desfazer as contrações para achar os pais; pesos negativos;
    grafo não dirigido pede Kruskal;
  - `dominator-tree`: o que é dominar; vértice obrigatório em todo caminho; inalcançáveis; grafo não
    dirigido pede `block-cut-tree`;
  - `st-numbering`: a condição: biconexo depois de juntar a aresta `s`–`t`; orientação acíclica com
    uma fonte e um sorvedouro; `n = 2`;
  - `havel-hakimi`: soma ímpar; grau maior que `n − 1`; o grafo não é único; teste de Erdős–Gallai.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/graphs/graphs.test.ts` —
  `T180 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T180 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/graphs/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `directed-mst`: contra a enumeração de um pai por vértice em até 7 vértices, com pesos negativos
    e paralelas;
  - `dominator-tree`: contra a definição: remover cada vértice e ver o que deixa de ser alcançado;
  - `st-numbering`: confere a propriedade da ordem e a existência contra todas as permutações em até
    7 vértices;
  - `havel-hakimi`: contra todos os grafos de até 6 vértices para a existência; confere os graus e
    se é simples.

  `npm run lib:oracle -- graphs` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T180.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Ordem do trabalho

Até um commit de comportamento por verbete, na ordem da tabela, com a lista do
que falta no *Log*.

Esta task divide `src/lib/entries/graphs/index.ts`,
`src/lib/entries/graphs/outputs.ts` e `src/lib/entries/graphs/graphs.test.ts`
com as outras da fila `graphs` de
[[Cobertura da biblioteca - KACTL e notebook]]. No batch, esta task parte de
`after:T179`, a anterior da mesma fila (se ela for cortada, da que vier antes).
Não é dependência de código: por isso `depends_on` fica vazio.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.
- Links antigos do KACTL ([[T203 Biblioteca - links antigos do KACTL]]).

## Files owned

- `src/lib/entries/graphs/*`: os arquivos dos verbetes novos, `index.ts` e
  `outputs.ts`
- `src/lib/entries/graphs/graphs.test.ts`: os testes do grupo
- `src/lib/stress/graphs/*`: os estresses novos
- `src/lib/guard/pending/T180.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T180): specify graph algorithms 7`
- [x] tests — `test(T180): add failing tests for graph algorithms 7`
- [x] behaviour — `feat(T180): implement graph algorithms 7`
- [x] quality — sem commit (nada a mudar; ver *Log*)
- [x] docs — `docs(T180): record graph algorithms 7 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-25.** UNATTENDED CHOICE: `dominator-tree` marca a raiz com `idom[s] == s` (leitura de
  "`s` na raiz"), `directed-mst` marca o pai da raiz com `-1`, e `st-numbering` devolve `{s, t}`
  com `n = 2` mesmo sem a aresta, pela condição depois de juntar `s`–`t`.
- **2026-12-25.** Sem passo de modelos: os tipos vêm da T144. Fase 1 termina nos testes (27 falham
  por verbete ausente). Falta, um commit por verbete: `directed-mst`, `dominator-tree`,
  `st-numbering`, `havel-hakimi`.
- **2026-12-25.** Comportamento em dois commits: `directed-mst`, e depois `dominator-tree`,
  `st-numbering` e `havel-hakimi`, cada um com a rodada do `lib:oracle -- graphs`. Estresses e
  exemplos verdes; nenhum bug achado nos verbetes que já existiam.
- **2026-12-25.** Sem commit de qualidade: `npm run check` verde (7307 testes, 2 pulados, fora dos
  testes desta task) e nada a refatorar. Sem E2E: nenhuma tela mudou.
- **2026-12-25.** Conferir à mão: os diagramas dos 4 verbetes na página (no de
  `dominator-tree`, um grafo dirigido com 8 arestas, ver se nenhuma se sobrepõe). A similaridade
  fica para a integração (`src/lib/guard/pending/T180.ts`).
