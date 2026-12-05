---
id: T90
title: Telas - Vim, GDB, Shell e Regex no padrão novo
status: review
wave: 0
branch: task/T90-code-drills-config
depends_on: [T87, T92]
adrs: [ADR-T90-1]
tags: [task]
---

# T90 Telas - Vim, GDB, Shell e Regex no padrão novo

## Goal

Os treinos de Vim, GDB, Shell e Regex seguem o padrão da T87.

## Pedido do dono (2026-12-04)

- Os problemas das telas de Cálculo valem também para as de Código.

## Spec

Decisões novas de arquitetura registradas em [[ADR-T90-1 Extensão do padrão de configuração e consulta para Vim, GDB, Shell e Regex]], seguindo o protótipo aprovado `docs/proposals/telas/b/configuracao-codigo.html` e o `ADR-T87-1`.

- **AC-1** — Vim (`Movimento`, `Edição`), GDB (`Comandos`, `Saída`), Shell (`Comandos`) e Regex (`Prática`) têm a página de configuração e a página só da rodada, com o fluxo, os blocos e os controles da T87.
  - Página 1 (`phase === "config"`): `<form className="screen config ...">` (centrada em `max-width: 55rem`) com `<GroupTabs>`, frase introdutória (`.lead`), `<Card title="Configuração" className="config-card">` contendo `div[data-panel="options"]` (`OptionGroup`, `ChoiceCard`, `Segmented`, `Switch`, `VimLevelPicker`) e `<StartButton />`, seguida do bloco recolhido de consulta (`data-panel="reference"`) e de `<PerformanceBlock>` (`data-panel="history"`, `unit`: `"alvos"` em Movimento, `"edições"` em Edição, `"acertos"` em GDB e Shell, `"s"` em Regex).
  - Controles de opção:
    - Vim Movimento: `Switch` `"Nível automático"` (`detail` quando ativo: `· agora no nível ${level}`), `Segmented` `"Meta de acerto"` (`70%`..`95%`, quando ativo), `VimLevelPicker` (`1..7`), `Segmented` `"Duração"` (`30 s` | `1 min` | `2 min`), `Segmented` `"Prévia da melhor solução"` (`Desligada` | `Sempre` | `Ao travar` | `Automática`).
    - Vim Edição: `Switch` `"Nível automático"` (desabilitado quando `level === "all"`), `Segmented` `"Meta de acerto"` (`70%`..`95%`), `VimLevelPicker` (`1..7` + `Todos`), `Segmented` `"Duração"`, `Segmented` `"Prévia da melhor solução"`; quando `practiceFocus` está ativo, exibe o aviso `"Praticando: <título>"` e o botão `"Voltar aos níveis"` no lugar do nível e do nível automático.
    - GDB Comandos: `Segmented` `"Duração"` (`30 s` | `1 min` | `2 min`) e seção recolhida `"Tipos de comando"`.
    - GDB Saída: `Segmented` `"Duração"` (`30 s` | `1 min` | `2 min`), `Segmented` `"Nível"` (`Nível 1` | `Nível 2` | `Nível 3`) e seção recolhida `"Tipos de saída"`.
    - Shell Comandos: `Segmented` `"Duração"` (`30 s` | `1 min` | `2 min`) e seção recolhida `"Tipos de comando"`.
    - Regex Prática: `Segmented` `"Dialeto"` (`Python re` | `grep -E`) e seção recolhida `"Tipos de item"`.
  - Página 2 (`phase === "round"`): aberta por **Começar** ou `Enter` na página 1 (via envio do form, `useTwoPageKeys` fora de campos/controles ou `Shell.onStart`). Oculta `GroupTabs`, a árvore do `Shell` (`onRunning(true)`), Configuração, listas de consulta e Desempenho; foca o campo de entrada (`textarea` no Vim, `input` no GDB/Shell/Regex quando `kind !== "ler"`); exibe `RoundBar`, a área do exercício e a dica `"O tempo começa na primeira tecla"` (no Vim, `"O tempo começa na primeira tecla · :q volta à configuração"`) enquanto `!running && !finished`; o cronômetro só começa na primeira tecla; ao concluir, `<Result>` aparece na página 2 com `Jogar de novo` (`Enter`) e `Configurar` (em `actions`). `Esc` na página 2 (em GDB, Shell, Regex, e no `<Result>` do Vim) ou `Configurar` ou `:q`+`Enter` (no Vim em andamento) descarta a rodada inacabada e volta à página 1 (`phase === "config"`, `onRunning(false)`).
  - *Testes:*
    - `src/ui/VimScreen.test.tsx`, `src/ui/VimScreenEdit.test.tsx`, `src/ui/GdbScreenCommands.test.tsx`, `src/ui/GdbScreenOutput.test.tsx`, `src/ui/ShellScreenCommands.test.tsx`, `src/ui/RegexScreen.test.tsx`: página 1 `.screen.config`, `<Card>` **Configuração** e **Desempenho**, `Segmented`, `Switch`, `StartButton`, abertura da página 2 por **Começar** e `Enter`, foco na entrada, timer parado até a primeira tecla, dica antes de digitar, `<Result>` na página 2, `Jogar de novo` mantendo na página 2, e retorno à página 1 por `Esc` / `:q` / `Configurar`.
    - `src/ui/App.test.tsx`: abrir cada treino mostra **Configuração**, `Enter`/clique abre a página 2 ocultando a árvore, e `Esc`/`:q` volta à configuração.
    - `tests/e2e/vim.spec.ts`, `tests/e2e/gdb.spec.ts`, `tests/e2e/shell-drill.spec.ts`, `tests/e2e/regex.spec.ts`: fluxo completo configurar → jogar → resultado → retorno à configuração.

