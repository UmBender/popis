---
id: ADR-T98-1
title: GDB Saída com seis níveis, graus internos, Todos, versão 2 e treino focado
status: accepted
kind: decision
date: 2026-12-08
task: T98
builds_on: [ADR-T24-1, ADR-T26-1, ADR-T90-1, ADR-T92-1, ADR-T95-1]
amends: [ADR-T26-1, ADR-T90-1]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr, gdb, ui, storage, stats]
---

# ADR-T98-1 GDB Saída com seis níveis, graus internos, Todos, versão 2 e treino focado

## Context

No `ADR-T26-1` e no `ADR-T90-1`, o treino GDB Saída combinava um seletor de
complexidade interna (`1..3`) com uma lista recolhida de 9 tipos (`kinds`) em
`popis.gdb-output` e gravava resultados em `popis.gdb-output-results` com
`version: 1` (onde `level: 1 | 2 | 3` representava o grau interno). Essa dupla
configuração fragmentava as métricas e não seguia a progressão curricular das
unidades 10–14.

Seguindo o padrão de `ADR-T92-1` (Vim Edição) e `ADR-T95-1` (GDB Comandos),
o dono decidiu unificar os 3 graus internos e os 9 tipos em 6 níveis
cumulativos + **Todos** usando o `LevelPicker` compartilhado, habilitar o nível
automático com Elo (desligado por padrão e desabilitado em **Todos**), tornar
o **Treinar** das lições de saída um treino focado efêmero, e migrar settings e
resultados para `version: 2`, descartando rodadas `version: 1`.

## Decision

- **Seis níveis cobrindo os 9 tipos e os 3 graus internos (`src/gdb/out-levels.ts`):**
  - `GdbOutDrillLevel = 1 | 2 | 3 | 4 | 5 | 6` e
    `GdbOutSelection = GdbOutDrillLevel | "all"` (mantendo `GdbOutLevel = 1 | 2 | 3`
    inalterado em `src/gdb/out-drill/shared.ts` para o contrato pinado de `ADR-T65-1`).
  - Os 9 `GDB_OUT_KINDS` são particionados de forma disjunta nos níveis 1–5
    (un. 10–14), enquanto o nível 6 (**Avançado**) cobre todos os 9 tipos nos
    graus internos 2–3:
    1. **Formatos** (un. 10): `formato`, `char`.
    2. **Expressões** (un. 11): `expressao`.
    3. **Arrays e strings** (un. 12): `array`, `string`.
    4. **Structs e ponteiros** (un. 13): `struct`, `ponteiro`.
    5. **Memória** (un. 14): `sizeof`, `memoria`.
    6. **Avançado**: todos os 9 tipos nos graus internos `2..3`.
  - Exporta `GDB_OUT_DRILL_LEVELS`, `GDB_OUT_LEVEL_NAMES`,
    `GDB_OUT_LEVEL_KINDS`, `GDB_OUT_LEVEL_DETAILS`, `GDB_OUT_LEVEL_TIP_ITEMS`,
    `kindsForGdbOutLevel`, `kindsBeforeGdbOutLevel`, `kindsUpToGdbOutLevel`,
    `gdbOutLevelOfKind`, `isGdbOutDrillLevel`, `isGdbOutSelection` e
    `gdbOutSelectionLabel`.
- **Regra de graus internos e sorteio determinístico (`src/gdb/out-levels.ts`, `src/gdb/out-round.ts`):**
  - `src/gdb/out-drill.ts` e `src/gdb/out-drill/*` permanecem intactos para
    preservar `src/logic-split.test.ts` e todos os 27 pares `(kind, degree)`
    já verificados por `src/gdb/out-drill.prop.test.ts` (nenhum tipo carece de
    grau 1, 2 ou 3; logo não há fallback).
  - `generateOutputItemForLevel(seed, index, selection)` usa
    `rng = createRng(deriveSeed(deriveSeed(seed, index), 1))`:
    - Nível `1`: sorteia uniformemente um tipo do nível 1 (`formato`, `char`) com
      grau interno `1`.
    - Níveis `2`–`5`: `rng.next() < 0.5` escolhe o nível `N` (tipo recém-introduzido
      com grau interno `1`) ou os níveis `1..N-1` (tipo uniforme de `1..N-1` com
      grau interno uniforme em `{1, 2}`).
    - Nível `6` (**Avançado**): sorteia uniformemente entre todos os 9
      `GDB_OUT_KINDS` com grau interno uniforme em `{2, 3}`.
    - `"all"` (**Todos**): sorteia uniformemente entre todos os 9
      `GDB_OUT_KINDS` e os 3 graus internos `{1, 2, 3}`.
    - Delega a `generateOutputItem(seed, index, degree, [kind])`, garantindo
      determinismo por `(seed, index, selection)` e `item.seed === deriveSeed(seed, index)`.
  - `GdbOutRoundConfig` passa a ter `level?: GdbOutSelection`,
    `kinds?: readonly GdbOutKind[]` e `degree?: GdbOutLevel`. Quando `kinds` está
    definido (treino focado ou chamadas diretas), usa `config.degree` se
    informado ou sorteia uniformemente em `GDB_OUT_LEVELS` (`1..3`) por
    `createRng(deriveSeed(deriveSeed(seed, index), 2))` para cobrir recursos de
    graus 1–3 das lições (como `<repeats>`). Caso contrário, chama
    `generateOutputItemForLevel(config.seed, index, config.level ?? 1)`.
