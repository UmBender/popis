---
id: T131
title: Digitação - lições mais longas e graduais em três estágios
status: review
branch: task/T131-typing-learn-three-stages
depends_on: [T116, T117]
adrs: ["[[ADR-T131-1 Lições de digitação em três estágios e migração v2]]"]
tags: [task]
---

# T131 Digitação - lições mais longas e graduais em três estágios

## Goal

Tornar a trilha de *Aprender* de digitação mais longa e gradual: cada atividade
passa a ter **3 estágios** em sequência — uma rodada curta, uma rodada longa e
uma rodada com ritmo/tempo mínimo para liberar a próxima atividade.

## Spec

Cada lição passa a conter 3 sub-estágios (`LessonStage = 1 | 2 | 3`) descritos
em [[ADR-T131-1 Lições de digitação em três estágios e migração v2]]:

1. **1/3 Curta:** alvo nominal de `65` caracteres (`STAGE_LENGTHS[1]`),
   critério apenas de precisão (`0.95`, ou `0.97` em `unit-test`).
2. **2/3 Longa:** alvo nominal de `200` caracteres (`STAGE_LENGTHS[2]`),
   critério apenas de precisão.
3. **3/3 Ritmo:** alvo nominal de `150` caracteres (`STAGE_LENGTHS[3]`),
   critério de precisão **e** ritmo/tempo (`wpm >= wpmTarget` e
   `elapsedMs <= maxSeconds * 1000`), com `UNIT_WPM_TARGETS` progressivo de
   `12` ppm (`home-row`) até `30` ppm (`final`) e
   `maxSeconds = Math.ceil(((150 / 5) / wpmTarget) * 60)`:
   - `home-row`: `12` ppm (`150` s)
   - `index`: `15` ppm (`120` s)
   - `top-1`: `15` ppm (`120` s)
   - `top-2`: `18` ppm (`100` s)
   - `bottom`: `18` ppm (`100` s)
   - `shift`: `20` ppm (`90` s)
   - `numbers`: `20` ppm (`90` s)
   - `punctuation`: `24` ppm (`75` s)
   - `accents`: `24` ppm (`75` s)
   - `cp-1`: `25` ppm (`72` s)
   - `cp-2`: `25` ppm (`72` s)
   - `final`: `30` ppm (`60` s)

### Decisões fechadas

- **Apresentação na trilha:** 3 sub-estágios dentro de cada lição (`1/3 Curta`,
  `2/3 Longa`, `3/3 Ritmo`), mantendo a lista de lições da unidade compacta
  (um chip por lição com contagem `X/3`).
- **Métrica do estágio 3:** exibir ambos — tempo máximo em segundos e PPM mínimo
  equivalente (ex.: `até 60 s · ≥ 30 ppm`).
- **Desbloqueio e re-treino:** estágios abrem em `1 → 2 → 3`; a lição seguinte
  só libera após passar nos 3 estágios; estágios e lições concluídos seguem
  rejogáveis (compatível com T130).
- **Migração de progresso salvo (`src/storage/typing-learn.ts`):** registros
  legados com `version: 1` (sem `stages`) migram os IDs de `passed` como
  apenas estágio `1` concluído (`[1]`), exigindo completar os estágios `2` e
  `3` para concluir a lição no novo currículo.

### Critérios de aceitação e testes que os provam

- **AC-1** — cada atividade gera os 3 estágios com comprimentos distintos e
  determinísticos pela seed:
  - `src/typing/learn/curriculum.test.ts`: `each lesson defines three stages with distinct lengths and stage 3 pace targets`
  - `src/typing/learn/lesson-text.test.ts`: `generateLesson produces distinct lengths across stages 1, 2, and 3 deterministically`
- **AC-2** — o avanço para a atividade seguinte só libera após passar nos 3
  estágios (`1 → 2 → 3`), incluindo o critério de ritmo/tempo do estágio 3,
  mantendo estágios concluídos acessíveis:
  - `src/typing/learn/curriculum.test.ts`: `evaluateStage and stagePassed enforce accuracy on all stages and both WPM and maxSeconds on stage 3`
  - `src/typing/learn/curriculum.test.ts`: `isStageUnlocked and nextStage advance 1 -> 2 -> 3 before unlocking the next lesson`
  - `src/typing/learn/lesson-engine.test.ts`: `lessonElapsedMs measures active and finished lesson duration`
  - `src/ui/TypingLearnScreen.test.tsx`: `passing stage 1 unlocks stage 2 inside the lesson while keeping the next lesson locked`
  - `src/ui/TypingLearnScreen.test.tsx`: `completing all 3 stages passes the lesson and unlocks the next lesson`
  - `src/ui/TypingLearnScreen.flow.test.tsx`: `stage selector inside a lesson switches between unlocked and completed stages`
