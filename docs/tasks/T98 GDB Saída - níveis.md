---
id: T98
title: GDB Saída - níveis
status: review
wave: 0
branch: task/T98-gdb-out-levels
depends_on: [T95]
adrs: [ADR-T98-1]
tags: [task]
---

# T98 GDB Saída - níveis

## Goal

GDB Saída unifica os 3 graus internos de complexidade e os 9 tipos das unidades
10–14 em um único seletor de 6 níveis cumulativos + **Todos**, com nível
automático e treino focado pelas lições, no padrão da T92 e T95.

## Pedido do dono (2026-12-06)

- Nascida do refinamento da T95: substituir a combinação atual de níveis 1–3 +
  lista recolhida de 9 tipos por um seletor único alinhado às unidades 10–14,
  trazendo também a opção **Todos** (originalmente prevista na T94).

## Spec

Cada critério abaixo nomeia o(s) teste(s) que o provam (`ADR-T98-1`):

- **AC-1**: GDB Saída tem 6 níveis cumulativos + **Todos** no lugar do
  seletor 1–3 e da seção recolhida de tipos; os 9 tipos ficam particionados
  nos níveis 1–5 (un. 10–14), e o nível 6 (**Avançado**) cobre os graus
  internos 2–3 de todos os 9 tipos.
  - Provedores:
    - `src/gdb/out-levels.test.ts` (`partitions all 9 kinds across levels 1..5 and covers all 9 in level 6`)
    - `src/ui/GdbScreenOutput.test.tsx` (`renders page 1 config with GroupTabs, LevelPicker 1..6 + Todos without collapsed kinds, collapsed Formatos, and opens page 2`)
- **AC-2**: nos níveis 1–5, cerca de metade das questões vem dos tipos do
  nível N (grau interno 1) e o resto dos níveis anteriores (graus internos 1–2;
  no nível 1, todas dele em grau 1); no nível 6, sorteia entre os 9 tipos nos
  graus internos 2–3. A mesma seed sorteia o mesmo.
  - Provedores:
    - `src/gdb/out-levels.test.ts` (`draws ~50% from level N in degree 1 and ~50% from 1..N-1 in degrees 1..2`, `draws level 1 exclusively from level 1 kinds in degree 1`, `draws level 6 across all 9 kinds in degrees 2..3 deterministically`)
    - `src/gdb/out-levels.prop.test.ts` (`levels 1..6 generate deterministic valid output items respecting level bounds and degrees`)
    - `src/gdb/out-round.test.ts` (`supports leveled and Todos output rounds deterministically and emits leveled gdb.out events`)
- **AC-3**: o seletor `LevelPicker` (T95) mostra número e nome de cada nível,
  e o hover ou foco do teclado mostra o que ele acrescenta.
  - Provedores:
    - `src/ui/GdbScreenOutput.test.tsx` (`shows level names and reveals added output types on hover and keyboard focus`)
    - `tests/e2e/gdb.spec.ts` (`T98 AC-3: GDB Saída config fits 1280x720 and shows LevelPicker tooltip on hover/focus`)
- **AC-4**: qualquer nível (1–6 e **Todos**) pode ser escolhido livremente,
  sem depender de lição.
  - Provedores:
    - `src/ui/GdbScreenOutput.test.tsx` (`allows selecting any level 1..6 or Todos freely and persists in popis.gdb-output`)
- **AC-5**: "Praticar" numa lição de saída do GDB (un. 10–14) abre o treino
  focado nos tipos dela, com `"Praticando: <lição>"` e `"Voltar aos níveis"`,
  sem mudar a configuração salva nem entrar no histórico.
  - Provedores:
    - `src/ui/GdbScreenLearn.test.tsx` (`Treinar opens Saída in ephemeral focused practice without changing saved level or recording history`)
    - `src/ui/GdbScreenOutput.test.tsx` (`focused output practice draws only lesson kinds, shows Praticando banner and Voltar aos níveis, and skips saving results/events`)
- **AC-6**: "Nível automático" com meta de acerto, desligado por padrão e
  desabilitado em **Todos**; blocos diários/recomendados usam os 6 níveis.
  - Provedores:
    - `src/storage/adaptive.test.ts` (`defaults gdb-output autoLevel to false and persists changes`)
    - `src/stats/elo.test.ts` (`maps auto-level presets cleanly for arithmetic, estimation, sums, vim-motion, vim-edit, gdb-commands and gdb-output`)
    - `src/stats/recommend.test.ts` (`assigns a level in 1..6 for gdb-output daily blocks`)
    - `src/ui/DailyScreen.test.tsx` (`opens gdb-output daily block at the recommended level (T98 AC-6)`)
    - `src/ui/GdbScreenOutput.test.tsx` (`toggles auto-level and goal, updates level after round, and opens gdb-output daily block at recommended level`)
