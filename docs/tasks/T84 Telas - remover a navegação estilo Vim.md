---
id: T84
title: Telas - remover a navegação estilo Vim
status: review
wave: 0
branch: task/T84-remove-vim-navigation
depends_on: [T79, T82]
adrs: [ADR-T84-1]
tags: [task]
---

# T84 Telas - remover a navegação estilo Vim

## Goal

O app se usa como um site comum: menu por clique e Tab, sem atalhos de
navegação nem aparência de editor. O popis é pequeno e não precisa disso.

## Pedido do dono (2026-12-04)

- Remover a numeração do menu.
- Remover toda a navegação "estilo Vim": "ninguém vai utilizar isso".

## Decisões do dono (2026-12-04)

- Saem `j/k`, as setas como atalho de janela, `h/l`, os dígitos 1–9 (e os
  números ao lado dos itens), `m`, `?` e a janela de ajuda.
- Ficam Enter (começar, jogar de novo), Esc (sair), Ctrl+Enter (pular) e
  Ctrl+Shift+Enter (recomeçar).
- Saem a barra inferior (modo `NORMAL`/`JOGANDO`/`RESULTADO` e lista de
  teclas) e o caminho `popis/<pasta>/<item>` no topo. O topo mostra `popis`
  (link para o início) e o botão do menu. Na rodada, uma dica discreta de
  que Esc sai.
- Os treinos de Vim não mudam: as teclas deles, inclusive `:q` e Ctrl+P,
  são o conteúdo treinado.
- O `/` que foca a busca nas telas de Referência fica.

## Spec

- **AC-1**: nenhum item do menu mostra número, e dígitos (`1–9`), `j/k`,
  `h/l`, setas (`ArrowDown`/`ArrowUp`/`ArrowLeft`/`ArrowRight`), `m` e
  `?` não fazem nada fora dos treinos (nem abrem diálogo de ajuda). O menu
  abre, recolhe e escolhe por clique, toque e `Tab` com `Enter`/`Espaço`
  (tanto no botão `☰` e nos grupos quanto nos itens).
  - Testes:
    - `src/ui/shell/sections.test.ts`: `"sections keep items without numeric shortcuts"`
    - `src/ui/shell/Shell.test.tsx`: `"no tree item shows a shortcut number"`,
      `"removed menu keys (j, k, h, l, arrows, digits, m, ?) do nothing"`,
      `"Enter on a focused tree radio picks the item without starting"`,
      `"clicking a closed group opens it and closes the open one, and clicking the open group closes it"`,
      `"☰ collapses and opens the tree on desktop and controls it"`,
      `"the narrow drawer is closed at first and opens as a modal dialog"`,
      `"Tab inside the open drawer stays inside it and visits unchecked items"`
    - `tests/e2e/menu.spec.ts`: `"the menu opens, collapses and picks items by click and Tab with Enter and Space"`,
      `"removed menu shortcuts (j, k, h, l, arrows, digits, m, ?) do nothing"`
- **AC-2**: `Enter`, `Esc`, `Ctrl+Enter` e `Ctrl+Shift+Enter` continuam
  como hoje (começar no início/configuração, jogar de novo no resultado,
  pular/recomeçar/sair nas rodadas, `:q` e `Ctrl+P` no Vim, `Esc` no
  resultado e em itens não modo). No resultado (`ResultsScreen`) sai o
  atalho `r`, e entra o botão **Revisar erros** que navega para `Revisar`.
  - Testes:
    - `src/ui/ResultsScreen.test.tsx`: `"results screen renders Revisar erros button and calls onReview"`
    - `src/ui/shell/Shell.test.tsx`: `"r on the results does nothing and Revisar erros button opens Revisar"`,
      `"Esc on the results goes back to the menu"`,
      `"Enter on the results page plays again"`,
      `"Esc on a screen item goes back to the last mode"`
    - `src/ui/coherence.test.tsx`: `"training keys are uniform across screens"`,
      `"vim drills exit with :q and keep Esc for vim"`
    - `tests/e2e/shell.spec.ts`: `"top bar link, menu toggle, Enter, Esc and Revisar erros button work without removed shortcuts"`
    - `tests/e2e/coherence.spec.ts`: `"training keys work uniformly across calculation, typing, text and vim"`
