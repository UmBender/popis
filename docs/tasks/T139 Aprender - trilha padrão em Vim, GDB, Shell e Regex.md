---
id: T139
title: Aprender - trilha padrão em Vim, GDB, Shell e Regex
status: review
branch: task/T139-learn-track-modules
depends_on: [T132]
adrs: []
tags: [task]
---

# T139 Aprender - trilha padrão em Vim, GDB, Shell e Regex

## Goal

A lista de unidades do Aprender de Vim, GDB, Shell e Regex passa a ter o mesmo
visual do Aprender da Digitação ([[T132 Digitação - alinhar estética do Aprender aos outros módulos]]):
faixas por unidade com cartões de lição (`LearnTrack`) e o botão **Continuar**.

## Spec

O modelo é a trilha de `src/ui/TypingLearnScreen.tsx`. Os quatro módulos já
compartilham `UnitList` (`src/ui/shell/UnitList.tsx`), então a troca é feita uma
vez só, sem copiar código. Sem ADR novo: `LearnTrack` foi criado para isto.

- **AC-1** — **Componente comum:** `CurriculumTrack`
  (`src/ui/learn/CurriculumTrack.tsx`) recebe as unidades, as lições concluídas e
  `onSelectLesson`, e monta um `LearnTrack`. Título da faixa: `{número}. {título}`;
  progresso: `{feitas}/{total} concluídas`. Estado da unidade: `done` com tudo
  feito (recolhida, abre para refazer); `current` a que contém a próxima lição não
  concluída; `available` as demais, abertas. Nenhuma é `locked`.
  *Teste:* `src/ui/learn/CurriculumTrack.test.tsx`.
- **AC-2** — **Cartões:** lição feita mostra `✓` e **Refazer**; a próxima, **Praticar**
  (botão primário); as outras, **Abrir**. O nome acessível continua
  `{título}`, com ` — feito` quando concluída.
  *Teste:* `src/ui/learn/CurriculumTrack.test.tsx`.
- **AC-3** — **Continuar:** uma barra acima da trilha tem o botão primário
  **Continuar**, que abre a próxima lição não concluída, e o total de lições
  feitas. Com tudo feito, o texto é `Trilha completa`. `Enter` fora de controles
  faz o mesmo que **Continuar**, como hoje.
  *Testes:* `src/ui/learn/CurriculumTrack.test.tsx` (AC-3 tests) e `src/ui/*ScreenLearn.test.tsx`.
- **AC-4** — **Quatro módulos iguais:** Vim, GDB, Shell e Regex usam
  `CurriculumTrack`; `UnitList` é removido e `useOpenNextLessonOnEnter` é mantido.
  Um teste único percorre os quatro e confere região `Trilha`, **Continuar** e o
  número de faixas.
  *Teste:* `src/ui/learn/learn-screens.test.tsx`.
- **AC-5** — **Navegador:** os specs `vim`, `gdb`, `shell-drill`, `regex`,
  `mobile`, `coherence` e `typing-learn` de `tests/e2e/` passam, adaptados só onde
  esta nota muda a tela. Sem rolagem horizontal em 390 px.

### API e decisões de detalhe

- `CurriculumTrack({ units, completedSet, onSelectLesson })` renderiza a barra
  (`div.curriculum-track-bar`, `data-panel="options"`) e a região `Trilha`
  (`LearnTrack`). `units` tem o formato `CurriculumTrackUnit`
  (`{ id, number, title, lessons: { id, title }[] }`), igual ao antigo
  `UnitListItem`.
- A barra mostra `{feitas}/{total} lições feitas`; com tudo feito, mostra
  `Trilha completa` no lugar do botão **Continuar**.
- `useOpenNextLessonOnEnter` passa de `shell/UnitList.tsx` para
  `learn/CurriculumTrack.tsx` (mesma assinatura e comportamento).