- **Seletor compartilhado (`src/ui/gdb/OutputDrill.tsx`):**
  - Substitui o `Segmented` 1–3 e o `KindsDetails` pelo `LevelPicker` de
    `src/ui/common/LevelPicker.tsx` com `tipTestId="gdb-out-level-tip"`,
    exibindo `1 · Formatos` .. `6 · Avançado` e `Todos` com tooltip no hover e
    no foco do teclado.
- **Formato salvo versão 2 (`src/storage/gdb.ts`, emenda ao `ADR-T26-1`):**
  - `GdbOutSettings` (`popis.gdb-output`) passa para
    `{ version: 2, durationS, level: GdbOutSelection }` (padrão
    `{ version: 2, durationS: 60, level: 1 }`). A marcação explícita
    `version: 2` distingue o novo esquema de 6 níveis do antigo `level: 1..3`:
    `parseGdbOutSettings` preserva `durationS` válida e só aceita `level` quando
    `raw["version"] === 2 && raw["kinds"] === undefined`; qualquer configuração
    legada (com `kinds` ou sem `version: 2`) carrega no nível `1`, inclusive após
    importação de backup (`src/storage/backup.ts`).
  - `GdbOutResult` (`popis.gdb-output-results`) passa para `version: 2` com
    `level: GdbOutSelection`. `loadGdbOutResults` valida `version === 2` e
    `isGdbOutSelection(level)`, descartando rodadas `version: 1`.
  - Em `OutputDrill.tsx`, `PerformanceBlock` e `melhor` filtram por
    `(settings.level, settings.durationS)`.
  - Na Evolução (`src/stats/progress.ts`), `computeProgress` aceita
    `gdbOut?: readonly GdbOutResult[]` e produz a seção `id: "gdb-output"`
    (`GDB: Saída`, unidade `"acertos/min"`), agrupada por `(level, durationS)`:
    `Nível N · <duração> s` e `Todos · <duração> s`.
  - Em eventos (`src/stats/derive.ts` e `src/gdb/out-round.ts`),
    `gdbOutEventConfig(level)` gera `"L1"`..`"L6"` para níveis, `"all"` para
    **Todos** e `"out"` quando sem nível (foco de lição).
- **Treino focado efêmero (`GdbOutPracticeFocus`):**
  - `LearnDrill.tsx` ao clicar em **Treinar** numa lição de saída passa
    `{ title: lesson.title, kinds: lesson.practiceOutputKinds }` via
    `onPracticeOutput` (`App.tsx` → `GdbScreen.tsx` → `OutputDrill.tsx`), sem
    gravar em `popis.gdb-output`.
  - Em modo focado, `OutputDrill.tsx` exibe `Praticando: <lição>` e o botão
    `Voltar aos níveis`, sorteia só entre `kinds` da lição e não grava
    resultados, eventos nem altera o nível automático.
- **Nível automático, Diário e rótulos (`src/stats/elo.ts`, `src/storage/adaptive.ts`, `src/stats/recommend.ts`, `src/ui/DailyScreen.tsx`, `src/ui/format.ts`):**
  - `"gdb-output"` entra em `AutoLevelDrill` com `drillLevelCount === 6` e
    padrão `false` em `DEFAULT_ADAPTIVE_SETTINGS.autoLevel`.
  - Com `level === "all"`, o controle de nível automático fica desabilitado e
    o Elo nunca altera `"all"` ao fim da rodada.
  - `buildDailyPlan` inclui eventos `gdb.out` (`drill: "gdb-output"`, nível
    `1..6`); abrir o bloco no `DailyScreen` grava o nível recomendado em
    `popis.gdb-output` (desligando `"all"` se ativo) e abre Saída.
  - `skillLabel` (`src/ui/format.ts`) traduz `"gdb.out.<kind>"` usando
    `GDB_OUT_KIND_LABELS`.

## Alternatives considered

- **Manter `GdbOutSettings` sem `version: 2` ao migrar para 6 níveis** — como o esquema antigo já usava `level: 1 | 2 | 3` para complexidade interna, uma configuração antiga sem `kinds` ou sem `version` confundiria grau interno 2/3 com Expressões ou Arrays e strings; exigir `version: 2` evita colisão silenciosa.
- **Reusar `GdbOutLevel` para os 6 níveis** — alteraria um tipo exportado por `src/gdb/out-drill.ts` e quebraria `src/logic-split.test.ts` (ADR-T65-1).

## Consequences

- `OutputDrill` passa a seguir exatamente a mesma experiência e métricas de `CommandDrill` (T95) e `EditDrill` (T92).
- Rodadas antigas `version: 1` de `popis.gdb-output-results` são descartadas no carregamento, e configurações antigas preservam apenas `durationS` no nível 1.
- Testes unitários e E2E que escreviam `kinds` em `popis.gdb-output` ou clicavam `gdb-out-kinds-details` / `Nível 2` (antigo `Segmented`) são atualizados para os 6 níveis e `LevelPicker`.

## Rollback plan

Reverter os commits da T98 restaura `GdbOutSettings` com `kinds` e `level: 1..3`,
`GdbOutResult` `version: 1` em `src/storage/gdb.ts`, remove
`src/gdb/out-levels.ts` e restaura `Segmented` 1–3 + `KindsDetails` em
`OutputDrill.tsx`; um ADR `kind: rollback` marca este como `reverted`.
