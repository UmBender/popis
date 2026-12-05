---
id: T86
title: Telas - configuração de Cálculo redesenhada
status: review
wave: 0
branch: task/T86-calculation-config
depends_on: [T78, T80]
adrs: [ADR-T86-1]
tags: [task]
---

# T86 Telas - configuração de Cálculo redesenhada

## Goal

As telas de configuração dos sete treinos de Cálculo ficam bonitas e
claras: blocos separados para configurar e para ver o desempenho, controles
com aparência atual e textos que se entendem sem explicação.

## Pedido do dono (2026-12-04)

- A tela ainda parece "o estilo quadrado antigo", com organização errática
  e textos de configuração estranhos.
- Os botões de seleção em estilo markdown (`[x]`, `[ ]`) não são bonitos.
- "Adição ao contrário" e "Multiplicação ao contrário", em Subtração e
  Divisão, são feios e pouco claros.
- Nada mostra graficamente que a divisão depende dos intervalos da
  multiplicação.
- Não há separação clara entre os blocos de desempenho e de configuração.

## O que está hoje

Visto em Aritmética: lista solta de linhas, caixas `[x]` (CSS em
`src/ui/app.css`), intervalos entre parênteses em campos numéricos nativos,
duração num seletor da largura toda, histórico em uma linha entre as opções
e o botão Começar, e o conjunto encostado à esquerda. A T78 padronizou os
componentes (`common/Form.tsx`), mas não o desenho.

## Spec

Decisões novas de arquitetura registradas em [[ADR-T86-1 Blocos e controles da configuração de Cálculo]].

- **AC-1** — Dois blocos visualmente separados e com título (**Configuração** e **Desempenho**); Configuração cabe em 1280×720 sem rolar.
  - `ConfigScreen` (`src/ui/ConfigScreen.tsx`) renderiza em `<form className="screen config">` centrada (`max-width: 55rem`, `margin-inline: auto`):
    1. `<Card title="Configuração" className="config-card">` com as opções do modo e `<StartButton>` como último elemento do bloco.
    2. `<PerformanceBlock>` (`src/ui/common/PerformanceBlock.tsx` + `PerformanceBlock.css`) abaixo, dentro de `<Card title="Desempenho" className="perf-card">`.
  - `PerformanceBlock({ rounds, now, subtitle, plateau, plateauHint, recommendations, onProgress, testId }: PerformanceBlockProps)`:
    - `rounds: readonly RoundPoint[]` vem de `src/ui/App.tsx` com `at: r.finishedAt` e `score` igual ao total de acertos da rodada; `now: number` é `clock.wallTime()`. `ConfigScreen` troca `history: readonly number[]` por `rounds: readonly RoundPoint[]` e `now: number` (mais `autoLevelTotal?: number`).
    - Sem histórico (`rounds.length === 0`): exibe `<p className="history muted" data-panel="history" data-testid={testId}>{EMPTY_HISTORY}</p>`, recomendações (se houver) e o botão `Ver Evolução →` (se `onProgress` existir).
    - Com histórico (`rounds.length > 0`):
      - Três cartões de métrica (`.perf-tiles`): **Melhor** (`Math.round(max)` + unidade `acertos`), **Média das últimas 10** (`Math.round(avg(last10))` + unidade `acertos`) e **Tendência (4 semanas)** (inclinação Theil–Sen em acertos por semana sobre rodadas não assistidas dos últimos 28 dias, formatada com `formatSignedRate`, unidade `acertos por semana`; se houver menos de 2 rodadas ou intervalo menor que 1 dia nos últimos 28 dias, mostra `—` com o motivo `menos de 2 rodadas com 1 dia entre elas`).
      - Legenda (`rodada`, `média móvel de 10`, `tendência de 4 semanas` quando existir, `★ melhor`).
      - Gráfico SVG próprio (`role="img"`, `aria-label="Acertos nas últimas 30 rodadas"`, `viewBox="0 0 800 280"`): últimas 30 rodadas, grade horizontal, datas no eixo X (`DD/MM`), polilinha da média móvel de 10 rodadas, reta de tendência das últimas 4 semanas (`trendOver4Weeks`, inclinação e intercepto mediano), um `<circle data-testid="perf-point">` por rodada e marca `★ <melhor>` no ponto mais alto; mover o ponteiro sobre o gráfico ou focar/entrar num ponto mostra `.perf-tip` (`data-testid="perf-tooltip"`) com `DD/MM · N acertos`.
      - Platô (`plateau !== null`): aviso `<Notice tone="info">` com frase legível (`Sem melhora nas últimas 10 rodadas...`).
      - Recomendações (`<Recommendations items={recommendations} />`) e botão `Ver Evolução →` (`onProgress`).
  - *Testes:*
    - `src/ui/common/PerformanceBlock.test.tsx`: sem rodadas mostra `EMPTY_HISTORY`; com rodadas mostra Melhor, Média das últimas 10, Tendência com unidade `acertos por semana`, gráfico SVG com até 30 pontos, média móvel, reta de tendência, marca `★`, platô em frase, recomendações, link `Ver Evolução →` e tooltip ao interagir com um ponto; menos de 2 rodadas ou mesmo dia mostra `—` com motivo.
    - `tests/e2e/calculation-config.spec.ts`: em 1280×720 o bloco **Configuração** inteiro (incluindo o botão `Começar`) tem `bottom <= 720` sem rolagem de `.shell-main`; com histórico, **Desempenho** fica abaixo com o gráfico e o tooltip aparece ao passar o mouse.

