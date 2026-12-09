---
id: ADR-T116-1
title: Layouts de teclado e mapas tecla-dedo
status: accepted
kind: decision
date: 2026-12-09
task: T116
builds_on: []
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T116-1 Layouts de teclado e mapas tecla-dedo

## Context

A trilha de digitação (T116–T119) ensina a digitar sem olhar e mostra o
dedo da próxima tecla. O dono quer US e ABNT2, escolhidos na config.

## Decision

`src/typing/learn/layouts.ts` guarda, por layout, as quatro fileiras
(caracteres sem e com Shift) e o dedo de cada tecla, como no protótipo
`docs/proposals/telas/b/trilha-digitacao.html`. `keyStroke(layout, ch)`
diz a tecla, se precisa de Shift e o dedo; o espaço é do polegar. O
padrão é **ABNT2**. Sem US-Internacional. Teclas mortas (`´ ~ ^ \``) só
aparecem no mapa; tratá-las é da T119.

## Alternatives considered

- **Ler o layout do sistema** (`navigator.keyboard`) — não existe em
  todos os navegadores e não é puro.
- **Um mapa só (US)** — o dono digita em ABNT2.

## Consequences

O currículo e o teclado virtual (T117) usam o mesmo mapa. Um layout novo
é uma entrada nova em `LAYOUTS`.

## Rollback plan

Remover `src/typing/learn/` (nada fora dele depende disso na T116).
