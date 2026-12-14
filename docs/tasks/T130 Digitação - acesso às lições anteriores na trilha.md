---
id: T130
title: Digitação - acesso às lições anteriores na trilha
status: todo
branch: task/T130-typing-learn-previous-lessons
depends_on: [T117]
adrs: []
tags: [task]
---

# T130 Digitação - acesso às lições anteriores na trilha

## Goal

Na tela *Aprender* de digitação (`TypingLearnScreen`), o usuário mantém acesso a
todas as unidades e lições já desbloqueadas ou concluídas, inclusive depois de
avançar de unidade ou concluir a trilha inteira.

## Spec

Hoje `UnitRow` em `src/ui/TypingLearnScreen.tsx` só renderiza os botões das
lições quando `current === true` (`unit === nextUnit`). O motor
(`isLessonUnlocked` em `src/typing/learn/curriculum.ts`) já libera todas as
lições anteriores.

Critérios iniciais (fechar os nomes dos testes no passo de spec):

- **AC-1** — unidades concluídas continuam permitindo abrir e refazer qualquer
  uma de suas lições (ex.: bloco recolhível/acordeão com a unidade atual aberta
  por padrão e as anteriores acessíveis ao expandir).
- **AC-2** — ao concluir toda a trilha (`nextUnit === null`), todas as unidades
  continuam acessíveis para re-treino.
- **AC-3** — unidades futuras bloqueadas continuam mostrando que dependem da
  unidade anterior e sem lições clicáveis.
- **AC-4** — refazer uma lição já concluída não perde o progresso já gravado e
  registra os eventos normalmente.

## Out of scope

- Mudar o tamanho, quantidade de estágios ou metas das lições ([[T131 Digitação - lições mais longas e graduais em três estágios]]).
- Reformulação estética da tela de *Aprender* ([[T132 Digitação - alinhar estética do Aprender aos outros módulos]]).

## Files owned

- `src/ui/TypingLearnScreen.tsx`
- `src/ui/TypingLearnScreen.css`
- `src/ui/TypingLearnScreen.test.tsx` e `src/ui/TypingLearnScreen.flow.test.tsx`

## Subtasks (one commit each)

- [ ] spec — `docs(T130): specify access to previous typing lessons`
- [ ] tests — `test(T130): test reopening completed units and lessons`
- [ ] behaviour — `feat(T130): keep completed units and lessons accessible`
- [ ] quality — `chore(T130): clean up typing learn unit rows`
- [ ] docs — `docs(T130): mark task ready for review`

## Log

- 2026-12-14 — task criada.
