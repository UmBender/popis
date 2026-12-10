---
id: T125
title: Cobertura abaixo dos limiares na main
status: in-progress
branch: task/T125-coverage-thresholds
depends_on: []
adrs: []
tags: [task]
---

# T125 Cobertura abaixo dos limiares na main

## Goal

`npm run check:full` volta a passar na `main`.

## Spec

Achado durante a T28, em arquivos que a branch dela não muda.

- **Como reproduzir:** `npm run coverage`.
- **Esperado:** nenhum `ERROR: Coverage for …`.
- **Obtido:** `src/typing/**` com 99,6% de ramos (limiar 100%):
  `engine.ts` (linhas 136–137), `notebook/normalize.ts` (13) e
  `notebook/plan.ts` (78). `src/ui/**` abaixo em linhas, funções,
  instruções e ramos: o maior buraco é `NotebookTypingScreen.tsx`
  (88% das linhas).

Na `main`, os trechos descobertos são de dois tipos:

- **Comportamento sem teste** na tela do Notebook: sair com Esc ou pelo
  *Voltar à lista*, recomeçar com Ctrl+Enter ou *Jogar de novo*, Tab
  ignorado, composição (IME), clique no código, setas de tendência
  *mais lento* e *estável*, troca de aba, ordem das linhas com mais erros,
  marcas de espaço e de quebra de linha erradas, teclas depois do fim.
- **Ramos mortos**, fallbacks que nenhuma entrada alcança:
  `typed[i - 1] ?? ""` em `engine.ts` (sempre `i > floor ≥ 0`),
  `exec(line)?.[0] ?? ""` em `normalize.ts` (`/^[ \t]*/` sempre casa),
  `find(…) ?? null` em `plan.ts` (o id sorteado vem dos templates
  listados) e, na tela, `latest.current === null` em `restart` e no
  `onKeyDown` (só existem com a partida aberta) e a soma de uma linha já
  listada em `worst` (cada linha do template está num único passo, então
  as chaves nunca se repetem).

Critérios:

- **AC-1** — o comportamento sem teste da tela do Notebook tem testes de
  componente. *Testes* (`src/ui/NotebookTypingScreen.test.tsx`, bloco
  `notebook typing screen: controls`):
  - `Escape during a template returns to the list`
  - `Voltar à lista on the result returns to the list`
  - `Ctrl+Enter restarts the template from the start`
  - `Ctrl+Enter in Início de prova restarts the contest sequence`
  - `Jogar de novo types the same template again`
  - `Tab is swallowed and types nothing`
  - `input during composition is ignored until composition ends`
  - `clicking the code focuses the input`
  - `keys after the result change nothing`
  - `the list shows the slower and steady trend arrows`
  - `choosing another Digitação tab calls onSelectTab`
  - `choosing a tab without onSelectTab does nothing`
  - `worst lines are listed from most to fewest errors`
  - `a wrong space and a wrong line break are marked`
- **AC-2** — os ramos mortos saem por refatoração sem mudar comportamento
  (`charAt`, `replace` da indentação, sorteio entre os templates achados,
  `latest.current as Session`, `worst` concatenado). *Testes:* os testes
  existentes de `src/typing/engine.test.ts`,
  `src/typing/notebook/*.test.ts` e `src/ui/NotebookTypingScreen.test.tsx`
  continuam passando.
- **AC-3** — `npm run coverage` passa sem baixar nenhum limiar de
  `vite.config.ts`. *Teste:* `npm run check:full` verde.

## Out of scope

- Mudar comportamento.
- Ramos que só o `?.`/`??` de tipos alcança e que não impedem os limiares
  continuam como estão.

## Files owned

- `src/ui/NotebookTypingScreen.test.tsx`
- `src/ui/NotebookTypingScreen.tsx` (só refatoração, AC-2)
- `src/typing/engine.ts`, `src/typing/notebook/normalize.ts`,
  `src/typing/notebook/plan.ts` (só refatoração, AC-2)

## Subtasks (one commit each)

- [ ] spec — `docs(T125): specify coverage acceptance criteria`
- [ ] tests — `test(T125): cover the notebook screen controls`
- [ ] models — sem modelos novos
- [ ] behaviour — sem comportamento novo
- [ ] quality — `refactor(T125): drop unreachable fallbacks`
- [ ] docs — `docs(T125): record coverage log`

## Log

- 2026-12-10 — registrada durante a T28.
