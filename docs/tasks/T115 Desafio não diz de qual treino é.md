---
id: T115
title: Desafio não diz de qual treino é
status: review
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
  `tests/regressions/T115-challenge-drill-label.test.ts`.

## Files owned

- `src/ui/App.tsx`
- `tests/regressions/T115-challenge-drill-label.test.ts`

## Log

- 2026-12-08: nota criada (ADR-T108-1), nas conferências manuais antes do
  push da `main` (`fec8fd8`).
- 2026-12-09: `challengeLabel` virou função exportada de `App.tsx` (commit
  `refactor`) e ganhou uma tabela com `Vim Movimento`, `Vim Edição`,
  `GDB Comandos`, `GDB Saída`, `Regex Prática`, `Digitação Código`,
  `Digitação Texto` e `ICPC Placar`; os demais rótulos ficam como estavam.
  O teste é `.test.ts` (o Vitest só inclui `tests/**/*.test.ts`), por isso a
  *Files owned* mudou de `.tsx`. Os 19 rótulos já eram distintos; o bug era
  a ambiguidade, então o teste também fixa os valores.
  UNATTENDED CHOICE: os prefixos `Vim`, `Digitação` e `ICPC` além dos dois
  do dono. Conferência manual: criar um desafio em GDB Comandos e abrir o
  link.
