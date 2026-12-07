---
id: ADR-T94-1
title: Opção Todos sem viés nos seis treinos
status: proposed
kind: decision
date: 2026-12-07
task: T94
builds_on: [ADR-T13-1, ADR-T22-1, ADR-T24-1, ADR-T42-1, ADR-T92-1]
amends: [ADR-T13-1, ADR-T42-1]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr, vim, stl, gen, storage, stats]
---

# ADR-T94-1 Opção Todos sem viés nos seis treinos

## Context

Com o `ADR-T92-1`, a Edição do Vim passou a oferecer a escolha **Todos** (`level: "all"`) para treino sem viés de nível nem de pontos fracos, com mesma geração para a mesma seed e duração em qualquer perfil. Faltava estender a mesma opção aos seis outros treinos com progressão educacional: Vim Movimento, STL, Fatoração, Aritmética, Estimativa e Somatórios (GDB Saída fica na `T98`, junto aos novos níveis).

Dois detalhes precisavam de definição no contrato:

1. No Vim Movimento, liberar todas as teclas em **Todos** pode criar um atalho mais curto do que o caminho pelo nível sorteado para aquele alvo.
2. Em `src/gen/arithmetic.ts`, `DEFAULT_ARITHMETIC` usa apenas `["add", "mul"]` (padrão original do Zetamac, testado em `arithmetic.test.ts`), ao passo que o dono especificou explicitamente quatro operações e faixas `2–100` / `2–12 × 2–100` para **Todos** em Aritmética.

## Decision

- **Vim Movimento (`src/vim/levels.ts`, `src/vim/drills/target.ts`, `src/vim/round.ts`, `src/storage/vim.ts`):**
  - `MotionSelection = Level | "all"` com `ALL_MOTION_LEVELS = [2, 3, 4, 5, 6, 7]` (nível 1 fora do sorteio), `isMotionLevel` e `isMotionSelection`.
  - `generateTarget(seed, index, selection)` mantém comportamento idêntico para `1..7`; para `"all"`, sorteia `sampledLevel` uniformemente em `ALL_MOTION_LEVELS` usando `createRng(deriveSeed(seed, index))` e gera o alvo exigindo um comando de `sampledLevel` (mesmo que teclas de outros níveis encurtem o ótimo).
  - `RoundConfig.level: MotionSelection`; durante uma rodada `"all"`, `pressRoundKey`, `recalculateOptimal` e `motionWaypoints` liberam todas as teclas (nível `7`).
  - `VimSettings.level` e `VimResult.level` aceitam `MotionSelection` (padrão `1`). `vimSummary` e `assistedRoundCount` aceitam `MotionSelection`.
  - `motionEventConfig(level)` em `src/stats/derive.ts` grava `"all"` para `"all"` e `"L<n>"` para `1..7` (usado por `motionEvents` e `src/storage/migrate.ts`). `src/stats/progress.ts` agrupa `vim-motion` em `Todos · <duração> s` quando `level === "all"`.
  - O nível automático (`autoLevel["vim-motion"]`) fica desligado e desabilitado em `"all"`, sem alterar a escolha ao fim da rodada.

- **STL (`src/stl/drill.ts`, `src/stl/round.ts`, `src/storage/stl.ts`, `src/ui/StlScreen.tsx`):**
  - `StlSelection = StlLevel | "all"` com `isStlLevel`, `isStlSelection` e `modelLevel(model)`.
  - `generateStlItem(seed, index, selection, models?)` sorteia uniformemente entre os 19 `STL_MODELS` quando `selection === "all"` (e `models` não é passado) e preenche `item.level` com `modelLevel(model)` (`1..4`).
  - `StlRoundConfig.level`, `StlSettings.level` e `StlResult.level` aceitam `StlSelection` (padrão `1`).
  - `stlOutputEvents` grava `config: "all"` quando `round.config?.level === "all"` e `"stl-L<n>"` nos níveis `1..4`.
  - `StlScreen.tsx` adiciona `<option value="all">Todos</option>` como última opção do seletor `#stl-level` e filtra o histórico pelo `level` selecionado.

- **Quatro treinos configuráveis (`arithmetic`, `factoring`, `estimation`, `sums`):**
  - Fatoração usa `ALL_FACTORING = { levels: LEVELS }` (`1..6`, mesma chance); Estimativa usa `DEFAULT_ESTIMATION` (3 tipos); Somatórios usa `DEFAULT_SUMS` (2 tipos); Aritmética usa `ALL_ARITHMETIC = { ...DEFAULT_ARITHMETIC, operations: OPERATIONS }` (quatro operações `add`, `sub`, `mul`, `div`, soma `2–100 + 2–100`, multiplicação `2–12 × 2–100`), preservando `DEFAULT_ARITHMETIC` (`["add", "mul"]`) sem quebrar os testes existentes do padrão Zetamac.
  - `StoredSettings` (`src/storage/history.ts`) ganha `all: Record<AllMode, boolean>` (`AllMode = "arithmetic" | "factoring" | "estimation" | "sums"`, padrão `false` para todos), mantendo as preferências manuais da pessoa intactas em `settings[mode]`. JSONs e backups antigos sem `all` carregam com `false`.
  - `effectiveModeParams(settings, mode)` devolve a configuração fixa de **Todos** quando `settings.all[mode]` está ativo e `settings[mode]` caso contrário. `App.tsx` e `ConfigScreen.tsx` usam `effectiveModeParams` para validar, iniciar rodadas e filtrar histórico (`matchingSessions` / `computeProgress`), garantindo que uma configuração manual idêntica divida o mesmo histórico.
  - `ArithmeticFields` passa a manter `operations` na ordem canônica `OPERATIONS` ao marcar/desmarcar caixas para que uma seleção manual das 4 operações produza `params` idênticos a `ALL_ARITHMETIC`.
  - Com **Todos** ligado, `ConfigScreen.tsx` desabilita `Nível automático` e os controles de níveis/tipos/operações/faixas (exibindo os valores efetivos de **Todos**); ao desligar, a configuração salva volta intacta. Em `App.tsx`, o ajuste de nível automático ao fim da rodada é ignorado quando `settings.all[mode]` é `true`.
  - Abrir um bloco do Diário com nível específico (`App.tsx` `onChooseItem`) desliga `all[targetId]` (e nos treinos do Vim grava o nível numérico `1..7`), salvando a configuração resultante.

## Alternatives considered

- **Alterar `DEFAULT_ARITHMETIC` para quatro operações** — quebraria a compatibilidade e os testes existentes que definem o padrão Zetamac com `["add", "mul"]`.
- **Gravar `params` especial `{ all: true }` nas sessões de cálculo** — impediria que uma configuração manual idêntica dividisse o mesmo histórico (AC-7) sem lógica especial de comparação.

## Consequences

- Os seis treinos passam a ter opção **Todos** livre, desligada por padrão, determinística por seed e compatível com backups antigos e novos.
- Rodadas em **Todos** continuam gravando `SessionRecord`, eventos em `popis.events.v1` e cartões de revisão FSRS normalmente.
- `T96` pode trocar o `<select>` do STL por `LevelPicker` mantendo `"all"` e o mesmo armazenamento `StlSettings` / `StlResult`.

## Rollback plan

Reverter os commits da `T94` restaura `Level` / `StlLevel` sem `"all"` e remove `StoredSettings.all`, `ALL_ARITHMETIC` e `ALL_FACTORING`; um ADR `kind: rollback` marca este como `reverted`.
