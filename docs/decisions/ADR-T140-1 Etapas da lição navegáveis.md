---
id: ADR-T140-1
title: Etapas da lição navegáveis
status: accepted
kind: decision
date: 2026-12-16
task: T140
builds_on: [ADR-T77-1]
amends: [ADR-T77-1]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T140-1 Etapas da lição navegáveis

## Context

O ADR-T77-1 fixou as três etapas da lição (Entender, Ver, Praticar) com um
indicador somente de leitura (`ol` com `aria-current`). A Digitação mostra os
estágios da lição como botões em que se clica para ir direto ao estágio. A
T140 alinha as lições de Vim, GDB, Shell e Regex a essa tela.

## Decision

- O indicador de etapas passa a ser um grupo `Etapas` de botões (`1/3 Entender`,
  `2/3 Ver`, `3/3 Praticar`). A etapa atual é o botão primário, com
  `aria-current="step"`; clicar em qualquer um vai direto à etapa.
- `Etapa anterior`, `Próxima etapa` e `Pular para Praticar` continuam.
- O texto `Etapa k de 3 · nome` fica no DOM só para leitor de tela.
- Nenhuma etapa é trancada. O resto do ADR-T77-1 (três etapas, onde a lição
  abre, nada toca sozinho, foco, sem atalhos novos) continua valendo.

## Alternatives considered

- **Manter a lista só de leitura** — destoa da Digitação e obriga a passar por
  `Próxima etapa` para voltar a uma etapa.

## Consequences

- Os testes que liam a lista `Etapas` leem agora o grupo de botões.

## Rollback plan

Reverter os commits da T140; o indicador volta a ser a lista do ADR-T77-1.