- **AC-2** — Nenhuma caixa em estilo `[x]`; controles desenhados e acessíveis por Tab e Espaço/setas.
  - Novos componentes em `src/ui/common/Form.tsx` (CSS em `src/ui/common/Form.css` usando apenas tokens de `scale.css` para fonte/espaçamento e `theme.css` para cores):
    - `ChoiceCard({ label, checked, onChange, example, disabled, testId })`: `<label className="choice-card">` com `<input type="checkbox">`, `<strong className="choice-card-title">` (cuja caixa `::before` é sempre visível e exibe `✓` quando marcada) e `<code className="choice-card-example">` opcional; relevo e destaque no hover/foco.
    - `Switch({ label, detail, hint, checked, onChange })`: texto + interruptor `<label className="switch"><input type="checkbox" aria-label={label} /></label>`.
    - `Segmented<T extends string>({ legend, ariaLabel, name, options, value, onChange, hint })`: `role="radiogroup"` (`aria-label={ariaLabel ?? legend}`) com `<input type="radio">` estilizados como pílulas em `.seg`, quebrando linha em telas estreitas.
  - Em `src/ui/app.css`, a regra global `label:has(> input[type="checkbox"])` exclui `.choice-card` e `.switch` para nunca desenhar `[ ]` ou `[x]` na tela de Cálculo.
  - Duração da rodada, Meta de acerto e Limite (Primos) usam `Segmented`; Nível automático usa `Switch`; operações, níveis e tipos usam `ChoiceCard`.
  - *Testes:*
    - `src/ui/common/common.test.tsx`: `ChoiceCard`, `Switch` e `Segmented` (clique, estado marcado/desabilitado, navegação de `Segmented` por rádios).
    - `src/ui/ConfigScreen.test.tsx`: nenhum checkbox `[x]`/`[ ]` nas telas de Cálculo; Tab/Espaço alternam `ChoiceCard` e `Switch`; setas/radios funcionam em `Segmented`.

- **AC-3** — Pares na Aritmética com intervalos únicos e exemplos em letras.
  - `ArithmeticFields` renderiza `.arith-pairs` (2 colunas em desktop, 1 em `<= 700px`) com dois contêineres `role="group"` (`.arith-pair`):
    1. `Adição e subtração`: `ChoiceCard` `Adição` (`A + B = C`) e `Subtração` (`C − A = B`), intervalos **A** (`Adição e subtração: A mínimo` / `A máximo`) e **B** (`Adição e subtração: B mínimo` / `B máximo`).
    2. `Multiplicação e divisão`: `ChoiceCard` `Multiplicação` (`A × B = C`) e `Divisão` (`C ÷ A = B`), intervalos **A** (`Multiplicação e divisão: A mínimo` / `A máximo`) e **B** (`Multiplicação e divisão: B mínimo` / `B máximo`).
  - Sem setinhas nativas nos campos numéricos (`appearance: textfield`, ocultando `::-webkit-inner-spin-button`). Erros de faixa aparecem dentro do quadro do respectivo par (`role="alert"`); erro `no-operation` aparece abaixo dos pares.
  - Com `Nível automático` ligado, os intervalos (Aritmética) ou os tipos (Estimativa, Somatórios) ficam visíveis e `disabled`.
  - *Testes:*
    - `src/ui/ConfigScreen.test.tsx`: verifica os dois grupos `Adição e subtração` e `Multiplicação e divisão`, rótulos `A + B = C`, `C − A = B`, `A × B = C`, `C ÷ A = B`, ausência de `"ao contrário"`, intervalos únicos por grupo, erro dentro do quadro do par correspondente e campos/tipos desabilitados quando `Nível automático` está ligado.

