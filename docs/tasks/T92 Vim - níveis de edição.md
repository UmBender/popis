---
id: T92
title: Vim - níveis de edição
status: review
wave: 0
branch: task/T92-vim-edit-levels
depends_on: []
adrs: [ADR-T92-1]
tags: [task]
---

# T92 Vim - níveis de edição

## Goal

Vim Edição é configurado por níveis, como Movimento, no lugar da lista de
tipos.

## Pedido do dono (2026-12-04)

- Níveis na Edição, como na movimentação: simplifica a configuração,
  constrói um plano claro de aprendizagem e mantém a tela consistente.

## Spec (critérios e testes que os provam)

- **AC-1**: a Edição tem 7 níveis no lugar da lista de tipos; cada um dos
  36 tipos pertence a exatamente um nível.
  - Testes: `src/vim/edit-levels.test.ts` (`defines 7 disjoint levels whose union equals ALL_EDIT_KINDS`),
    `src/ui/VimScreenEdit.test.tsx` (`shows the 7 named levels and Todos instead of the kind checkboxes`).
- **AC-2**: numa rodada do nível N, cerca de metade das edições é de tipos
  do nível N e o resto dos anteriores; no nível 1, todas são dele. A mesma
  seed sorteia o mesmo.
  - Testes: `src/vim/drills/edit.prop.test.ts` (`generateEditForLevel properties: ...` — determinismo, tipos válidos do nível, 100% do nível 1, ~50% do nível N para N>=2),
    `src/vim/edit-levels.test.ts` (`generateEditForLevel draws level 1 exclusively, ~50% current level for 2..7, and is deterministic`),
    `src/vim/edit-round.test.ts` (`startEditRound with level uses generateEditForLevel deterministically`).
- **AC-3**: cada nível tem número e nome, e o hover ou o foco do teclado
  mostra o que ele acrescenta, como no Movimento (T90, AC-9).
  - Testes: `src/ui/VimScreenEdit.test.tsx` (`hovering or focusing a level shows what it adds`),
    `tests/e2e/vim.spec.ts` (`T92: level selector shows level details on hover/focus and selects levels`).
- **AC-4**: qualquer nível pode ser escolhido, sem depender de lição.
  - Testes: `src/ui/VimScreenEdit.test.tsx` (`any level from 1 to 7 and Todos can be selected without completing any lesson`),
    `tests/e2e/vim.spec.ts` (`T16 AC-8` / `T92`: macro/level 7 works directly without unlocking in Aprender).
- **AC-5**: "Praticar" numa lição de edição abre o treino só com os tipos
  dela, com "Praticando: <lição>" e um botão para voltar aos níveis; não
  muda a configuração salva e não entra no histórico.
  - Testes: `src/ui/VimScreenLearn.test.tsx` (`Treinar opens Edit in focused lesson practice without changing saved level or recording history`),
    `src/ui/VimScreenEdit.test.tsx` (`Voltar aos níveis exits focused practice and resumes saved level`),
    `tests/e2e/vim.spec.ts` (`T92 AC-5: Treinar from an edit lesson opens focused practice and Voltar aos níveis restores level mode`).
- **AC-6**: "Nível automático" com meta de acerto, como no Movimento,
  desligado por padrão.
  - Testes: `src/stats/elo.test.ts` (`maps auto-level presets cleanly for arithmetic, estimation, sums, vim-motion and vim-edit`),
    `src/storage/adaptive.test.ts` (`defaults vim-edit autoLevel to false and persists changes`),
    `src/stats/recommend.test.ts` (`assigns a level in 1..7 for vim-edit daily blocks`),
    `src/ui/VimScreenEdit.test.tsx` (`auto-level defaults off, persists toggle and target accuracy, and updates level at round end`).
- **AC-7**: melhor, média e tendência da Edição são por nível e duração. As
  rodadas antigas continuam salvas e aparecem na Evolução como "sem nível".
  - Testes: `src/storage/vim-edit.test.ts` (`vimEditSummary and assistedEditRoundCount filter by level and duration and exclude legacy results without level`),
    `src/stats/progress.test.ts` (`computeProgress groups vim-edit by level, Todos, and legacy sem nível`),
    `src/ui/VimScreenEdit.test.tsx` (`summary and trend are isolated by level and duration`),
    `src/storage/backup.test.ts` (`export and import preserve leveled and legacy vim-edit results`).
