---
id: ADR-T141-1
title: Atalhos e resultado da lição
status: accepted
kind: decision
date: 2026-12-16
task: T141
builds_on: [ADR-T77-1, ADR-T140-1]
amends: [ADR-T77-1]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T141-1 Atalhos e resultado da lição

## Context

O ADR-T77-1 disse "sem atalhos novos" na lição de Vim, GDB, Shell e Regex: ao
concluir, o exercício ficava na tela com um aviso e o botão **Treinar**. A
Digitação mostra um cartão de resultado com **Próxima lição**, **Refazer**,
`Enter` e `Esc`. A T141 alinha as quatro lições a essa tela.

## Decision

- Ao concluir, um cartão `LessonResult` substitui o exercício, com
  **Próxima lição**, **Refazer**, **Treinar** (se a lição tem treino) e
  **Voltar à trilha**. Sem próxima lição, mostra `Trilha completa`.
- `Enter` no resultado, fora de controles, faz **Próxima lição**. O atalho
  ignora um evento com `defaultPrevented` e teclas repetidas, para que o
  `Enter` que enviou a última resposta não avance sozinho.
- `Esc` volta à trilha em Entender, Ver, Praticar e no resultado. O atalho
  ignora um evento com `defaultPrevented`: no Praticar do Vim, `Esc` é tecla
  do editor (o campo do exercício o consome) e não sai da lição; lá se sai por
  `:q` ou pelo botão.
- O resto do ADR-T77-1 (três etapas, onde a lição abre, nada toca sozinho,
  foco) continua valendo.

## Alternatives considered

- **Manter o aviso no exercício** — destoa da Digitação e deixa o
  exercício aceitar teclas depois do fim.
- **`Esc` sempre sai, inclusive no editor do Vim** — tiraria do editor uma
  tecla que o exercício precisa.

## Consequences

- Os testes que refaziam o exercício depois do fim usam **Refazer**.
- O contador de exercícios e de erros mora no exercício e some com ele.

## Rollback plan

Reverter os commits da T141; a lição volta ao aviso do ADR-T77-1.
