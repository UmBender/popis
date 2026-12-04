---
id: T75
title: Telas - tela inicial
status: review
wave: 0
branch: task/T75-home-screen
depends_on: [T74]
adrs: []
tags: [task, ui]
---

# T75 Telas - tela inicial

## Goal

M2 do plano (U1, U2, U3; R1, R5): o app abre numa tela inicial com o próximo treino, o resumo da semana e os contests, como em `telas/b/inicio.html` e `inicio-celular.html`.

Origem: [[T59 Telas - auditoria e proposta de reformulação]] e a proposta `docs/proposals/Reformulação das telas.md`.
Protótipos da direção B em `docs/proposals/telas/b/`.

## Spec

- **AC-1** — Abrir ou recarregar mostra a tela inicial (links diretos para a Referência continuam valendo), e um único Enter começa o próximo bloco do Treino do dia; com o plano concluído, sugere o último treino usado. *Teste:* `src/ui/App.test.tsx` (`describe("home screen")`: `app opens on the home screen`, `app with a reference hash opens the reference, not the home`, `enter on the home starts the first block of the daily plan`, `start button on the home starts the first block of the daily plan`, `home after a daily session today suggests and starts the last mode`), `tests/e2e/identity.spec.ts` (`reload shows the home and one enter starts the daily plan`).
- **AC-2** — O próximo treino traz o motivo em uma linha e a duração. *Teste:* `src/ui/home/next.test.ts` (todos os casos), `src/ui/App.test.tsx` (`home next card shows title, one-line reason and duration`).
- **AC-3** — O resumo mostra os dias com treino nos últimos 7, até 3 habilidades mais fracas e a tendência contra a semana anterior, comparando só tentativas da mesma configuração e nível. *Teste:* `src/ui/home/summary.test.ts` (todos os casos), `src/ui/App.test.tsx` (`home summary shows days, weakest skills and trend text`).
- **AC-4** — Aparecem os contests em andamento e os 5 próximos, com data, hora, quanto falta e link para a Agenda. *Teste:* `src/ui/App.test.tsx` (`home lists running contests and the next five upcoming`, `home contests link opens the agenda`, `home contests without data shows a short message`).
- **AC-5** — No computador a tela ocupa a janela inteira, em colunas, sem rolagem a partir de 1280×720; em 390 px usa uma coluna sem rolagem horizontal. *Teste:* `tests/e2e/home.spec.ts` (`home fills 1280x720 in columns without scrolling`), `tests/e2e/mobile.spec.ts` (`home at 390px is one column without horizontal scroll`).
- **AC-6** — A marca `popis` leva à tela inicial. *Teste:* `src/ui/shell/Shell.test.tsx` (`brand link calls onHome`), `src/ui/App.test.tsx` (`brand link returns to the home from a drill`).

### Contrato para a implementação

Decisões tomadas no spec (UNATTENDED CHOICE, ver *Log*); a fase 2 não decide nada.

**Navegação (App).** `App` ganha o estado `home: boolean`, inicial
`hashItem() === null`. Com `home === true` o painel do `Shell` mostra
`<HomeScreen>` em vez da tela do item; a árvore continua lá, sem nenhum
item marcado. Escolher qualquer item (árvore, atalho numérico, hash)
faz `home = false`. A marca leva de volta (`home = true`, `screen` vira
`menu`). `prefs.item` e `settings.mode` continuam gravados como hoje (a
tela inicial não é gravada). `AppProps` ganha
`readonly fetchData?: typeof fetch`, repassado a `HomeScreen` e a
`ContestsScreen`.

**Shell.** `ShellProps` ganha `readonly onHome: () => void`.
`TreeState.item` passa a `ItemId | null` (`null` = nenhum radio
marcado). A barra do topo mostra a marca como
`<a className="brand" href="./">popis</a>`; o clique faz
`preventDefault()` e chama `onHome`.

**Arquivos novos.**

