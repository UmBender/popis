---
id: ADR-T96-1
title: Maratona em duas páginas com abas compartilhadas e Desempenho
status: accepted
kind: decision
date: 2026-12-08
task: T96
builds_on: [ADR-T87-1, ADR-T90-1, ADR-T91-1, ADR-T94-1, ADR-T95-1]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr, ui, maratona]
---

# ADR-T96-1 Maratona em duas páginas com abas compartilhadas e Desempenho

## Context

Ler o erro, Caça ao WA, STL e Placar ainda eram telas de uma página, com
`<select>`, lista recolhida de opções e `RoundHistory`. O Guia tinha
`PanelTitle` próprio. O dono aprovou o protótipo
`docs/proposals/telas/b/configuracao-maratona.html` e as decisões de
2026-12-06 (ver a nota da task T96).

## Decision

- **Abas compartilhadas** em `src/ui/maratona/tabs.ts`: `MARATONA_TABS`
  (`GroupTab<MaratonaTabId>[]`, com `MaratonaTabId` igual aos ids de item do
  menu: `compile-read | wa-hunt | stl | icpc | guide`) e rótulos
  `Ler o erro | Caça ao WA | STL | Placar | Guia`. As cinco telas recebem
  `onSelectTab?` e `autoFocusTab?`; o `App` liga os dois a `selectGroupTab`,
  como no Regex e no Shell.
- **Duas páginas** nos quatro treinos, com `useTwoPageKeys` e `useRunning`
  só na página da rodada. O `phase` é estado local de cada tela; **Começar**
  é um `<form>` com `StartButton`. Sair da rodada (Esc ou **Configurar**) refaz
  a rodada com a mesma seed quando ela não terminou e sorteia uma seed nova
  quando terminou (igual ao Regex, ADR-T90-1).
- **Armazenamento sem mudança de versão.** `popis.compile`, `popis.wa`,
  `popis.stl` e `popis.icpc` mantêm o formato. Só o **Caça ao WA** muda a
  *leitura*: o resultado já guarda `elapsedMs`, `count` e `correct`; uma
  rodada é completa quando `correct === count`.
- **`PerformanceBlock` no lugar de `RoundHistory`** nas quatro telas, mantendo
  os `testId` `compile-summary`, `wa-summary`, `stl-summary` e `icpc-summary`.
  Os filtros de histórico de hoje continuam (duração; duração + nível no STL;
  duração, tipo e CE no Placar). O WA não filtra por classe, porque o
  resultado não guarda as classes (`UNATTENDED CHOICE`: manter assim em vez de
  migrar o armazenamento).
- **STL**: `LevelPicker` compartilhado com os níveis `1..4` + **Todos** e
  tooltip (`STL_LEVEL_MODELS`; em **Todos**, os 19 modelos por igual); sem
  nível automático.
- **Placar**: `Tipo` vira `Segmented` de escolha única (`all` + 4 tipos).
- **Guia** continua em uma página: `GroupTabs` no lugar do `PanelTitle`,
  `Card` por seção e CSS de impressão que esconde abas e barra de ações.

## Consequences

- Os testes de tela antigos passam a clicar em **Começar** antes da rodada.
- O título `h1` das cinco páginas é **Maratona**; a aba ativa dá o nome da
  tela.
- Nenhum token de cor novo: só `var(--token)` existentes.