- **AC-2** — Em GDB, Shell e Regex, os tipos viram cartões marcáveis numa seção recolhida, com a contagem no título (`"12 de 18 marcados"`). Recolhida, a Configuração cabe em 1280×720; aberta, a página pode rolar.
  - Em GDB Comandos (`N de 14 marcados`), GDB Saída (`N de 9 marcados`), Shell Comandos (`N de 9 marcados`) e Regex Prática (`N de 4 marcados`), `<details className="kinds-details">` começa fechado, traz o título + `<span>{`${selected} de ${total} marcados`}</span>` no `<summary>`, e contém `OptionGroup` + `ChoiceCard` para cada tipo; o último tipo marcado permanece `disabled`.
  - *Testes:*
    - `src/ui/GdbScreenCommands.test.tsx`, `src/ui/GdbScreenOutput.test.tsx`, `src/ui/ShellScreenCommands.test.tsx`, `src/ui/RegexScreen.test.tsx`: seção recolhida por padrão, contagem dinâmica no `<summary>`, `ChoiceCard`s ao abrir, último tipo desabilitado.
    - `tests/e2e/gdb.spec.ts`, `tests/e2e/shell-drill.spec.ts`, `tests/e2e/regex.spec.ts`: em 1280×720, com a seção recolhida o cartão **Configuração** (incluindo **Começar**) cabe dentro da janela sem corte vertical; aberta, a página permite rolagem até os últimos tipos.

- **AC-3** — Em Vim Movimento e Edição, `"Comandos deste nível"` (e `"Comandos"` em Edição) fica só na página de configuração, num bloco entre Configuração e Desempenho.
  - *Testes:*
    - `src/ui/VimScreen.test.tsx`, `src/ui/VimScreenEdit.test.tsx`: bloco de consulta posicionado no DOM entre **Configuração** e **Desempenho** na página 1; ausente na página 2.

- **AC-4** — Em Aprender (Vim, GDB, Shell, Regex), a lista de unidades ganha bloco, centramento e itens com cara de clicáveis; a lição não muda.
  - Quando `activeLesson === undefined`, `LearnDrill` renderiza em `<div className="screen config ...">` com `<GroupTabs>`, lead e `<ol className="vim-units" data-panel="options" aria-label="Unidades">`, onde cada unidade é `.card.unit-card.vim-unit` e cada lição é `<button type="button" className="lesson-card">` com título e indicador `✓ feito` / `→` (mantendo `aria-label` compatível com `${title} — feito` quando concluída).
  - Quando `activeLesson !== undefined`, `GroupTabs` e `.vim-units` somem e apenas `<section className="vim-lesson" data-panel="area">` (`LessonView` inalterado, com `<h2>{lesson.title}</h2>`, `LessonSteps` e botão `Lições`) é exibido.
  - *Testes:*
    - `src/ui/VimScreenLearn.test.tsx`, `src/ui/GdbScreenLearn.test.tsx`, `src/ui/ShellScreenLearn.test.tsx`, `src/ui/RegexScreenLearn.test.tsx`: lista centrada `.screen.config`, cartões `.unit-card` e botões `.lesson-card`; ao abrir lição, barra e lista somem mantendo `LessonView`; `Lições` retorna à lista.