- `src/ui/home/summary.ts` (puro, sem DOM):
  ```ts
  export type WeekSummary = {
    readonly activeDays: number;           // 0..7
    readonly weakest: readonly string[];   // até 3 rótulos
    readonly trend: number | null;         // pontos percentuais inteiros
  };
  export function weekSummary(input: {
    readonly events: readonly TrainingEvent[];
    readonly now: number;
    readonly dayKey: (ms: number) => string;
    readonly labelOfKc: (kc: string) => string;
  }): WeekSummary;
  export function trendText(trend: number | null): string;
  export function weakestText(weakest: readonly string[]): string;
  export function daysText(activeDays: number): string;
  ```
  - `activeDays`: quantas das chaves `dayKey(now - i * DAY_MS)`, `i = 0..6`,
    aparecem como `dayKey(e.at)` de algum evento com `e.at <= now`.
  - `weakest`: eventos com `now - 7 * DAY_MS < e.at <= now`, agrupados por
    `kc`; só grupos com pelo menos 5 eventos; ordena por acerto
    (`ok`/total) crescente, empate por `kc` crescente; os 3 primeiros,
    passados por `labelOfKc`.
  - `trend`: grupos pela chave `` `${e.drill}|${e.config}` `` (o `config`
    traz modo e nível: mesma configuração e nível). Semana atual:
    `now - 7d < at <= now`; anterior: `now - 14d < at <= now - 7d`. Só
    entram grupos com pelo menos 5 eventos em **cada** semana. `trend =
    Math.round(100 * média(acertoAtual − acertoAnterior))`; sem grupo,
    `null`. `-0` vira `0`.
  - `trendText`: `> 0` → `"+8% contra a semana anterior"`; `< 0` →
    `"-8% contra a semana anterior"` (hífen ASCII); `0` → `"0% contra a
    semana anterior"`; `null` → `"Sem dados para comparar com a semana
    anterior"`.
  - `weakestText`: `["a","b"]` → `"Mais fracas: a, b"`; `[]` → `"Mais
    fracas: poucos dados ainda"`.
  - `daysText(5)` → `"5 de 7 dias com treino"`.
- `src/ui/home/next.ts` (puro):
  ```ts
  export type NextTraining =
    | { readonly kind: "daily"; readonly title: string; readonly reason: string; readonly minutes: number }
    | { readonly kind: "last"; readonly mode: Mode; readonly title: string; readonly reason: string; readonly minutes: number };
  export const DAILY_DONE_REASON = "Treino do dia concluído hoje. Repita o último treino.";
  export function nextTraining(input: {
    readonly plan: DailyPlan;
    readonly dailySessions: readonly DailySessionRecord[];
    readonly lastMode: Mode;
    readonly lastModeLabel: string;
    readonly durationS: number;
    readonly now: number;
    readonly dayKey: (ms: number) => string;
  }): NextTraining;
  export function durationText(minutes: number): string; // 5 → "5 min"
  ```
  - Plano concluído = existe `r` em `dailySessions` com
    `dayKey(r.finishedAt) === dayKey(now)`, ou `plan.blocks` vazio. Então
    `{ kind: "last", mode: lastMode, title: lastModeLabel, reason:
    DAILY_DONE_REASON, minutes: Math.max(1, Math.round(durationS / 60)) }`.
  - Senão `{ kind: "daily", title: plan.blocks[0].title, reason: primeira
    linha de plan.blocks[0].reason (corta no primeiro "\n"), minutes:
    plan.estimatedMinutes }`.
