---
id: T91
title: Telas - caixas de seleção restantes
status: todo
wave: 0
branch: task/T91-remaining-checkboxes
depends_on: [T89, T90]
adrs: []
tags: [task]
---

# T91 Telas - caixas de seleção restantes

## Goal

Nenhuma caixa em estilo `[x]` resta no app.

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: os grupos de erro (Ler o erro) e as classes de bug (Caça ao WA)
  usam o cartão marcável da T86.
- **AC-2**: "CE conta penalidade" (Placar) e "Bloco de digitação" (Diário)
  usam o interruptor da T86.
- **AC-3**: os itens do Guia e as linhas marcáveis do Regex mostram um
  quadradinho com ✓ desenhado, com a linha inteira clicável, sem relevo de
  cartão; Tab e Espaço funcionam.
- **AC-4**: o CSS `[x]` de `src/ui/app.css` é apagado e nenhuma tela mostra
  `[x]` ou `[ ]`; sem rolagem horizontal em 390 px.

## Decisões do dono (2026-12-04)

- Fora do grupo Código, só a troca das caixas.
- Um controle por natureza: listas em cartão marcável; liga/desliga em
  interruptor; itens do Guia e linhas do Regex em quadradinho com ✓.

## Out of scope

- Redesenho das telas de Maratona, do Diário e do Guia.

## Files owned

- `src/ui/CompileScreen.tsx`, `src/ui/WaScreen.tsx`,
  `src/ui/IcpcScreen.tsx`, `src/ui/GuideScreen.tsx`,
  `src/ui/DailyScreen.tsx`, `src/ui/regex/MatchLines.tsx`,
  `src/ui/common/`, `src/ui/app.css`, `tests/`

## Subtasks (one commit each)

- [ ] spec — `docs(T91): …`
- [ ] tests — `test(T91): …`
- [ ] models — `feat(T91): …`
- [ ] behaviour — `feat(T91): …`
- [ ] quality — `chore(T91): …`
- [ ] docs — `docs(T91): …`

## Log

- 2026-12-04: nota criada na divisão da T90.
