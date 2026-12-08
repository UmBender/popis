---
id: ADR-T99-1
title: Shell Comandos com cinco níveis, sorteio ponderado, Todos, versão 2 e treino focado
status: accepted
kind: decision
date: 2026-12-08
task: T99
builds_on: [ADR-T24-1, ADR-T39-1, ADR-T54-1, ADR-T90-1, ADR-T92-1, ADR-T95-1]
amends: [ADR-T39-1, ADR-T90-1]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr, shell, ui, storage, stats]
---

# ADR-T99-1 Shell Comandos com cinco níveis, sorteio ponderado, Todos, versão 2 e treino focado

## Context

No `ADR-T39-1` e no `ADR-T90-1`, o treino Shell Comandos salvava uma lista
marcável de tipos (`kinds`) em `popis.shell` e gravava resultados em
`popis.shell-results` com `version: 1`, sem campo de nível. Com 9 tipos de
comando cobrindo as unidades 1–8 e 11 do currículo de Shell, a lista recolhida
de caixas não guiava a progressão nem separava métricas por faixa de
dificuldade.

Seguindo o padrão estabelecido no `ADR-T92-1` (Vim Edição), `ADR-T95-1` (GDB
Comandos) e `ADR-T98-1` (GDB Saída), o dono decidiu substituir a lista
recolhida de tipos por 5 níveis cumulativos + **Todos** usando o `LevelPicker`
compartilhado, habilitar o nível automático com Elo (desligado por padrão e
desabilitado em **Todos**), tornar o **Treinar** das lições do Shell um treino
focado efêmero, e migrar configurações e resultados para `version: 2`,
descartando rodadas `version: 1`.

## Decision

- **Cinco níveis disjuntos cobrindo os 9 tipos (`src/shell/levels.ts`):**
  - `ShellLevel = 1 | 2 | 3 | 4 | 5` e
    `ShellSelection = ShellLevel | "all"`.
  - Cada um dos 9 `SHELL_DRILL_KINDS` pertence a exatamente um nível, seguindo
    as unidades 1–8 e 11 do currículo:
    1. **Arquivos e compilar** (un. 1–2): `arquivos`, `compilar`.
    2. **Rodar e comparar** (un. 3–4): `rodar`, `comparar`.
    3. **Stress e limites** (un. 5–6): `stress`, `limites`.
    4. **Texto** (un. 7): `texto`.
    5. **Setup e scripts** (un. 8 e 11): `setup`, `scripts`.
  - Exporta `SHELL_LEVELS`, `SHELL_LEVEL_NAMES`, `SHELL_LEVEL_KINDS`,
    `SHELL_LEVEL_DETAILS`, `SHELL_LEVEL_TIP_ITEMS`, `kindsForShellLevel`,
    `kindsBeforeShellLevel`, `kindsUpToShellLevel`, `shellLevelOfKind`,
    `isShellLevel`, `isShellSelection` e `shellSelectionLabel`.
- **Sorteio ponderado e determinístico (`src/shell/levels.ts`, `src/shell/round.ts`):**
  - `generateShellItem` em `src/shell/drill.ts` permanece intacto para
    preservar o gerador puro, os testes existentes e o treino focado efêmero.
  - `generateShellItemForLevel(seed, index, selection)` usa
    `rng = createRng(deriveSeed(deriveSeed(seed, index), 1))`:
    - No nível `1`, sorteia uniformemente entre os tipos do nível 1
      (`arquivos`, `compilar`).
    - Nos níveis `2`–`5`, usa `rng.next() < 0.5`: metade das vezes sorteia
      uniformemente entre os tipos do nível escolhido `N`, e na outra metade
      entre os tipos dos níveis `1..N-1`.
    - Em `"all"` (**Todos**), sorteia uniformemente entre todos os 9
      `SHELL_DRILL_KINDS`.
    - Delega a `generateShellItem(seed, index, [kind])`, garantindo
      determinismo por `(seed, index, selection)` e
      `item.seed === deriveSeed(seed, index)`.
  - `ShellRoundConfig` passa a ter `level?: ShellSelection` e torna `kinds`
    opcional. Quando `kinds` está definido (treino focado ou chamadas diretas),
    `startShellRound`/`advance` chamam `generateShellItem(config.seed, index,
    config.kinds)`; caso contrário, chamam
    `generateShellItemForLevel(config.seed, index, config.level ?? 1)`.
- **Seletor compartilhado (`src/ui/shell-drill/CommandDrill.tsx`):**
  - Substitui `KindsDetails` pelo `LevelPicker` de
    `src/ui/common/LevelPicker.tsx` com `tipTestId="shell-level-tip"`,
    exibindo `1 · Arquivos e compilar` .. `5 · Setup e scripts` e `Todos` com
    tooltip no hover e no foco do teclado mostrando os tipos acrescentados.