- `src/ui/home/HomeScreen.tsx`:
  ```ts
  export type HomeScreenProps = {
    readonly store: KeyValueStore;
    readonly clock: Clock;
    readonly fetchData?: typeof fetch;
    readonly lastMode: Mode;
    readonly durationS: number;
    readonly onStart: (next: NextTraining) => void;
    readonly onAgenda: () => void;
  };
  export function HomeScreen(props: HomeScreenProps): ReactNode;
  ```
  Marcação (seguir `telas/b/inicio.html`): `<main className="home">` com
  `<h1>Início</h1>` e três `<section className="card">`, cada uma com
  `aria-labelledby` para o seu `h2`: **"Próximo treino"**, **"Resumo da
  semana"**, **"Próximos contests"** (acessíveis como `region` por nome).
  - Próximo treino: título; `<p data-testid="home-next-reason">` com o
    motivo; `<span data-testid="home-next-duration">` com
    `durationText(minutes)`; botão **"Começar"** e o texto "ou Enter".
    O plano vem de `buildDailyPlan` com as mesmas entradas que
    `DailyScreen` usa (`loadAdaptiveSettings`, `syncReviewDeck`,
    `dueReviewCards`, `loadAllEvents`, `replayElo`, `skillLabel`).
  - Enter: listener de `keydown` no `window` enquanto a tela está
    montada; ignora o evento se `event.target` for `input`, `textarea`,
    `select`, `button` ou `a` (o clique nativo já age), ou se houver
    modificador. Enter e "Começar" chamam `onStart(next)`.
  - Resumo: `<p data-testid="home-days">`, `<p data-testid="home-weakest">`,
    `<p data-testid="home-trend">` com os textos de `summary.ts`
    (`dayKey` igual ao da Agenda: data local `YYYY-MM-DD`;
    `labelOfKc = skillLabel`).
  - Contests: mesma carga do `ContestsScreen` (`contests.json` via
    `fetchData ?? fetch`, `parseSnapshot`, sites de `loadContestsPrefs`,
    `buildAgenda`). Lista todos os `running` e os 5 primeiros `upcoming`,
    cada um um `<li data-testid="home-contest">` com o nome e
    `<dia da semana> <dd/mm> <HH:MM> · <formatCountdown>`; os em andamento
    dizem `em andamento`. Botão **"Ver agenda"** chama `onAgenda`. Sem
    dados (falha, offline): `"Agenda indisponível agora."`; sem contests:
    `"Nenhum contest nos próximos dias."`.
- `src/ui/home/home.css` (importado por `HomeScreen.tsx`): grade de 3
  colunas a partir de 48rem que ocupa a altura do painel sem rolagem em
  1280×720; abaixo de 48rem, uma coluna. Só `var(--token)` de
  `theme.css`/`scale.css`.

**App ao começar.** `onStart({kind:"daily"})` → `home = false`, item
`daily`, e o `DailyScreen` começa o bloco 1 sozinho: `DailyScreenProps`
ganha `readonly autoStart?: boolean`, que chama
`startBlockAt(0, 0, 0, 0)` uma vez ao montar. `onStart({kind:"last",
mode})` → `home = false`, item `mode`, e a rodada desse modo começa com
os parâmetros gravados (o mesmo caminho do botão Começar da tela do
modo). `onAgenda` → `home = false`, item `contests`.

**Testes existentes.** Como o app agora abre na tela inicial, os testes
que contam com abrir no último item ganham um passo para sair dela
(clicar no `radio` do item na árvore, por nome), conforme a política
*Existing tests* do plano; a busca e a lista ficam no *Log* do passo de
testes.

## Out of scope

- Menu agrupado (T79).
- Fontes e identidade (T80).

## Files owned

- `src/ui/` (novos: `src/ui/home/summary.ts`, `next.ts`, `HomeScreen.tsx`,
  `home.css` e seus testes; alterados: `App.tsx`, `shell/Shell.tsx`,
  `DailyScreen.tsx`, `ContestsScreen.tsx` só se preciso exportar a carga)
- `tests/e2e/` (novo `home.spec.ts`; `identity.spec.ts`, `mobile.spec.ts`
  e specs que contam com abrir no último item)

## Subtasks (one commit each)

- [x] spec — `docs(T75): …`
- [x] tests — `test(T75): …` (3a, 3b e 3c: testes de componente adaptados)
- [x] models — `feat(T75): …`
- [x] behaviour — `feat(T75): …`
- [x] quality — `chore(T75): …`
- [x] docs — `docs(T75): …`

## Log

- 2026-12-03: nota criada a pedido do dono, a partir do plano da T59.
- 2026-12-03 — spec (batch, fase 1). Decisões do dono aplicadas:
  tendência só entre tentativas da mesma configuração e nível (chave
  `drill|config` dos eventos); layout de `inicio.html`, sem rolagem a
  partir de 1280×720.
- 2026-12-03 — UNATTENDED CHOICE: a tela inicial é um estado `home` do
  `App` dentro do `Shell` (a árvore fica visível, sem item marcado), e
  não um `ItemId` novo, para não mexer nos mapas por item nem no menu
  que a T79 refaz.
