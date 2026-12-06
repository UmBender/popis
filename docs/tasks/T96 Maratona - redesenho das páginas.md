---
id: T96
title: Maratona - redesenho das páginas
status: todo
wave: 0
branch: task/T96-contest-prep-pages
depends_on: [T85, T90, T91, T94]
adrs: []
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

## Spec (rascunho; o passo de spec nomeia os testes)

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
- **AC-2**: `<h1>Maratona</h1>` + `<GroupTabs>` une as cinco páginas
  (`Ler o erro | Caça ao WA | STL | Placar | Guia`) na página de configuração
  dos quatro treinos e no Guia; a barra some na rodada e na impressão do Guia.
- **AC-3**: Em **Ler o erro**, a Configuração tem `Segmented` **Duração**
  (`60 s | 90 s | 120 s` / `1 min | 1 min 30 | 2 min`) e a seção recolhida
  **Grupos de erro** (`"N de 6 marcados"`) com `ChoiceCard`s (último grupo
  marcado desabilitado, sem níveis); consulta recolhida **Como ler as saídas** e
  `PerformanceBlock` em `acertos`.
- **AC-4**: Em **Caça ao WA**, a Configuração mostra as 8 classes de bug em
  `ChoiceCard`s abertas diretamente no cartão, com a contagem no rótulo
  (`"N de 8 marcados"`, última classe marcada desabilitada, sem níveis);
  consulta recolhida **Checklist antes de submeter**.
- **AC-5**: O `PerformanceBlock` de **Caça ao WA** mede o tempo da rodada em
  segundos (`unit="s"`, `lowerIsBetter={true}`) apenas nas rodadas completas
  (`5/5`); rodadas incompletas aparecem numa frase à parte (`perf-note`), no
  mesmo padrão do Regex na T90.
- **AC-6**: Em **STL**, a Configuração tem `Segmented` **Duração** e o seletor
  de nível no estilo `VimLevelPicker` (`1 · Vetor e ordenação` …
  `4 · Bits, sinal e tipos` + **Todos** da T94) com tooltip no hover e no foco
  mostrando os assuntos do nível (e os 19 assuntos por igual em **Todos**), sem
  nível automático; consulta recolhida **Armadilhas comuns** e
  `PerformanceBlock` em `acertos`.
- **AC-7**: Em **Placar**, a Configuração tem `Segmented` **Duração**,
  `Segmented` **Tipo** (`Todos | Penalidade | Nova posição | Ultrapassar |
  Escolher problema`) e `Switch` **CE conta penalidade**; consulta recolhida
  **Regras do placar ICPC / SBC** e `PerformanceBlock` em `acertos`.
- **AC-8**: **Guia** permanece em 1 página, centrado em `.screen.config`
  (`55rem`), com `<GroupTabs>`, frase introdutória, barra de ações
  (`N/M marcados`, **Nova prova**, **Imprimir**) e cada seção dentro de um
  `<Card>`, mantendo os quadradinhos com ✓ da T91; `@media print` oculta
  `<GroupTabs>` e a barra de ações e remove bordas/espaços dos cartões para
  continuar cabendo em 1 página A4.
- **AC-9**: Nenhum `<select>` ou caixa `[x]` nas páginas de Maratona; sem
  rolagem horizontal em 390 px.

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

- [ ] spec — `docs(T96): …`
- [ ] tests — `test(T96): …`
- [ ] models — `feat(T96): …`
- [ ] behaviour — `feat(T96): …`
- [ ] quality — `chore(T96): …`
- [ ] docs — `docs(T96): …`

## Log

- 2026-12-04: nota criada a pedido do dono; falta refinar.
- 2026-12-06: refinada com o dono (`/grill-me`); decisões e rascunho de spec
  registrados e protótipo criado em
  `docs/proposals/telas/b/configuracao-maratona.html`.
- 2026-12-06: protótipo aprovado pelo dono; pronta para virar `ready` assim que
  T91 e T94 estiverem `done`.
