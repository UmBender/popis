---
id: T96
title: Maratona - redesenho das páginas
status: review
wave: 0
branch: task/T96-contest-prep-pages
depends_on: [T85, T90, T91, T94]
adrs: [ADR-T96-1]
tags: [task]
---

# T96 Maratona - redesenho das páginas

## Goal

As cinco páginas do grupo Maratona (Ler o erro, Caça ao WA, STL, Placar e Guia)
seguem o padrão visual e de fluxo da T87 e da T90, com protótipo aprovado em
`docs/proposals/telas/b/configuracao-maratona.html`.

## Pedido do dono (2026-12-04)

- Tasks para discutir o redesenho das páginas de Maratona, que nenhuma task
  aberta cobre.

## Ponto de partida

| Página | O que as tasks anteriores já mudam |
|--------|------------------------------------|
| Ler o erro | rodada e resultado centrados (T85); cartões nos grupos de erro (T91) |
| Caça ao WA | rodada e resultado centrados (T85); cartões nas classes de bug (T91) |
| STL | rodada e resultado centrados (T85); opção Todos (T94) |
| Placar | rodada e resultado centrados (T85); interruptor em "CE conta penalidade" (T91) |
| Guia | quadradinho com ✓ nos itens (T91) |

## Spec

- **AC-1**: Ler o erro, Caça ao WA, STL e Placar adotam o fluxo de duas páginas
  da T87/T90:
  - Página 1 (`phase === "config"`, `.screen.config` em `55rem`): `<GroupTabs>`,
    frase introdutória, `<Card title="Configuração">` com opções e
    `<StartButton />`, bloco recolhido `<Reference>` e `<PerformanceBlock>`.
  - Página 2 (`phase === "round"`): aberta por **Começar** ou `Enter` na página
    1; oculta `<GroupTabs>`, a árvore lateral (`onRunning(true)`), Configuração,
    consulta e Desempenho; mostra a rodada com dica antes da primeira ação e, ao
    terminar, `<Result>` com **Jogar de novo** (`Enter`) e **Configurar**; `Esc`
    ou **Configurar** descarta a rodada inacabada e volta à página 1.
  - Testes: `src/ui/maratona/pages.test.tsx` (`it.each` nos 4 treinos: `opens on the config page…`, `Começar and Enter start the round…`, `Esc and Configurar discard…`, `results offer Jogar de novo and Configurar…`); `src/ui/CompileScreen.test.tsx`, `WaScreen.test.tsx`, `StlScreen.test.tsx`, `IcpcScreen.test.tsx` (rodada só depois de **Começar**).
- **AC-2**: `<h1>Maratona</h1>` + `<GroupTabs>` une as cinco páginas
  (`Ler o erro | Caça ao WA | STL | Placar | Guia`) na página de configuração
  dos quatro treinos e no Guia; a barra some na rodada e na impressão do Guia.
  - Testes: `src/ui/maratona/pages.test.tsx` (`tabs unite the five Maratona pages…`, `tabs disappear during the round…`); `src/ui/GuideScreen.test.tsx` (`guide shows Maratona tabs…`); `src/ui/App.test.tsx` (`Maratona tabs switch between the five pages…`).
- **AC-3**: Em **Ler o erro**, a Configuração tem `Segmented` **Duração**
  (`60 s | 90 s | 120 s` / `1 min | 1 min 30 | 2 min`) e a seção recolhida
  **Grupos de erro** (`"N de 6 marcados"`) com `ChoiceCard`s (último grupo
  marcado desabilitado, sem níveis); consulta recolhida **Como ler as saídas** e
  `PerformanceBlock` em `acertos`.
  - Testes: `src/ui/CompileScreen.test.tsx` (`config page has Duração segmented and collapsed Grupos de erro…`, `group cards keep the last checked disabled…`).
- **AC-4**: Em **Caça ao WA**, a Configuração mostra as 8 classes de bug em
  `ChoiceCard`s abertas diretamente no cartão, com a contagem no rótulo
  (`"N de 8 marcados"`, última classe marcada desabilitada, sem níveis);
  consulta recolhida **Checklist antes de submeter**.
  - Testes: `src/ui/WaScreen.test.tsx` (`config card shows the 8 bug classes open with N de 8 marcados…`, `class cards keep the last checked disabled…`).
- **AC-5**: O `PerformanceBlock` de **Caça ao WA** mede o tempo da rodada em
  segundos (`unit="s"`, `lowerIsBetter={true}`) apenas nas rodadas completas
  (`5/5`); rodadas incompletas aparecem numa frase à parte (`perf-note`), no
  mesmo padrão do Regex na T90.
  - Testes: `src/ui/WaScreen.test.tsx` (`performance block measures complete 5/5 rounds in seconds and notes incomplete rounds…`).