- 2026-12-03 — UNATTENDED CHOICE: o título é `Início` e não a saudação
  por horário do protótipo (independe de fuso nos testes).
- 2026-12-03 — UNATTENDED CHOICE: resumo calculado só dos
  `TrainingEvent` (todos os drills gravam eventos); mais fracas exigem 5
  eventos por habilidade na semana, e a tendência 5 por configuração em
  cada semana. Sem dados: textos neutros curtos (padrão do plano).
- 2026-12-03 — UNATTENDED CHOICE: "plano concluído" = já existe um
  `DailySessionRecord` com o mesmo dia local de hoje; então o cartão
  sugere o último modo (`settings.mode`) com a duração gravada.
- 2026-12-03 — UNATTENDED CHOICE: Enter é tratado no `window` pela tela
  inicial (o botão não recebe foco automático, para não disparar duas
  vezes); `DailyScreen` ganha `autoStart` para o Enter começar o bloco 1.
- 2026-12-03 — passo de testes dividido em dois commits `test(T75)`
  (grande demais para uma sessão): **3a** (feito) `summary.test.ts`,
  `next.test.ts`, `Shell.test.tsx` (`brand link calls onHome`) e
  `App.test.tsx` (`describe("home screen")`, mais dois casos extras:
  `enter typed in a field or with a modifier does not start`,
  `home contests with no contests says so`). Falham porque `home/` não
  existe e o App não abre na tela inicial. Os casos diários semeiam 6
  eventos `calc` de ontem: sem eventos o `buildDailyPlan` não tem blocos e
  a sugestão seria "last". **3b** (falta, ainda fase 1): e2e
  (`home.spec.ts`, `identity.spec.ts`, `mobile.spec.ts`) e adaptar os
  testes que contam com abrir no último item (`grep` por `setup(`/`render(<App`
  em `src/ui/` e `tests/`; passo extra: clicar no `radio` do item), em
  commit próprio, listando aqui os arquivos.
- 2026-12-03 — passo de testes **3b** (feito): e2e novos
  `tests/e2e/home.spec.ts` (`home fills 1280x720 in columns without
  scrolling`), `identity.spec.ts` (`reload shows the home and one enter
  starts the daily plan`, com relógio fixo e 6 eventos de ontem em
  `popis.events.v1`) e `mobile.spec.ts` (`home at 390px is one column
  without horizontal scroll`). Adaptados (política *Existing tests*, só o
  caminho até a tela): `zetamac.spec.ts`, `adaptive.spec.ts` e
  `coherence.spec.ts` (`mobile game stacks…`) clicam no radio
  `Aritmética` antes; `shell.spec.ts` clica em `Aritmética` e tira o foco
  do radio antes de andar com `j`; `mobile.spec.ts` (`the drawer opens…`)
  troca a pré-condição "caminho contém aritmética" por "abre no Início".
  Os demais e2e já escolhem o item pela árvore ou pelo hash (os
  `Começar` visíveis em `mobile.spec.ts` continuam valendo: a tela inicial
  tem um). O e2e não foi rodado (a tela não existe ainda; roda no passo 6).
- 2026-12-03 — passo de testes dividido de novo (orçamento): **3c**
  (falta, ainda fase 1, commit `test(T75)` próprio): adaptar os testes de
  componente que renderizam `<App` e contam com abrir no último item:
  `App.test.tsx` (helper `setup`, ~45 casos), `Adaptive.test.tsx`,
  `TrainingLog.test.tsx`, `coherence.test.tsx`, `progress/ProgressScreen.test.tsx`,
  `shell/Shell.test.tsx`, `ContestsScreen.test.tsx`, `GuideScreen.test.tsx`,
  `RefScreen.test.tsx`, `KactlScreen.test.tsx`, `StlScreen.test.tsx`,
  `IcpcScreen.test.tsx`, `WaScreen.test.tsx`, `CompileScreen.test.tsx`,
  `RegexScreen.test.tsx`, `RegexScreenLearn.test.tsx`, `VimScreenEdit.test.tsx`,
  `VimScreenLearn.test.tsx`, `GdbScreenCommands.test.tsx`,
  `GdbScreenOutput.test.tsx`, `GdbScreenLearn.test.tsx`,
  `ShellScreenCommands.test.tsx`, `ShellScreenLearn.test.tsx`,
  `WeakTypingScreen.test.tsx` (todos em `src/ui/`). Muitos já escolhem o
  item pela árvore e não mudam; os que contam com o item inicial ganham o
  clique no `radio` do item (por nome) logo depois do `render`. Sugestão:
  um helper só de teste em `src/ui/testing/leaveHome.ts` que clica no
  radio pelo nome (abrindo a pasta se estiver fechada). Os testes de
  `describe("home screen")` não mudam.
