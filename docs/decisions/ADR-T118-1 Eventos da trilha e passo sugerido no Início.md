---
id: ADR-T118-1
title: Eventos da trilha e passo sugerido no Início
status: accepted
kind: decision
date: 2026-12-09
task: T118
builds_on: [ADR-T116-2]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T118-1 Eventos da trilha e passo sugerido no Início

## Context

O dono pediu que cada tecla das lições entre no `keytrace` e alimente o
painel de evolução (T23) e o treino de pontos fracos (T30), e que fechar
uma unidade sugira o próximo passo no Início. Na trilha o cursor não
avança no erro (ADR-T116-2), então a tecla errada não entra no texto.
Os leitores de estatística conhecem só `typing.code`, `typing.text` e
`typing.weak`, e leem a palavra esperada do evento (`extra.w`).

## Decision

- **Drill novo** `typing.learn` (uma entrada em `DRILLS`), em vez de
  reaproveitar `typing.text`: o config e o kc da trilha não se misturam
  com o treino de Texto (pace, metas e `recommend` filtram por drill).
  Os leitores de pontos fracos e de evolução aceitam o drill novo.
- **Formato do `Stamp` inalterado.** Tecla errada é
  `{ expected: alvo[cursor], typed: tecla, ok: false }` na mesma posição;
  a tecla certa que vem depois é outro `Stamp` com `ok: true`. Nenhum
  dado armazenado muda, então não há migração.
- **Um evento por palavra** (`i` = índice da palavra, `w` = a palavra,
  `iv`, `bad`), `kc = typing.learn.<unidade>`, `config = <layout>|<lição>`.
- **Gravação** ao terminar a lição (aprovada ou não) e ao sair com Esc se
  houve tecla.
- **Início:** a sugestão da trilha aparece quando a próxima lição é a
  primeira de uma unidade que não é a primeira (a anterior acabou de
  fechar, a nova não começou), e tem prioridade sobre o Treino do dia.
  O progresso salvo não guarda ordem cronológica, então "acabou de
  fechar" é lido do estado, sem campo novo.
- `UNATTENDED CHOICE:` as três escolhas acima (drill novo, limite de
  unidade, prioridade sobre o Treino do dia) vêm do plano em lote e
  estão para o dono revisar.

## Alternatives considered

- **Usar `typing.text`** — mistura pace e metas do Texto com a trilha.
- **Campo "unidade fechada em" no progresso** — muda o armazenamento e
  exige migração sem ganho.
- **Sugestão ao lado do Treino do dia** — muda o layout do Início.

## Consequences

Mais leitores precisam conhecer o drill novo; um teste por leitor
cobre isso. A sugestão some assim que a primeira lição da unidade nova é
aprovada. Uma unidade nova repetidamente reprovada mantém a sugestão.

## Rollback plan

Reverter os commits da T118; os eventos `typing.learn` já gravados seriam
descartados por `decodeEvents` (drill desconhecido), sem perda dos outros.
