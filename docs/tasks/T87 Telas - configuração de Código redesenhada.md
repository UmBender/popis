---
id: T87
title: Telas - configuração de Código redesenhada
status: todo
wave: 0
branch: task/T87-code-config
depends_on: [T86]
adrs: []
tags: [task]
---

# T87 Telas - configuração de Código redesenhada

## Goal

As telas de configuração do grupo Código, principalmente as de Digitação,
passam à mesma estrutura e aos mesmos controles da T86.

## Pedido do dono (2026-12-04)

- Os problemas das telas de Cálculo valem também para as de Código,
  principalmente Digitação.

## O que está hoje

Em Digitação → Texto: seletores pequenos de larguras diferentes, quatro
caixas `[x]` espalhadas em uma linha, "Meta no ritmo" com explicação solta
ao lado, e o treino, o histórico e a configuração empilhados sem
separação.

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: Digitação (Código, Texto, Pontos fracos) usa os blocos, os
  controles e o centramento da T86.
- **AC-2**: configuração, área de digitação e desempenho são blocos
  separados.
- **AC-3**: as opções de Texto ficam agrupadas por assunto (conteúdo,
  duração, ritmo), com textos revistos.
- **AC-4**: Vim, GDB, Shell e Regex seguem o mesmo padrão nas telas de
  escolha e configuração.
- **AC-5**: nenhuma caixa em estilo `[x]` resta no app; sem rolagem
  horizontal em 390 px.

## A resolver no spec

- Mostrar ao dono um protótipo de Digitação → Texto antes de implementar.

## Out of scope

- As rodadas e os resultados (T85) e o conteúdo das aulas.

## Files owned

- As telas de Código em `src/ui/`, `src/ui/common/`, `src/ui/app.css`,
  `docs/proposals/telas/`, `tests/`

## Subtasks (one commit each)

- [ ] spec — `docs(T87): …`
- [ ] tests — `test(T87): …`
- [ ] models — `feat(T87): …`
- [ ] behaviour — `feat(T87): …`
- [ ] quality — `chore(T87): …`
- [ ] docs — `docs(T87): …`

## Log

- 2026-12-04: nota criada a pedido do dono.
