---
id: T99
title: Shell Comandos - níveis
status: review
wave: 0
branch: task/T99-shell-cmd-levels
depends_on: [T95]
adrs: [ADR-T99-1]
tags: [task]
---

# T99 Shell Comandos - níveis

## Goal

Shell Comandos passa a ser configurado por 5 níveis cumulativos + **Todos** no
lugar da lista de tipos, com nível automático e treino focado pelas lições, no
padrão da T92, T95 e T98.

## Pedido do dono (2026-12-06)

- Nascida do refinamento da T95: levar níveis cumulativos, `LevelPicker`,
  nível automático, "Praticar" focado e **Todos** para Shell Comandos.

## Spec

Cada critério abaixo nomeia o(s) teste(s) que o provam (`ADR-T99-1`):

- **AC-1**: Shell Comandos tem 5 níveis cumulativos + **Todos** no lugar da
  seção recolhida de tipos; cada um dos 9 tipos pertence a exatamente um nível.
  - Provedores:
    - `src/shell/levels.test.ts` (`partitions all 9 SHELL_DRILL_KINDS across levels 1..5 without gaps or duplicates`)
    - `src/ui/ShellScreenCommands.test.tsx` (`renders page 1 config with GroupTabs, LevelPicker 1..5 + Todos without collapsed kinds, collapsed reference, and opens page 2`)
- **AC-2**: numa rodada do nível N, cerca de metade das questões vem dos tipos
  do nível N e o resto dos níveis anteriores; no nível 1, todas são dele. A
  mesma seed sorteia o mesmo.
  - Provedores:
    - `src/shell/levels.test.ts` (`builds cumulative kind lists up to each level`, `draws 100% from level 1 and ~50/50 between level N and earlier levels for 2..5`)
    - `src/shell/levels.prop.test.ts` (`level <N> only emits kinds up to N, accepts canonical answers, and is deterministic by seed`)
    - `src/shell/round.test.ts` (`supports leveled and Todos shell rounds deterministically and emits leveled shell.cmd events`)
- **AC-3**: o seletor `LevelPicker` (T95) mostra número e nome de cada nível,
  e o hover ou foco do teclado mostra o que ele acrescenta.
  - Provedores:
    - `src/ui/ShellScreenCommands.test.tsx` (`shows level names and reveals added command types on hover and keyboard focus`)
    - `tests/e2e/shell-drill.spec.ts` (`T99 AC-3 & T90 AC-10: Shell config fits 1280x720, shows LevelPicker tooltip on hover/focus, and Tab+Enter opens Aprender`)
- **AC-4**: qualquer nível (1–5 e **Todos**) pode ser escolhido livremente,
  sem depender de lição.
  - Provedores:
    - `src/ui/ShellScreenCommands.test.tsx` (`allows selecting any level 1..5 or Todos freely and persists in popis.shell`)
- **AC-5**: "Praticar" numa lição do Shell (botão **Treinar** na etapa Praticar)
  abre o treino focado só nos tipos dela, com `"Praticando: <lição>"` e
  `"Voltar aos níveis"`, sem mudar a configuração salva nem entrar no histórico.
  - Provedores:
    - `src/ui/ShellScreenLearn.test.tsx` (`Treinar opens Comandos in ephemeral focused practice without changing saved level or recording history`)
    - `src/ui/ShellScreenCommands.test.tsx` (`focused practice draws only lesson kinds, shows Praticando banner and Voltar aos níveis, and skips saving results/events`)
    - `tests/e2e/shell-drill.spec.ts` (`T39: complete a Shell Aprender lesson and play a Comandos round`)
- **AC-6**: "Nível automático" com meta de acerto, desligado por padrão e
  desabilitado em **Todos**; blocos diários/recomendados usam os 5 níveis.
  - Provedores:
    - `src/storage/adaptive.test.ts` (`defaults shell-commands autoLevel to false and persists changes`)
    - `src/stats/elo.test.ts` (`maps auto-level presets cleanly for arithmetic, estimation, sums, vim-motion, vim-edit, gdb-commands, gdb-output and shell-commands`)
    - `src/stats/recommend.test.ts` (`assigns a level in 1..5 for shell-commands daily blocks`)
    - `src/ui/DailyScreen.test.tsx` (`opens shell-commands daily block at the recommended level (T99 AC-6)`)
    - `src/ui/ShellScreenCommands.test.tsx` (`toggles auto-level and goal, updates level after round, and opens shell-commands daily block at recommended level`)