- **AC-3**: não há barra inferior (`data-testid="shell-status"`, modos
  `NORMAL`/`JOGANDO`/`RESULTADO`) nem caminho `popis/<pasta>/<item>` no
  topo (`data-testid="shell-path"`); o topo (`data-testid="shell-bar"`)
  mostra o botão do menu `☰` (quando há árvore), o link `popis` para o
  início e `.shell-right` (`Brand` / estado). Durante a rodada aparece a
  dica discreta de saída (`data-testid="round-exit-hint"`): `"Esc para
  sair"` nas rodadas comuns e `":q para sair"` nos treinos de Vim.
  - Testes:
    - `src/ui/keys.test.ts`: `"round exit hints list Esc para sair and :q para sair without removed tables"`
    - `src/ui/shell/Shell.test.tsx`: `"top bar shows menu button, popis link and brand without path segments or status bar"`,
      `"the game hides the tree and shows the discrete Esc exit hint"`,
      `"the results screen hides the exit hint and status bar"`
    - `src/ui/GameScreen.test.tsx`: `"game round bar shows only time and hits and exit hint"`
    - `src/ui/coherence.test.tsx`: `"round exit hint replaces status bar and help dialog"`
    - `tests/e2e/coherence.spec.ts`: `"round screens show only question, field, options, time, hits and the exit hint"`
- **AC-4**: nenhum texto da interface (fora dos conteúdos próprios de
  treino e da ajuda interna dos drills de Vim/GDB/Shell/Regex) cita um
  atalho removido (`j/k`, `h/l`, `1–9`, `? atalhos`, `m menu`,
  `r revisar erros`, `NORMAL`/`JOGANDO`/`RESULTADO` do shell).
  - Testes:
    - `src/ui/shell/Shell.test.tsx`: `"shell UI text never mentions removed navigation shortcuts"`

## Contratos (modelos e assinaturas)

Arquivos alterados em produção (ADR-T84-1):

1. `src/ui/keys.ts`:
   - Mantém `export type Hint = readonly [keys: string, text: string];`,
     `export type TrainingAction = "exit" | "skip" | "restart";` e
     `export function matchTrainingKey(...)`.
   - Remove `MENU_HINTS`, `RESULT_HINTS`, `ROUND_HINTS`, `VIM_ROUND_HINTS`,
     `HELP_HINTS`.
   - Exporta:
     - `export const ROUND_EXIT_HINT: Hint = ["Esc", "para sair"];`
     - `export const VIM_EXIT_HINT: Hint = [":q", "para sair"];`
2. `src/ui/shell/sections.ts`:
   - Remove `shortcut: number | null` de `TreeItem`.
   - Remove `SHORTCUTS` e `itemByShortcut`.
3. `src/ui/shell/Shell.tsx`:
   - Remove `export type StatusMode`, `Help`, `HELP_HINTS`, `itemByShortcut`,
     `follow` ref e `isTreeRadio`.
   - Em `Props`: remove `path`, `mode`, `hints`; adiciona
     `readonly exitHint?: Hint | null;`.
   - Em `Shell`:
     - Ouvinte `keydown` na janela: trata apenas `drawer` (`Escape` fecha e
       devolve foco ao `burger`; `Tab` chama `trapTab`), `isField(e.target)`,
       `t === null` -> `onKey?.(e)`, e quando `t !== null`, apenas `Escape`
       -> `t.onBack()` e `Enter` (se `!isControl(e.target)`) -> `t.onStart()`.
     - `FOCUSABLE = "button, [href], input, select, textarea"`; `trapTab` e
       o foco ao abrir `drawer` filtram fora elementos com
       `el.closest("[inert]") !== null`, permitindo que `Tab` alcance rádios
       não marcados de um grupo aberto e ignore grupos fechados.
     - `header.shell-bar` (`data-testid="shell-bar"`): mantém `burger`
       (`tree !== null`), `<a className="brand" href="./">` (`popis`, chama
       `props.onHome()`), e `<span className="shell-right">{right}</span>`;
       sem `<span className="path" data-testid="shell-path">`.
     - Remove `<footer className="shell-status" ...>` e `{help && <Help ... />}`.
     - Em `<main className="shell-main">`, logo após `{children}`, quando
       `exitHint !== undefined && exitHint !== null`, renderiza:
       ```tsx
       <p className="round-exit-hint muted" data-testid="round-exit-hint">
         <kbd>{exitHint[0]}</kbd> {exitHint[1]}
       </p>
       ```
     - Em `Tree`: os `<input type="radio">` **não** levam `name="shell-item"`
       (para que `Tab` percorra cada item do grupo aberto); mantêm
       `aria-label={item.ariaLabel ?? item.label}`,
       `checked={tree.item === item.id}`, `onClick={() => onPick(item.id)}`,
       `onChange={() => undefined}` e ganham `onKeyDown` tratando `Enter`
       (sem `ctrlKey`/`metaKey`/`altKey`): `e.preventDefault(); onPick(item.id);`.
       Remove `<kbd aria-hidden="true">{item.shortcut}</kbd>`; mantém
       `tree-review-count`.
