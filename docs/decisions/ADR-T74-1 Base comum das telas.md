---
id: ADR-T74-1
title: Base comum das telas
status: accepted
kind: decision
date: 2026-12-03
task: T74
builds_on: [ADR-0001]
amends: [ADR-T18-1]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T74-1 Base comum das telas

## Context

A reformulação das telas (T59) precisa de uma base antes de mudar a
aparência. A escala de texto e espaço ficava no topo de `app.css`
(ADR-T18-1), junto de milhares de linhas de estilo, e cada tela repetia o
próprio `setInterval` para o relógio.

## Decision

- A escala fica em `src/ui/scale.css`, importado por `app.css`. Emenda o
  ADR-T18-1, que punha os tokens de texto e espaço em `app.css`. A largura
  da árvore (`--rail`) continua lá.
- Componentes comuns ficam em `src/ui/common/`, cada um com o próprio
  `.css`, que usa só a escala e os tokens de cor.
- As telas leem o tempo pelo hook `useTimer` (`src/ui/useTimer.ts`), com o
  relógio injetado e tique de 100 ms.

## Alternatives considered

- **Manter a escala em `app.css`** — os componentes dependeriam do arquivo
  que a reformulação quer encolher.
- **Migrar já a marcação das telas** — mudaria a aparência, o que o dono
  não quer nesta task.

## Consequences

- Tokens novos de texto ou espaço entram em `scale.css`.
- Os componentes só passam a ser usados nas tasks seguintes.
- Os drills das subpastas, `VimScreen` e `DailyTypingBlock` ainda têm o
  próprio intervalo.

## Rollback plan

Reverter os commits da T74 devolve a escala a `app.css` e os intervalos às
telas.