- **AC-4** — Textos revistos e unidades claras.
  - Hint dos pares: `"A e B são sorteados dentro dos intervalos; C é o resultado."`
  - `Nível automático`: mostra `· nível X de Y` quando ligado (`autoLevelCurrent` e `autoLevelTotal`: 5 em Aritmética, 3 em Estimativa, 2 em Somatórios) e explicação abaixo (`"Depois de cada rodada o app troca os intervalos para você acertar perto da meta."` / `"Depois de cada rodada o app ajusta os tipos para você acertar perto da meta."`; ou `"Desligado: você escolhe os intervalos."` / `"Desligado: você escolhe os tipos."`).
  - `Duração da rodada` com opções `"30 s"`, `"1 min"`, `"2 min"`, `"5 min"`, `"10 min"`.
  - `Limite` (Primos) com explicação `"Sorteia números de 2 até o limite escolhido; digite o menor fator primo."`.
  - Erro `division-by-zero`: `"Na divisão, o intervalo A não pode incluir 0."`.
  - Tendência sempre com rótulo `"Tendência (4 semanas)"` e unidade `"acertos por semana"` (nunca `"/sem"` cru).
  - *Testes:* `src/ui/ConfigScreen.test.tsx` e `src/ui/common/PerformanceBlock.test.tsx`.

- **AC-5** — Os sete treinos de Cálculo (e Revisar) usam a mesma estrutura centrada, sem rolagem horizontal em 390 px.
  - `src/ui/app.css`: `.shell-main > .screen.config` usa `max-width: 55rem; margin-inline: auto;`.
  - `factoring`, `division`, `algebra`, `estimation`, `sums` renderizam `ChoiceCard`s em grade responsiva dentro de `OptionGroup`; `primes` usa `Segmented`; `review` mantém `VimReviewCard` dentro do bloco **Configuração** com `Duração da rodada`, `StartButton` e **Desempenho** abaixo.
  - *Testes:*
    - `src/ui/ConfigScreen.test.tsx`: todos os 7 modos de Cálculo + Revisar renderizam os blocos `Configuração` e `Desempenho`, sem `[x]` e com `Duração`.
    - `tests/e2e/mobile.spec.ts` e `tests/e2e/calculation-config.spec.ts`: todos os 7 modos + Revisar têm `scrollWidth <= clientWidth` em 390×844.

- **AC-6** — Padrão de Aritmética sem configuração salva: só Adição e Multiplicação ligadas.
  - `src/gen/arithmetic.ts`: `DEFAULT_ARITHMETIC.operations` passa a `["add", "mul"]`. Sem migração de configurações já salvas.
  - *Testes:* `src/gen/arithmetic.test.ts` (verifica `DEFAULT_ARITHMETIC.operations` igual a `["add", "mul"]` e problemas gerados apenas de soma e multiplicação) e `src/ui/App.test.tsx` (sem storage salvo, só `Adição` e `Multiplicação` vêm marcadas; storage salvo com as 4 operações é preservado).

### Existing tests

Conforme a política do `.batch/plan.md` (*Existing tests*), os seguintes testes existentes são adaptados no passo `tests` porque dependem diretamente de controles, textos ou padrão alterados pelas ACs:

