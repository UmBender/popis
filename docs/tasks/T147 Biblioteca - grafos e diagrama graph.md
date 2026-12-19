---
id: T147
title: Biblioteca - grafos e diagrama graph
status: review
branch: task/T147-library-graphs
depends_on: [T146]
adrs: []
tags: [task]
---

# T147 Biblioteca - grafos e diagrama graph

## Goal

Entram os 6 verbetes de grafos do núcleo e o diagrama `graph` dos visuais
declarativos, priorizado na decisão 4 da heurística para grafos e fluxo.

## Spec

- **AC-1** — **Verbetes:**
  - Dijkstra, BFS 0-1, ordenação topológica, SCC e Dinic, de
    `~/.config/nvim/lib/graph/`;
  - LCA em O(1) (ordem de DFS e sparse table), de `~/.config/nvim/lib/tree/lca.cpp`.

  O estresse vem de `~/.config/nvim/tests/`. Ids: `dijkstra`, `bfs01`,
  `topo-sort`, `scc`, `dinic`, `lca`; cada um tem o estresse em
  `src/lib/stress/graphs/<id>.cpp`.
  *Teste:* `src/lib/entries/graphs/graphs.test.ts` (`T147 AC-1 …`).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* da proposta e
  passa na rubrica da T144:
  - arquétipo;
  - `when` e `whenNot`;
  - `io` com `Entrada:`, `Saída:`, `Bordas:` e `Efeitos:`;
  - complexidade de tempo e memória;
  - exemplo com a saída gravada pelo `lib:oracle`;
  - um visual que explique o mecanismo;
  - armadilhas no formato `sintoma → causa → como evitar`.

  O código passa pela guarda contra cópia (T145).
  *Teste:* `src/lib/entries/graphs/graphs.test.ts` (`T147 AC-2 …`),
  `src/lib/entries.test.ts`, `src/lib/guard/guard.test.ts` e
  `src/lib/outputs.test.ts`, depois de `npm run lib:oracle -- graphs --write`.
- **AC-3** — **Diagrama `graph`** (`src/ref/visual.ts`, `src/ref/visualLayout.ts`):
  nós e arestas com direção, peso ou capacidade opcionais e destaque por tom,
  dentro do viewBox, sem rolagem em 390 px. Os verbetes de Dijkstra, ordenação
  topológica, SCC e Dinic usam o `graph`.
  Tipos: `GraphNode { id, label, x, y, note?, tone? }`,
  `GraphEdge { from, to, directed?, label?, tone? }` e
  `GraphDiagramSpec { type: "graph", nodes, edges }`. `x` e `y` são unidades de
  grade (sem layout automático); `label` é o peso ou a capacidade.
  *Teste:* `src/ref/visualLayout.test.ts`, `src/ui/ref/VisualBlocks.test.tsx`
  e `src/lib/entries/graphs/graphs.test.ts` (`T147 AC-3 …`).

### Guarda contra cópia

Se um verbete importado da lib do Neovim passar do limiar da guarda (T145), a
task para em `blocked-owner`, com o trecho e a similaridade no *Log*. O dono
libera caso a caso (decisão de 2026-12-19). A sessão não reescreve o código
para escapar da guarda e não põe exceção por conta própria.

## Out of scope

- Ampliações do grupo, que vêm em tasks próprias.
- O diagrama `grid` (adiado na decisão 4 da heurística).

## Files owned

- `src/lib/entries/graphs/*` (com o `index.ts` e o `outputs.ts` do grupo),
  `src/lib/stress/graphs/*`
- `src/ref/visual.ts`, `src/ref/visualLayout.ts`, `src/ref/visualLayout.test.ts`,
  `src/ui/ref/VisualBlocks.tsx`, `src/ui/ref/VisualBlocks.test.tsx`
- `src/ref/cpp/extraVisuals.test.ts` (só o ramo do tipo novo; ver *Log*)

## Subtasks (one commit each)

- [x] spec — `docs(T147): specify library graphs`
- [x] tests — `test(T147): add failing tests for library graphs`
- [x] models — `feat(T147): add graph diagram types`
- [x] behaviour — `feat(T147): implement library graphs`
- [x] quality — `chore(T147): keep graph edges clear of node notes`
- [x] docs — `docs(T147): record library graphs log`

## Log

- **2026-12-19.** Nota criada a partir de [[Biblioteca e computação competitiva próprias]], com o *Padrão dos verbetes*
  e o escopo do núcleo decididos pelo dono.
- **2026-12-19.** Há passo de modelos: os tipos dos verbetes vêm da T144, mas o
  diagrama `graph` precisa de tipos novos em `src/ref/visual.ts`.
- 2026-12-19 — UNATTENDED CHOICE: a nota pedia "LCA por binary lifting", mas
  `tree/lca.cpp` é ordem de DFS com sparse table (consulta O(1)). O verbete
  importa o arquivo do dono como está e o descreve pelo que ele é; escrever
  binary lifting seria um quinto verbete novo, fora do plano.
- 2026-12-19 — UNATTENDED CHOICE: `directed` é por aresta (padrão `false`);
  peso e capacidade usam o mesmo `label` em texto; arestas opostas entre o
  mesmo par são desenhadas afastadas; laços e arestas para nós inexistentes
  são ignorados.
- 2026-12-19 — UNATTENDED CHOICE: a linha do comentário de `bfs01.cpp` que cita
  o menu do Neovim não vem para o popis (a variante BFS não entra).
- 2026-12-19 — UNATTENDED CHOICE: `src/ref/cpp/extraVisuals.test.ts` entra em
  *Files owned*. O último `else` da checagem de diagramas presumia `sequence`, e
  o tipo novo quebrava o typecheck. O ramo passa a nomear `sequence` e ganha um
  ramo `graph`; nenhuma asserção foi retirada.
- **2026-12-19.** Implementação concluída: `layoutGraph`, os 6 verbetes com as
  saídas e o estresse gravados pelo `lib:oracle`. A guarda contra cópia passou
  sem bloqueio nem exceção. O ramo novo de `extraVisuals.test.ts` foi em commit
  próprio (`test(T147): check graph diagrams apart from sequence ones`).
- **2026-12-19.** Qualidade: `npm run check` verde (7242 testes passam, 2
  pulados); cobertura de `visualLayout.ts` com 100% das linhas e 99,6% dos
  ramos, e os `.ts` do grupo com 100%. Nenhuma tela do app mostra a biblioteca
  ainda, então não há spec E2E a rodar. Depois do `check`, um ajuste só de
  coordenadas nos diagramas de Dijkstra e BFS 0-1 (a aresta cruzava a nota do
  nó 1), conferido com os testes do grupo e do registro.
- **2026-12-19.** Conferência manual pendente: o desenho dos diagramas `graph`
  (rótulos, notas e setas) quando a biblioteca tiver tela.
