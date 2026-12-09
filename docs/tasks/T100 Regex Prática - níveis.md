---
id: T100
title: Regex Prática - níveis
status: review
wave: 0
branch: task/T100-regex-levels
depends_on: [T95]
adrs: [ADR-T100-1]
tags: [task]
---

# T100 Regex Prática - níveis

## Goal

Regex Prática passa a ser configurado por 5 níveis cumulativos + **Todos**
(classificando as 31 famílias existentes na ordem do currículo) no lugar da
lista de tipos, com nível automático e treino focado pelas lições, no padrão
da T92, T95, T98 e T99.

## Pedido do dono (2026-12-06)

- Nascida do refinamento da T95: levar níveis cumulativos, `LevelPicker`,
  nível automático, "Praticar" focado e **Todos** para Regex Prática.

## Spec

Cada critério abaixo nomeia o(s) teste(s) que o provam (`ADR-T100-1`):

- **AC-1**: Regex Prática tem 5 níveis cumulativos + **Todos** no lugar da
  seção recolhida de tipos; cada uma das 31 famílias existentes (14 de `casar`,
  7 de `ler`, 5 de `extrair`, 5 de `trocar`) pertence a exatamente um nível.
  - Provedores:
    - `src/regex/levels.test.ts` (`partitions all 31 regex families across levels 1..5 without gaps or duplicates`)
    - `src/ui/RegexScreen.test.tsx` (`renders page 1 config with GroupTabs, Segmented Dialeto, LevelPicker 1..5 + Todos without collapsed kinds, collapsed Referência rápida, and opens page 2`)
- **AC-2**: numa rodada do nível N, cerca de metade dos itens vem das famílias
  do nível N e o resto dos níveis anteriores; no nível 1, todas são dele. A
  mesma seed e dialeto sorteiam o mesmo.
  - Provedores:
    - `src/regex/levels.test.ts` (`builds cumulative family lists up to each level`, `draws 100% from level 1 and ~50/50 between level N and earlier levels for 2..5`)
    - `src/regex/levels.prop.test.ts` (`level <N> in <dialect> only emits families up to N, accepts canonical answers, and is deterministic`)
    - `src/regex/round.test.ts` (`supports leveled and Todos regex rounds deterministically and emits leveled regex.practice events`)
- **AC-3**: o seletor `LevelPicker` (T95) mostra número e nome de cada nível,
  e o hover ou foco do teclado mostra o que ele acrescenta.
  - Provedores:
    - `src/ui/RegexScreen.test.tsx` (`shows level names and reveals added families on hover and keyboard focus`)
    - `tests/e2e/regex.spec.ts` (`T100 AC-3 & T90 AC-10: Regex config fits 1280x720, shows LevelPicker tooltip on hover/focus, and Tab+Enter opens Aprender`)
- **AC-4**: qualquer nível (1–5 e **Todos**) pode ser escolhido livremente,
  sem depender de lição.
  - Provedores:
    - `src/ui/RegexScreen.test.tsx` (`allows selecting any level 1..5 or Todos freely and persists in popis.regex`)
- **AC-5**: "Praticar" numa lição de Regex (botão **Treinar** na etapa Praticar)
  abre o treino focado nos tipos dela (mantendo o dialeto da lição), com
  `"Praticando: <lição>"` e `"Voltar aos níveis"`, sem mudar a configuração
  salva nem entrar no histórico.
  - Provedores:
    - `src/ui/RegexScreenLearn.test.tsx` (`Treinar opens Prática in ephemeral focused practice preserving lesson dialect without mutating popis.regex or recording history`)
    - `src/ui/RegexScreen.test.tsx` (`focused practice draws only lesson kinds with lesson dialect, shows Praticando banner and Voltar aos níveis, and skips saving results/events`)
    - `tests/e2e/regex.spec.ts` (`T45: complete one Regex lesson and solve/skip one Prática item`)
- **AC-6**: "Nível automático" com meta de acerto, desligado por padrão e
  desabilitado em **Todos**; blocos diários/recomendados usam os 5 níveis.
  - Provedores:
    - `src/storage/adaptive.test.ts` (`defaults regex-practice autoLevel to false and persists changes`)
    - `src/stats/elo.test.ts` (`maps auto-level presets cleanly for arithmetic, estimation, sums, vim-motion, vim-edit, gdb-commands, gdb-output, shell-commands and regex-practice`)
    - `src/stats/recommend.test.ts` (`assigns a level in 1..5 for regex-practice daily blocks`)
    - `src/ui/DailyScreen.test.tsx` (`opens regex-practice daily block at the recommended level preserving dialect (T100 AC-6)`)
    - `src/ui/RegexScreen.test.tsx` (`disables auto-level in Todos and updates saved level on round finish when auto-level is enabled`)
