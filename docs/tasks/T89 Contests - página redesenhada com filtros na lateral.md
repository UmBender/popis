---
id: T89
title: Contests - página redesenhada com filtros na lateral
status: review
wave: 0
branch: task/T89-contests-page
depends_on: [T86, T88]
adrs: [ADR-T89-1]
tags: [task, ui]
---

# T89 Contests - página redesenhada com filtros na lateral

## Goal

A tela Contests acompanha o visual novo da tela inicial: os contests são
cartões no mesmo formato, e os filtros por site passam para uma coluna
lateral, com os mesmos controles do resto do app.

## Pedido do dono (2026-12-04)

- Atualizar a página própria dos contests, dadas as mudanças estéticas
  projetadas para a tela inicial
  ([[T88 Telas - hierarquia da tela inicial]]).
- O bloco de filtros por site segue o padrão do resto do app, que muda na
  [[T87 Telas - configuração de Digitação redesenhada]]: sai o bloco com cara
  de caixa de texto markdown (`[x]`).
- Os filtros passam para a lateral.

## O que está hoje

`src/ui/ContestsScreen.tsx` e o trecho "Contest calendar" de
`src/ui/app.css`: tudo numa coluna de até 84ch; filtros em caixas `[x]`
numa linha acima da lista, junto com "atualizado há", "Baixar .ics" e os
avisos; cada contest é uma linha com borda, com etiqueta do site, nome,
horário, duração, contagem e os botões "Google Agenda" e ".ics".

## Decisões do dono (2026-12-04)

- Coluna de filtros à **direita** da lista no computador.
- A coluna tem os filtros, "Baixar .ics" logo abaixo e "atualizado há"
  no pé.
- Os avisos (dados velhos, site indisponível) ficam acima da lista.
- O cartão de contest inteiro é um link para o contest, em nova aba, com
  realce, como na tela inicial; "Google Agenda" e ".ics" ficam por cima e
  não abrem o contest.
- A lista tem um cartão por linha, em ordem de horário, mantendo o
  agrupamento por dia; os botões ficam à direita do cartão.
- Cada filtro é um cartão marcável com ✓, nome na cor do site e a
  contagem de contests do site na janela (em andamento + 14 dias).
- No celular os filtros ficam sempre abertos, em grade 2×2, acima da
  lista, seguidos de "Baixar .ics" e "atualizado há".
- O cartão de contest é um componente comum em `src/ui/common/`, usado
  pela tela inicial e pela Contests (duração e botões são extras desta).
- No computador a coluna de filtros fica fixa enquanto a lista rola.
- Depende da T86 (onde nasce o cartão marcável) e da T88, não mais da
  T87.
- O número dos filtros é explicado por um cabeçalho de colunas,
  "Site" à esquerda e "Nº de contests" à direita, sem frase explicativa; cada
  número fica numa pílula alinhada sob esse título.
- Protótipo aprovado: `docs/proposals/telas/b/contests.html` (a caixa no
  topo mostra os avisos). Nele, o nome longo do contest quebra linha (na
  tela inicial é cortado) e, no celular, os botões do cartão vão para
  baixo do texto. A árvore é ilustração; os dados são de exemplo.

## Spec

Registrado em [[ADR-T89-1 Cartão de contest compartilhado e layout da agenda]].

### Critérios de aceite e testes

- **AC-1**: No computador (`min-width: 48.0625rem`), `.screen.contests` usa grade
  de duas colunas (`minmax(0, 1fr) 16.25rem`), com `PanelTitle`
  (`data-panel="title"`) ocupando `1 / -1`, a lista (`.contests-area`,
  `data-panel="area"`) na coluna 1 e a barra lateral (`.contests-side.card`,
  `data-panel="options"`) na coluna 2, fixa (`position: sticky; top: var(--space-3);
  align-self: start`) enquanto a lista rola. Em 390 px (`max-width: 48rem`),
  a coluna lateral vai para cima da lista com os 4 filtros em grade 2×2,
  seguidos de "Baixar .ics" e "atualizado há", sem rolagem horizontal.
  - Testes:
    - `tests/e2e/contests.spec.ts`: `"T89: desktop sidebar sits right of list and stays sticky while mobile puts 2x2 filters above list without horizontal scroll"`;
    - `src/ui/shell/Shell.test.tsx` e `tests/e2e/coherence.spec.ts` (ordem de `[data-panel]`: `title`, `options`, `area`).