- **AC-6**: Em **STL**, a Configuração tem `Segmented` **Duração** e o seletor
  de nível no estilo `VimLevelPicker` (`1 · Vetor e ordenação` …
  `4 · Bits, sinal e tipos` + **Todos** da T94) com tooltip no hover e no foco
  mostrando os assuntos do nível (e os 19 assuntos por igual em **Todos**), sem
  nível automático; consulta recolhida **Armadilhas comuns** e
  `PerformanceBlock` em `acertos`.
  - Testes: `src/ui/StlScreen.test.tsx` (`level picker offers 1..4 and Todos with tooltips…`, `Todos persists level all and isolates its summary…`, `no auto-level switch…`).
- **AC-7**: Em **Placar**, a Configuração tem `Segmented` **Duração**,
  `Segmented` **Tipo** (`Todos | Penalidade | Nova posição | Ultrapassar |
  Escolher problema`) e `Switch` **CE conta penalidade**; consulta recolhida
  **Regras do placar ICPC / SBC** e `PerformanceBlock` em `acertos`.
  - Testes: `src/ui/IcpcScreen.test.tsx` (`config page has Duração, Tipo segmented and CE switch…`).
- **AC-8**: **Guia** permanece em 1 página, centrado em `.screen.config`
  (`55rem`), com `<GroupTabs>`, frase introdutória, barra de ações
  (`N/M marcados`, **Nova prova**, **Imprimir**) e cada seção dentro de um
  `<Card>`, mantendo os quadradinhos com ✓ da T91; `@media print` oculta
  `<GroupTabs>` e a barra de ações e remove bordas/espaços dos cartões para
  continuar cabendo em 1 página A4.
  - Testes: `src/ui/GuideScreen.test.tsx` (`guide sections are cards and the action bar keeps N/M marcados…`); `tests/maratona-print.test.ts` (`print CSS hides tabs and action bar and flattens cards…`).
- **AC-9**: Nenhum `<select>` ou caixa `[x]` nas páginas de Maratona; sem
  rolagem horizontal em 390 px.
  - Testes: `src/ui/maratona/pages.test.tsx` (`no select or [x] on any Maratona page…`); E2E em `tests/e2e/maratona.spec.ts` (390 px sem rolagem horizontal; passo de qualidade).

## Decisões do dono (2026-12-06)

- Os 4 treinos (Ler o erro, Caça ao WA, STL e Placar) viram 2 páginas no padrão
  T87/T90; o Guia segue em 1 página com o visual novo.
- `<h1>Maratona</h1>` + `GroupTabs` com as 5 abas
  (`Ler o erro | Caça ao WA | STL | Placar | Guia`), sumindo na rodada e na
  impressão do Guia.
- Ler o erro (6 grupos) e Caça ao WA (8 classes) mantêm cartões marcáveis, sem
  níveis.
- Ler o erro usa seção recolhida (`"N de 6 marcados"`); Caça ao WA mostra as 8
  classes abertas direto no cartão Configuração (única opção) com a contagem no
  rótulo.
- Caça ao WA acompanha tempo em segundos só das rodadas `5/5` (`lowerIsBetter`)
  com incompletas em `perf-note`, igual ao Regex na T90.
- STL usa seletor estilo `VimLevelPicker` (`1..4` + `Todos`) com tooltip dos
  assuntos no hover/foco, sem nível automático (níveis temáticos).
- Placar usa `Segmented` de escolha única para Tipo (mantendo modelo e
  histórico atuais), `Segmented` para Duração e `Switch` para "CE conta
  penalidade".
- Guia centrado em `.screen.config` (`55rem`) com `<Card>` por seção e
  `@media print` preservando 1 página A4.
- Protótipo HTML em `docs/proposals/telas/b/configuracao-maratona.html`
  aprovado pelo dono.
- Uma task só (`T96`), mantendo `depends_on: [T85, T90, T91, T94]`.

## Out of scope

- Contests (T89) e Referência (T97).
- Níveis em Ler o erro e Caça ao WA, ou nível automático no STL.

## Files owned

- `src/ui/CompileScreen.tsx`, `src/ui/WaScreen.tsx`, `src/ui/StlScreen.tsx`,
  `src/ui/IcpcScreen.tsx`, `src/ui/GuideScreen.tsx`, `src/ui/App.tsx`,
  `src/ui/common/`, `src/ui/maratona/`, `src/ui/app.css`, `tests/`

## Subtasks (one commit each)

- [x] spec — `docs(T96): specify Maratona two-page redesign`
- [x] tests — `test(T96): add Maratona two-page, tabs, level picker and print tests`
- [x] models — `feat(T96): add Maratona tab models and screen props`
- [x] behaviour — `feat(T96): turn the Maratona pages into two-page flows`
- [x] quality — `chore(T96): pass lint, coverage and update E2E specs`
- [x] docs — `docs(T96): record Maratona two-page redesign log`