4. `src/ui/ResultsScreen.tsx`:
   - Em `Props`, adiciona `readonly onReview?: () => void;`.
   - Em `actions` passado ao `<Result>`, além de `Configurar`, quando
     `onReview !== undefined`, renderiza:
     `<button type="button" onClick={onReview}>Revisar erros</button>`.
5. `src/ui/App.tsx`:
   - Remove import de `MENU_HINTS`, `RESULT_HINTS`, `ROUND_HINTS`,
     `VIM_ROUND_HINTS`, `Hint`; importa `ROUND_EXIT_HINT`, `VIM_EXIT_HINT`.
   - Em `onResultKey`: remove `else if (e.key === "r") choose("review");`.
   - Passa `onReview={() => { choose("review"); }}` para `<ResultsScreen>`.
   - Calcula `exitHint: Hint | null` em vez de `status`:
     - `screen.name === "game"` -> `ROUND_EXIT_HINT`
     - `screen.name === "menu" && running` ->
       `VIM_DRILLS[item] !== undefined ? VIM_EXIT_HINT : ROUND_EXIT_HINT`
     - caso contrário -> `null`
   - Passa `exitHint={exitHint}` para `<Shell>` (sem `path`, `mode`, `hints`).
6. `src/ui/vim/Preview.tsx` e `src/ui/app.css`:
   - Em `Preview.tsx`, troca `className="shell-help vim-lesson-modal"` para
     `className="vim-lesson-modal"`.
   - Em `src/ui/app.css`:
     - `.shell`: `grid-template-rows: auto 1fr;`.
     - Remove `.tree-item kbd`, `.tree-item:has(input:checked) kbd`,
       `.shell-status`, `.status-mode`, `.status-mode.jogando`,
       `.shell-help*` e as referências `.shell-status` no `@media print`.
     - Transfere o layout modal fixo de `.shell-help` / `.shell-help h2`
       para `.vim-lesson-modal` / `.vim-lesson-modal h2`.
     - Adiciona `flex-wrap: wrap;` em `.actions`.
     - Adiciona `.round-exit-hint { margin: var(--space-3) 0 0; font-size: var(--text-sm); }`.
7. Docs e skill:
   - `docs/decisions/ADR-T84-1 Remoção da navegação estilo Vim e da barra inferior.md`
   - `docs/architecture/Shell.md`
   - `.claude/skills/run-popis/driver.mjs` e `.claude/skills/run-popis/SKILL.md`

## Testes existentes adaptados ou removidos por decisão do dono

- **Casos removidos (provavam comportamento removido pelo dono)**:
  - `src/ui/shell/sections.test.ts`: asserções de `SHORTCUTS` e `itemByShortcut`.
  - `src/ui/keys.test.ts`: asserção de `HELP_HINTS` (substituída por `ROUND_EXIT_HINT` / `VIM_EXIT_HINT`).
  - `src/ui/shell/Shell.test.tsx`: `each tree item shows its shortcut beside it`,
    `the status line shows NORMAL and the shortcuts as segments without dots`,
    `j and k move through the items`, `the arrow keys move like j and k`,
    `a digit jumps to the item with that shortcut`,
    `h closes the group of the item and l opens it`,
    `j moves past a closed group to the next item and opens its group`,
    `j, j and Enter start the third item`,
    `a digit opens the group of its item and closes the other`,
    `l opens the group of the item and closes the other group`,
    `l on an open group and h on a group that is not open change nothing`,
    `j and k on touch screens skip the items hidden on touch across groups`,
    `m collapses the tree and the state is saved` (substituído por clique no `☰` + teste negativo de `m`),
    `? opens the shortcuts help and Esc closes it` (substituído por teste negativo de `?`),
    `j and k move focus along with the selection when a tree radio has focus`,
    `the shortcuts help closes with its button and ignores other keys`,
    `r on the results opens Revisar` (substituído por teste negativo de `r` e clique em `Revisar erros`).
  - `tests/e2e/shell.spec.ts`: passos com `j`, `?`, `m`.
  - `tests/e2e/menu.spec.ts`: teste `the menu is walked with the keyboard alone` (usava `j`) e `m collapses the tree...` (usava `m`), substituídos pelos novos testes de AC-1.
