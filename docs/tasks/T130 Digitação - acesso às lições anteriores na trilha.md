---
id: T130
title: Digitação - acesso às lições anteriores na trilha
status: review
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

Comportamento esperado em `UnitRow`:

- Unidades futuras bloqueadas (`locked === true`): continuam sem `<details>` e
  sem botões de lição, exibindo `<strong>{unit.title}</strong>` e
  `libera ao fechar a unidade {number - 1}`.
- Unidades já desbloqueadas ou concluídas (`locked === false`): renderizam um
  `<details>` com `<summary className="unit-summary">` exibindo o título da
  unidade e a contagem `{done}/{total} concluídas`, contendo `.unit-lessons`
  com todos os botões de lição da unidade.
- Estado inicial de abertura: a unidade atual (`unit === nextUnit`) começa
  aberta (`open = true`); unidades concluídas (incluindo todas as unidades
  quando `nextUnit === null`) começam recolhidas (`open = false`) e expandem ao
  clicar no `<summary>`. Ao trocar de layout (`ABNT2` / `US`), o estado de
  abertura reinicia para o padrão daquele layout.

Critérios de aceitação e testes que os provam:

- **AC-1** — unidades concluídas continuam permitindo abrir e refazer qualquer
  uma de suas lições (unidade atual aberta por padrão e anteriores recolhidas
  com contagem `X/Y concluídas`, expansíveis ao clicar no `<summary>`):
  - `src/ui/TypingLearnScreen.test.tsx`: `completed units start collapsed with progress count and expand to show all lesson chips`
  - `src/ui/TypingLearnScreen.flow.test.tsx`: `expanding a completed unit opens any of its lessons for re-practice`
- **AC-2** — ao concluir toda a trilha (`nextUnit === null`), todas as unidades
  continuam acessíveis para re-treino:
  - `src/ui/TypingLearnScreen.flow.test.tsx`: `completed track keeps every unit expandable and playable`
- **AC-3** — unidades futuras bloqueadas continuam mostrando que dependem da
  unidade anterior e sem lições clicáveis:
  - `src/ui/TypingLearnScreen.test.tsx`: `path lists every unit and locks the units after the current one`
  - `src/ui/TypingLearnScreen.test.tsx`: `locked future units show the lock hint and render no lesson buttons or details`
- **AC-4** — refazer uma lição já concluída não perde o progresso já gravado e
  registra os eventos normalmente (tanto ao passar quanto ao reprovar):
  - `src/ui/TypingLearnScreen.test.tsx`: `replaying a passed lesson preserves all progress and records events on pass and fail`

## Out of scope

- Mudar o tamanho, quantidade de estágios ou metas das lições ([[T131 Digitação - lições mais longas e graduais em três estágios]]).
- Reformulação estética da tela de *Aprender* ([[T132 Digitação - alinhar estética do Aprender aos outros módulos]]).

## Files owned

- `src/ui/TypingLearnScreen.tsx`
- `src/ui/TypingLearnScreen.css`
- `src/ui/TypingLearnScreen.test.tsx` e `src/ui/TypingLearnScreen.flow.test.tsx`

## Subtasks (one commit each)

- [x] spec — `docs(T130): specify access to previous typing lessons`
- [x] tests — `test(T130): test reopening completed units and lessons`
- [x] behaviour — `feat(T130): keep completed units and lessons accessible`
- [x] quality — `chore(T130): clean up typing learn unit rows`
- [x] docs — `docs(T130): mark task ready for review`

## Log

- 2026-12-14 — task criada.
- 2026-12-14 — spec fechado (AC-1..AC-4 com nomes dos testes); passo de modelos omitido porque a mudança é apenas de UI em `UnitRow` (`TypingLearnScreen.tsx`), sem novos tipos ou assinaturas exportadas.
- 2026-12-14 — UNATTENDED CHOICE: quando `nextUnit === null` (trilha completa), todas as unidades iniciam recolhidas (`open = false`) como `<details>` expansíveis com `X/Y concluídas`, mantendo comportamento uniforme para todas as unidades concluídas.
- 2026-12-14 — behaviour implementado em `TypingLearnScreen.tsx` (`UnitRow` com `<details open={current}>`, `<summary className="unit-summary">` com contagem `{done}/{total} concluídas`, chave incluindo `layout` e `current` para reiniciar o estado ao trocar de layout) e `TypingLearnScreen.css`.
- 2026-12-14 — quality: removido estado local redundante em `UnitRow` (mantendo `<details open={current}>` nativo) e adicionado teste para reset da expansão ao trocar o layout (`ABNT2` / `US`). Cobertura direcionada em `src/ui/TypingLearnScreen.tsx`: 100% statements/functions/lines e 97,46% branches. Verificado `npm run typecheck`, `npm run format:check`, `npm run build`, `npx eslint --max-warnings 0` nos arquivos alterados e `npm run test` (403 arquivos, 6912 testes passando; 2 testes `hasSystemdRun()` ignorados no sandbox). `npm run lint` completo atingiu o teto `MemoryHigh` de 1280 MiB compartilhado com o agente no cgroup (será revalidado pelo runner no `npm run check` após o encerramento da sessão), e `tests/e2e/typing-learn.spec.ts` não pôde rodar no sandbox por ausência do binário do Chromium.
- 2026-12-14 — Manual checks: expandir uma unidade concluída em *Digitação → Aprender*, refazer uma lição anterior e conferir visualmente o `<summary>` e o triângulo de expansão nos layouts `ABNT2` e `US`.
