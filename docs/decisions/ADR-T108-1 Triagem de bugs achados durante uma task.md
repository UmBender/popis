---
id: ADR-T108-1
title: Triagem de bugs achados durante uma task
status: accepted
kind: decision
date: 2026-12-08
task: T108
builds_on: [ADR-T81-2]
amends: [ADR-T81-2]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T108-1 Triagem de bugs achados durante uma task

## Context

A auditoria do batch (ADR-T81-2) congelava toda a pasta
`tests/regressions/`. Uma task que achava um bug no próprio código e seguia
o `AGENTS.md` (teste de regressão antes da correção) era bloqueada. Também
não estava escrito o que fazer com um bug que não é da feature.

## Decision

1. **Bug da própria feature** (introduzido pelos commits da task): a sessão
   corrige na branch da task, com o teste de regressão vermelho antes da
   correção. Não cria task nova.
2. **Bug de fora** (já existe na base da task): vira uma task de correção
   dedicada, uma nota nova em `docs/tasks/` com status `todo`. A feature não
   o corrige. Se ele impede os gates da task, ela para como `blocked-owner`
   citando a task nova.
3. **A auditoria congela só os testes de regressão que existem na base da
   task.** Os que a task cria podem ser adicionados e reparados; as demais
   checagens (contagem, `.skip`, valores alterados no relatório) continuam
   valendo para eles. Renomear conta como apagar.

## Alternatives considered

- **Corrigir na feature qualquer bug achado.** Mistura mudanças sem relação
  na mesma revisão e no mesmo rollback.
- **Abrir task também para bug da própria feature.** A feature iria para
  revisão sabidamente quebrada.
- **Tirar `tests/regressions/` da auditoria.** Uma sessão poderia afrouxar
  um teste de regressão antigo.

## Consequences

Um bug de fora que bloqueia os gates ainda para a task, agora com a
correção já registrada. A nota criada numa branch de task só chega à `main`
no merge dela.

## Rollback plan

Reverter os commits da T108 e marcar este ADR como `reverted` com um ADR
`kind: rollback`.
