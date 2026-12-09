---
id: ADR-T95-1
title: GDB Comandos com sete níveis, sorteio ponderado, Todos, versão 2 e LevelPicker compartilhado
status: accepted
kind: decision
date: 2026-12-07
task: T95
builds_on: [ADR-T24-1, ADR-T25-1, ADR-T90-1, ADR-T92-1]
amends: [ADR-T25-1, ADR-T90-1]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr, gdb, ui, storage, stats]
---

# ADR-T95-1 GDB Comandos com sete níveis, sorteio ponderado, Todos, versão 2 e LevelPicker compartilhado

## Context

No `ADR-T25-1` e no `ADR-T90-1`, o treino GDB Comandos salvava uma lista
marcável de tipos (`kinds`) em `popis.gdb` e gravava resultados em
`popis.gdb-results` com `version: 1`, sem campo de nível. Com 14 tipos de
comando divididos em 9 unidades curriculares, a lista de caixas não guiava
a progressão nem isolava métricas por faixa de dificuldade.

Seguindo o padrão estabelecido no `ADR-T92-1` (Vim Edição), o dono decidiu
substituir a lista recolhida de tipos por 7 níveis cumulativos + **Todos**,
habilitar o nível automático com Elo (desligado por padrão e desabilitado em
**Todos**), transformar o **Treinar** das lições em treino focado efêmero,
descartar rodadas `version: 1` ao migrar para `version: 2`, e generalizar o
`LevelPicker` do Vim para um componente compartilhado reutilizável em `T98`,
`T99`, `T100` e `T96`.

## Decision

- **Sete níveis disjuntos cobrindo os 14 tipos (`src/gdb/cmd-levels.ts`):**
  - `GdbCmdLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7` e
    `GdbCmdSelection = GdbCmdLevel | "all"`.
  - Cada um dos 14 `GDB_CMD_KINDS` pertence a exatamente um nível, seguindo as
    unidades 1–9:
    1. **Paradas** (un. 1–2): `iniciar`, `break-linha`, `break-funcao`, `tbreak`,
       `gerir`.
    2. **Andar** (un. 3): `andar`.
    3. **Olhar** (un. 4): `olhar`.
    4. **Pilha** (un. 5): `pilha`.
    5. **Condições** (un. 6): `break-cond`, `condition`, `ignore`.
    6. **Vigias** (un. 7): `vigia`.
    7. **Estado e crash** (un. 8–9): `mudar`, `crash`.
  - Exporta `GDB_CMD_LEVELS`, `GDB_CMD_LEVEL_NAMES`, `GDB_CMD_LEVEL_KINDS`,
    `GDB_CMD_LEVEL_DETAILS`, `GDB_CMD_LEVEL_TIP_ITEMS`,
    `kindsForGdbCmdLevel`, `kindsBeforeGdbCmdLevel`, `kindsUpToGdbCmdLevel`,
    `gdbCmdLevelOfKind`, `isGdbCmdLevel`, `isGdbCmdSelection` e
    `gdbCmdSelectionLabel`.
- **Sorteio ponderado e determinístico (`src/gdb/cmd-levels.ts`, `src/gdb/round.ts`):**
  - `src/gdb/cmd-drill.ts` e `src/gdb/cmd-drill/*` permanecem intactos para
    preservar exercícios das lições, treino focado efêmero e os hashes pinados
    de `src/logic-split.test.ts`.
  - `generateCommandItemForLevel(seed, index, selection)` usa
    `rng = createRng(deriveSeed(deriveSeed(seed, index), 1))`:
    - No nível `1`, sorteia uniformemente entre os tipos do nível 1.
    - Nos níveis `2`–`7`, usa `rng.next() < 0.5`: metade das vezes sorteia
      uniformemente entre os tipos do nível escolhido `N`, e na outra metade
      entre os tipos dos níveis `1..N-1`.
    - Em `"all"` (**Todos**), sorteia uniformemente entre os 14 `GDB_CMD_KINDS`.
    - Em seguida delega a `generateCommandItem(seed, index, [kind])`, garantindo
      determinismo por `(seed, index, selection)` e `item.seed === deriveSeed(seed, index)`.
  - `GdbRoundConfig` ganha `level?: GdbCmdSelection` e torna `kinds` opcional.
    Quando `kinds` está definido, `startGdbRound`/`advance` chamam
    `generateCommandItem`; caso contrário, chamam
    `generateCommandItemForLevel(config.seed, index, config.level ?? 1)`.
- **Seletor compartilhado (`src/ui/common/LevelPicker.tsx`, `src/ui/common/LevelPicker.css`):**
  - Generaliza `src/ui/vim/LevelPicker.tsx` para `LevelPicker<T>`,
    `LevelOption<T>`, `LevelTipItem` e `LevelPickerProps<T>` (com props
    opcionais `legend`, `ariaLabel` e `tipTestId`, padrão `"level-tip"`),
    removendo `src/ui/vim/LevelPicker.*`.
  - `VimScreen.tsx` e `EditDrill.tsx` passam a importar `LevelPicker` de
    `../common/LevelPicker` com `tipTestId="vim-level-tip"`.
  - `CommandDrill.tsx` usa `LevelPicker` com `tipTestId="gdb-level-tip"`,
    exibindo número e nome (`1 · Paradas` .. `7 · Estado e crash` e `Todos`)
    e tooltip no hover e no foco do teclado com os comandos acrescentados.