- 2026-12-03 — passo de testes **3c** (feito): helper só de teste
  `src/ui/testing/leaveHome.ts` (`rememberedItem(store)`, `pickItem(id)`,
  `leaveHome(store)`: se o `h1` `Início` estiver na tela, clica no radio
  do item lembrado, `prefs.item` ou `settings.mode` como o `firstItem` do
  `App`; senão não faz nada, então links com hash seguem iguais). Chamado
  logo depois do `render(<App`: `App.test.tsx` (`setup`),
  `Adaptive.test.tsx` (`setup`), `coherence.test.tsx` (`setup`),
  `shell/Shell.test.tsx` (`setup`) e `TrainingLog.test.tsx` (`a finished
  calc session leaves its events`, que clica em `Começar`). Os demais
  arquivos da lista já escolhem o item pela árvore (radio) ou pelo hash
  logo após o `render`, ou só olham a migração/o menu, e não mudaram.
  Hoje: só os 13 casos novos da T75 falham (`describe("home screen")`
  e `brand link calls onHome`); o resto passa.
- 2026-12-03 — BLOCKED (batch): o passo 4 (modelos) não consegue deixar o
  `npx tsc --noEmit` verde porque há 12 erros de tipo em testes já
  commitados, que a fase 2 não pode alterar e que nada em `src/` resolve
  sem mudar um tipo de domínio ou afrouxar o `tsconfig.json`. Conferido
  criando os modelos (`summary.ts`, `next.ts`, `HomeScreen.tsx`,
  `AppProps.fetchData`) e rodando o `tsc`: os outros erros somem e sobram
  só estes. (a) `src/ui/home/summary.test.ts:16` usa o drill `"arith"` e a
  linha 127 usa `"factor"`; nenhum dos dois está em `DRILLS`
  (`src/stats/event.ts`). (b) `tests/e2e/home.spec.ts:21-23` (`left`,
  `right`) e `tests/e2e/mobile.spec.ts:84-86` (`above`, `below`) são
  `possibly undefined` com `noUncheckedIndexedAccess`. Correção
  recomendada, em commit `test(T75)` próprio, sem mudar nenhum valor
  esperado: trocar `"arith"` por `"calc"` na linha 16 e `"factor"` por
  `"gdb.cmd"` na linha 127; nos dois e2e, logo depois do
  `const [...] = [boxes[i - 1], boxes[i]]`, acrescentar
  `if (!left || !right) throw new Error("missing region box");` (e o mesmo
  com `above`/`below`). Depois, rodar de novo a fase 2. Os modelos do passo
  4 ficaram no stash `batch-T75-2026-12-03` (`git stash pop`; o
  `ShellProps.onHome`, o `TreeState.item` anulável e o
  `DailyScreenProps.autoStart` ainda faltam).
- 2026-12-03 — o dono aprovou a correção dos testes, feita em commit
  `test(T75)` próprio, sem mudar nenhum valor esperado: em
  `summary.test.ts`, o drill padrão `"arith"` virou `"calc"` e o
  `"factor"` virou `"gdb.cmd"` (o caso continua comparando dois drills
  diferentes com a mesma configuração); em `home.spec.ts` e
  `mobile.spec.ts`, uma guarda lança erro se faltar uma das caixas. O
  `tsc` agora acusa só os módulos `home/next` e `home/summary` e a prop
  `fetchData`, que o passo 4 cria; com os modelos do stash aplicados numa
  cópia, ele fica limpo. Vermelhos: os 13 casos novos da T75.
- 2026-12-03 — o stash `batch-T75-2026-12-03` continua guardado, só como
  referência para o passo 4 (`git stash show --include-untracked -p
  stash@{0}`); ele ainda não tem `ShellProps.onHome`, `TreeState.item`
  anulável nem `DailyScreenProps.autoStart`.