- **Formato salvo versão 2 (`src/storage/shell.ts`, emenda ao `ADR-T39-1`):**
  - `ShellSettings` (`popis.shell`) passa para
    `{ version: 2, durationS, level: ShellSelection }` (padrão
    `{ version: 2, durationS: 60, level: 1 }`).
  - `parseShellSettings` preserva `durationS` válida e aceita `level` válido
    quando não há `kinds` legado (`raw["kinds"] === undefined`), caindo para
    nível `1` em qualquer configuração antiga com `kinds` ou campo inválido,
    inclusive após importação de backup (`src/storage/backup.ts`).
  - `ShellCmdResult` (`popis.shell-results`) passa para `version: 2` com
    `level: ShellSelection` obrigatório. `loadShellResults` valida
    `version === 2` e `isShellSelection(level)`, descartando rodadas antigas
    `version: 1` sem nível.
  - Em `CommandDrill.tsx`, `PerformanceBlock` e `melhor` filtram por
    `(settings.level, settings.durationS)`, isolando cada nível e **Todos**.
  - Na Evolução (`src/stats/progress.ts`), `computeProgress` aceita
    `shellCmd?: readonly ShellCmdResult[]` e produz a seção
    `id: "shell-commands"` (`Shell: Comandos`, unidade `"acertos/min"`),
    agrupada por `(level, durationS)`: `Nível N · <duração> s` e
    `Todos · <duração> s`.
  - Em eventos (`src/stats/derive.ts` e `src/shell/round.ts`),
    `shellEventConfig(level)` gera `"L1"`..`"L5"` para níveis, `"all"` para
    **Todos** e `"cmd"` quando sem nível (foco de lição ou chamadas legadas).
- **Treino focado efêmero (`ShellPracticeFocus`):**
  - `LearnDrill.tsx` ao clicar em **Treinar** (na etapa Praticar de uma lição
    com `practiceKinds.length > 0`) passa
    `{ title: lesson.title, kinds: lesson.practiceKinds }` via callback
    (`App.tsx` → `ShellScreen.tsx` → `CommandDrill.tsx`), sem gravar em
    `popis.shell`.
  - Em modo focado, `CommandDrill.tsx` exibe `Praticando: <lição>` e o botão
    `Voltar aos níveis`, sorteia só entre `kinds` da lição e não grava
    resultados, eventos nem altera o nível automático.
- **Nível automático, Diário e rótulos (`src/stats/elo.ts`, `src/storage/adaptive.ts`, `src/stats/recommend.ts`, `src/ui/DailyScreen.tsx`, `src/ui/format.ts`):**
  - `"shell-commands"` entra em `AutoLevelDrill` com `drillLevelCount === 5` e
    padrão `false` em `DEFAULT_ADAPTIVE_SETTINGS.autoLevel`.
  - Com `level === "all"`, o controle de nível automático fica desabilitado e
    o Elo nunca altera `"all"` ao fim da rodada.
  - `buildDailyPlan` inclui eventos `shell.cmd` (`drill: "shell-commands"`,
    nível `1..5`); abrir o bloco no `DailyScreen` grava o nível recomendado em
    `popis.shell` (desligando `"all"` se ativo) e abre Comandos.
  - `skillLabel` (`src/ui/format.ts`) traduz `"shell.<kind>"` usando
    `SHELL_DRILL_KIND_LABELS`.

## Alternatives considered

- **Manter `ShellSettings` sem `version: 2` (como `GdbSettings` na T95)** — incluir `version: 2` explícito (como `GdbOutSettings` na T98) documenta a migração de esquema de forma uniforme e permite detectar configurações legadas com `kinds` sem ambiguidade.
- **Alterar `generateShellItem` para aceitar nível diretamente** — misturaria a política de progressão com a geração por lista explícita usada nas lições e no treino focado efêmero; manter `generateShellItemForLevel` em `src/shell/levels.ts` espelha `cmd-levels.ts` e `out-levels.ts`.

## Consequences

- `CommandDrill` do Shell passa a oferecer exatamente a mesma experiência, métricas isoladas, nível automático e treino focado de GDB Comandos (T95) e GDB Saída (T98).
- Rodadas antigas `version: 1` de `popis.shell-results` são descartadas ao carregar, enquanto configurações antigas preservam `durationS` no nível 1.
- Testes unitários e E2E que manipulavam `kinds` em `popis.shell` ou clicavam `shell-kinds-details` são atualizados para os 5 níveis e `LevelPicker`.

## Rollback plan

Reverter os commits da T99 restaura `ShellSettings` com `kinds` e
`ShellCmdResult` `version: 1` em `src/storage/shell.ts`, remove
`src/shell/levels.ts` e restaura `KindsDetails` em
`src/ui/shell-drill/CommandDrill.tsx`; um ADR `kind: rollback` marca este
como `reverted`.