## Log

- 2026-12-04: nota criada a pedido do dono; falta refinar.
- 2026-12-06: refinada com o dono (`/grill-me`); decisões e rascunho de spec
  registrados e protótipo criado em
  `docs/proposals/telas/b/configuracao-maratona.html`.
- 2026-12-06: protótipo aprovado pelo dono; pronta para virar `ready` assim que
  T91 e T94 estiverem `done`.
- 2026-12-08: spec: ACs com testes nomeados e `ADR-T96-1` (abas
  compartilhadas em `src/ui/maratona/tabs.ts`, armazenamento sem mudança de
  versão, WA completo = `correct === count`). Os specs E2E antigos
  (`compile`, `wa`, `stl`, `icpc`, `guide`) e o novo `maratona.spec.ts`
  precisam de navegador e entram no passo de qualidade.
- 2026-12-08 — TEST REPAIR: `CompileScreen.test.tsx` "group cards keep the last checked disabled…" esperava `summary.textContent` igual a `"Grupos de erro"`, mas o AC-3 e o outro teste exigem `"N de 6 marcados"` no mesmo resumo; trocado `toBe` por `toContain` (mesmo número de asserções).
- 2026-12-08 — TEST REPAIR: `WaScreen.test.tsx` "performance block measures complete 5/5 rounds…" esperava `"Média das últimas 231s"`; o `PerformanceBlock` rotula sempre `Média das últimas 10` (como o Regex, `1031s`), então o `2` era erro de digitação (AC-5 manda o mesmo padrão do Regex na T90).
- 2026-12-08 — TEST REPAIR: `StlScreen.test.tsx` "opens from the Maratona folder in App…" usava `input()` logo depois de Esc nos resultados, mas o AC-1 manda Esc voltar à página 1 (sem campo de texto); adicionado `start()` antes de seguir (mesmo número de asserções).
- 2026-12-08 — TEST REPAIR: `tests/maratona-print.test.ts` escolhia o bloco com `.guide-bar` via `split("@media print").find(...)`, que devolve o trecho de CSS de tela anterior ao bloco de impressão (a regra de tela `.guide-bar` vem antes); agora usa o último `@media print` e checa que ele cita `.guide-bar` (mesmo número de asserções, AC-8).
- 2026-12-08 — Testes antigos ajustados ao fluxo de duas páginas (fora da lista de ACs): `Highlight.test.tsx` (STL abre a rodada com **Começar**), `coherence.test.tsx` (as cinco páginas têm h1 "Maratona" + aba ativa), `Shell.test.tsx` (ordem dos painéis das quatro páginas de configuração = `title, options, reference, history`; o teste de tokens aceita `box-shadow: none`, exigido pelo AC-8). Nenhuma asserção removida.
- 2026-12-08 — Aviso: os commits `test(T96): repair …` de WA, STL e impressão levaram junto, por engano (`git add -A`), as edições de `CompileScreen`, `WaScreen`, `StlScreen`, `IcpcScreen`, `GuideScreen`, `App` e `maratona/format.ts`; o histórico não pode ser reescrito.
- 2026-12-08 — Comportamento: `CompileScreen`, `WaScreen`, `StlScreen` e `IcpcScreen` ganharam `phase` (`config` | `round`) com `useTwoPageKeys`, `<GroupTabs title="Maratona">`, cartão **Configuração**, consulta recolhida e `PerformanceBlock`; `GuideScreen` virou `.screen.config.guide` com um `<Card>` por seção; `App` liga `onSelectTab={selectGroupTab}`; `maratona/format.ts` (`formatMinutes`) rotula as durações `1 min | 1 min 30 | 2 min`; `app.css` oculta abas e barra e achata os cartões na impressão. Os rótulos longos do Tipo do Placar (`Nova posição`, `Escolher problema`) ficam num mapa local; `ICPC_KIND_LABELS` segue nas tabelas de resultado.
- 2026-12-08 — Qualidade: `npm run check` verde (6165 testes); cobertura de `src/ui` em 100% de linhas nos arquivos tocados (removido o ramo `exit` do tratador de teclas, que a Esc da página 2 já cobre). E2E rodados no navegador: `maratona`, `compile`, `wa`, `stl`, `icpc`, `guide`, `menu`, `coherence`, `remaining-checkboxes`, `centered-screens`, `regression-T49-independent-scroll` (a impressão do Guia segue em 1 página A4). A suíte E2E completa fica para a integração na `main`.
- 2026-12-08 — Manual checks (dono): ver no navegador o cartão Configuração e o seletor de nível do STL (tooltip no hover) em 390 px e em desktop; conferir o visual dos cartões do Guia na tela e na pré-visualização de impressão.
