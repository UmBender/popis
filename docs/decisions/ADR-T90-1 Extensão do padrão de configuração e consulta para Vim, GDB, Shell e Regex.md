---
id: ADR-T90-1
title: Extensão do padrão de configuração e consulta para Vim, GDB, Shell e Regex
status: proposed
kind: decision
date: 2026-12-05
task: T90
builds_on: [ADR-T19-1, ADR-T20-1, ADR-T74-1, ADR-T86-1, ADR-T87-1, ADR-T92-1]
amends: [ADR-T19-1, ADR-T20-1]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr, ui]
---

# ADR-T90-1 Extensão do padrão de configuração e consulta para Vim, GDB, Shell e Regex

## Context

Na T87 (`ADR-T87-1`), o padrão de duas páginas (`phase: "config" | "round"`) e o cabeçalho com abas de grupo (`GroupTabs`) foram adotados em Digitação. Os treinos do restante do grupo Código — Vim (Movimento e Edição), GDB (Comandos e Saída), Shell (Comandos) e Regex (Prática) — e suas telas **Aprender** ainda empilhavam opções em `<select>`, listas de caixas `[x]`, área da rodada, histórico compacto (`RoundHistory`) e listas de consulta com links soltos `"aprender"` na mesma página. Além disso, o Desempenho de Regex precisa medir o tempo em segundos das rodadas completas (5/5), onde menor é melhor, e deixar rodadas incompletas à parte.

## Decision

- **Fluxo de duas páginas e `GroupTabs` nos quatro subgrupos (`Vim`, `GDB`, `Shell`, `Regex`):**
  - Todos os seis treinos cronometrados/práticos adotam `phase: "config" | "round"` como na T87. Na página 1 (`config`), usam `<form className="screen config ...">` com `<GroupTabs>`, frase introdutória, `<Card title="Configuração" className="config-card">` (controles + `<StartButton />`), bloco recolhido de consulta (`data-panel="reference"`), e `<PerformanceBlock>` (`data-panel="history"`).
  - As barras `GroupTabs` incluem **Aprender** junto com os treinos do subgrupo (`Vim`: `Aprender | Movimento | Edição`; `GDB`: `Aprender | Comandos | Saída`; `Shell`: `Aprender | Comandos`; `Regex`: `Aprender | Prática`).
  - Em **Aprender**, a lista de unidades renderiza centrada em `.screen.config` com `GroupTabs` no topo, cartões de unidade (`.unit-card`) e botões clicáveis (`.lesson-card`). Ao abrir uma lição (`activeLesson !== undefined`), `GroupTabs` e a lista de unidades ficam ocultos e o `LessonView` permanece inalterado, mantendo `Esc` e `:q` conforme cada treino.
  - Em **Vim** (Movimento e Edição), durante uma rodada ativa (`phase === "round"` e `!finished`), `Esc` permanece como tecla do Vim e `:q` + `Enter` retorna à página 1 (`config`); na tela de resultado (`finished === true`), `Esc` ou o botão `Configurar` retorna à página 1.
- **Tipos recolhidos com contagem e `ChoiceCard` (GDB, Shell, Regex):**
  - Os tipos passam a usar `OptionGroup` e `ChoiceCard` dentro de um `<details className="kinds-details">` recolhido por padrão dentro da Configuração, cujo `<summary>` exibe a contagem (`"N de M marcados"`). O último tipo marcado permanece desabilitado.
- **Seletor de nível compartilhado no Vim (`src/vim/levels.ts`, `src/ui/vim/LevelPicker.tsx`):**
  - `src/vim/levels.ts` exporta `LEVEL_NAMES` (`1 · Setas` a `7 · Busca`) mantendo `LEVEL_LABELS` intacto.
  - `VimLevelPicker` unifica o `role="radiogroup"` de níveis entre Movimento (`1..7`) e Edição (`1..7` + `Todos`), com tooltip no hover e foco (`role="tooltip"`, `data-testid="vim-level-tip"`) listando os comandos acrescentados em Movimento ou o resumo do nível em Edição. `"Nível automático"` usa `Switch` e `Meta de acerto` usa `Segmented`.
- **Lista de consulta compartilhada (`src/ui/shell/CommandList.tsx`):**
  - Todas as listas de consulta (`Comandos deste nível`, `Comandos`, `Formatos`, `Referência rápida`, além de `Já valem` em Movimento) ficam recolhidas dentro de `<Reference className="card reference-card">` entre **Configuração** e **Desempenho**.
  - Cada item com lição e `onLearn` renderiza como `<button type="button" className="cmd">` em grade de 2 colunas (1 coluna abaixo de 700 px) com tecla desenhada em `<kbd>`, explicação e `lição →`; itens sem lição renderizam sem relevo e sem `lição →`.
- **Extensão de `PerformanceBlock` (`src/ui/common/PerformanceBlock.tsx`):**
  - Adiciona `lowerIsBetter?: boolean` (padrão `false`; quando `true`, `Melhor` e a marca `★` escolhem `Math.min`), `note?: string` (exibido mesmo quando `rounds.length === 0`, usado para rodadas incompletas do Regex e rodadas com prévia no Vim) e `onLearn?: (lessonId: string) => void` (repassado a `Recommendations`). Quando `unit === "s"`, o `aria-label` do gráfico SVG usa `"Segundos nas últimas 30 rodadas"`.
  - No Regex (`PracticeDrill`), apenas rodadas `5/5` (`r.correct === REGEX_ROUND_LENGTH`) alimentam `PerformanceBlock` com `score = r.timeMs / 1000`, `unit="s"` e `lowerIsBetter={true}`; rodadas com `r.correct < REGEX_ROUND_LENGTH` aparecem na frase à parte via `note`.

## Alternatives considered

- **Manter `RoundHistory` em Vim, GDB, Shell e Regex** — contraria o pedido de uniformidade com Cálculo e Digitação e impediria o gráfico de 30 rodadas e a métrica em segundos no Regex.
- **Criar um wrapper de abas fora das telas em `App.tsx`** — impediria testes isolados das telas de renderizar `GroupTabs`, repetindo a conclusão do `ADR-T87-1`.
- **Mostrar as explicações do nível do Vim em texto fixo abaixo dos botões** — funciona em dispositivos de toque, mas perde o detalhamento rápido no hover/foco do protótipo; o tooltip no hover/foco combinado com `"Comandos deste nível"` atende os dois casos.

## Consequences

- Todas as telas de treino de Cálculo e Código passam a seguir o mesmo padrão visual e estrutural de duas páginas.
- Testes unitários e E2E que esperavam controles `<select>`, checkboxes `[x]` de tipos, links `"aprender"`, histórico `RoundHistory` ou lista de unidades visível durante a lição são atualizados na T90.
- Os checkboxes restantes fora do grupo Código (Maratona, Diário) e as linhas do exercício `ler` no Regex ficam para a T91, junto com a remoção de CSS legado.

## Rollback plan

Reverter os commits da T90 restaura os componentes de tela anteriores, `PerformanceBlock`, `Reference`, `levels.ts`, `App.tsx` e `app.css`, remove `CommandList.tsx` e `LevelPicker.tsx`, e um ADR `kind: rollback` marca este como `reverted`.