- **AC-7**: melhor, média e tendência (e Evolução) são por nível e dialeto
  (em segundos, só com rodadas completas 5/5, mantendo a nota de rodadas
  incompletas da T90 AC-7); **Todos** tem métricas próprias. Rodadas antigas
  (`version: 1`, sem nível) são descartadas ao carregar (`version: 2`).
  - Provedores:
    - `src/storage/regex.test.ts` (`persists version 2 results and discards legacy version 1 results`)
    - `src/stats/progress.test.ts` (`computeProgress groups regex-practice complete 5/5 rounds by level, dialect, and Todos in seconds`)
    - `src/ui/progress/ProgressScreen.test.tsx` (`renders Evolução section for regex-practice grouped by level, dialect, and Todos`)
    - `src/ui/RegexScreen.test.tsx` (`measures complete 5/5 rounds in seconds per level and dialect (including Todos), excludes incomplete rounds into perf-note, and discards v1`)
    - `src/ui/format.test.ts` (`skillLabel names regex item kinds`)
- **AC-8**: configuração antiga carrega no nível 1 preservando `dialect`,
  ignorando `kinds` sem erro (inclusive no backup).
  - Provedores:
    - `src/storage/regex.test.ts` (`migrates legacy kinds config to version 2 level 1 preserving dialect`)
    - `src/storage/backup.test.ts` (`imports backup with legacy popis.regex kinds config and loads it as level 1 preserving dialect`)
- **AC-9**: em **Todos**, todas as 31 famílias têm a mesma chance; o nível
  automático fica desligado nele.
  - Provedores:
    - `src/regex/levels.test.ts` (`draws uniformly across all 31 families in Todos`)
    - `src/regex/levels.prop.test.ts` (`Todos in <dialect> emits valid deterministic items across all 31 families`)
    - `src/ui/RegexScreen.test.tsx` (`disables auto-level in Todos and updates saved level on round finish when auto-level is enabled`)

## Contratos e assinaturas

- `src/regex/drill/casar.ts`, `src/regex/drill/ler.ts`, `src/regex/drill/extrair.ts`, `src/regex/drill/trocar.ts`, `src/regex/drill/generate.ts`:
  - `LER_FAMILIES`, `EXTRAIR_FAMILIES`, `TROCAR_FAMILIES`, `REGEX_FAMILIES` (`31` entradas)
  - `generateRegexItemByFamily(seed: number, index: number, dialect: RegexDialect, family: string): RegexItem`
- `src/regex/levels.ts`:
  - `RegexLevel = 1 | 2 | 3 | 4 | 5`, `RegexSelection = RegexLevel | "all"`
  - `REGEX_LEVELS`, `REGEX_LEVEL_NAMES`, `REGEX_LEVEL_FAMILIES`, `REGEX_LEVEL_TIP_ITEMS`
  - `familiesForRegexLevel(level: RegexLevel): readonly string[]`
  - `familiesBeforeRegexLevel(level: RegexLevel): readonly string[]`
  - `familiesUpToRegexLevel(level: RegexLevel): readonly string[]`
  - `regexLevelOfFamily(family: string): RegexLevel`
  - `isRegexLevel(value: unknown): value is RegexLevel`
  - `isRegexSelection(value: unknown): value is RegexSelection`
  - `regexSelectionLabel(selection: RegexSelection): string`
  - `generateRegexItemForLevel(seed: number, index: number, dialect: RegexDialect, selection: RegexSelection): RegexItem`
- `src/regex/round.ts`:
  - `RegexRoundConfig = { readonly seed: number; readonly dialect: RegexDialect; readonly level?: RegexSelection; readonly kinds?: readonly RegexItemKind[] }`
  - `regexPracticeEvents(round: RegexRound, wallTimeMs: number): TrainingEvent[]` usa `regexEventConfig(round.config.level)`