- Meta do cartão: `✓` quando feita; sem meta nas demais (os módulos não têm
  estágios por lição como a Digitação).
- Faixa `done` começa recolhida (`<details>` fechado); `current` e `available`
  são abertas. Se a faixa `current` for a primeira não concluída, é a única
  `current`.
- UNATTENDED CHOICE: o nome do botão de **Continuar** não carrega o título da
  lição (igual à Digitação), e o texto de progresso fica na própria barra.

### Testes existentes a adaptar

A lista `Unidades`, os `unit-status-*`, `.unit-card` e `.lesson-card` deixam de
existir. `nova`, `em andamento` e `concluída` viram o estado da faixa e o
progresso `n/m concluídas`. Uma unidade concluída começa recolhida: o teste abre
a faixa antes de clicar na lição.

Adaptar é trocar o seletor ou o texto que mudou aqui; a verificação de
comportamento continua a mesma. Nenhum caso é apagado nem afrouxado.

## Out of scope

- A tela da lição (T140) e o resultado (T141).
- Conteúdo dos currículos e regras dos exercícios. O dono quer estender as
  lições no futuro, em tasks próprias.
- Trancar unidades: nos quatro módulos toda lição continua aberta.
- Tela de Aprender da Digitação, que é o modelo.

## Files owned

- `src/ui/learn/CurriculumTrack*`, `src/ui/learn/learn-screens.test.tsx`
- `src/ui/shell/UnitList.tsx` (sai)
- `src/ui/vim/LearnDrill.tsx`, `src/ui/gdb/LearnDrill.tsx`,
  `src/ui/shell-drill/LearnDrill.tsx`, `src/ui/regex/LearnDrill.tsx`
- `src/ui/*ScreenLearn*.test.tsx` (menos `TypingLearnScreen*`), `src/ui/App*.test.tsx`,
  `src/ui/Adaptive.test.tsx`, `src/ui/coherence.test.tsx`, os specs de
  `tests/e2e/` citados no último AC
- `src/ui/app.css`, `src/ui/common/Card.css` (remover estilos que ficarem sem uso)

## Subtasks (one commit each)

- [x] spec — `docs(T139): …`
- [x] tests — `test(T139): …`
- [x] models — `feat(T139): …`
- [x] behaviour — `feat(T139): …`
- [x] quality — `chore(T139): …`
- [x] docs — `docs(T139): …`

## Log

- 2026-12-16 — task criada a pedido do dono: mesmo padrão estético da T132 nos outros módulos.
- 2026-12-16 — (batch) spec: API do `CurriculumTrack` e decisões de detalhe acima; nenhum ADR novo.
- 2026-12-16 — TEST REPAIR: VimScreenLearn "typing the reference finishes the exercise…" esperava o texto antigo `✓ feito` no botão; o AC-2 diz que a lição feita mostra `✓` (meta) e **Refazer** (botão). A asserção agora confere `Refazer` no botão e `✓` no cartão; o nome acessível `— feito` continua conferido.
- 2026-12-16 — (batch) comportamento: `CurriculumTrack` (barra **Continuar** + `LearnTrack`) usado por Vim, GDB, Shell e Regex; `UnitList` removido; `useOpenNextLessonOnEnter` movido para `learn/CurriculumTrack.tsx`. Testes existentes adaptados só em seletor/texto (ver TEST REPAIR). Specs E2E `vim`, `gdb`, `shell-drill`, `regex` ajustados no seletor da lição.
- 2026-12-16 — (batch) qualidade: removidos de `app.css` e `Card.css` os estilos `.vim-unit*`, `.unit-card`, `.vim-lessons`, `.lesson-card`. `npm run check` verde (408 arquivos, 7013 testes); E2E dos sete specs do AC-5 verdes (47 testes, desktop e mobile 390 px).
- 2026-12-16 — Manual checks: conferir a aparência das faixas nos quatro módulos (cores, recolhido/aberto) no navegador.
