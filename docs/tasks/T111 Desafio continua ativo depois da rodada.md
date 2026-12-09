---
id: T111
title: Desafio continua ativo depois da rodada
status: review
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
  `tests/regressions/T111-challenge-mode-sticks.test.ts`.
- **AC-2** — O jogar de novo e o `Esc` do resultado do treino saem do modo
  desafio, com seed nova. *Test:* o mesmo arquivo.

- **AC-1** vale para o Cálculo (`Esc` no meio da rodada) e para os treinos
  com tela própria (`Esc` de volta à configuração).
- **AC-2** vale para o jogar de novo por `Enter` e pelo botão do resultado do
  treino. A rodada nova começa direto, com a configuração salva.

## Files owned

- `src/ui/App.tsx`
- `tests/regressions/T111-challenge-mode-sticks.test.ts`

## Subtasks

- [x] Testes de regressão vermelhos
- [x] Sair do modo desafio ao abandonar ou repetir a rodada
- [x] Gates verdes

## Log

- 2026-12-08: nota criada (ADR-T108-1), nas conferências manuais antes do
  push da `main` (`fec8fd8`).
- 2026-12-09: corrigido. **Causa:** o `App` não tinha como saber que um
  treino voltou à configuração ou repetiu a rodada. **Correção:** o desafio
  termina quando o treino passa da rodada para a configuração, e no `Esc` do
  Cálculo. O jogar de novo é reconhecido pelo pedido de uma seed depois do
  placar, sem sair da rodada: o `App` remonta a tela fora do desafio e
  aciona o botão de começar. Isso mantém a mudança só no `App.tsx`.
- Regressão: `tests/regressions/T111-challenge-mode-sticks.test.ts`.
- No Vim o `Esc` no meio da rodada é tecla do editor; a saída é `:q`, que
  também encerra o desafio.
- Conferência extra, com um teste temporário não commitado: abandonar a
  rodada encerra o desafio nos 19 treinos desafiáveis. Pelo resultado, `Esc`
  e `Enter` foram conferidos nos treinos que terminam pelo relógio (não em
  `regex-practice`, `compile-read`, `wa-hunt` e `typing`; o Regex está no
  teste de regressão).
- Passos de testes de AC e de modelos não se aplicam: é correção de bug, sem
  tipos novos.
- Gates: `npm run check` verde (345 arquivos, 6397 testes);
  `npm run coverage` sem erro (`src/ui` com 97,11% de ramos, limiar mantido);
  `npm run test:e2e` com 123 testes passando; `npm run test:fuzz` com 388
  testes passando.