- **AC-5** — Título do grupo e barra unida com todas as telas do item (Vim, GDB, Shell, Regex), Aprender inclusive, na configuração e na lista de unidades; a barra some na rodada e na lição.
  - `GroupTabs` (`src/ui/common/GroupTabs.tsx`) exibe: `Vim` (`Aprender`, `Movimento`, `Edição`), `GDB` (`Aprender`, `Comandos`, `Saída`), `Shell` (`Aprender`, `Comandos`), `Regex` (`Aprender`, `Prática`).
  - Troca de aba em `src/ui/App.tsx` via `selectGroupTab` com `autoFocusTab` para clique, `Enter`/`Espaço` e setas; `chooseVimDrill` sincronizado ao entrar/trocar de aba em Vim.
  - *Testes:*
    - `src/ui/VimScreen.test.tsx`, `src/ui/VimScreenEdit.test.tsx`, `src/ui/VimScreenLearn.test.tsx`, `src/ui/GdbScreenCommands.test.tsx`, `src/ui/GdbScreenOutput.test.tsx`, `src/ui/GdbScreenLearn.test.tsx`, `src/ui/ShellScreenCommands.test.tsx`, `src/ui/ShellScreenLearn.test.tsx`, `src/ui/RegexScreen.test.tsx`, `src/ui/RegexScreenLearn.test.tsx`: `<h1>` com nome do grupo e `<nav>` com todas as abas e `aria-pressed="true"` na ativa; ausente na página 2 / lição.
    - `src/ui/App.test.tsx`, `src/ui/coherence.test.tsx`: troca entre abas nos quatro grupos e checagem de `<h1>` único por grupo + aba ativa.

- **AC-6** — As listas de consulta (`Comandos deste nível` no Vim Movimento, `Comandos` no Vim Edição / GDB Comandos / Shell Comandos, `Formatos` no GDB Saída, `Referência rápida` no Regex) ficam só na configuração, num bloco recolhido entre Configuração e Desempenho.
  - `Reference` (`src/ui/shell/panel.tsx`) recebe `subtitle?: string` opcional exibido no `<summary>` e `className="card reference-card"`.
  - *Testes:*
    - `src/ui/VimScreen.test.tsx`, `src/ui/VimScreenEdit.test.tsx`, `src/ui/GdbScreenCommands.test.tsx`, `src/ui/GdbScreenOutput.test.tsx`, `src/ui/ShellScreenCommands.test.tsx`, `src/ui/RegexScreen.test.tsx`: `<details data-panel="reference">` recolhido por padrão, entre Configuração e Desempenho, com contagem no título e ausente na rodada.

- **AC-7** — O Desempenho do Regex mede o tempo da rodada (melhor, média e tendência em segundos, só com rodadas completas); as incompletas aparecem numa frase à parte.
  - `PerformanceBlockProps` (`src/ui/common/PerformanceBlock.tsx`) ganha `lowerIsBetter?: boolean`, `note?: string` e `onLearn?: (lessonId: string) => void`. Quando `lowerIsBetter` é `true`, `Melhor` e a marca `★` usam `Math.min`. Quando `unit === "s"`, o SVG usa `aria-label="Segundos nas últimas 30 rodadas"`. `note` é exibido (inclusive quando `rounds.length === 0`) via `data-testid="perf-note"`.
  - Em `PracticeDrill`, rodadas completas (`r.correct === REGEX_ROUND_LENGTH`) passam `score: r.timeMs / 1000`, `unit="s"`, `lowerIsBetter={true}`; incompletas (`r.correct < REGEX_ROUND_LENGTH`) alimentam `note` (ex.: `"1 rodada incompleta ficou fora das métricas."` / `"N rodadas incompletas ficaram fora das métricas."`). Em Vim Movimento e Edição, `excludedAssisted > 0` também usa `note` no `PerformanceBlock`, e `recommendations`/`onLearn` são passados ao `PerformanceBlock`.
  - *Testes:*
    - `src/ui/common/PerformanceBlock.test.tsx`: `lowerIsBetter` (`Melhor` e `★` no menor valor), `unit="s"` no `aria-label` do SVG, `note` visível com e sem rodadas completas, `onLearn` nas recomendações.
    - `src/ui/RegexScreen.test.tsx`: métricas em segundos apenas com rodadas `5/5`; incompletas excluídas e listadas na frase à parte (`perf-note`).