- **AC-8**: quem já usa começa no nível 1; a lista de tipos salva é
  ignorada, sem erro.
  - Testes: `src/storage/vim-edit.test.ts` (`legacy settings with kinds load at level 1 and ignore kinds without error`),
    `src/storage/backup.test.ts` (`importing a legacy backup with kinds loads level 1 cleanly`).
- **AC-9**: depois dos 7 níveis há **Todos**: os 36 tipos com a mesma
  chance, livre para qualquer um, com melhor, média e tendência próprios; o
  nível automático fica desligado nele.
  - Testes: `src/vim/edit-levels.test.ts` (`Todos draws uniformly across all 36 kinds`),
    `src/ui/VimScreenEdit.test.tsx` (`Todos is selectable, has its own summary/trend, and disables auto-level`),
    `src/stats/progress.test.ts` (`computeProgress groups Todos separately as Todos · <duration> s`).

## Decisões do dono (2026-12-04)

- Task própria, feita antes da T90, que desenha Movimento e Edição com o
  mesmo seletor de nível.
- 7 níveis, cada um incluindo os anteriores, na ordem das lições:
  1. **Operadores** (un. 8): apagar e trocar palavra, apagar até um
     caractere, apagar, duplicar e trocar linhas, trocar dígito e operador.
  2. **Objetos** (un. 9): conteúdo de `( )`, `[ ]`, `{ }` e aspas, trocar
     `int` por `long long`.
  3. **Inserção** (un. 10–11): `;` no fim, comentar linha, abrir linha,
     apagar até o fim, corrigir índice.
  4. **Visual** (un. 12): comentar e descomentar bloco, indentar linhas,
     `;` em várias linhas.
  5. **Linhas** (un. 13): indentar e desindentar `{ }`, juntar linhas,
     renomear, trocar `endl`.
  6. **Registradores** (un. 14): copiar bloco, apagar sem perder a cópia,
     colar trecho guardado.
  7. **Macros** (un. 15): gerar 1…n, leituras com `cin`, inicializador,
     trocar colunas, incrementar índices.
- Sorteio: cerca de metade das edições vem dos tipos do nível escolhido, o
  resto dos níveis anteriores.
- A lista de tipos marcáveis some. "Praticar" numa lição abre um treino
  focado nos tipos dela, com o aviso "Praticando: <lição>" e um botão para
  voltar aos níveis; não grava a escolha nem entra no histórico.
- "Nível automático" como no Movimento (interruptor, meta, mesma regra),
  desligado por padrão.
- Qualquer nível é livre: sai o bloqueio dos tipos de registradores e
  macros por lição concluída.
- Rodadas antigas ficam guardadas à parte, como "sem nível".
- Todos começam no nível 1.
- Para competir sem viés de nível: o botão **Todos**, com sorteio
  uniforme. O desafio com a mesma seed é a T93.
- Do plano da batch (`.batch/plan.md`): manter os controles atuais (o
  desenho novo é T90); um bloco diário ou recomendado de Edição do Vim sem
  nível usa o nível salvo.

## Arquitetura e contratos (ADR-T92-1)

- `src/vim/edit-levels.ts`:
  - `EditLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7`, `EditSelection = EditLevel | "all"`,
    `EDIT_LEVELS: readonly EditLevel[]`, `EDIT_LEVEL_NAMES`, `EDIT_LEVEL_KINDS`,
    `EDIT_LEVEL_DETAILS`.
  - Helpers: `kindsForEditLevel`, `kindsBeforeEditLevel`, `kindsUpToEditLevel`,
    `editLevelOfKind`, `isEditLevel`, `isEditSelection`, `editSelectionLabel`.