- **AC-2**: Os filtros por site usam `ChoiceCard` (`src/ui/common/Form.tsx` e
  `src/ui/common/Form.css`), estendido com `site?: Site` (`data-site` e
  `--choice-accent` por plataforma) e `count?: number` (pílula
  `.choice-card-count`). Cada filtro tem a opção inteira clicável, caixa com `✓`
  visível também desmarcada, `<input type="checkbox">` acessível por `Tab` e
  `Espaço` (`aria-label={label}`), cor do site no texto/borda/marcação, e
  nenhuma caixa `[x]` nem `<fieldset>`.
  - Testes:
    - `src/ui/common/common.test.tsx`: `"ChoiceCard renders optional site accent and count pill while keeping checkbox accessible"`;
    - `src/ui/ContestsScreen.test.tsx`: `"ContestsScreen renders site filters with ChoiceCard, site colors and accessible checkboxes"`;
    - `src/ui/coherence.test.tsx`: valida tokens de `scale.css` e ausência de `<fieldset>`.

- **AC-3**: O cartão de contest é extraído para `ContestCard` em
  `src/ui/common/ContestCard.tsx` e `src/ui/common/ContestCard.css` (listado em
  `COMMON_COMPONENTS` de `src/ui/coherence.test.tsx`), com assinatura:
  `ContestCard({ contest, countdown, when, wrapName = false, actions, testId }: ContestCardProps)`.
  - Usado por `HomeScreen` (`src/ui/home/HomeScreen.tsx`, sem `actions`,
    renderizando `<a className="contest-card">` com nome truncado em 1 linha) e
    por `ContestsScreen` (`src/ui/ContestsScreen.tsx`, com `wrapName` e
    `actions` contendo **Google Agenda** e **.ics**).
  - Em `ContestsScreen`, o cartão inteiro é clicável como link para o contest
    (`target="_blank" rel="noopener noreferrer"`) via pseudo-elemento `.name::after`
    estendido; `.contest-card-actions` (`position: relative; z-index: 1`) fica
    à direita no computador e abaixo do texto em `max-width: 48rem`, sem abrir
    o link do contest ao clicar nos botões.
  - Testes:
    - `src/ui/common/common.test.tsx`: `"ContestCard renders link card without actions and rich card with stretched link and overlaid actions"`;
    - `src/ui/ContestsScreen.test.tsx`: `"ContestsScreen renders contests with ContestCard, wrapped long names, duration and overlaid action buttons"`;
    - `src/ui/home/HomeScreen.test.tsx`: `"renders contests as 3-line link cards with site tokens"` (adaptado para `ContestCard.css`);
    - `tests/e2e/contests.spec.ts`: `"T89: clicking contest card links to contest while Google Agenda and .ics stay independent"` (e `tests/e2e/regression-T75-home-contests-fold.spec.ts` segue passando).

- **AC-4**: Continuam funcionando: "Acontecendo agora", o agrupamento por dia em
  14 dias em ordem de horário, a preferência de sites gravada (`popis.contests`),
  "Baixar .ics" (geral na barra lateral logo abaixo dos filtros, desabilitado
  com 0 contests visíveis; e por contest), "atualizado há ..." no pé da coluna
  lateral, os avisos de dados velhos (> 24 h) ou site indisponível **acima da
  lista** dentro de `[data-panel="area"]`, e os estados sem dados (`loading`,
  `missing`, `Nenhum site selecionado.`, `Nenhum contest nos próximos 14 dias.`).
  - Testes:
    - `src/ui/ContestsScreen.test.tsx`: casos existentes de agrupamento, relógio
      injetado, filtro/persistência/exportação `.ics`, estados sem dados e
      `"ContestsScreen places warnings above the list and download/updated controls in the sidebar below filters"`.

- **AC-5**: Cada filtro mostra o número de contests do site no snapshot atual
  dentro da janela (em andamento + próximos 14 dias, via `buildAgenda`, mesmo
  quando o site está desmarcado) numa pílula `.choice-card-count`, sob o
  cabeçalho de colunas `"Site"` à esquerda e `"Nº de contests"` à direita, sem
  frase explicativa. Quando `state.kind !== "ready"`, a contagem é omitida.
  - Testes:
    - `src/ui/ContestsScreen.test.tsx`: `"ContestsScreen shows running + 14-day contest counts per site under Site / Nº de contests header even when unchecked"`.

### Testes existentes a adaptar (no passo de testes)

1. `src/ui/coherence.test.tsx`: incluir `"ContestCard"` em `COMMON_COMPONENTS`
   (`ADR-T89-1`).