- `src/storage/regex.ts`:
  - `RegexSettings = { readonly version: 2; readonly dialect: RegexDialect; readonly level: RegexSelection }` (`DEFAULT_REGEX_SETTINGS = { version: 2, dialect: "python", level: 1 }`)
  - `RegexRoundResult = { readonly version: 2; readonly dialect: RegexDialect; readonly level: RegexSelection; readonly seed: number; readonly correct: number; readonly skipped: number; readonly attempts: number; readonly timeMs: number; readonly finishedAt: number }`
- `src/stats/derive.ts`: `regexEventConfig(level?: RegexSelection): string`
- `src/stats/elo.ts`: `AutoLevelDrill` inclui `"regex-practice"` (`drillLevelCount("regex-practice") === 5`)
- `src/storage/adaptive.ts`: `DEFAULT_ADAPTIVE_SETTINGS.autoLevel["regex-practice"] = false`
- `src/stats/progress.ts`: `ProgressInput.regexPractice?: readonly RegexRoundResult[]`, seção `id: "regex-practice"`, `label: "Regex: Prática"`, unidade `"s"`, apenas rodadas completas `5/5`, agrupada por `(level, dialect)`
- `src/stats/recommend.ts`: `DailyBlock.drill` inclui `"regex-practice"`; `eventsForDrill`, `drillOfEvent`, `isAutoLevelDrill` e `buildDailyPlan` tratam `"regex.practice"` / `"regex-practice"`
- `src/ui/format.ts`: `skillLabel` traduz `"regex.<kind>"` usando `REGEX_KIND_LABELS`
- `src/ui/regex/PracticeDrill.tsx`: exporta `RegexPracticeFocus = { readonly title: string; readonly dialect: RegexDialect; readonly kinds: readonly RegexItemKind[] }` e `PracticeDrillProps` (`onProgress?: (sectionId: "regex-practice") => void`, `practiceFocus?: RegexPracticeFocus | null`, `onExitPractice?: () => void`)
- `src/ui/RegexScreen.tsx` e `src/ui/regex/LearnDrill.tsx`: propagam `practiceFocus`, `onExitPractice`, `onPractice?: (focus?: RegexPracticeFocus) => void`, `onProgress?: (sectionId: "regex-practice") => void`

## Decisões do dono (2026-12-06)

- 5 níveis cumulativos na ordem do currículo, classificando as 31 famílias
  existentes:
  1. **Básico** (un. 1–2): literais, `.`, classes `[]` e atalhos simples
     (famílias básicas de `ler` e `casar`).
  2. **Repetição e âncoras** (un. 3–4): quantificadores, `^`/`$`, `\b` e
     alternação (famílias intermediárias de `ler` e `casar`).
  3. **Padrões compostos**: famílias compostas de `casar` e `ler` (datas,
     horas, IPv4, logs, notação científica, repetições, etc.).
  4. **Extrair grupos** (un. 5): as 5 famílias de `extrair`.
  5. **Trocar texto** (un. 6): as 5 famílias de `trocar`.
- A lista recolhida de tipos sai da configuração; treino focado só via
  "Praticar" numa lição.
- **Todos** sorteia uniformemente entre as 31 famílias.
- Histórico antigo (`version: 1`) é descartado ao mudar para `version: 2`.

## Out of scope

- GDB Comandos (T95), GDB Saída (T98), Shell Comandos (T99).
- Famílias novas de regex ou mudanças no conteúdo das lições.

## Files owned

- `src/regex/drill/casar.ts`, `src/regex/drill/ler.ts`,
  `src/regex/drill/extrair.ts`, `src/regex/drill/trocar.ts`,
  `src/regex/drill/generate.ts`,
  `src/regex/levels.ts`, `src/regex/levels.test.ts`,
  `src/regex/levels.prop.test.ts`, `src/regex/round.ts`,
  `src/regex/round.test.ts`
- `src/storage/regex.ts`, `src/storage/regex.test.ts`,
  `src/storage/adaptive.ts`, `src/storage/adaptive.test.ts`,
  `src/storage/backup.test.ts`
- `src/stats/elo.ts`, `src/stats/elo.test.ts`, `src/stats/derive.ts`,
  `src/stats/derive.test.ts`, `src/stats/progress.ts`,
  `src/stats/progress.test.ts`, `src/stats/recommend.ts`,
  `src/stats/recommend.test.ts`