- **AC-8** — Nenhuma caixa em estilo `[x]` nas páginas de configuração e nas listas destes treinos (tipos em cartão marcável, `"Nível automático"` em interruptor); sem rolagem horizontal em 390 px.
  - Todo `<input type="checkbox">` nas páginas de configuração pertence a `.choice-card` ou `.switch`; nenhum `<select>` na configuração; nenhum `<fieldset>` fora de `[data-panel="reference"]`.
  - *Testes:*
    - `src/ui/VimScreen.test.tsx`, `src/ui/VimScreenEdit.test.tsx`, `src/ui/GdbScreenCommands.test.tsx`, `src/ui/GdbScreenOutput.test.tsx`, `src/ui/ShellScreenCommands.test.tsx`, `src/ui/RegexScreen.test.tsx`: todos os checkboxes pertencem a `.choice-card` ou `.switch`; zero `<select>`.
    - `tests/e2e/mobile.spec.ts`: `scrollWidth <= clientWidth` em 390×844 para Vim, GDB, Shell e Regex (configuração, lista de Aprender, rodada e resultado).

- **AC-9** — No Vim Movimento e Edição, o mesmo seletor de nível (`VimLevelPicker`: número e nome; hover ou foco mostra o que o nível acrescenta), com `"Nível automático"` em interruptor.
  - `src/vim/levels.ts` exporta `LEVEL_NAMES: Readonly<Record<Level, string>>` (`1: "Setas"`, `2: "Palavras"`, `3: "Linha"`, `4: "Caractere"`, `5: "Contagens"`, `6: "Saltos"`, `7: "Busca"`).
  - `VimLevelPicker` (`src/ui/vim/LevelPicker.tsx`) renderiza em `OptionGroup` (`"Nível (inclui os anteriores)"`) o `role="radiogroup"` (`aria-label="Nível"`) com opções `"{n} · {nome}"` (e `"Todos"` em Edição), tooltip `role="tooltip"` / `data-testid="vim-level-tip"` no hover e foco (com lista de comandos de `src/vim/levels.ts` em Movimento, ou detalhes de `src/vim/edit-levels.ts` em Edição), e fica desabilitado (`.off`) quando `"Nível automático"` está ligado.
  - *Testes:*
    - `src/vim/levels.test.ts`: `LEVEL_NAMES` cobre níveis `1..7`.
    - `src/ui/VimScreen.test.tsx`, `src/ui/VimScreenEdit.test.tsx`, `src/ui/Adaptive.test.tsx`: opções `N · Nome`, tooltip no hover e foco, `Switch` `"Nível automático"`, `Segmented` `"Meta de acerto"`, desabilitação mútua com `Todos` e com automático ativo.
    - `tests/e2e/vim.spec.ts`: seleção de nível, tooltip no hover/foco e interruptor `"Nível automático"`.