- **AC-7**: melhor, média e tendência (e Evolução) são por nível e duração;
  **Todos** tem métricas próprias. Rodadas antigas (`version: 1`, sem nível)
  são descartadas ao carregar (`version: 2`).
  - Provedores:
    - `src/storage/shell.test.ts` (`saves version 2 results with level and discards legacy version 1 results on load`)
    - `src/stats/derive.test.ts` (`shellEventConfig tags levels L1..L5, all, and legacy cmd`)
    - `src/stats/progress.test.ts` (`computeProgress groups shell-commands by level, duration, and Todos`)
    - `src/ui/format.test.ts` (`skillLabel names shell command kinds`)
    - `src/ui/ShellScreenCommands.test.tsx` (`isolates performance block best, mean and trend by level and duration, including Todos`)
    - `src/ui/progress/ProgressScreen.test.tsx` (`renders Evolução section for shell-commands grouped by level and Todos`)
- **AC-8**: configuração antiga carrega no nível 1 preservando `durationS`,
  ignorando `kinds` sem erro (inclusive no backup).
  - Provedores:
    - `src/storage/shell.test.ts` (`migrates legacy settings with kinds to level 1 while keeping valid durationS`)
    - `src/storage/backup.test.ts` (`importing a legacy shell backup ignores kinds, keeps durationS at level 1, and discards version 1 results`)
- **AC-9**: em **Todos**, os 9 tipos têm a mesma chance; o nível automático
  fica desligado nele.
  - Provedores:
    - `src/shell/levels.test.ts` (`draws uniformly across all 9 kinds in Todos`)
    - `src/shell/levels.prop.test.ts` (`Todos generates valid items across all 9 kinds deterministically`)
    - `src/ui/ShellScreenCommands.test.tsx` (`disables auto-level in Todos and keeps Todos after finishing a round`)

## Decisões do dono (2026-12-06)

- 5 níveis cumulativos seguindo a ordem das unidades 1–8 e 11 do Shell:
  1. **Arquivos e compilar** (un. 1–2): `arquivos`, `compilar`.
  2. **Rodar e comparar** (un. 3–4): `rodar`, `comparar`.
  3. **Stress e limites** (un. 5–6): `stress`, `limites`.
  4. **Texto** (un. 7): `texto`.
  5. **Setup e scripts** (un. 8 e 11): `setup`, `scripts`.
- A lista recolhida de tipos sai da configuração; treino focado só via
  "Praticar" numa lição.
- **Todos** sorteia os 9 tipos com a mesma chance.
- Histórico antigo (`version: 1`) é descartado ao mudar para `version: 2`.

## Contratos (modelos e assinaturas)

- `src/shell/levels.ts`:
  - `ShellLevel = 1 | 2 | 3 | 4 | 5`, `ShellSelection = ShellLevel | "all"`
  - `SHELL_LEVELS`, `SHELL_LEVEL_NAMES`, `SHELL_LEVEL_KINDS`, `SHELL_LEVEL_DETAILS`, `SHELL_LEVEL_TIP_ITEMS`
  - `kindsForShellLevel(level: ShellLevel): readonly ShellDrillKind[]`
  - `kindsBeforeShellLevel(level: ShellLevel): readonly ShellDrillKind[]`
  - `kindsUpToShellLevel(level: ShellLevel): readonly ShellDrillKind[]`
  - `shellLevelOfKind(kind: ShellDrillKind): ShellLevel`
  - `isShellLevel(value: unknown): value is ShellLevel`
  - `isShellSelection(value: unknown): value is ShellSelection`
  - `shellSelectionLabel(selection: ShellSelection): string`
  - `generateShellItemForLevel(seed: number, index: number, selection: ShellSelection): ShellDrillItem`
- `src/shell/round.ts`:
  - `ShellRoundConfig = { readonly durationMs: number; readonly seed: number; readonly level?: ShellSelection; readonly kinds?: readonly ShellDrillKind[] }`
  - `shellCommandEvents(round: Pick<ShellRound, "results"> & { readonly config?: Pick<ShellRoundConfig, "level"> }, at: number): TrainingEvent[]`
- `src/storage/shell.ts`:
  - `ShellSettings = { readonly version: 2; readonly durationS: number; readonly level: ShellSelection }` (`DEFAULT_SHELL_SETTINGS = { version: 2, durationS: 60, level: 1 }`)
  - `ShellCmdResult = { readonly version: 2; readonly durationS: number; readonly level: ShellSelection; readonly seed: number; readonly correct: number; readonly wrong: number; readonly skipped: number; readonly finishedAt: number }`