- `src/ui/regex/PracticeDrill.tsx`, `src/ui/regex/LearnDrill.tsx`,
  `src/ui/RegexScreen.tsx`, `src/ui/RegexScreen.test.tsx`,
  `src/ui/RegexScreenLearn.test.tsx`
- `src/ui/App.tsx`, `src/ui/DailyScreen.tsx`, `src/ui/DailyScreen.test.tsx`,
  `src/ui/format.ts`, `src/ui/format.test.ts`,
  `src/ui/progress/ProgressScreen.tsx`, `src/ui/progress/ProgressScreen.test.tsx`
- `tests/e2e/regex.spec.ts`, `tests/e2e/remaining-checkboxes.spec.ts`,
  `docs/tasks/T100 Regex Prática - níveis.md`,
  `docs/decisions/ADR-T100-1 Regex Prática com cinco níveis, partição de 31 famílias, sorteio ponderado, Todos, versão 2 e treino focado.md`

## Subtasks (one commit each)

- [x] spec — `docs(T100): specify regex practice levels acceptance criteria`
- [x] tests — `test(T100): add failing tests for regex practice levels`
- [x] models — `feat(T100): add regex practice level models and signatures`
- [x] behaviour — `feat(T100): implement regex practice levels and focused practice`
- [x] quality — `chore(T100): pass lint, format and coverage ratchet`
- [x] docs — `docs(T100): record regex practice levels log`

## Log

- 2026-12-06: nota criada a partir do refinamento da T95.
- 2026-12-08: spec fechado com `ADR-T100-1` (5 níveis cumulativos cobrindo
  exatamente as 31 famílias, sorteio 50/50 ponderado nos níveis 2–5, `Todos`
  uniforme nas 31 famílias, `version: 2` para `RegexSettings` e
  `RegexRoundResult` com descarte do histórico v1, treino focado efêmero pelas
  lições preservando `practiceDialect`, nível automático e integração com
  Diário e Evolução).
  UNATTENDED CHOICE: mantido o texto `"Treinar"` no botão da etapa Praticar das
  lições (`src/ui/regex/LearnDrill.tsx`) por consistência com T95/T98/T99 e
  `tests/e2e/regex.spec.ts`; agrupado o 7º construtor de `ler` (`"word-boundary"`
  em Python / `"posix-class"` em `ere`) sob a chave canônica `"word-boundary"` no
  nível 2 para preservar exatamente 31 famílias; ocultado o controle editável de
  `Dialeto` durante o modo focado efêmero para evitar mutar `popis.regex` ou
  divergir do `practiceDialect` da lição; adicionados `src/ui/format.ts`,
  `src/ui/format.test.ts` e `tests/e2e/remaining-checkboxes.spec.ts` (que
  antes usava `kinds: ["ler"]` em `popis.regex`) em *Files owned*.
- 2026-12-08: corrigida a fronteira de `src/regex/drill.ts`: pelo `ADR-T65-1`
  (`src/logic-split.test.ts`), o índice reexporta apenas `CASAR_FAMILIES` e
  `generateRegexItem`; os novos registros (`LER_FAMILIES`,
  `EXTRAIR_FAMILIES`, `TROCAR_FAMILIES`, `REGEX_FAMILIES`) e
  `generateRegexItemByFamily` são importados diretamente dos submódulos em
  `src/regex/drill/`.
- 2026-12-08: implementação concluída (fase 2): `generateRegexItemByFamily`,
  partição de 31 famílias e sorteio 50/50 / Todos em `src/regex/levels.ts`,
  `regexEventConfig`, agrupamento em segundos por `(level, dialect)` no
  `computeProgress`, bloco diário `regex-practice`, rótulos `regex.<kind>` em
  `skillLabel`, `LevelPicker` + nível automático + treino focado efêmero em
  `PracticeDrill.tsx` e `LearnDrill.tsx`.
  - Gates: `npm run check` verde (`tsc --noEmit`, `eslint .`, `prettier --check .`,
    `vitest run`: 323 arquivos / 6128 testes, `vite build`);
    `npx playwright test tests/e2e/regex.spec.ts tests/e2e/remaining-checkboxes.spec.ts`
    verde (5/5).
  - Manual checks: revisar a divisão das 21 famílias de `casar`/`ler` entre os
    níveis 1–3 no `ADR-T100-1` e testar os dialetos `python` e `ere` no navegador.