- `src/gen/arithmetic.test.ts`: atualizar `DEFAULT_ARITHMETIC` para `operations: ["add", "mul"]` e passar as 4 operações explicitamente no teste que cobre todas as habilidades.
- `src/ui/App.test.tsx`: atualizar seletores de `Duração` e `Limite` de `combobox` para `radiogroup`/`radio` (`30 s`, `2 min`, `100.000`), nomes dos campos de faixa (`Adição e subtração: A mínimo` etc.) e padrão `["add", "mul"]` em Aritmética.
- `src/ui/Adaptive.test.tsx`: atualizar `Meta de acerto` e `Duração` nos modos de Cálculo para `radio` (mantendo `combobox` em `Movimento` e `Treino do dia`).
- `src/ui/shell/Shell.test.tsx`: adaptar `"the mode panel shows the last 10 rounds with the best and the mean"` de `mode-spark` para os novos indicadores e gráfico SVG do `PerformanceBlock` (mantendo `"an empty history invites the first round"`).
- `src/ui/coherence.test.tsx`: incluir `"PerformanceBlock"` em `COMMON_COMPONENTS` (como feito para `"Form"` na T78) e atualizar a lista de componentes importados por `ConfigScreen.tsx` em `T78 AC-1` (`OptionGroup`, `ChoiceCard`, `Segmented`, `Switch`, `StartButton`).
- `tests/e2e/adaptive.spec.ts` e `tests/e2e/mobile.spec.ts`: adaptar `Meta de acerto` e `Duração` de `combobox` para `radio`, e os alvos de toque no `mobile.spec.ts` para `.choice-card, .seg label, .switch, input.bound, select, button`.

## Decisões do dono (2026-12-04)

- O protótipo de Aritmética é feito e aprovado já na sessão de refinamento,
  em `docs/proposals/telas/`, antes da implementação.
- Blocos empilhados numa coluna central (~880 px), igual no celular:
  **Configuração**, com o botão Começar no fim, e **Desempenho** abaixo.
- No lugar das caixas `[x]`: cartão marcável (opção inteira clicável, borda
  de destaque e ✓ quando marcada; por baixo, um checkbox). Vale para
  operações, tipos e níveis.
- Ajuste ao protótipo: o cartão precisa parecer clicável (borda e relevo de
  botão, destaque ao passar o mouse), com uma caixa em volta do ✓, visível
  também quando desmarcada.
- Protótipo aprovado com esse ajuste:
  `docs/proposals/telas/b/configuracao-calculo.html`.
- Aritmética: um quadro por par (Adição e subtração; Multiplicação e
  divisão) com os dois cartões, os intervalos uma vez só, nomeados A e B, e
  os exemplos nas letras (`A × B = C`, `C ÷ A = B`). Substitui o exemplo
  numérico do AC-3.
- Nível automático ligado: interruptor no topo com o nível atual e uma
  explicação (ajusta a dificuldade depois de cada rodada para a meta de
  acerto); o que ele regrava (intervalos em Aritmética, tipos em Estimativa
  e Somatórios) fica visível, mas desabilitado.
- Desempenho: três números com rótulo e unidade (Melhor; Média das 10;
  Tendência, em acertos por semana), um gráfico de verdade (não um
  mini-gráfico) mostrando tendência, média etc., platô escrito como frase e
  o link para a Evolução.
- A página pode rolar, mas só para ver o desempenho: a Configuração, com o
  botão Começar, cabe inteira em 1280×720; os dois quadros de Aritmética
  ficam lado a lado. No celular a configuração pode rolar.
- Gráfico: as últimas 30 rodadas da configuração atual, um ponto por rodada,
  média móvel de 10, reta de tendência das últimas 4 semanas e marca no
  melhor; passar o mouse mostra data e placar.
- Duração, Limite (Primos) e Meta de acerto: botões segmentados, com radios
  por baixo (setas do teclado), quebrando linha em 390 px.
- Intervalos: campos numéricos sem as setinhas nativas ("A de [2] a [12]"),
  com o erro mostrado dentro do quadro do par. Sem predefinições.
- Revisar herda os blocos, o centramento e os controles; os cartões de Vim
  vencidos só ficam dentro do bloco, sem redesenho.
- As recomendações ficam no bloco Desempenho.
- Padrão de Aritmética para quem não tem configuração salva: só Adição e
  Multiplicação ligadas. Escolhas já salvas não mudam (sem migração).

Fatos para o passo de spec:

- `ConfigScreen` hoje recebe só os placares (`history`); o gráfico precisa
  também das datas, então `src/ui/App.tsx` muda junto.
- `RoundHistory` (`src/ui/shell/History.tsx`) também serve as telas de
  Código: o bloco Desempenho nasce como componente em `src/ui/common/`, e
  as telas de Código só migram na T87.
