---
id: ADR-T76-1
title: Rodada limpa com barra fixa e retorno efêmero
status: proposed
kind: decision
date: 2026-12-03
task: T76
builds_on: [ADR-T19-1, ADR-T74-1]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T76-1 Rodada limpa com barra fixa e retorno efêmero

## Context

A proposta `docs/proposals/Reformulação das telas.md` (D4, R2, U5) mostrou
que a rodada exibe mais do que o necessário para responder: barra com
métricas livres (`erros`, `alvo`, …), fila de veredictos `Submissões`, linha
"Pulada" que não some, painéis de opções e histórico, e três dicas na barra
de status. O dono quer só questão, campo, opções, tempo, acertos e a dica
Esc para sair. A T76 roda sem o dono (batch), então as escolhas pequenas
seguem os padrões recomendados do plano.

## Decision

- `RoundBar` (ADR-T19-1) passa a aceitar só os rótulos `tempo` e `acertos`
  (tipo `RoundLabel`); `tempo` é obrigatório em toda tela.
- Enquanto a rodada corre (`onRunning(true)`, status `JOGANDO`), as telas
  não renderizam `data-panel="options"`, `"history"` nem `"reference"`, nem
  a fila `Submissões`. O material que a resposta exige (código, saída,
  arquivo, buffer do Vim, prévia do caret fantasma) faz parte da questão e
  fica.
- O retorno de erro ou pulada passa por um único componente,
  `RoundFeedback` (`src/ui/round/RoundFeedback.tsx`), visível por
  `FLASH_MS = 1000` ms medidos pelo relógio injetado e por `setTimeout`
  (testado com `vi.useFakeTimers()`), via o hook `useFlash`.
- A fila de veredictos sai da rodada e vai para o resultado
  (`ResultsScreen`).
- A barra de status da rodada mostra uma dica só: `Esc sair`
  (`ROUND_HINTS`). No Vim, onde Esc é tecla do editor, a dica única é
  `:q sair` (`VIM_ROUND_HINTS`). Ctrl+Enter e Ctrl+Shift+Enter continuam
  funcionando e seguem listados na ajuda (`?`).

## Alternatives considered

- **Esconder os elementos só com CSS** — o DOM continuaria com painéis e
  fila; os testes de componente não provariam nada.
- **Retorno até a próxima tecla** — some cedo demais quando a pessoa já
  digita a próxima resposta, e não some se ela parar; 1 s é o padrão do
  plano.
- **Manter `Esc sair` também no Vim** — Esc não sai do Vim; a dica mentiria.

## Consequences

- Os testes que esperavam a fila, a linha "Pulada" fixa ou painéis durante
  a rodada mudam junto (passo de testes da T76).
- Quem quiser ver métricas como WPM, erros ou ritmo-alvo as vê no resultado
  da tela, não durante a rodada.

## Rollback plan

Reverter os commits `feat(T76)` e escrever um ADR `kind: rollback`; o
`RoundBar` volta a aceitar métricas livres.