- **Seletores e passos adaptados (trocando `shell-path`/`shell-status`/atalhos por título `h1`, rádio marcado ou `round-exit-hint`)**:
  - `src/ui/shell/Shell.test.tsx`, `src/ui/GameScreen.test.tsx`, `src/ui/coherence.test.tsx`,
    `src/ui/App.test.tsx`, `src/ui/testing/leaveHome.test.tsx`, `src/ui/RefScreen.test.tsx`,
    `src/ui/GuideScreen.test.tsx`, `src/ui/WaScreen.test.tsx`, `src/ui/CompileScreen.test.tsx`,
    `src/ui/StlScreen.test.tsx`, `src/ui/IcpcScreen.test.tsx`, `src/ui/RegexScreen.test.tsx`,
    `src/ui/RegexScreenLearn.test.tsx`, `src/ui/ShellScreenCommands.test.tsx`,
    `src/ui/ShellScreenLearn.test.tsx`, `src/ui/GdbScreenCommands.test.tsx`,
    `src/ui/GdbScreenOutput.test.tsx`, `src/ui/GdbScreenLearn.test.tsx`, `src/ui/KactlScreen.test.tsx`.
  - `tests/e2e/coherence.spec.ts`, `tests/e2e/ref.spec.ts`, `tests/e2e/guide.spec.ts`,
    `tests/e2e/compile.spec.ts`, `tests/e2e/contests.spec.ts`, `tests/e2e/gdb.spec.ts`,
    `tests/e2e/icpc.spec.ts`, `tests/e2e/identity.spec.ts`, `tests/e2e/kactl.spec.ts`,
    `tests/e2e/mobile.spec.ts`, `tests/e2e/regex.spec.ts`, `tests/e2e/shell-drill.spec.ts`,
    `tests/e2e/stl.spec.ts`, `tests/e2e/wa.spec.ts`.
- **Regressão T75 migrada**:
  - `tests/e2e/regression-T75-home-contests-fold.spec.ts`: sem a barra inferior `shell-status`, mede `button.y + button.height <= 720` (borda de baixo da janela).

## Out of scope

- As teclas dos treinos (Vim, GDB, Shell, Regex e as respostas dos demais).

## Files owned

- `src/ui/`, `tests/`, `docs/`, `.claude/skills/run-popis/`

## Subtasks (one commit each)

- [x] spec — `docs(T84): specify navigation removal acceptance criteria`
- [x] tests — `test(T84): add failing tests and adapt selectors for navigation removal`
- [x] models — `feat(T84): update shell, keys and results signatures`
- [x] behaviour — `feat(T84): remove Vim-style navigation, path and status bar`
- [x] quality — `chore(T84): pass lint, format and coverage ratchet`
- [x] docs — `docs(T84): record navigation removal log`

## Log

- 2026-12-04: nota criada a pedido do dono, depois de integrar T77–T80.
- 2026-12-04: corrigido o AC-2. A `ResultsScreen` não tem botão de
  revisar erros, só o atalho.
- 2026-12-04: spec fechado (ADR-T84-1, atualização de `docs/architecture/Shell.md`
  e `.claude/skills/run-popis/`). Escolhas não assistidas registradas:
  - `UNATTENDED CHOICE:` `Tree` remove `name="shell-item"` dos rádios para que
    `Tab`/`Shift+Tab` percorra cada item dentro do grupo aberto (em HTML, rádios
    com mesmo `name` têm uma única parada de Tab), mantendo `role="radiogroup"`,
    `<input type="radio">` e `checked` controlado por `tree.item === item.id`;
    `Enter` no rádio escolhe o item (`onPick`) sem disparar `onStart`.
  - `UNATTENDED CHOICE:` a dica discreta de saída na rodada (`ROUND_EXIT_HINT`
    = `"Esc para sair"`, `VIM_EXIT_HINT` = `":q para sair"`) é renderizada em
    `Shell` via prop `exitHint` com `data-testid="round-exit-hint"`, evitando
    duplicação nas 14 telas de rodada e seguindo `docs/proposals/telas/b/treino.html`.
  - `UNATTENDED CHOICE:` `header.shell-bar` mantém `<span className="shell-right">{right}</span>`
    (com `Brand` no menu) conforme os testes existentes de `Brand`.
- 2026-12-04 — TEST REPAIR: `tests/e2e/menu.spec.ts` (`the menu opens, collapses and picks items by click and Tab with Enter and Space`), após `page.reload()` em `/` o app abre na tela inicial com todos os grupos recolhidos (`▸ Cálculo`), então o teste precisa abrir `▸ Cálculo` antes de focar `▾ Cálculo` para testar o `Tab` nos itens (AC-1).
- 2026-12-05 — Implementação concluída: removida a numeração do menu, atalhos estilo Vim (`j/k`, `h/l`, setas, dígitos, `m`, `?`, janela de ajuda, `r`), barra de caminho (`shell-path`) e barra inferior (`shell-status`); adicionada dica discreta de saída (`round-exit-hint`) e botão `Revisar erros` em `ResultsScreen`.
- 2026-12-05 — Gates verdes após o último código: `npm run check` (298 arquivos de teste, 5813 testes, lint, prettier e build), `npm run coverage` e `npm run test:e2e` (92 testes Playwright).
- 2026-12-05 — Manual checks: conferência visual do topo sem caminho, menu sem numeração e alinhamento da dica de saída nas rodadas.