- `src/stats/derive.ts`: `shellEventConfig(level?: ShellSelection): string`
- `src/stats/elo.ts`: `AutoLevelDrill` inclui `"shell-commands"` (`drillLevelCount("shell-commands") === 5`)
- `src/storage/adaptive.ts`: `DEFAULT_ADAPTIVE_SETTINGS.autoLevel["shell-commands"] = false`
- `src/stats/progress.ts`: `ProgressInput.shellCmd?: readonly ShellCmdResult[]`, seção `id: "shell-commands"`, `label: "Shell: Comandos"`, unidade `"acertos/min"`
- `src/stats/recommend.ts`: `DailyBlock.drill` inclui `"shell-commands"`; `eventsForDrill`, `drillOfEvent`, `isAutoLevelDrill` e `buildDailyPlan` tratam `"shell.cmd"` / `"shell-commands"`
- `src/ui/format.ts`: `skillLabel` traduz `"shell.<kind>"` usando `SHELL_DRILL_KIND_LABELS`
- `src/ui/shell-drill/CommandDrill.tsx`: exporta `ShellPracticeFocus = { readonly title: string; readonly kinds: readonly ShellDrillKind[] }` e `CommandDrillProps` (`onProgress?: (sectionId: "shell-commands") => void`, `practiceFocus?: ShellPracticeFocus | null`, `onExitPractice?: () => void`)
- `src/ui/ShellScreen.tsx` e `src/ui/shell-drill/LearnDrill.tsx`: propagam `commandPractice`, `onExitCommandPractice`, `onPractice?: (focus?: ShellPracticeFocus) => void`, `onProgress?: (sectionId: "shell-commands") => void`

## Out of scope

- GDB Comandos (T95), GDB Saída (T98), Regex Prática (T100).
- Tipos novos de comando ou mudanças nas lições.

## Files owned

- `src/shell/levels.ts`, `src/shell/levels.test.ts`,
  `src/shell/levels.prop.test.ts`, `src/shell/round.ts`,
  `src/shell/round.test.ts`
- `src/storage/shell.ts`, `src/storage/shell.test.ts`,
  `src/storage/adaptive.ts`, `src/storage/adaptive.test.ts`,
  `src/storage/backup.test.ts`
- `src/stats/elo.ts`, `src/stats/elo.test.ts`, `src/stats/derive.ts`,
  `src/stats/derive.test.ts`, `src/stats/progress.ts`,
  `src/stats/progress.test.ts`, `src/stats/recommend.ts`,
  `src/stats/recommend.test.ts`
- `src/ui/shell-drill/CommandDrill.tsx`, `src/ui/shell-drill/LearnDrill.tsx`,
  `src/ui/ShellScreen.tsx`, `src/ui/ShellScreenCommands.test.tsx`,
  `src/ui/ShellScreenLearn.test.tsx`
- `src/ui/App.tsx`, `src/ui/DailyScreen.tsx`, `src/ui/DailyScreen.test.tsx`,
  `src/ui/format.ts`, `src/ui/format.test.ts`,
  `src/ui/progress/ProgressScreen.tsx`, `src/ui/progress/ProgressScreen.test.tsx`
- `tests/e2e/shell-drill.spec.ts`, `docs/tasks/T99 Shell Comandos - níveis.md`,
  `docs/decisions/ADR-T99-1 Shell Comandos com cinco níveis, sorteio ponderado, Todos, versão 2 e treino focado.md`

## Subtasks (one commit each)

- [x] spec — `docs(T99): …`
- [x] tests — `test(T99): …`
- [x] models — `feat(T99): …`
- [x] behaviour — `feat(T99): …`
- [x] quality — `chore(T99): …`
- [x] docs — `docs(T99): …`

## Log

- 2026-12-06: nota criada a partir do refinamento da T95.
- 2026-12-08: spec fechado com `ADR-T99-1` (5 níveis cumulativos cobrindo os 9
  tipos, sorteio 50/50 ponderado nos níveis 2–5, `Todos` uniforme, `version: 2`
  para `ShellSettings` e `ShellCmdResult` com descarte do histórico v1, treino
  focado efêmero pelas lições, nível automático e integração com Diário e
  Evolução).
  UNATTENDED CHOICE: mantido o texto `"Treinar"` no botão da etapa Praticar das
  lições (`src/ui/shell-drill/LearnDrill.tsx`) para consistência com T95/T98 e
  `tests/e2e/shell-drill.spec.ts`; incluído `version: 2` explícito em
  `ShellSettings` (como na T98) e listados `src/ui/format.ts`,
  `src/ui/format.test.ts` e os testes de tela/e2e em *Files owned*.
- 2026-12-08: implementação concluída na fase 2 (`src/shell/levels.ts`,
  `src/stats/derive.ts`, `src/stats/progress.ts`, `src/stats/recommend.ts`,
  `src/ui/format.ts`, `src/ui/shell-drill/CommandDrill.tsx`, `src/ui/App.tsx`).
  `npx playwright test tests/e2e/shell-drill.spec.ts` (6 passed) e `npm run check`
  verdes (321 arquivos, 6096 testes, build ok). Sem desvios do spec.
  - Manual checks: conferir visualmente `LevelPicker` (tooltips no hover/foco) e
    treino focado via botão "Treinar" das lições em Shell Comandos.
