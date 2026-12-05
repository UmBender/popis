---
id: ADR-T87-1
title: Fluxo de duas páginas e barra de grupo na configuração
status: accepted
kind: decision
date: 2026-12-05
task: T87
builds_on: [ADR-T19-1, ADR-T74-1, ADR-T76-1, ADR-T86-1]
amends: [ADR-T19-1]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr, ui]
---

# ADR-T87-1 Fluxo de duas páginas e barra de grupo na configuração

## Context

Nas telas de Cálculo (T86), a configuração e o desempenho ficam numa página
centrada (**Configuração** e **Desempenho**), e a rodada acontece numa segunda
página dedicada ao exercício. Já as telas de Digitação (`TypingScreen`,
`TextTypingScreen` e `WeakTypingScreen`) ainda misturavam opções em caixas
`[x]`/`[ ]`, seletores `<select>`, área de digitação e histórico compacto
(`RoundHistory`) na mesma página. Além disso, as três telas pertencem ao mesmo
grupo **Digitação**, e o dono decidiu agrupá-las sob um cabeçalho único com
barra de abas na página de configuração, seguindo o protótipo
`docs/proposals/telas/b/configuracao-digitacao.html` (T87), padrão que a T90
reaproveitará para Vim, GDB, Shell e Regex.

## Decision

- **Fluxo de duas páginas (`phase: "config" | "round"`) nos treinos fora de
  Cálculo:**
  - **Página 1 (`config`):** renderiza em `<form className="screen config ...">`
    (centrada em `max-width: 55rem`):
    1. Cabeçalho do grupo (`GroupTabs`, `data-panel="title"`), quando o treino
       pertence a um grupo com abas;
    2. Frase introdutória (`.lead`);
    3. `<Card title="Configuração" className="config-card">` com as opções em
       `div[data-panel="options"]` usando `OptionGroup` (`role="group"`, nunca
       `<fieldset>` fora de `[data-panel="reference"]`, preservando T19 AC-6),
       `ChoiceCard`, `Segmented` e `Switch`, encerrado por `<StartButton />`
       (`Começar Enter`);
    4. Abaixo, `<PerformanceBlock>` (`unit="WPM"`, `data-panel="history"`) ou o
       bloco próprio do treino (`Seus pontos fracos` em `Card.perf-card`).
  - **Página 2 (`round`):** aberta ao clicar em **Começar** ou pressionar
    `Enter` na página 1 (inclusive via `Shell.onStart` para
    `.screen.config button.start[type="submit"]:not(:disabled)` e por listener de
    janela quando o componente roda isolado). Oculta o cabeçalho de grupo, a
    barra de abas, a árvore do `Shell` (`onRunning(true)`) e os blocos de
    configuração/desempenho, exibindo apenas a área centrada da rodada
    (`RoundBar`, área de digitação e a dica `"O tempo começa na primeira tecla"`
    enquanto não digitou). O cronômetro continua iniciando na primeira tecla;
    ao terminar, `<Result>` aparece na própria página 2 com `Jogar de novo`
    (`Enter`) e `Configurar` (`Esc`). Pressionar `Esc` em qualquer momento da
    página 2 (antes da primeira tecla, durante a rodada ou no resultado)
    descarta a rodada não concluída e volta à página 1 (`config`).
- **Componente compartilhado `GroupTabs` (`src/ui/common/GroupTabs.tsx` e
  `src/ui/common/GroupTabs.css`):**
  - Renderiza o título do grupo em `<h1>` e `<nav className="group-tabs"
    aria-label={title}>` com botões `<button type="button" aria-pressed={...}>`
    unidos numa barra única.
  - Troca de tela com um clique, `Enter`/`Espaço` e setas
    (`ArrowLeft`/`ArrowRight`/`Home`/`End`), preservando o foco na aba ativa ao
    alternar entre telas no `App`.
  - Emenda o critério de título único do `ADR-T19-1`: em grupos com `GroupTabs`,
    o `<h1>` exibe o nome do grupo (`"Digitação"`) enquanto a aba ativa com
    `aria-pressed="true"` identifica a tela (`Texto`, `Código`, `Pontos fracos`).
- **Extensão de `PerformanceBlock` com `unit`:**
  - `PerformanceBlockProps` recebe `unit?: string` (padrão `"acertos"`). Texto e
    Código passam `unit="WPM"`, refletido nas três métricas, na tendência (`"WPM
    por semana"`), no `aria-label` do SVG e no tooltip (`DD/MM · N WPM`).
- **Controles e visibilidade em Digitação:**
  - Em **Texto**, selecionar `Tipo = "Frase"` oculta as opções exclusivas de
    palavras (`Vocabulário`, `Pontuação`, `Números` e o quadro `Duração`),
    mantendo `Tipo`, `Idioma`, `Acentos opcionais` e `Ritmo`.
  - Em **Código**, a opção de repetição usa `ChoiceCard` com rótulo `"Rajada"`
    e exemplo `"mesmo trecho 5×"`. Nos três treinos, `Ritmo-alvo` usa `Switch` e
    `Meta` usa `Segmented` (`70%` a `95%`).
  - Em **Pontos fracos**, o bloco **Seus pontos fracos** exibe a fila
    (`weak-queue`) com tempos típicos e os já formados (`weak-graduated`) sem
    adicionar nova persistência.

## Alternatives considered

- **Manter a página única e só trocar os controles** — contraria o pedido do
  dono e mistura configuração, histórico e área de digitação.
- **Subir a `GroupTabs` para `App.tsx` fora das telas** — impediria testes
  isolados das telas de Digitação de renderizar o cabeçalho e a barra do grupo;
  mantê-la como componente em `src/ui/common/` atende tanto `App` quanto testes
  diretos e permite reuso na T90.
- **Usar `role="tablist"`/`role="tab"` com painel único** — cada aba troca de
  tela inteira no menu do app (e no rádio do `Shell`); botões com `aria-pressed`
  dentro de `<nav>` seguem o protótipo aprovado e evitam conflito com
  `tabpanel`.

## Consequences

- `TypingScreen`, `TextTypingScreen` e `WeakTypingScreen` adotam a mesma
  estrutura centrada da T86 na página 1 e de rodada isolada na página 2.
- `GroupTabs.css` entra na lista `COMMON_COMPONENTS` verificada por
  `src/ui/coherence.test.tsx`.
- A T90 pode reutilizar o padrão `phase: "config" | "round"` e `GroupTabs` sem
  reabrir esta decisão.
- Testes existentes que assumiam área de digitação visível ao abrir o item,
  `<h1>` igual ao nome do subitem, `Rajada (5×)`, `Meta no ritmo` (`combobox`) ou
  `RoundHistory` em Digitação são atualizados na T87.

## Rollback plan

Reverter os commits da T87 restaura `TypingScreen`, `TextTypingScreen`,
`WeakTypingScreen`, `PerformanceBlock`, `App.tsx` e `app.css`, remove
`GroupTabs.tsx`/`GroupTabs.css` e um ADR de rollback marca este como `reverted`.