- **AC-3** — a tela da lição mostra a meta do estágio 3 (`até X s · ≥ Y ppm`) e
  a tela de resultado deixa claro qual critério faltou (precisão, ritmo/tempo ou
  ambos) quando reprovar:
  - `src/ui/TypingLearnScreen.test.tsx`: `stage 3 displays maxSeconds and min WPM target during the lesson and result`
  - `src/ui/TypingLearnScreen.test.tsx`: `failing stage 3 by accuracy only reports accuracy failure`
  - `src/ui/TypingLearnScreen.test.tsx`: `failing stage 3 by pace only reports pace failure`
  - `src/ui/TypingLearnScreen.test.tsx`: `failing stage 3 by both accuracy and pace reports both criteria`
- **AC-4** — migração v1 → v2 trata `passed` legado como estágio 1 apenas, e o
  armazenamento v2 persiste estágios e lições concluídas por layout:
  - `src/storage/typing-learn.test.ts`: `legacy version 1 progress migrates passed lesson ids as stage 1 only`
  - `src/storage/typing-learn.test.ts`: `passTypingStage records stages 1, 2, 3 and promotes lesson to passed only after stage 3`
  - `src/storage/typing-learn.test.ts`: `parseTypingLearn validates stage numbers, drops unknown ids and sorts stages`
- **AC-5** — testes de propriedade do gerador cobrem todos os estágios e níveis:
  - `src/typing/learn/lesson-text.prop.test.ts`: `lesson text uses only seen keys and spaces within each stage length bounds`
  - `src/typing/learn/lesson-text.prop.test.ts`: `new-keys and unit-test lessons contain every focus key in every stage`
  - `src/typing/learn/lesson-text.prop.test.ts`: `new-keys lessons give at least half of the non-space chars to the new block in every stage`
  - `src/typing/learn/lesson-text.prop.test.ts`: `the same seed gives the same lesson text for each stage and preserves stage length ordering`

## Out of scope

- Reabertura de unidades anteriores ([[T130 Digitação - acesso às lições anteriores na trilha]]).
- Reformulação estética da tela de *Aprender* ([[T132 Digitação - alinhar estética do Aprender aos outros módulos]]).

## Files owned

- `src/typing/learn/curriculum.ts` e `src/typing/learn/curriculum.test.ts`
- `src/typing/learn/lesson-text.ts`, `src/typing/learn/lesson-text.test.ts` e `src/typing/learn/lesson-text.prop.test.ts`
- `src/typing/learn/lesson-engine.ts` e `src/typing/learn/lesson-engine.test.ts`
- `src/storage/typing-learn.ts` e `src/storage/typing-learn.test.ts`
- `src/ui/TypingLearnScreen.tsx`, `src/ui/TypingLearnScreen.test.tsx` e `src/ui/TypingLearnScreen.flow.test.tsx`

## Subtasks (one commit each)

- [x] spec — `docs(T131): specify three-stage gradual typing lessons`
- [x] tests — `test(T131): add tests for three-stage curriculum and progression`
- [x] models — `feat(T131): model lesson stages, lengths and pace targets`
- [x] behaviour — `feat(T131): implement three-stage typing lessons`
- [x] quality — `chore(T131): refine typing learn curriculum and UI`
- [x] docs — `docs(T131): mark task ready for review`

## Log

- 2026-12-14 — task criada.
- 2026-12-14 — spec fechado com base nas decisões do plano (`.batch/plan.md`) e [[ADR-T131-1 Lições de digitação em três estágios e migração v2]]; `AC-1`..`AC-5` mapeados aos respectivos testes.
- 2026-12-14 — comportamento implementado (`curriculum.ts`, `lesson-text.ts`, `lesson-engine.ts`, `storage/typing-learn.ts`, `TypingLearnScreen.tsx` e `TypingLearnScreen.css`) com suporte a 3 estágios (`1/3 Curta`, `2/3 Longa`, `3/3 Ritmo`), migração v1 → v2 e feedback específico de critério reprovado no estágio 3.
- 2026-12-14 — qualidade e cobertura verificadas: `tsc --noEmit`, `prettier --check .`, `vite build`, `vitest run` (403 arquivos, 6926 testes passando, 2 skips existentes do repositório), cobertura direcionada (100% em `src/storage/typing-learn.ts` e `src/typing/learn/*`, 100% linhas/funções e 99.09% branches em `src/ui/TypingLearnScreen.tsx`) e `eslint --max-warnings 0` nos arquivos alterados. `npm run lint` global ficou limitado pela cota de 1,5 GiB compartilhada com a sessão do agente; o gate completo `npm run check` é reexecutado pelo runner fora da sessão do agente. `tests/e2e/typing-learn.spec.ts` não rodou no sandbox (navegador Playwright ausente) e precisará ser atualizado na integração para percorrer os 3 estágios antes de checar o desbloqueio da lição seguinte.

### Manual checks

- Jogar os estágios `1/3 Curta` → `2/3 Longa` → `3/3 Ritmo` em *Digitação → Aprender* e verificar se o ritmo e a apresentação visual na trilha estão confortáveis.
- Atualizar e rodar `tests/e2e/typing-learn.spec.ts` na integração em `main` para o fluxo em 3 estágios.
