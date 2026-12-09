---
id: T95
title: GDB Comandos - níveis
status: review
wave: 0
branch: task/T95-gdb-cmd-levels
depends_on: [T92, T90]
adrs: [ADR-T95-1]
tags: [task]
---

# T95 GDB Comandos - níveis

## Goal

GDB Comandos passa a ser configurado por 7 níveis cumulativos + **Todos** no
lugar da lista de tipos, generalizando o seletor de nível do Vim (`LevelPicker`)
para reutilização em T98, T99 e T100.

## Pedido do dono (2026-12-04 / 2026-12-06)

- Levar o modelo de níveis do Vim (T92, T90) para GDB Comandos, GDB Saída
  (T98), Shell Comandos (T99) e Regex Prática (T100), deixando Digitação de
  fora.
- Uma task por treino, começando por GDB Comandos e extraindo o `LevelPicker`
  compartilhado.

## Spec

Cada critério abaixo nomeia o(s) teste(s) que o provam (contrato detalhado em
`ADR-T95-1`):

- **AC-1**: GDB Comandos tem 7 níveis cumulativos + **Todos** no lugar da
  seção recolhida de tipos; cada um dos 14 tipos pertence a exatamente um
  nível.
  - Provedores:
    - `src/gdb/cmd-levels.test.ts` (`partitions all 14 GDB_CMD_KINDS across levels 1..7 without gaps or duplicates`, `builds cumulative kind lists up to each level`)
    - `src/ui/GdbScreenCommands.test.tsx` (`renders page 1 config with GroupTabs, shared LevelPicker 1..7 + Todos, auto-level switch, collapsed reference, and opens page 2`)
- **AC-2**: numa rodada do nível N, cerca de metade das questões vem dos tipos
  do nível N e o resto dos níveis anteriores; no nível 1, todas são dele. A
  mesma seed sorteia o mesmo.
  - Provedores:
    - `src/gdb/cmd-levels.test.ts` (`draws 100% from level 1 and ~50/50 between level N and earlier levels for 2..7`)
    - `src/gdb/cmd-levels.prop.test.ts` (`level 1..7 only emits kinds up to N, accepts canonical answers, and is deterministic by seed`)
    - `src/gdb/round.test.ts` (`supports leveled and Todos rounds deterministically and emits leveled gdb.cmd events`)
- **AC-3**: o seletor de nível (`LevelPicker`, generalizado a partir de
  `src/ui/vim/LevelPicker.tsx` e reutilizado pelo Vim) exibe número e nome, e o
  hover ou foco do teclado mostra o que o nível acrescenta.
  - Provedores:
    - `src/ui/common/LevelPicker.test.tsx` (`renders OptionGroup, radiogroup, calls onChange, shows tooltip on hover/focus, and handles disabled`)
    - `src/ui/GdbScreenCommands.test.tsx` (`shows level number, name and added commands tooltip on hover and focus`)
    - `src/ui/VimScreen.test.tsx` / `src/ui/VimScreenEdit.test.tsx` (reuso pelo Vim sem regressão)
    - `tests/e2e/gdb.spec.ts` (`T95: GDB config fits 1280x720, shows LevelPicker tooltip on hover/focus, and opens lesson on Tab+Enter`)
- **AC-4**: qualquer nível (1–7 e **Todos**) pode ser escolhido livremente,
  sem depender de lição.
  - Provedores:
    - `src/ui/GdbScreenCommands.test.tsx` (`allows selecting every level 1..7 and Todos freely without completed lessons and persists choice`)
- **AC-5**: "Treinar" numa lição de comandos do GDB abre o treino focado só
  nos tipos dela, com o aviso `"Praticando: <lição>"` e um botão
  `"Voltar aos níveis"`; não muda a configuração salva e não entra no
  histórico.
  - Provedores:
    - `src/ui/GdbScreenLearn.test.tsx` (`Treinar opens Comandos in ephemeral focused practice without changing saved level or recording history`)
    - `src/ui/GdbScreenCommands.test.tsx` (`focused practice draws only lesson kinds, shows Praticando banner and Voltar aos níveis, and skips saving results/events`)
    - `tests/e2e/gdb.spec.ts` (`T25: open a lesson, complete all 3 exercises and play a Comandos round`)
