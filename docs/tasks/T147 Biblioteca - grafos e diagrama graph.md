---
id: T147
title: Biblioteca - grafos e diagrama graph
status: todo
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
  - LCA por binary lifting, de `~/.config/nvim/lib/tree/lca.cpp`.

  O estresse vem de `~/.config/nvim/tests/`.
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
  *Teste:* `src/lib/entries.test.ts`, `src/lib/guard/guard.test.ts` e
  `src/lib/outputs.test.ts`, depois de `npm run lib:oracle -- <grupo> --write`.
- **AC-3** — **Diagrama `graph`** (`src/ref/visual.ts`, `src/ref/visualLayout.ts`):
  nós e arestas com direção, peso ou capacidade opcionais e destaque por tom,
  dentro do viewBox, sem rolagem em 390 px. Os verbetes de Dijkstra, ordenação
  topológica, SCC e Dinic usam o `graph`.
  *Teste:* `src/ref/visualLayout.test.ts` e `src/ui/ref/VisualBlocks.test.tsx`
  (`T147 AC-3 …`).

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

## Subtasks (one commit each)

- [ ] spec — `docs(T147): specify library graphs`
- [ ] tests — `test(T147): add failing tests for library graphs`
- [ ] behaviour — `feat(T147): implement library graphs`
- [ ] quality — `chore(T147): …`
- [ ] docs — `docs(T147): record library graphs log`

## Log

- **2026-12-19.** Nota criada a partir de [[Biblioteca e computação competitiva próprias]], com o *Padrão dos verbetes*
  e o escopo do núcleo decididos pelo dono.
- **Sem passo de modelos:** os tipos vêm da T144.