- 2026-12-03 — TEST REPAIR: `leaveHome` (`src/ui/testing/leaveHome.ts`), em tela
  estreita a árvore é uma gaveta fechada, então o radio não existia e os
  testes de gaveta de `Shell.test.tsx` (`setup(store, true)`) falhavam;
  o helper agora abre a gaveta (botão `Menu`) antes de clicar no radio
  (AC-1: a pré-condição de abrir no item lembrado vale em qualquer largura).
- 2026-12-03 — TEST REPAIR: `App.test.tsx` (`enter on the home starts the
  first block of the daily plan` e `home after a daily session today
  suggests and starts the last mode`), o teste procurava o `radio` do item
  depois de começar a rodada, mas a árvore some durante uma rodada (regra
  do Shell, `tree` nulo fora do menu ou com `running`; o contrato diz que
  começar segue o mesmo caminho do botão Começar). A asserção do item
  passou a olhar o caminho da barra (`shell-path` termina em `treino do
  dia` / `aritmética`); mesma quantidade de `expect`, e o AC-1 (começa o
  bloco 1 / o último modo) continua provado por `daily-progress` e `prompt()`.
- 2026-12-03 — TEST REPAIR: `tests/e2e/identity.spec.ts` (`reload shows the
  home and one enter starts the daily plan`), mesmo erro do componente: o
  radio `Treino do dia` não existe com a rodada em andamento (a árvore
  some); a asserção olha `shell-path`, e `daily-progress` continua provando
  o bloco 1 (AC-1).
- 2026-12-03 — TEST REPAIR: `tests/e2e/contests.spec.ts` (`T38: open
  Contests…`) e `tests/e2e/guide.spec.ts` (`T44: open Guia…`), depois de
  `page.reload()` o app abre na tela inicial (AC-1) e esperavam o item
  lembrado; agora escolhem o item de novo na árvore (menu no celular)
  antes de olhar o estado persistido. Nenhum `expect` removido.
- 2026-12-03 — comportamento e qualidade: `HomeScreen`, `summary.ts`,
  `next.ts`, estado `home` no `App`, `Shell` com `onHome` e marca como
  link, `DailyScreen.autoStart`, como no contrato. O passo 6 só precisou
  de testes novos para manter `src/ui` em 100% de linhas e instruções:
  `src/ui/testing/leaveHome.test.tsx` (pasta fechada; chamada fora da
  tela inicial) e `src/ui/home/HomeKeys.test.tsx` (Shift+Enter na tela
  inicial não começa). Nenhum `todo` sobrou em `src/`.
- 2026-12-03 — resultado: `npm run check` verde (288 arquivos, 5696
  testes), `npm run coverage` verde (`src/ui` 100% / ramos 97,69%, limiar
  mantido em 97), `npm run test:e2e` verde nos dois projetos depois do
  reparo acima. Sem ADR novo (as escolhas estão como UNATTENDED CHOICE
  acima). Manual checks: olhar `inicio.html` contra a tela real em
  1280×720 e em 390 px (aparência, não só ausência de rolagem).
- 2026-12-04 — bug achado na revisão: em 1280×720, com 1 contest em
  andamento e 5 próximos de nomes longos, a coluna de contests passava da
  janela e o botão "Ver agenda" ficava atrás da barra de status (AC-5).
  Causa: nome e data em texto normal, sem limite de linhas, em seis
  itens. Correção: texto menor e nome cortado na segunda linha (o nome
  inteiro fica no `title`). Regressão:
  `tests/e2e/regression-T75-home-contests-fold.spec.ts`
  (`regression T75 home-contests-fold`).
- 2026-12-04 — checagem visual contra `telas/b/inicio.html` (1280×720) e
  390 px: sem rolagem horizontal; no computador não há rolagem. Diferenças
  que ficam: o protótipo usa duas colunas (contests à direita, ocupando
  duas linhas) e o app três; os cartões do app não têm fundo nem cantos
  arredondados; a tendência não tem cor; título `Início` no lugar de
  `Bom dia` (escolha registrada acima). Fontes e menu são da T80 e T79.
