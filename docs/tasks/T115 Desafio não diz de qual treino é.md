---
id: T115
title: Desafio não diz de qual treino é
status: todo
wave: 0
branch: fix/challenge-drill-label
depends_on: []
adrs: []
tags: [task]
---

# T115 Desafio não diz de qual treino é

## Goal

A sala de espera e o resultado copiado identificam o treino sem ambiguidade.

## Bug

- **Reproduzir:** criar um desafio em GDB Comandos ou Regex Prática e abrir o
  link.
- **Esperado:** o nome diz o treino (`GDB Comandos`, `Regex Prática`).
- **Obtido:** `Comandos` e `Prática`; o texto de **Copiar resultado** usa o
  mesmo rótulo. Pelo código (`challengeLabel`), o mesmo vale para os outros
  rótulos curtos da árvore.

## Spec

- **AC-1** — Os 19 treinos têm rótulos de desafio distintos, com o nome do
  grupo quando o rótulo da árvore não basta. *Test:*
  `tests/regressions/T115-challenge-drill-label.test.tsx`.

## Files owned

- `src/ui/App.tsx`
- `tests/regressions/T115-challenge-drill-label.test.tsx`

## Log

- 2026-12-08: nota criada (ADR-T108-1), nas conferências manuais antes do
  push da `main` (`fec8fd8`).