2. `src/ui/home/HomeScreen.test.tsx`: atualizar a leitura de CSS de
   `src/ui/home/home.css` para `src/ui/common/ContestCard.css` no teste de
   tokens `--site` dos cartões da tela inicial.
3. `src/ui/ContestsScreen.test.tsx`: adaptar o teste de `data-site` e
   `--site-leetcode` para verificar `.choice-card[data-site]` em `Form.css` e
   `.contest-card[data-site]` em `ContestCard.css` em vez de `.contest-site` em
   `app.css`.
4. `tests/e2e/contests.spec.ts`: atualizar o seletor de alvos de toque mobile
   de `.contests-controls ...` / `.contest-actions ...` para `.contests-side
   label, .contests-side button, .contest-card-actions a, .contest-card-actions button`.

## Out of scope

- Os dados e a busca dos contests (T38).
- Mudanças no visual da tela inicial e o token de cor do LeetCode (T88);
  nela, só a troca para o cartão comum.
- Filtros novos além dos de site.

## Files owned

- `src/ui/ContestsScreen.tsx`
- `src/ui/ContestsScreen.test.tsx`
- `src/ui/common/ContestCard.tsx`
- `src/ui/common/ContestCard.css`
- `src/ui/common/Form.tsx`
- `src/ui/common/Form.css`
- `src/ui/common/common.test.tsx`
- `src/ui/home/HomeScreen.tsx`
- `src/ui/home/HomeScreen.test.tsx`
- `src/ui/home/home.css`
- `src/ui/app.css`
- `src/ui/coherence.test.tsx`
- `tests/e2e/contests.spec.ts`
- `docs/decisions/ADR-T89-1 Cartão de contest compartilhado e layout da agenda.md`
- `docs/tasks/T89 Contests - página redesenhada com filtros na lateral.md`

## Subtasks (one commit each)

- [x] spec — `docs(T89): specify redesigned contests page and shared card`
- [x] tests — `test(T89): add failing tests and adapt selectors for contests page` (e `test(T89): repair stretched-link click in contests e2e test`)
- [x] models — `feat(T89): add ContestCard and ChoiceCard filter props`
- [x] behaviour — `feat(T89): implement redesigned contests sidebar and shared card`
- [x] quality — `chore(T89): pass lint, format and coverage ratchet`
- [x] docs — `docs(T89): record contests page log and mark review`

## Log

- 2026-12-04: nota criada a pedido do dono, depois do refinamento da T88.
- 2026-12-04: refinamento com o dono; protótipo aprovado.
- 2026-12-05 — spec (batch): branch `task/T89-contests-page` criada a partir de
  `task/T87-typing-config`; `ADR-T89-1` registrado e `AC-1` a `AC-5` detalhadas
  com assinaturas, testes e adaptações de testes existentes. UNATTENDED CHOICE:
  estender `ChoiceCard` com `site` e `count` opcionais em vez de duplicar cartão
  de filtro, e manter `Baixar .ics`, `atualizado há` e contagens visíveis apenas
  com `state.kind === "ready"`, preservando o comportamento da T38.
- 2026-12-05 — TEST REPAIR: `T89: clicking contest card links to contest while Google Agenda and .ics stay independent`, `card.locator(".when").click()` failed Playwright's pointer-interception check because `.name::after` (`inset: 0`) covers `.when` by design; AC-3 requires the stretched link to cover the card so `{ force: true }` is needed to dispatch the click on `.when`.
- 2026-12-05: implementados `ChoiceCard` com `site` e `count` opcionais (`src/ui/common/Form.tsx`, `Form.css`), o componente compartilhado `ContestCard` (`src/ui/common/ContestCard.tsx`, `ContestCard.css`, incluído em `COMMON_COMPONENTS` de `src/ui/coherence.test.tsx` e adotado por `HomeScreen.tsx` removendo os estilos duplicados de `src/ui/home/home.css`) e a nova página `ContestsScreen.tsx` (`src/ui/app.css`) com coluna lateral fixa à direita no computador, grade 2×2 acima da lista em 390 px, cabeçalho `Site` / `Nº de contests` com contagem na janela, avisos acima da lista e cartão clicável via `.name::after` com ações **Google Agenda** e **.ics** sobrepostas. `npm run check` (303 arquivos, 5870 testes), `npm run coverage` e `npm run test:e2e` (107 testes) verdes.
- Manual checks: conferir visualmente a coluna fixa de filtros no computador, os avisos acima da lista e a grade 2×2 em 390 px.