- **AC-10** — Em toda lista de consulta (`CommandList` em `src/ui/shell/CommandList.tsx`), cada comando com lição é um botão que abre essa lição em Aprender, acessível por `Tab` e `Enter`.
  - Cada item com lição e `onLearn` é `<button type="button" className="cmd">` em `<ul className="cmds">` (2 colunas, 1 em `<= 700px`) contendo `<kbd>{keys}</kbd>`, `<span>{text}</span>` e `<em>lição →</em>`; em Movimento, `"Já valem"` usa o mesmo componente; itens sem lição renderizam `<div className="cmd cmd-plain">` sem relevo e sem `<em>lição →</em>`; sai o botão solto `"aprender"`.
  - *Testes:*
    - `src/ui/VimScreen.test.tsx`, `src/ui/VimScreenEdit.test.tsx`, `src/ui/GdbScreenCommands.test.tsx`, `src/ui/GdbScreenOutput.test.tsx`, `src/ui/ShellScreenCommands.test.tsx`, `src/ui/RegexScreen.test.tsx`: botões `.cmd` abrem a lição correspondente por clique e `Tab`/`Enter`; itens sem lição não têm botão nem `"lição →"`; ausente link solto `"aprender"`.
    - `tests/e2e/vim.spec.ts`, `tests/e2e/gdb.spec.ts`, `tests/e2e/shell-drill.spec.ts`, `tests/e2e/regex.spec.ts`: abrir a lista de consulta, focar com `Tab` e pressionar `Enter` abre a lição correta em Aprender.

### Models and signatures to add

- `src/vim/levels.ts`: `export const LEVEL_NAMES: Readonly<Record<Level, string>>`.
- `src/ui/common/PerformanceBlock.tsx`: `lowerIsBetter?: boolean`, `note?: string`, `onLearn?: (lessonId: string) => void` em `PerformanceBlockProps`.
- `src/ui/shell/panel.tsx`: `subtitle?: string` em `Reference`.
- `src/ui/shell/CommandList.tsx`: `CommandEntry` e `CommandList` (`entries`, `onLearn`).
- `src/ui/vim/LevelPicker.tsx`: `VimLevelOption` e `VimLevelPicker` (`options`, `value`, `disabled`, `hint`, `onChange`).
- `src/ui/VimScreen.tsx`, `src/ui/GdbScreen.tsx`, `src/ui/ShellScreen.tsx`, `src/ui/RegexScreen.tsx`: `onSelectTab?: (tab: ...) => void` e `autoFocusTab?: boolean`.

### Existing tests to adapt

Conforme a política do `.batch/plan.md` (*Existing tests*), os seguintes testes existentes serão adaptados no passo `tests` por assumirem fluxo de página única, `<h1>` por subitem, `<select>` de nível/duração/dialeto, checkboxes `[x]` de tipos, links soltos `"aprender"`, `RoundHistory`, ou lista de unidades visível dentro da lição:

- `src/ui/VimScreen.test.tsx`, `src/ui/VimScreenEdit.test.tsx`, `src/ui/VimScreenPreview.test.tsx`, `src/ui/VimScreenRegisters.test.tsx`, `src/ui/VimScreenVisual.test.tsx`, `src/ui/VimScreenLearn.test.tsx`.
- `src/ui/GdbScreenCommands.test.tsx`, `src/ui/GdbScreenOutput.test.tsx`, `src/ui/GdbScreenLearn.test.tsx`.
- `src/ui/ShellScreenCommands.test.tsx`, `src/ui/ShellScreenLearn.test.tsx`.
- `src/ui/RegexScreen.test.tsx`, `src/ui/RegexScreenLearn.test.tsx`.
- `src/ui/App.test.tsx`, `src/ui/Adaptive.test.tsx`, `src/ui/Highlight.test.tsx`, `src/ui/TrainingLog.test.tsx`, `src/ui/shell/Shell.test.tsx`, `src/ui/progress/ProgressScreen.test.tsx` (`Movimento` e `Edição` passam a usar `"Ver Evolução →"`).
- `src/ui/coherence.test.tsx`: `T19 AC-1` (clicar em `Começar` em Movimento/Edição antes de enviar teclas), `T19 AC-2` (grupos `Vim`, `GDB`, `Shell`, `Regex` com `GroupTabs`), `T19 AC-3`/`AC-4`/`AC-5`/`edge cases` (entrar na página 2 com `Começar` antes da rodada), `T19 AC-7` (botões `.cmd` no lugar de `"aprender"`), `T19 AC-8` (abrir `Comandos deste nível` e verificar `"Já valem"` dentro dele).
- `tests/e2e/vim.spec.ts`, `tests/e2e/gdb.spec.ts`, `tests/e2e/shell-drill.spec.ts`, `tests/e2e/regex.spec.ts`, `tests/e2e/centered-screens.spec.ts`, `tests/e2e/coherence.spec.ts`, `tests/e2e/highlight.spec.ts`, `tests/e2e/identity.spec.ts`, `tests/e2e/menu.spec.ts`, `tests/e2e/mobile.spec.ts`, `tests/e2e/profile-link.spec.ts`, `tests/e2e/progress.spec.ts`.

