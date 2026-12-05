---
id: ADR-T92-1
title: Vim Edição com sete níveis, sorteio ponderado, Todos e treino focado
status: accepted
kind: decision
date: 2026-12-05
task: T92
builds_on: [ADR-T14-1, ADR-T16-1, ADR-T24-1]
amends: [ADR-T14-1, ADR-T16-1]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr, vim, storage]
---

# ADR-T92-1 Vim Edição com sete níveis, sorteio ponderado, Todos e treino focado

## Context

No `ADR-T14-1`, a configuração do treino de Edição do Vim salvava uma lista
marcável de tipos (`kinds`) em `popis.vim-edit-settings` e gravava os
resultados em `popis.vim` com `kind: "edit"` sem `level`. No `ADR-T16-1`, os 8
tipos de registradores e macros ficavam bloqueados no treino livre até a
conclusão da respectiva lição em `popis.vim-learn`.

Com a evolução do currículo (15 unidades), configurar 36 caixas individuais
dificulta a progressão e deixa a Edição desalinhada com Movimento. O dono decidiu
substituir a lista de tipos por 7 níveis cumulativos, liberar todos os níveis
sem pré-requisito de lição, adicionar o modo **Todos** para treino sem viés,
ligar o nível automático com Elo como no Movimento e transformar o "Praticar"
das lições em um treino focado efêmero.

## Decision

- **Sete níveis disjuntos cobrindo os 36 tipos (`src/vim/edit-levels.ts`):**
  - `EditLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7` e `EditSelection = EditLevel | "all"`.
  - Cada um dos 36 `ALL_EDIT_KINDS` pertence a exatamente um nível, na ordem das
    unidades 8–15:
    1. **Operadores** (8): `delete-word`, `change-word`, `delete-to-char`,
       `delete-line`, `duplicate-line`, `swap-lines`, `replace-digit`,
       `change-operator`.
    2. **Objetos** (5): `change-parens`, `change-brackets`, `change-braces`,
       `change-quotes`, `change-type`.
    3. **Inserção** (5): `append-semicolon`, `comment-line`, `open-line`,
       `delete-to-end`, `fix-index`.
    4. **Visual** (4): `comment-block`, `uncomment-block`, `indent-lines`,
       `append-semicolons`.
    5. **Linhas** (6): `indent-block`, `dedent-block`, `join-lines`,
       `rename-variable`, `rename-in-function`, `replace-endl`.
    6. **Registradores** (3): `copy-block`, `delete-debug-line`,
       `paste-saved-text`.
    7. **Macros** (5): `number-lines`, `declarations-to-cin`,
       `array-initializer`, `swap-columns`, `increment-indexes`.
  - Remove-se o bloqueio de registradores e macros no treino livre (emenda ao
    `ADR-T16-1`): qualquer nível de 1 a 7 e **Todos** são livres para qualquer
    pessoa.
- **Sorteio ponderado e determinístico (`src/vim/drills/edit.ts`):**
  - `generateEdit(seed, index, kinds)` permanece para exercícios das lições e
    treino focado por lista explícita de tipos.
  - `generateEditForLevel(seed, index, selection)` usa `rng = createRng(deriveSeed(seed, index))`:
    - No nível `1`, sorteia uniformemente entre os tipos do nível 1.
    - Nos níveis `2`–`7`, usa `rng.next() < 0.5`: metade das vezes sorteia
      uniformemente entre os tipos do nível escolhido `N`, e na outra metade
      sorteia uniformemente entre os tipos dos níveis `1..N-1`.
    - Em `"all"` (**Todos**), sorteia uniformemente entre os 36 `ALL_EDIT_KINDS`.