- **AC-7**: melhor, média e tendência (e Evolução) são por nível e duração;
  **Todos** tem métricas próprias. Rodadas antigas (`version: 1`, com os
  níveis 1–3 do esquema antigo) são descartadas ao carregar (`version: 2`).
  - Provedores:
    - `src/storage/gdb.test.ts` (`saves version 2 gdb-output results with level and discards legacy version 1 results on load`)
    - `src/stats/derive.test.ts` (`gdbOutEventConfig tags levels L1..L6, all, and legacy out`)
    - `src/stats/progress.test.ts` (`computeProgress groups gdb-output by level, duration, and Todos`)
    - `src/ui/format.test.ts` (`skillLabel maps gdb.out.<kind> to readable label`)
    - `src/ui/GdbScreenOutput.test.tsx` (`isolates performance block best, mean and trend by level and duration, including Todos`)
    - `src/ui/progress/ProgressScreen.test.tsx` (`renders Evolução section for gdb-output grouped by level and Todos`)
- **AC-8**: configuração antiga (com `kinds` ou sem versão nova) carrega no
  nível 1 preservando `durationS`, ignorando `kinds` sem erro (inclusive no
  backup).
  - Provedores:
    - `src/storage/gdb.test.ts` (`migrates legacy gdb-output settings with kinds or without version 2 to level 1 while keeping durationS`)
    - `src/storage/backup.test.ts` (`importing a legacy gdb-output backup ignores kinds and old level, keeps durationS at level 1, and discards version 1 results`)
- **AC-9**: em **Todos**, os 9 tipos × 3 graus internos (1–3) têm a mesma
  chance; com a mesma seed e duração, dois perfis recebem as mesmas questões;
  o nível automático fica desligado nele.
  - Provedores:
    - `src/gdb/out-levels.test.ts` (`draws uniformly across all 9 kinds and 3 degrees in Todos and matches across stores`)
    - `src/gdb/out-levels.prop.test.ts` (`Todos generates valid items across all 9 kinds and 3 degrees deterministically`)
    - `src/ui/GdbScreenOutput.test.tsx` (`disables auto-level in Todos and keeps Todos after finishing a round`)

## Decisões do dono (2026-12-06)

- 6 níveis cumulativos no único seletor:
  1. **Formatos** (un. 10): `formato`, `char`.
  2. **Expressões** (un. 11): `expressao`.
  3. **Arrays e strings** (un. 12): `array`, `string`.
  4. **Structs e ponteiros** (un. 13): `struct`, `ponteiro`.
  5. **Memória** (un. 14): `sizeof`, `memoria`.
  6. **Avançado**: graus internos 2–3 de todos os 9 tipos.
- A lista recolhida de tipos sai da configuração; treino focado só via
  "Praticar" numa lição.
- **Todos** sorteia os 9 tipos e os 3 graus internos (1–3) com a mesma chance.
- Histórico antigo (`version: 1`) é descartado ao mudar para `version: 2`.

## Contratos (modelos e assinaturas)

- `src/gdb/out-levels.ts`:
  - `GdbOutDrillLevel = 1 | 2 | 3 | 4 | 5 | 6`, `GdbOutSelection = GdbOutDrillLevel | "all"`
  - `GDB_OUT_DRILL_LEVELS`, `GDB_OUT_LEVEL_NAMES`, `GDB_OUT_LEVEL_KINDS`, `GDB_OUT_LEVEL_DETAILS`, `GDB_OUT_LEVEL_TIP_ITEMS`
  - `kindsForGdbOutLevel(level: GdbOutDrillLevel): readonly GdbOutKind[]`
  - `kindsBeforeGdbOutLevel(level: GdbOutDrillLevel): readonly GdbOutKind[]`
  - `kindsUpToGdbOutLevel(level: GdbOutDrillLevel): readonly GdbOutKind[]`
  - `gdbOutLevelOfKind(kind: GdbOutKind): GdbOutDrillLevel`
  - `isGdbOutDrillLevel(value: unknown): value is GdbOutDrillLevel`
  - `isGdbOutSelection(value: unknown): value is GdbOutSelection`
  - `gdbOutSelectionLabel(selection: GdbOutSelection): string`
  - `generateOutputItemForLevel(seed: number, index: number, selection: GdbOutSelection): GdbOutputItem`
- `src/gdb/out-round.ts`:
  - `GdbOutRoundConfig = { durationMs: number; seed: number; level?: GdbOutSelection; kinds?: readonly GdbOutKind[]; degree?: GdbOutLevel }`
  - `gdbOutputEvents(round: Pick<GdbOutRound, "results"> & { readonly config?: Pick<GdbOutRoundConfig, "level"> }, at: number): TrainingEvent[]`
- `src/storage/gdb.ts`:
  - `GdbOutSettings = { readonly version: 2; readonly durationS: number; readonly level: GdbOutSelection }` (`DEFAULT_GDB_OUT_SETTINGS = { version: 2, durationS: 60, level: 1 }`)
  - `GdbOutResult = { readonly version: 2; readonly durationS: number; readonly level: GdbOutSelection; readonly seed: number; readonly correct: number; readonly wrong: number; readonly skipped: number; readonly finishedAt: number }`