## Decisões do dono (2026-12-04)

- Todo treino cronometrado do grupo Código vira duas páginas.
- Tipos recolhidos, com contagem (GDB, Shell e Regex; a Edição do Vim
  passa a níveis, T92).
- "Comandos deste nível" só na configuração.
- Aprender: só a lista de unidades.
- Fora do grupo Código, só a troca das caixas.
- Um controle por natureza: listas de tipos, grupos e classes em cartão
  marcável; liga/desliga em interruptor; itens do Guia e linhas do Regex em
  quadradinho com ✓ desenhado e a linha inteira clicável, sem relevo.
- A task foi dividida: as caixas `[x]` de Maratona, Diário e das linhas do
  Regex, e o apagamento do CSS, foram para a T91.
- Um protótipo (Vim Movimento e a lista de unidades de Aprender), em
  `docs/proposals/telas/b/`, é feito e aprovado na sessão de refinamento.
- Vim, GDB, Shell e Regex têm título do grupo e barra unida com todas as
  telas do item, Aprender inclusive; a barra aparece na configuração e na
  lista de unidades, e some na rodada e na lição.
- As listas de consulta (Comandos no Vim, GDB e Shell; Formatos no GDB
  Saída; Referência rápida no Regex) ficam só na página de configuração,
  num bloco recolhido entre Configuração e Desempenho.
- Desempenho do Regex mede o tempo da rodada: melhor, média e tendência em
  segundos, só com rodadas 5/5; as incompletas aparecem numa frase à parte.
- No Vim Movimento, o nível é um grupo de botões segmentados com número e
  nome (1 Setas, 2 Palavras, 3 Linha, 4 Caractere, 5 Contagens, 6 Saltos,
  7 Busca). Passar o mouse (ou focar pelo teclado) mostra os comandos que
  aquele nível acrescenta, cada um com a explicação (textos de
  `src/vim/levels.ts`). No toque, tocar escolhe o nível e a lista fica em
  "Comandos deste nível".
- Nas listas de consulta, cada comando é um botão inteiro clicável (tecla
  desenhada, explicação e "lição →", com relevo e realce no hover e no
  foco) que abre a lição dele em Aprender; sai o link solto "aprender". Um
  comando por botão, em duas colunas (uma em 390 px); os "já valem" usam o
  mesmo botão. Comando sem lição aparece sem relevo e sem "lição →".
- Protótipo aprovado com esse ajuste:
  `docs/proposals/telas/b/configuracao-codigo.html`.

## Out of scope

- Redesenho das telas de Maratona e do Diário, o conteúdo das aulas e as
  teclas dos treinos de Vim.
- Caixas `[x]` de Maratona, Diário e das linhas do Regex, e apagar o CSS
  (T91).

## Files owned

- `src/ui/VimScreen.tsx`, `src/ui/GdbScreen.tsx`, `src/ui/ShellScreen.tsx`,
  `src/ui/RegexScreen.tsx`, `src/ui/App.tsx`, `src/ui/vim/`, `src/ui/gdb/`,
  `src/ui/shell-drill/`, `src/ui/regex/`, `src/ui/shell/`,
  `src/ui/common/`, `src/ui/app.css`, `src/vim/levels.ts` (só os nomes dos
  níveis), `docs/proposals/telas/`, `docs/decisions/`, `vite.config.ts`
  (limiares de cobertura), `tests/` (`src/ui/`, `src/vim/`, `tests/e2e/`)

## Subtasks (one commit each)

- [x] spec — `docs(T90): specify code drills configuration and round pages`
- [x] tests — `test(T90): add failing tests for code drills configuration` (e `test(T90): repair adapted tests contradicting AC-1, AC-4 and AC-5`)
- [x] models — `feat(T90): add models and signatures for code drills configuration`
- [x] behaviour — `feat(T90): implement code drills configuration and round pages`
- [x] quality — `refactor(T90): extract UnitList and KindsDetails and pass quality gates`
- [x] docs — `docs(T90): mark review and record verification log`

