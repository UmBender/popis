---
id: ADR-T116-2
title: Motor de lição com cursor parado no erro
status: accepted
kind: decision
date: 2026-12-09
task: T116
builds_on: [ADR-T116-1]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T116-2 Motor de lição com cursor parado no erro

## Context

Na trilha, o dono quer que o cursor não avance até a tecla certa: o erro
conta na precisão, mas não entra no texto. `src/typing/engine.ts` deixa
o erro no texto e é usado pelos treinos Texto e Código, que não mudam.

## Decision

Um motor próprio e puro, `src/typing/learn/lesson-engine.ts`: o estado
guarda alvo, cursor, erros, teclas contadas, último erro e os instantes
de início e fim (do relógio injetado). Só chaves de um caractere contam;
`Backspace`, Ctrl+Backspace, `Shift` e `Dead` são ignoradas (não há
apagar). Precisão = acertos / teclas; WPM = (acertos / 5) por minuto.
Teclas mortas e a unidade de Acentos ficam para a T119, que estende este
motor.

## Alternatives considered

- **Reusar `engine.ts` com uma flag** — mistura duas regras de erro num
  motor que já tem muitos usuários.

## Consequences

Dois motores de digitação coexistem; o registro por tecla (T118) precisa
ler os dois.

## Rollback plan

Remover o motor e voltar a ADR-T116-1 sem trilha (T117 depende dele).
