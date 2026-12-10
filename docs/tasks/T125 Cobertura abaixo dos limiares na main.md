---
id: T125
title: Cobertura abaixo dos limiares na main
status: todo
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
- **AC-1** — testes cobrem os trechos até `npm run coverage` passar, sem
  baixar nenhum limiar.

## Out of scope

- Mudar comportamento.

## Files owned

- Testes de `src/typing/` e de `src/ui/NotebookTypingScreen.tsx`

## Log

- 2026-12-10 — registrada durante a T28.