- `src/vim/drills/edit.ts`:
  - `generateEdit(seed, index, kinds)` preservado para lições, treino focado e
    testes unitários por tipo.
  - `generateEditForLevel(seed, index, selection: EditSelection): EditTarget`
    implementa o sorteio ponderado (100% nível 1; ~50% nível N / ~50% 1..N-1 para
    2..7; uniforme nos 36 tipos para `"all"`).
- `src/vim/edit-round.ts`:
  - `EditRoundConfig` passa a aceitar `readonly level?: EditSelection` além de
    `readonly kinds?: readonly EditKind[]`. Quando `level !== undefined` e
    `kinds === undefined`, `startEditRound`/`finishEdit` chamam
    `generateEditForLevel`.
- `src/storage/vim.ts`:
  - `VimEditSettings = { drill, durationS, level: EditSelection, preview? }` com
    `DEFAULT_VIM_EDIT_SETTINGS = { drill: "motion", durationS: 60, level: 1 }`.
    `parseVimEditSettings` ignora `kinds` sem erro.
  - `VimEditResult` ganha `readonly level?: EditSelection`.
  - `vimEditSummary(results, level: EditSelection, durationS)` e
    `assistedEditRoundCount(results, level: EditSelection, durationS)`.
- `src/stats/elo.ts`, `src/storage/adaptive.ts`, `src/stats/recommend.ts`:
  - `"vim-edit"` entra em `AutoLevelDrill` com 7 níveis e padrão `false`.
- `src/stats/derive.ts`, `src/storage/migrate.ts`, `src/stats/progress.ts`:
  - `editEvents` e `migrate` gravam `config: "L1".."L7"` / `"all"` / `"edit"`.
  - `computeProgress` agrupa `vim-edit` por `(level, durationS)` com rótulos
    `Nível N · X s`, `Todos · X s` e `sem nível · X s`.
- `src/ui/vim/EditDrill.tsx`, `src/ui/vim/LearnDrill.tsx`, `src/ui/VimScreen.tsx`, `src/ui/App.tsx`:
  - `EditPracticeFocus = { readonly title: string; readonly kinds: readonly EditKind[] }`.
  - `EditDrill` exibe o seletor de nível (`role="radiogroup"` com `aria-label="Nível"`),
    tooltip no hover/foco (`data-testid="vim-level-tip"`), opção `Nível automático`
    + `Meta de acerto` (desabilitada/desligada em `Todos`), recomendações e,
    quando em treino focado, barra `Praticando: <lição>` + botão `Voltar aos níveis`
    sem salvar configuração nem histórico.
  - `App.tsx` mantém `editPractice` efêmero e aplica `level` em `onChooseItem` do
    `DailyScreen` somente quando `level !== undefined`.

## Adaptações de testes existentes (plano da batch)

- Remover casos que provavam comportamento explicitamente removido pela T92:
  - `src/ui/VimScreenEdit.test.tsx`: `"the kinds can be switched off one by one, but not all"`.
  - `src/ui/VimScreenVisual.test.tsx`: `"the new kinds have a checkbox"`.
  - `src/ui/VimScreenLearn.test.tsx`: `"the kinds are locked in the free practice until their lesson is done"`,
    `"an unlocked kind can be switched on and off in the free practice"`,
    `"a kind already in the saved kinds is not added twice"`,
    `"a round with only locked register kinds falls back to the plain kinds"`.
- Adaptar setup/asserções dos testes que configuravam `kinds` em `popis.vim-edit-settings`
  para usar `level` (ou o fluxo real pela interface):
  - `src/storage/vim-edit.test.ts`, `src/storage/backup.test.ts`, `src/stats/elo.test.ts`,
    `src/stats/recommend.test.ts`, `src/stats/progress.test.ts`, `src/ui/TrainingLog.test.tsx`,
    `src/ui/VimScreenEdit.test.tsx`, `src/ui/VimScreenVisual.test.tsx`,
    `src/ui/VimScreenRegisters.test.tsx`, `src/ui/VimScreenPreview.test.tsx`,
    `src/ui/VimScreenLearn.test.tsx`, `tests/e2e/vim.spec.ts`.

## Out of scope