- **AC-6**: "Nível automático" com meta de acerto (como no Vim), desligado por
  padrão e desabilitado em **Todos**; blocos diários/recomendados passam a
  trabalhar com os 7 níveis.
  - Provedores:
    - `src/stats/elo.test.ts` (`maps auto-level presets cleanly for arithmetic, estimation, sums, vim-motion, vim-edit and gdb-commands`)
    - `src/storage/adaptive.test.ts` (`defaults gdb-commands autoLevel to false and persists changes`)
    - `src/stats/recommend.test.ts` (`assigns a level in 1..7 for gdb-commands daily blocks`)
    - `src/ui/DailyScreen.test.tsx` (`opens gdb-commands daily block at the recommended level`)
    - `src/ui/GdbScreenCommands.test.tsx` (`toggles auto-level and goal, updates level after round, and opens gdb-commands daily block at recommended level`)
- **AC-7**: melhor, média e tendência (e agrupamento na Evolução) são por
  nível e duração; **Todos** tem métricas próprias. Rodadas antigas (sem
  nível, `version: 1`) são descartadas ao carregar (`version: 2`).
  - Provedores:
    - `src/storage/gdb.test.ts` (`saves version 2 results with level and discards legacy version 1 results on load`)
    - `src/stats/derive.test.ts` (`gdbCmdEventConfig tags levels L1..L7, all, and legacy cmd`)
    - `src/stats/progress.test.ts` (`computeProgress groups gdb-commands by level, duration, and Todos`)
    - `src/ui/GdbScreenCommands.test.tsx` (`isolates performance block best, mean and trend by level and duration, including Todos`)
    - `src/ui/progress/ProgressScreen.test.tsx` (`renders Evolução section for gdb-commands grouped by level and Todos`)
- **AC-8**: quem já usa começa no nível 1, mantendo a duração salva; a lista
  de `kinds` salva é ignorada sem erro (inclusive na importação de backup).
  - Provedores:
    - `src/storage/gdb.test.ts` (`migrates legacy settings with kinds to level 1 while keeping durationS`)
    - `src/storage/backup.test.ts` (`importing a legacy gdb backup ignores kinds, keeps durationS at level 1, and discards version 1 results`)
- **AC-9**: em **Todos**, os 14 tipos têm a mesma chance; o nível automático
  fica desligado nele.
  - Provedores:
    - `src/gdb/cmd-levels.test.ts` (`draws uniformly across all 14 kinds in Todos`)
    - `src/gdb/cmd-levels.prop.test.ts` (`Todos generates valid items across all 14 kinds deterministically`)
    - `src/ui/GdbScreenCommands.test.tsx` (`disables auto-level in Todos and keeps Todos after finishing a round`)

## Decisões do dono (2026-12-06)

- 7 níveis cumulativos seguindo as unidades 1–9 do currículo de GDB:
  1. **Paradas** (un. 1–2): `iniciar`, `break-linha`, `break-funcao`,
     `tbreak`, `gerir`.
  2. **Andar** (un. 3): `andar`.
  3. **Olhar** (un. 4): `olhar`.
  4. **Pilha** (un. 5): `pilha`.
  5. **Condições** (un. 6): `break-cond`, `condition`, `ignore`.
  6. **Vigias** (un. 7): `vigia`.
  7. **Estado e crash** (un. 8–9): `mudar`, `crash`.
- A lista recolhida de tipos sai da configuração; treino focado por tipo só via
  "Treinar" numa lição (efêmero, sem salvar configuração nem histórico).
- **Todos** sorteia os 14 tipos com a mesma chance.
- Histórico antigo (`version: 1`, sem nível) é descartado na troca para
  níveis (`version: 2`).
- Divisão em 4 tasks: T95 (GDB Comandos), T98 (GDB Saída), T99 (Shell
  Comandos) e T100 (Regex Prática).

## Out of scope

- GDB Saída (T98), Shell Comandos (T99) e Regex Prática (T100).
- Digitação, STL e o resto do grupo Maratona.
- Tipos novos de comando ou mudanças no conteúdo das lições.

## Files owned

- `src/gdb/cmd-levels.ts`, `src/gdb/cmd-levels.test.ts`,
  `src/gdb/cmd-levels.prop.test.ts`, `src/gdb/round.ts`, `src/gdb/round.test.ts`
- `src/storage/gdb.ts`, `src/storage/gdb.test.ts`, `src/storage/adaptive.ts`,
  `src/storage/adaptive.test.ts`, `src/storage/backup.test.ts`
