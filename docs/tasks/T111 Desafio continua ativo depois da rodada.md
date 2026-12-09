---
id: T111
title: Desafio continua ativo depois da rodada
status: in-progress
wave: 0
branch: fix/challenge-mode-sticks
depends_on: []
adrs: []
tags: [task]
---

# T111 Desafio continua ativo depois da rodada

## Goal

Terminar ou abandonar uma rodada de desafio devolve o treino ao modo normal.

## Bug

O `App` só sai do modo desafio ao trocar de item na árvore, ir ao início ou
usar o **Jogar de novo** do bloco de desafio.

**Abandonar (o mais grave):** abrir um link de desafio de GDB Comandos,
**Começar desafio**, `Esc` e escolher o nível 3.

- **Esperado:** o nível 3 é salvo e o botão **Desafiar** aparece.
- **Obtido:** o nível 3 aparece marcado, mas `popis.gdb` não é gravado, e
  ao sair e voltar o treino está no nível 1. **Desafiar** não aparece.

**Terminar:** jogar o desafio até o fim e apertar `Enter` (jogar de novo do
próprio treino) ou `Esc`.

- **Esperado:** a rodada nova e a configuração não têm nada do desafio.
- **Obtido:** o bloco **Resultado do desafio**, com o placar antigo, fica
  embaixo da rodada nova e da configuração. No Cálculo, o `Esc` do resultado
  também leva à configuração com o bloco e sem **Desafiar**.

Pelo código (não conferido no navegador): enquanto a rodada abandonada não
tem placar, `viewSeed` continua devolvendo a seed do desafio.

## Spec

- **AC-1** — Sair de uma rodada de desafio com `Esc` volta ao modo normal: a
  configuração salva é lida e gravada. *Test:*
  `tests/regressions/T111-challenge-mode-sticks.test.tsx`.
- **AC-2** — O jogar de novo e o `Esc` do resultado do treino saem do modo
  desafio, com seed nova. *Test:* o mesmo arquivo.

- **AC-1** vale para o Cálculo (`Esc` no meio da rodada) e para os treinos
  com tela própria (`Esc` de volta à configuração).
- **AC-2** vale para o jogar de novo por `Enter` e pelo botão do resultado do
  treino. A rodada nova começa direto, com a configuração salva.

## Files owned

- `src/ui/App.tsx`
- `tests/regressions/T111-challenge-mode-sticks.test.tsx`

## Subtasks

- [ ] Testes de regressão vermelhos
- [ ] Sair do modo desafio ao abandonar ou repetir a rodada
- [ ] Gates verdes

## Log

- 2026-12-08: nota criada (ADR-T108-1), nas conferências manuais antes do
  push da `main` (`fec8fd8`).