- Tipos de edição novos, e o conteúdo das lições.
- O desenho novo da tela (T90): aqui o nível entra com os controles atuais.

## Files owned

- `src/vim/`, `src/storage/vim.ts`, `src/storage/adaptive.ts`,
  `src/storage/migrate.ts`, `src/storage/backup.ts`, `src/stats/elo.ts`,
  `src/stats/derive.ts`, `src/stats/progress.ts`, `src/stats/recommend.ts`,
  `src/ui/vim/EditDrill.tsx`, `src/ui/vim/LearnDrill.tsx`,
  `src/ui/VimScreen.tsx`, `src/ui/App.tsx`, `src/ui/DailyScreen.tsx`,
  `src/ui/progress/`, `tests/`, `docs/`

## Subtasks (one commit each)

- [x] spec — `docs(T92): specify vim edit levels, weighted draw, and save format`
- [x] tests — `test(T92): add and adapt failing tests for vim edit levels` (e `test(T92): repair Highlight, ProgressScreen and coherence tests for edit levels`)
- [x] models — `feat(T92): add vim edit level models and signatures`
- [x] behaviour — `feat(T92): implement vim edit levels, weighted draw, auto-level and focused practice`
- [x] quality — `chore(T92): refactor EditDrill and reach 100% coverage on T92 files`
- [x] docs — `docs(T92): mark subtasks done, update log and set review`

## Log

- 2026-12-04: nota criada no refinamento da T90.
- 2026-12-05: spec detalhado (`ADR-T92-1`); `Files owned` ampliado para
  incluir `src/stats/elo.ts`, `src/stats/derive.ts`, `src/storage/migrate.ts`,
  `src/storage/backup.ts`, `src/ui/vim/LearnDrill.tsx` e `docs/` conforme
  necessário para nível automático, eventos, migração, backup e treino focado.
- 2026-12-05 — TEST REPAIR: `src/ui/Highlight.test.tsx` (`VimScreen edit highlights both buffers in the snippet language`) usava `generateEdit(SEED, 0, EDIT_KINDS)` em vez de `generateEditForLevel(SEED, 0, 1)` após troca para níveis (AC-1, AC-2).
- 2026-12-05 — TEST REPAIR: `src/ui/progress/ProgressScreen.test.tsx` (`App navigates to Evolução from every drill history link`) gravava `VimEditResult` sem `level`, ficando fora do resumo de nível 1 que exibe o botão `Evolução` (AC-7).
- 2026-12-05 — TEST REPAIR: `src/ui/coherence.test.tsx` (`T19 AC-7: compact Vim Edit`) ainda verificava `vim-kinds-details` e `vim-locked-notice` removidos; adaptado para verificar o seletor compacto de 8 opções (`radiogroup` `Nível`), ausência de bloqueio e link `aprender` (AC-1, AC-4).
- 2026-12-05: implementados os 7 níveis disjuntos (`src/vim/edit-levels.ts`), sorteio ponderado 50%/50% e modo `Todos` (`src/vim/drills/edit.ts`, `src/vim/edit-round.ts`), formato salvo com `level` e migração silenciosa de `kinds` legado (`src/storage/vim.ts`, `src/storage/migrate.ts`, `src/storage/backup.ts`), nível automático `vim-edit` (`src/stats/elo.ts`, `src/storage/adaptive.ts`, `src/stats/recommend.ts`), agrupamento na Evolução com suporte a rodadas antigas `sem nível` (`src/stats/derive.ts`, `src/stats/progress.ts`) e seletor de nível com tooltip e treino focado efêmero em `EditDrill.tsx`, `LearnDrill.tsx`, `VimScreen.tsx` e `App.tsx`. `npm run check` (304 arquivos, 5905 testes), `npm run coverage` e `npm run test:e2e` (110 testes) verdes.
- Manual checks: conferir visualmente o seletor de níveis e tooltip no hover/foco, "Praticar" a partir de uma lição de edição (aviso "Praticando: <lição>" e botão "Voltar aos níveis") e rodadas antigas em Evolução como "sem nível".