## Log

- 2026-12-04: nota criada na divisão da T87.
- 2026-12-04: refinada com o dono e dividida; ver T91.
- 2026-12-05 — spec: branch `task/T90-code-drills-config` criada a partir de `task/T92-vim-edit-levels`; AC-1 a AC-10 detalhadas com testes novos, modelos e testes existentes a adaptar; registrado `ADR-T90-1`. UNATTENDED CHOICE: os novos componentes compartilhados específicos de consulta (`CommandList` em `src/ui/shell/CommandList.tsx`) e seleção de nível do Vim (`VimLevelPicker` em `src/ui/vim/LevelPicker.tsx`) ficam em `src/ui/shell/` e `src/ui/vim/` usando CSS em `src/ui/app.css` e tokens existentes, sem alterar `COMMON_COMPONENTS` em `src/ui/common/` nem criar tokens de cor; em `PerformanceBlock`, `note?: string` e `lowerIsBetter?: boolean` atendem tanto rodadas incompletas do Regex quanto rodadas com prévia no Vim, com `aria-label="Segundos nas últimas 30 rodadas"` quando `unit === "s"`; nos botões de lição em Aprender, mantém-se `aria-label` compatível com `${title} — feito` quando concluída para preservar os testes existentes de lições sem alterar `LessonView`.
- 2026-12-05 — TEST REPAIR: `src/ui/VimScreenEdit.test.tsx` (`the summary is for the edit drill alone and Configurar/Esc return to page 1`), `advance(61_000)` era chamado após `Jogar de novo` e `startRound()` sem pressionar nenhuma tecla antes, contradizendo AC-1 ("o cronômetro só começa na primeira tecla").
- 2026-12-05 — TEST REPAIR: `src/ui/RegexScreenLearn.test.tsx`, clicava a próxima lição após concluir a anterior sem clicar `Lições`, contradizendo AC-4 (a lista `.vim-units` fica oculta enquanto `activeLesson !== undefined`).
- 2026-12-05 — TEST REPAIR: `src/ui/VimScreenLearn.test.tsx`, `src/ui/Adaptive.test.tsx`, `src/ui/coherence.test.tsx`, esperavam `<h1>Vim</h1>` / `GroupTabs` imediatamente após abrir uma lição via `onLearn(lessonId)`, contradizendo AC-4 e AC-5 (`GroupTabs` some dentro da lição e volta ao clicar `Lições`).
- 2026-12-05 — TEST REPAIR: `tests/e2e/gdb.spec.ts`, `tests/e2e/regex.spec.ts`, `tests/e2e/shell-drill.spec.ts` e `tests/e2e/vim.spec.ts` (`T20`), mantinham `<h1>` `"Aprender"` na lista de unidades e checavam `unit-status` dentro da lição aberta, contradizendo AC-4 e AC-5 (título do grupo na lista de unidades e retorno via `Lições` para ver status da unidade).
- 2026-12-05 — docs: implementados `CommandList` (`src/ui/shell/CommandList.tsx`), `KindsDetails` (`src/ui/shell/KindsDetails.tsx`), `UnitList` (`src/ui/shell/UnitList.tsx`), `VimLevelPicker` (`src/ui/vim/LevelPicker.tsx`), `LEVEL_NAMES` (`src/vim/levels.ts`), extensões de `PerformanceBlock` (`lowerIsBetter`, `note`, `onLearn`) e `Reference` (`subtitle`), e o fluxo de duas páginas com `GroupTabs` nos treinos e telas Aprender de Vim, GDB, Shell e Regex (`ADR-T90-1` aceito). Verificação após o último ajuste de código: `npm run check` (306 arquivos de teste, 5919 testes, typecheck, lint, format e build verdes), `npm run coverage` verde nos limiares configurados e `npm run test:e2e` verde (118 testes E2E).
- Manual checks: the four groups (`Vim`, `GDB`, `Shell`, `Regex`) against `docs/proposals/telas/b/configuracao-codigo.html` and at 390 px.
