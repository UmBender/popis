---
id: T88
title: Telas - hierarquia da tela inicial
status: review
wave: 0
branch: task/T88-home-hierarchy
depends_on: [T75, T80]
adrs: [ADR-T88-1, ADR-T88-2]
tags: [task, ui]
---

# T88 Telas - hierarquia da tela inicial

## Goal

A tela inicial distribui as informações com hierarquia: o próximo treino
domina, e o resumo da semana e os contests ganham espaço proporcional ao
conteúdo.

## Estado atual (2026-12-04)

- Em 1280×720, três cartões em colunas iguais, da altura da janela
  (`src/ui/home/home.css`). "Próximo treino" e "Resumo da semana" ficam mais
  da metade vazios; "Próximos contests" concentra 6 itens em texto pequeno.
- O protótipo `docs/proposals/telas/b/inicio.html` usa duas colunas.
- A [[T83 Contests - cartões na tela inicial e cores por site]] (`ready`) já
  pede um cartão por contest e cores por site.

## Decisões do dono (2026-12-04)

- Problema a resolver: distribuição e hierarquia. O próximo treino domina a
  tela; nada de colunas vazias nem apertadas.
- Disposição no computador: duas colunas, como em
  `telas/b/inicio.html`. À esquerda, "Próximo treino" (maior) sobre "Resumo
  da semana"; à direita, "Próximos contests" na altura inteira. No celular,
  uma coluna: treino, semana, contests.
- A T83 foi absorvida (agora `dropped`). Herdado do pedido do dono nela:
  um cartão por contest, legível de relance; as cores por site da tela
  Contests também na tela inicial (Codeforces `--accent`, AtCoder
  `--correct`, CodeChef `--warning`); LeetCode vermelho nas duas telas e
  nos filtros, por token em `theme.css` (recomendado: token próprio com
  `#d16961`), vira ADR no passo de spec.
- Continuam valendo: contest em andamento e os 5 próximos (AC-4 da T75) e
  nada de rolagem em 1280×720
  (`tests/e2e/regression-T75-home-contests-fold.spec.ts`).