- **Formato salvo versão 2 (`src/storage/gdb.ts`, emenda ao `ADR-T25-1`):**
  - `GdbSettings` (`popis.gdb`) troca `kinds` por `level: GdbCmdSelection`
    (padrão `1`). `parseGdbSettings` mantém `durationS` válida, aceita `level`
    válido (caindo para `1` se ausente/inválido) e ignora `kinds` legado sem
    erro, inclusive após importação de backup (`src/storage/backup.ts`).
  - `GdbCmdResult` (`popis.gdb-results`) passa para `version: 2` com
    `level: GdbCmdSelection` obrigatório. `loadGdbResults` valida
    `version === 2` e `isGdbCmdSelection(level)`, descartando rodadas antigas
    `version: 1` sem nível.
  - Em `CommandDrill.tsx`, `PerformanceBlock` e `melhor` filtram por
    `(settings.level, settings.durationS)`, isolando cada nível e **Todos**.
  - Na Evolução (`src/stats/progress.ts`), `computeProgress` aceita
    `gdbCmd?: readonly GdbCmdResult[]` e produz a seção `id: "gdb-commands"`
    (`GDB: Comandos`, unidade `"acertos/min"`), agrupada por
    `(level, durationS)`: `Nível N · <duração> s` e `Todos · <duração> s`.
  - Em eventos (`src/stats/derive.ts` e `src/gdb/round.ts`), `gdbCmdEventConfig(level)`
    gera `"L1"`..`"L7"` para níveis, `"all"` para **Todos** e `"cmd"` quando
    sem nível (foco de lição ou chamadas legadas).
- **Treino focado efêmero (`GdbCmdPracticeFocus`):**
  - `LearnDrill.tsx` ao clicar em **Treinar** numa lição de comandos passa
    `{ title: lesson.title, kinds: lesson.practiceKinds }` via callback
    (`App.tsx` → `GdbScreen.tsx` → `CommandDrill.tsx`), sem gravar em `popis.gdb`.
  - Em modo focado, `CommandDrill.tsx` exibe `Praticando: <lição>` e o botão
    `Voltar aos níveis`, sorteia só entre `kinds` da lição e não grava
    resultados nem eventos nem altera o nível automático.
- **Nível automático, Diário e rótulos (`src/stats/elo.ts`, `src/storage/adaptive.ts`, `src/stats/recommend.ts`, `src/ui/DailyScreen.tsx`, `src/ui/format.ts`):**
  - `"gdb-commands"` entra em `AutoLevelDrill` com `drillLevelCount === 7` e
    padrão `false` em `DEFAULT_ADAPTIVE_SETTINGS.autoLevel`.
  - Com `level === "all"`, o controle de nível automático fica desabilitado e
    o Elo nunca altera `"all"` ao fim da rodada.
  - `buildDailyPlan` inclui eventos `gdb.cmd` (`drill: "gdb-commands"`, nível
    `1..7`); abrir o bloco no `DailyScreen` grava o nível recomendado em
    `popis.gdb` (desligando `"all"` se ativo) e abre Comandos.
  - `skillLabel` (`src/ui/format.ts`) traduz `"gdb.cmd.<kind>"` usando
    `GDB_CMD_KIND_LABELS`.

## Alternatives considered

- **Manter `src/ui/vim/LevelPicker.tsx` duplicado ou criar um componente separado para GDB** — duplicaria CSS, lógica de foco/hover e acessibilidade; extrair para `src/ui/common/LevelPicker.tsx` prepara `T98`, `T99`, `T100` e `T96` sem retrabalho.
- **Alterar `generateCommandItem` em `src/gdb/cmd-drill.ts`** — quebraria os contratos e snapshots pinados por `src/logic-split.test.ts` (ADR-T65-1) e misturaria seleção de nível com geração por lista explícita.
- **Manter rodadas `version: 1` de `popis.gdb-results` com rótulo `"sem nível"`** — o dono decidiu explicitamente descartar o histórico `version: 1` sem nível nesta migração.

## Consequences

- `T98`, `T99`, `T100` e `T96` passam a reutilizar `src/ui/common/LevelPicker.tsx` diretamente.
- Rodadas antigas `version: 1` de `popis.gdb-results` deixam de aparecer nas métricas e na Evolução, enquanto preferências de duração são preservadas no nível 1.
- Testes unitários e E2E que manipulavam `kinds` em `popis.gdb` ou clicavam `gdb-kinds-details` são atualizados para os 7 níveis e `LevelPicker`.

## Rollback plan

Reverter os commits da T95 restaura `GdbSettings` com `kinds` e `GdbCmdResult`
`version: 1` em `src/storage/gdb.ts`, devolve `LevelPicker` a `src/ui/vim/`,
remove `src/gdb/cmd-levels.ts` e restaura `KindsDetails` em `CommandDrill.tsx`;
um ADR `kind: rollback` marca este como `reverted`.