- `src/stats/elo.ts`, `src/stats/elo.test.ts`, `src/stats/derive.ts`,
  `src/stats/derive.test.ts`, `src/stats/progress.ts`,
  `src/stats/progress.test.ts`, `src/stats/recommend.ts`,
  `src/stats/recommend.test.ts`
- `src/ui/common/LevelPicker.tsx`, `src/ui/common/LevelPicker.css`,
  `src/ui/common/LevelPicker.test.tsx`, `src/ui/vim/` (reuso do `LevelPicker`
  compartilhado; remoção de `src/ui/vim/LevelPicker.*`)
- `src/ui/gdb/CommandDrill.tsx`, `src/ui/gdb/LearnDrill.tsx`,
  `src/ui/GdbScreen.tsx`, `src/ui/GdbScreenCommands.test.tsx`,
  `src/ui/GdbScreenLearn.test.tsx`
- `src/ui/App.tsx`, `src/ui/DailyScreen.tsx`, `src/ui/DailyScreen.test.tsx`,
  `src/ui/coherence.test.tsx`, `src/ui/format.ts`, `src/ui/format.test.ts`,
  `src/ui/progress/ProgressScreen.tsx`, `src/ui/progress/ProgressScreen.test.tsx`
- `tests/e2e/gdb.spec.ts`, `docs/tasks/T95 GDB Comandos - níveis.md`,
  `docs/decisions/ADR-T95-1 GDB Comandos com sete níveis, sorteio ponderado, Todos, versão 2 e LevelPicker compartilhado.md`

## Subtasks (one commit each)

- [x] spec — `docs(T95): specify gdb command levels acceptance criteria`
- [x] tests — `test(T95): add failing tests for gdb command levels`
- [x] models — `feat(T95): add gdb command level models and signatures`
- [x] behaviour — `feat(T95): implement gdb command levels and shared LevelPicker`
- [x] quality — `chore(T95): pass coherence, formatting, full check and E2E`
- [x] docs — `docs(T95): mark task ready for review and update log`

## Log

- 2026-12-04: nota criada depois do refinamento da T94; falta refinar.
- 2026-12-06: refinada com o dono e dividida em quatro tasks — T95 (GDB
  Comandos), T98 (GDB Saída), T99 (Shell Comandos) e T100 (Regex Prática);
  dependência da T94 removida (GDB Saída saiu do escopo da T94 para a T98).
  Status atualizado para `ready`.
- 2026-12-07: spec fechado com `ADR-T95-1` (7 níveis, sorteio 50/50 e `Todos`,
  `version: 2`, treino focado efêmero, `LevelPicker` compartilhado em
  `src/ui/common/`, nível automático e blocos diários). `src/ui/format.ts`
  incluído em *Files owned* para traduzir `gdb.cmd.<kind>` no Diário e na
  Evolução; status atualizado para `in-progress`.
- 2026-12-08 — TEST REPAIR: `src/ui/GdbScreenCommands.test.tsx` (`setup`), `setup` não retornava `unmount` usado pelo teste de nível automático e bloco diário (AC-6).
- 2026-12-08: implementação concluída conforme `ADR-T95-1`: sorteio ponderado
  50/50 nos níveis 2–7 e uniforme em `Todos` (`src/gdb/cmd-levels.ts`,
  `src/gdb/round.ts`), `LevelPicker` compartilhado em `src/ui/common/`
  reutilizado por Vim Movimento, Vim Edição e GDB Comandos (substituindo
  `src/ui/vim/LevelPicker.*`), treino focado efêmero sem salvar configuração
  ou histórico, `version: 2` com descarte de rodadas v1 e migração de `kinds`,
  nível automático/Diário/Evolução e rótulos `gdb.cmd.<kind>`.
- 2026-12-08: qualidade e verificação verdes — `npm run check` (317 arquivos,
  6042 testes, `tsc`, `eslint`, `prettier`, `vite build`) e Playwright E2E
  (`tests/e2e/gdb.spec.ts` e `tests/e2e/vim.spec.ts`, 17/17) sem falhas;
  `LevelPicker.css` ajustado para tokens de espaçamento da escala (`coherence.test.tsx`).
  Status atualizado para `review`.
- Manual checks: conferir visualmente os tooltips do `LevelPicker` no hover e
  foco do teclado em Vim e GDB Comandos, e validar o fluxo **Treinar** a partir
  de uma lição de comandos do GDB no navegador.