- Formato do cartão de contest: faixa na borda esquerda com a cor do site;
  linha 1 com o nome do site e, à direita, quanto falta (ou "em
  andamento"); linha 2 com o nome, em uma linha, cortado; linha 3 com data
  e hora.
- O cartão de contest inteiro é um link para a página do contest, em nova
  aba, com realce ao passar o mouse e no foco.
- "Próximo treino" mostra título grande, motivo, a lista dos blocos do
  Treino do dia (nome e duração, o primeiro destacado) e um Começar grande
  (os blocos já vêm de `buildDailyPlan`).
- "Resumo da semana" em números e marcas: 7 marcas de dia (treinado ou
  não), a tendência como número grande colorido e as habilidades mais
  fracas como etiquetas.
- Com o Treino do dia concluído: marca "✓ Treino do dia concluído", os
  blocos de hoje todos marcados e, abaixo, a sugestão de repetir o último
  treino com o botão.
- Os blocos listados são só leitura; Começar e Enter iniciam o bloco 1.
- Protótipo feito e aprovado nesta sessão, antes da implementação, em
  `docs/proposals/telas/b/inicio-v2.html`.
- O registro da sessão diária (`DailySessionRecord`) ganha um campo
  opcional com nome e duração dos blocos feitos; sessões antigas mostram só
  o resultado. Mudança de persistência: vira ADR no passo de spec.

- Protótipo aprovado: `docs/proposals/telas/b/inicio-v2.html` (o checkbox
  no topo mostra o dia concluído). A moldura (árvore e barras) é só
  ilustração; os dados são de exemplo.

## Spec

Decisões novas de arquitetura registradas em [[ADR-T88-1 Token de cor do LeetCode]] e [[ADR-T88-2 Blocos realizados em DailySessionRecord]], seguindo o protótipo aprovado em `docs/proposals/telas/b/inicio-v2.html`.

- **AC-1** — Em 1280×720, duas colunas sem rolagem: "Próximo treino" sobre "Resumo da semana" à esquerda, o treino maior; "Próximos contests" à direita, na altura inteira. Em 390 px, uma coluna (treino, semana, contests) sem rolagem horizontal.
  - `src/ui/home/home.css`:
    - Abaixo de `48.0625rem` (ex.: 390 px): uma coluna (`grid-template-columns: minmax(0, 1fr)`), cartões empilhados na ordem `Próximo treino`, `Resumo da semana`, `Próximos contests`.
    - A partir de `48.0625rem` (desktop 1280×720): `main.home` com `max-width: 75rem; width: 100%; margin-inline: auto; height: 100%; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); grid-template-rows: min-content minmax(0, 1fr) auto;`; `h1` ocupa `1 / -1`; `.home .contests` ocupa `grid-column: 2; grid-row: 2 / span 2;` (altura inteira); `.home .next` tem borda `1px solid var(--selection)` e linha flexível `minmax(0, 1fr)` maior que `.home .week`.
    - Sem rolagem de `.shell-main`, `main.home` ou `.home .card` em 1280×720 mesmo com 6 contests de nomes longos e 4 blocos no treino do dia.
  - *Testes:*
    - `tests/e2e/home.spec.ts` (adaptado de 3 para 2 colunas): em 1280×720, `Próximo treino` e `Resumo da semana` ficam na mesma coluna à esquerda (`next.height > week.height`, `week.y >= next.y + next.height - 1`), `Próximos contests` fica na coluna à direita abrangendo a altura das duas linhas, tudo acima de 720 px e sem rolagem vertical nem horizontal.
    - `tests/e2e/regression-T75-home-contests-fold.spec.ts`: com 1 contest em andamento e 5 próximos de nomes longos, `Ver agenda` fica acima de 720 px e nenhum elemento (`.shell-main`, `main.home`, `main.home .card`) tem `scrollHeight > clientHeight`.
    - `tests/e2e/mobile.spec.ts`: em 390 px, uma coluna na ordem `Próximo treino`, `Resumo da semana`, `Próximos contests` sem rolagem horizontal.

- **AC-2** — "Próximo treino" mostra título grande, motivo, blocos do plano (o primeiro destacado, só leitura), Começar grande e duração; Enter continua começando o bloco 1.
  - `src/ui/home/next.ts`:
    - `DailyBlockSummary = { readonly title: string; readonly durationMin: number }`.
    - `NextTraining` (`kind === "daily"`) inclui `readonly blocks: readonly DailyBlockSummary[]`, mapeados de `plan.blocks` com `durationMin = Math.max(1, Math.round(b.durationS / 60))`.
  - `src/ui/home/HomeScreen.tsx`:
    - Quando `next.kind === "daily"`: título grande (`.home-next-title`), motivo (`data-testid="home-next-reason"`), lista ordenada só leitura `<ol className="home-blocks" data-testid="home-next-blocks">` com índice (`1..N`), nome e duração (`durationText`), sendo apenas o item 0 marcado com `.first` (sem botões nem links nos itens), botão grande `<button type="button" className="primary home-start">Começar</button>` e dica `ou Enter · <span data-testid="home-next-duration">{durationText(next.minutes)}</span>`.
    - Pressionar `Enter` fora de controles continua chamando `onStart(next)`, iniciando o bloco 1.
  - *Testes:*
    - `src/ui/home/next.test.ts`: `nextTraining` retorna `blocks` com título e duração em minutos para planos pendentes.
    - `src/ui/home/HomeScreen.test.tsx`: exibe título grande, motivo, lista só leitura dos blocos (primeiro item destacado com `.first`, sem botões/links internos), botão `Começar` e duração total.
    - `src/ui/App.test.tsx`: `Enter` e clique em `Começar` iniciam o bloco 1 do Treino do dia.

- **AC-3** — Com o plano concluído, mostra a marca de concluído, os blocos gravados marcados e o botão de repetir o último treino; registro antigo, sem blocos, mostra só o resultado.
  - `src/ui/home/next.ts`:
    - `NextTraining` (`kind === "last"`) inclui `readonly doneToday: boolean` e `readonly blocks: readonly DailyBlockSummary[]`.
    - Quando existe registro em `dailySessions` com `dayKey(r.finishedAt) === today`, usa o registro mais recente de hoje (`doneToday: true`, `blocks: latestToday.blocks ?? []`). Quando `plan.blocks` está vazio sem sessão hoje, `doneToday: false` e `blocks: []`.
  - `src/ui/home/HomeScreen.tsx`:
    - Quando `next.kind === "last" && next.doneToday`: exibe título `✓ Treino do dia concluído` (`.home-next-title.ok-line`), motivo `Repita o último treino: ${next.title}.` (`data-testid="home-next-reason"`), lista `<ol className="home-blocks" data-testid="home-next-blocks">` apenas quando `next.blocks.length > 0` (cada item com classe `.done`, marca `✓`, título e duração gravada), botão `<button type="button" className="ghost home-start">Repetir ${next.title}</button>` e dica `ou Enter · <span data-testid="home-next-duration">{durationText(next.minutes)}</span>`.
    - Quando o registro de hoje não tem `blocks` (sessão antiga ou `blocks` vazio/ausente), não renderiza `home-next-blocks`, mostrando apenas o resultado de dia concluído e o botão `Repetir ${next.title}`.
  - *Testes:*
    - `src/ui/home/next.test.ts`: sessão de hoje com `blocks` propaga `doneToday: true` e os blocos gravados; sessão de hoje sem `blocks` retorna `doneToday: true` e `blocks: []`; plano vazio sem sessão hoje retorna `doneToday: false` e `blocks: []`.
    - `src/ui/home/HomeScreen.test.tsx`: sessão concluída hoje com `blocks` renderiza `✓ Treino do dia concluído`, os blocos marcados com `✓` e o botão `Repetir <modo>`; sessão concluída hoje sem `blocks` omite a lista de blocos e exibe só o resultado e o botão de repetir.
    - `src/ui/App.test.tsx`: após sessão diária hoje, mostra `✓ Treino do dia concluído`, `Repetir Aritmética` e `Enter` inicia o último modo.

- **AC-4** — O registro da sessão diária grava nome e duração dos blocos feitos (campo opcional); dados antigos continuam carregando.
  - `src/storage/adaptive.ts`:
    - `DailyCompletedBlock = { readonly title: string; readonly durationMin: number }`.
    - `DailySessionRecord` recebe `readonly blocks?: readonly DailyCompletedBlock[]`.
    - `isDailySessionRecord` aceita registros com `blocks === undefined` e valida arrays de `DailyCompletedBlock` (`title` string não vazia e `durationMin` numérico finito positivo).
  - `src/ui/DailyScreen.tsx`:
    - `ActiveRun` acumula `completedBlocks: readonly DailyCompletedBlock[]` a cada bloco concluído em `handleBlockFinish` (ignorando blocos pulados) e grava `blocks: completedBlocks` ao chamar `appendDailySession`.
  - *Testes:*
    - `src/storage/adaptive.test.ts`: `parseAdaptiveSettings` e `appendDailySession` preservam `blocks` quando válido, rejeitam `blocks` malformado e continuam carregando registros antigos sem `blocks`.
    - `src/ui/DailyScreen.test.tsx`: concluir um treino do dia grava `blocks` com título e duração em `popis.adaptive.v1`.

- **AC-5** — "Resumo da semana" mostra 7 marcas de dia, a tendência como número colorido e as habilidades mais fracas como etiquetas, com textos neutros quando faltam dados.
  - `src/ui/home/summary.ts`:
    - `WeekDayMark = { readonly day: string; readonly label: string; readonly active: boolean }`.
    - `WeekSummary` inclui `readonly days: readonly WeekDayMark[]` (os 7 dias terminando em `now`, do mais antigo ao mais recente, com rótulo curto da semana em `pt-BR` e `active` booleano).
    - `weekSummary` aceita `readonly weekdayLabel?: (ms: number) => string` opcional (padrão via `Intl.DateTimeFormat("pt-BR", { weekday: "short" })` sem ponto final).
  - `src/ui/home/HomeScreen.tsx` + `src/ui/home/home.css`:
    - Faixa de 7 marcas (`.home-days-strip`, `aria-label={daysText(summary.activeDays)}`, `data-testid="home-days-marks"`) com 7 itens `.home-day` (`.on` quando `active`, preenchida com `--accent`; vazia com borda `--selection`), seguida de `<p data-testid="home-days"><strong>{summary.activeDays}/7</strong> <span className="muted">dias</span></p>`.
    - Tendência (`data-testid="home-trend"`): quando `summary.trend === null`, exibe `"Sem dados para comparar com a semana anterior"` em `--muted`; quando `summary.trend !== null`, exibe número colorido grande (`data-tone="positive"` em `--correct` para `> 0`, `data-tone="negative"` em `--wrong` para `< 0`, `data-tone="neutral"` em `--muted` para `0`) com `+` apenas para positivo, seguido de `"vs. semana anterior"`.
    - Habilidades mais fracas (`data-testid="home-weakest"`): quando `summary.weakest.length === 0`, exibe `"Mais fracas: poucos dados ainda"` em `--muted`; quando há habilidades, exibe `"Mais fracas:"` seguido de etiquetas `<em>` em `--warning` (`.home-tags`).
  - *Testes:*
    - `src/ui/home/summary.test.ts`: `weekSummary` retorna 7 `days` em ordem cronológica com `active` e `label` corretos.
    - `src/ui/home/HomeScreen.test.tsx`: renderiza 7 marcas de dia, tendência positiva (`data-tone="positive"`), negativa (`data-tone="negative"`), zero (`data-tone="neutral"`), etiquetas de habilidades fracas e textos neutros quando faltam dados.

- **AC-6** — O contest em andamento e os 5 próximos são cartões no formato decidido, cada um um link para o contest em nova aba.
  - `src/ui/home/HomeScreen.tsx` + `src/ui/home/home.css`:
    - Mantém 1 em andamento + até 5 próximos (`UPCOMING_SHOWN = 5`).
    - Cada item (`data-testid="home-contest"`) é um link `<a className="contest-card" data-site={c.site} href={c.url} target="_blank" rel="noopener noreferrer">` com:
      - faixa esquerda `5px solid var(--site)`;
      - linha 1: `<span className="site">{SITE_LABEL[c.site]}</span>` à esquerda e `<span className="left">{running ? "em andamento" : formatCountdown(c, now)}</span>` à direita;
      - linha 2: `<span className="name" title={c.name}>{c.name}</span>` em uma linha com `text-overflow: ellipsis`;
      - linha 3: `<span className="when">{whenText(c.startMs)}</span>`;
      - realce de fundo `--selection` em `:hover` e `:focus-visible`.
  - *Testes:*
    - `src/ui/home/HomeScreen.test.tsx`: cada cartão de contest é um link com `href`, `target="_blank"`, `rel="noopener noreferrer"`, `data-site`, linha 1 (site + `em andamento` ou contagem regressiva), linha 2 (nome) e linha 3 (data e hora).
    - `src/ui/App.test.tsx`: mantém verificação de 1 em andamento + 5 próximos no novo formato de cartão-link.

- **AC-7** — Cores por site iguais nas duas telas, com o LeetCode vermelho também nos filtros.
  - `src/ui/theme.css` e `docs/architecture/Theme.md`: adicionar `--site-leetcode: #d16961;` (ADR-T88-1).
  - `src/ui/app.css`: `.contest-site[data-site="leetcode"]` usa `color: var(--site-leetcode);` (cobrindo as linhas e os filtros de `.contests-sites` em `ContestsScreen`).
  - `src/ui/home/home.css`: `.contest-card[data-site="codeforces|atcoder|codechef|leetcode"]` define `--site` como `var(--accent)`, `var(--correct)`, `var(--warning)` e `var(--site-leetcode)`, respectivamente.
  - *Testes:*
    - `tests/colors.test.ts`: garante sincronismo entre `theme.css` e `Theme.md` com `--site-leetcode: #d16961`.
    - `src/ui/ContestsScreen.test.tsx` e `src/ui/home/HomeScreen.test.tsx`: filtros e linhas da tela Contests e cartões da tela inicial usam os mesmos `data-site` e os tokens de site correspondentes (`--accent`, `--correct`, `--warning`, `--site-leetcode`).

### Existing tests

Conforme a política do `.batch/plan.md` (*Existing tests*), os seguintes testes existentes são adaptados no passo `tests`:

- `src/ui/home/next.test.ts`: atualizar `.toEqual(...)` de `nextTraining` para incluir `blocks` e `doneToday`.
- `src/ui/App.test.tsx`:
  - `"home after a daily session today suggests and starts the last mode"`: verificar `✓ Treino do dia concluído`, motivo com `"Aritmética"` e botão `"Repetir Aritmética"`.
  - `"home summary shows days, weakest skills and trend text"`: verificar `1/7 dias` em `home-days` e `aria-label="1 de 7 dias com treino"` em `home-days-marks`.
  - `"home lists running contests and the next five upcoming"`: verificar no formato de 3 linhas do cartão (site, contagem regressiva, nome e data/hora sem ` · `).
- `tests/e2e/home.spec.ts`: adaptar a checagem geométrica de 3 colunas lado a lado para 2 colunas (`Próximo treino` acima de `Resumo da semana` à esquerda, `Próximos contests` à direita ocupando a altura inteira).

## Decisões tomadas no spec

- `ADR-T88-1`: token `--site-leetcode: #d16961` em `src/ui/theme.css` e `docs/architecture/Theme.md`.
- `ADR-T88-2`: campo opcional `blocks` em `DailySessionRecord` (`src/storage/adaptive.ts`).
- `UNATTENDED CHOICE`: tendência zero (`0%`) usa cor neutra `--muted`, tendência negativa usa `--wrong` e positiva usa `--correct`; registro diário sem `blocks` (legado) omite a lista de blocos e exibe só o resultado concluído com o botão de repetir o último treino.

## Out of scope

- Os dados e a busca dos contests (T38).

## Files owned

- `src/ui/home/HomeScreen.tsx`, `src/ui/home/home.css`, `src/ui/home/next.ts`,
  `src/ui/home/next.test.ts`, `src/ui/home/summary.ts`,
  `src/ui/home/summary.test.ts`, `src/ui/home/HomeScreen.test.tsx`,
  `src/ui/DailyScreen.tsx`, `src/ui/DailyScreen.test.tsx`,
  `src/storage/adaptive.ts`, `src/storage/adaptive.test.ts`,
  `src/ui/ContestsScreen.tsx`, `src/ui/ContestsScreen.test.tsx`,
  `src/ui/app.css`, `src/ui/theme.css`, `src/ui/App.test.tsx`,
  `docs/architecture/Theme.md`, `docs/decisions/`, `tests/colors.test.ts`,
  `tests/e2e/home.spec.ts`, `tests/e2e/regression-T75-home-contests-fold.spec.ts`,
  `tests/e2e/mobile.spec.ts`, `vite.config.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T88): specify home hierarchy acceptance criteria`
- [x] tests — `test(T88): add and adapt tests for home hierarchy` (e `test(T88): repair countdown regex and 4-block E2E seed`)
- [x] models — `feat(T88): define types and signatures for home hierarchy`
- [x] behaviour — `feat(T88): implement home hierarchy, summary marks, and contest cards`
- [x] quality — `chore(T88): refactor home cards and simplify block tracking`
- [x] docs — `docs(T88): record home hierarchy log and mark review`

## Log

- 2026-12-04: nota criada no refinamento da tela inicial com o dono;
  protótipo aprovado e T83 absorvida.
- 2026-12-05 — spec: AC-1 a AC-7 detalhadas a partir de `inicio-v2.html`, com
  todos os testes unitários, de componente e E2E nomeados e adaptações de
  testes existentes justificadas. Registrados `ADR-T88-1` (`--site-leetcode`)
  e `ADR-T88-2` (`blocks` opcional em `DailySessionRecord`). UNATTENDED CHOICE:
  tendência `0%` usa `--muted` (negativa usa `--wrong`, positiva `--correct`);
  registro diário legado sem `blocks` omite a lista de blocos e exibe apenas o
  resultado concluído com o botão de repetir o último treino.
- 2026-12-05 — TEST REPAIR: `HomeScreen.test.tsx` e `App.test.tsx` (`home lists running contests and the next five upcoming`), regex `/^em /` corrigido para `/^começa em /`, pois AC-6 especifica `formatCountdown(c, now)` que prefixa `"começa em "` para contests futuros; `tests/e2e/home.spec.ts` (`home fits 1280x720 with 4 daily blocks...`), adicionada carta vencida em `popis.review-cards.v1` porque `buildDailyPlan` limita KCs fracos a 3 e gera o 4º bloco a partir do Revisar (AC-1).
- 2026-12-05: implementados a hierarquia em duas colunas na tela inicial (`HomeScreen.tsx` refatorado em `NextTrainingCard`, `WeekSummaryCard` e `ContestsCard`, `home.css`), a lista só leitura de blocos do plano diário e persistência opcional de `blocks` em `DailySessionRecord` (`src/storage/adaptive.ts`, `DailyScreen.tsx`, `ADR-T88-2`), a faixa de 7 dias, tendência colorida por `data-tone` e etiquetas em `summary.ts`, e os cartões-link de contests com `--site-leetcode: #d16961` (`src/ui/theme.css`, `src/ui/app.css`, `docs/architecture/Theme.md`, `ADR-T88-1`). `npm run check`, `npm run coverage` e `npm run test:e2e` (102 testes) verdes.
- Manual checks: conferir visualmente a tela inicial em 1280×720 e 390 px, e o estado de treino do dia concluído.