- Sem histórico, o bloco mostra o convite atual (`EMPTY_HISTORY`); sem dados
  para a tendência (menos de duas rodadas com um dia entre elas, nas últimas
  4 semanas), mostra `—` com o motivo.
- Os controles novos usam os tokens de cor que já existem.

## Out of scope

- Mudar o que cada treino sorteia ou como pontua (fora o padrão do AC-6).
- Telas de Código (T87).

## Files owned

- `src/ui/ConfigScreen.tsx`, `src/ui/App.tsx`, `src/ui/common/` (`Form.tsx`,
  `Form.css`, `PerformanceBlock.tsx`, `PerformanceBlock.css`,
  `PerformanceBlock.test.tsx`, `common.test.tsx`), `src/ui/app.css`,
  `src/gen/arithmetic.ts` (só o padrão), `src/gen/arithmetic.test.ts`,
  `docs/proposals/telas/`, `docs/decisions/`, `tests/` (`src/ui/`,
  `tests/e2e/`)

## Subtasks (one commit each)

- [x] spec — `docs(T86): specify calculation config acceptance criteria`
- [x] tests — `test(T86): add failing tests and adapt selectors for calculation config`
- [x] models — `feat(T86): add calculation config control and performance models`
- [x] behaviour — `feat(T86): implement calculation config controls and performance block`
- [x] quality — `chore(T86): refactor calculation config and complete UI coverage`
- [x] docs — `docs(T86): record calculation config log and mark review`

## Log

- 2026-12-04: nota criada a pedido do dono.
- 2026-12-05 — spec: AC-1 a AC-6 detalhadas a partir do protótipo
  `configuracao-calculo.html`, com os novos componentes compartilhados em
  `src/ui/common/`, testes unitários/de componente/E2E e lista de testes
  existentes a adaptar. Registrado `ADR-T86-1`. UNATTENDED CHOICE: os
  quadros de pares da Aritmética usam `div[role="group"]` com a mesma
  aparência do protótipo para preservar a regra da T19 contra `<fieldset>`
  fora de referências, e o gráfico usa `viewBox="0 0 800 280"` fixo para
  renderizar de forma determinística tanto no navegador quanto no jsdom.
- 2026-12-05 — TEST REPAIR: `src/ui/common/PerformanceBlock.test.tsx`, o fixture de `recommendations` usava campos inexistentes (`kind: "practice"`, `label`, `reason`, `mode`) em vez do tipo `Recommendation` de `src/stats/recommend.ts` (`kind`, `drillId`, `kc`, `message`), impedindo o typecheck; AC-1 especifica `<Recommendations items={recommendations} />`.
- 2026-12-05 — TEST REPAIR: `src/ui/ConfigScreen.test.tsx` e `src/ui/common/PerformanceBlock.test.tsx`, `new Date(...)` violava `tests/purity.test.ts` (AGENTS.md *Pureza verificada*); trocado por `Date.UTC(...)` e `Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(...)`.
- 2026-12-05 — TEST REPAIR: `src/ui/progress/ProgressScreen.test.tsx`, `"App navigates to Evolução from every drill history link"` buscava botão `"Evolução"` em Aritmética, mas T86 AC-1 define `"Ver Evolução →"` no `PerformanceBlock`.
- 2026-12-05: implementados `ChoiceCard`, `Switch` e `Segmented` (`src/ui/common/Form.tsx` / `Form.css`), `PerformanceBlock` (`src/ui/common/PerformanceBlock.tsx` / `PerformanceBlock.css`) com gráfico SVG das últimas 30 rodadas, tendência de 4 semanas, platô, recomendações e tooltip, pares agrupados e intervalos únicos na Aritmética, estrutura centrada em **Configuração** e **Desempenho** nos 7 treinos de Cálculo (e Revisar), além do padrão `["add", "mul"]` em `DEFAULT_ARITHMETIC.operations`; `ConfigScreen.tsx` e `PerformanceBlock.tsx` refatorados e cobertos. `typecheck`, `lint`, `format:check`, `build`, `npm run coverage` (300 arquivos, 5834 testes) e `npm run test:e2e` (101 testes) verdes.
- Manual checks: compare with the prototype (`docs/proposals/telas/b/configuracao-calculo.html`); chart hover.