- `src/stats/derive.ts`: `gdbOutEventConfig(level?: GdbOutSelection): string`
- `src/stats/elo.ts`: `AutoLevelDrill` inclui `"gdb-output"` (`drillLevelCount("gdb-output") === 6`)
- `src/stats/progress.ts`: `ProgressInput.gdbOut?: readonly GdbOutResult[]`, seção `id: "gdb-output"`, `label: "GDB: Saída"`, unidade `"acertos/min"`
- `src/stats/recommend.ts`: `DailyBlock.drill` inclui `"gdb-output"`; `eventsForDrill`, `drillOfEvent`, `isAutoLevelDrill` e `buildDailyPlan` tratam `"gdb.out"` / `"gdb-output"`
- `src/ui/gdb/OutputDrill.tsx`: exporta `GdbOutPracticeFocus = { readonly title: string; readonly kinds: readonly GdbOutKind[] }`, `OutputDrillProps` ganha `onProgress?: (sectionId: "gdb-output") => void`, `practiceFocus?: GdbOutPracticeFocus | null`, `onExitPractice?: () => void`
- `src/ui/GdbScreen.tsx` e `src/ui/gdb/LearnDrill.tsx`: propagam `outputPractice`, `onExitOutputPractice`, `onPracticeOutput?: (focus?: GdbOutPracticeFocus) => void`, `onProgress?: (sectionId: "gdb-commands" | "gdb-output") => void`

## Out of scope

- GDB Comandos (T95), Shell Comandos (T99), Regex Prática (T100).
- Novos tipos de saída ou mudanças nos programas/lições.

## Files owned

- `src/gdb/out-levels.ts`, `src/gdb/out-levels.test.ts`,
  `src/gdb/out-levels.prop.test.ts`, `src/gdb/out-round.ts`,
  `src/gdb/out-round.test.ts`
- `src/storage/gdb.ts`, `src/storage/gdb.test.ts`,
  `src/storage/adaptive.ts`, `src/storage/adaptive.test.ts`,
  `src/storage/backup.test.ts`
- `src/stats/elo.ts`, `src/stats/elo.test.ts`, `src/stats/derive.ts`,
  `src/stats/derive.test.ts`, `src/stats/progress.ts`,
  `src/stats/progress.test.ts`, `src/stats/recommend.ts`,
  `src/stats/recommend.test.ts`
- `src/ui/gdb/OutputDrill.tsx`, `src/ui/gdb/LearnDrill.tsx`,
  `src/ui/GdbScreen.tsx`, `src/ui/GdbScreenOutput.test.tsx`,
  `src/ui/GdbScreenLearn.test.tsx`
- `src/ui/App.tsx`, `src/ui/DailyScreen.tsx`, `src/ui/DailyScreen.test.tsx`,
  `src/ui/format.ts`, `src/ui/format.test.ts`,
  `src/ui/progress/ProgressScreen.tsx`, `src/ui/progress/ProgressScreen.test.tsx`
- `tests/e2e/gdb.spec.ts`, `docs/tasks/T98 GDB Saída - níveis.md`,
  `docs/decisions/ADR-T98-1 GDB Saída com seis níveis, graus internos, Todos, versão 2 e treino focado.md`

## Subtasks (one commit each)

- [x] spec — `docs(T98): …`
- [x] tests — `test(T98): …`
- [x] models — `feat(T98): …`
- [x] behaviour — `feat(T98): …`
- [x] quality — `chore(T98): …`
- [x] docs — `docs(T98): …`

## Log

- 2026-12-06: nota criada a partir do refinamento da T95; assume também a
  opção **Todos** do GDB Saída removida da T94.
- 2026-12-08: spec fechado com `ADR-T98-1` (6 níveis cumulativos, graus
  internos 1 no nível N / 1–2 nos anteriores / 2–3 no nível 6 / 1–3 em
  `Todos`, `version: 2` para settings e resultados, treino focado efêmero,
  nível automático e integração com Diário e Evolução).
  UNATTENDED CHOICE: incluídos `src/ui/format.ts`, `src/ui/format.test.ts` e os
  arquivos de teste de tela (`src/ui/GdbScreenOutput.test.tsx`,
  `src/ui/GdbScreenLearn.test.tsx`, `src/ui/DailyScreen.test.tsx`) em
  *Files owned* para traduzir `gdb.out.<kind>` em `skillLabel` e testar os
  componentes modificados, seguindo exatamente `T95`; no treino focado
  efêmero por lição (`kinds` explícito sem `degree`), os graus internos `1..3`
  são sorteados uniformemente por seed para incluir tópicos avançados das
  lições (como `<repeats>`).
- 2026-12-08: implementação concluída conforme `ADR-T98-1` (`out-levels.ts`,
  `out-round.ts`, `derive.ts`, `progress.ts`, `recommend.ts`, `format.ts`,
  `OutputDrill.tsx`). Gates: `npm run check` verde (319 arquivos, 6070 testes
  passando, typecheck, eslint e prettier sem avisos, build ok) e
  `npx playwright test tests/e2e/gdb.spec.ts` verde (8 passaram).
- Manual checks: conferir visualmente os tooltips do `LevelPicker` e rodadas
  de amostra nos níveis 1–6 e **Todos** em GDB Saída.