- **Formato salvo (`src/storage/vim.ts`, emenda ao `ADR-T14-1`):**
  - `VimEditSettings` (`popis.vim-edit-settings`) troca `kinds` por
    `level: EditSelection` (padrão `1`). Dados antigos que contenham `kinds` e
    não tenham `level` carregam no nível `1` e ignoram `kinds` sem erro.
  - `VimEditResult` (`popis.vim`, com `kind: "edit"`) ganha o campo opcional
    `level?: EditSelection`. Rodadas novas gravam `level` (`1..7` ou `"all"`).
    Rodadas antigas sem `level` continuam válidas ao carregar e importar backup
    (`src/storage/backup.ts`).
  - `vimEditSummary(results, level, durationS)` e
    `assistedEditRoundCount(results, level, durationS)` filtram por `level` e
    `durationS`, mantendo **Todos** (`"all"`) e cada nível isolados entre si e
    das rodadas antigas sem nível.
  - Na Evolução (`src/stats/progress.ts`), séries de `vim-edit` são agrupadas
    por `(level, durationS)`: `Nível N · <duração> s`, `Todos · <duração> s` e,
    para rodadas antigas sem `level`, `sem nível · <duração> s`.
  - Em eventos (`src/stats/derive.ts` e `src/storage/migrate.ts`), `vim.edit`
    usa `config` igual a `"L1"`..`"L7"` para níveis, `"all"` para **Todos** e
    `"edit"` quando não há nível.
- **Treino focado efêmero (`EditPracticeFocus`):**
  - Clicar em **Treinar** (ou **Praticar**) numa lição de edição passa
    `{ title: lesson.title, kinds: lesson.practice.kinds }` por estado React
    efêmero (`App.tsx` / `VimScreen.tsx` / `EditDrill.tsx`), sem alterar
    `popis.vim-edit-settings`.
  - Enquanto o foco está ativo, a tela mostra `Praticando: <lição>` e o botão
    `Voltar aos níveis`, sorteia apenas entre `kinds` da lição e não grava
    resultados em `popis.vim` nem eventos em `popis.events.v1`.
- **Nível automático (`src/stats/elo.ts`, `src/storage/adaptive.ts`, `src/stats/recommend.ts`):**
  - `"vim-edit"` entra em `AutoLevelDrill` com 7 níveis e `default` desligado
    (`false`), com o mesmo seletor de meta de acerto do Movimento.
  - Quando `level === "all"`, o nível automático permanece desligado/desabilitado
    e nunca altera a escolha `"all"` ao fim da rodada.
  - Blocos do Diário (`DailyScreen.tsx` / `App.tsx`) de `vim-edit` sem nível
    mantêm o nível salvo em `popis.vim-edit-settings`.

## Alternatives considered

- **Manter `kinds` em `VimEditSettings` sincronizado com o nível** —
  impediria o sorteio 50%/50% entre nível atual e anteriores sem recalcular os
  níveis na leitura e perpetuaria o formato que o dono pediu para remover.
- **Migrar rodadas antigas de Edição para nível 1 no carregamento** —
  misturaria rodadas antigas feitas com subconjuntos arbitrários de tipos no
  histórico do nível 1; mantê-las com `level` ausente (`"sem nível"`) preserva a
  honestidade das métricas.
- **Usar `<select>` no seletor de nível da Edição** — `<option>` não permite
  exibir o detalhamento do que o nível acrescenta no hover e no foco do teclado
  (AC-3); `role="radiogroup"` com `.seg` já existe em `src/ui/common/Form.css` e
  atende mouse e teclado com os controles atuais.

## Consequences

- Os 36 tipos de edição passam a ter progressão estruturada em 7 níveis sem
  bloqueio por lições.
- `T94` (opção **Todos** nos demais treinos) adota o mesmo padrão de formato
  salvo (`level: ... | "all"`, opcional nos resultados antigos e `"all"` no
  `config` de eventos).
- Testes unitários e de UI que configuravam `kinds` diretamente no armazenamento
  ou verificavam caixas marcáveis e bloqueio de registradores são adaptados ou
  removidos conforme decidido pelo dono.

## Rollback plan

Reverter os commits da T92 restaura `kinds` em `VimEditSettings`, remove
`src/vim/edit-levels.ts` e o campo opcional `level` em `VimEditResult` e
devolve as caixas marcáveis a `EditDrill.tsx`; um ADR `kind: rollback` marca
este como `reverted`.
