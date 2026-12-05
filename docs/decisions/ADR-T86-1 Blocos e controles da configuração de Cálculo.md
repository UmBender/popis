---
id: ADR-T86-1
title: Blocos e controles da configuração de Cálculo
status: accepted
kind: decision
date: 2026-12-05
task: T86
builds_on: [ADR-0001, ADR-T19-1, ADR-T74-1]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr, ui]
---

# ADR-T86-1 Blocos e controles da configuração de Cálculo

## Context

As telas de configuração dos treinos de Cálculo usavam caixas `[x]`/`[ ]`,
seletores `<select>` da largura toda e uma linha compacta de histórico
(`RoundHistory`) misturada com as opções. A T78 padronizou `Field`,
`OptionGroup` e `StartButton` em `src/ui/common/Form.tsx`, mas manteve o
desenho antigo dos controles e deixou `RoundHistory` em
`src/ui/shell/History.tsx` compartilhado com as telas de Código.

Na T86, o dono aprovou o protótipo `docs/proposals/telas/b/configuracao-calculo.html`,
que separa a tela em dois blocos centrados (**Configuração** e
**Desempenho**), troca caixas `[x]` por cartões marcáveis e seletores por
botões segmentados ou interruptor, agrupa os pares da Aritmética e substitui
o resumo em linha por um bloco de desempenho com gráfico SVG.

## Decision

- `src/ui/common/Form.tsx` e `src/ui/common/Form.css` ganham três controles
  compartilhados, mantendo `Field`, `OptionGroup` e `StartButton` e usando
  apenas tokens de `scale.css` e `theme.css`:
  - `ChoiceCard` (cartão clicável com borda, relevo e caixa de marcação `✓`
    sobre um `<input type="checkbox">` acessível);
  - `Switch` (interruptor acessível sobre `<input type="checkbox">`);
  - `Segmented` (botões segmentados acessíveis sobre `<input type="radio">`
    em `role="radiogroup"`).
- `src/ui/common/PerformanceBlock.tsx` e `src/ui/common/PerformanceBlock.css`
  implementam o bloco **Desempenho** dentro de `Card`, com três métricas
  (Melhor, Média das últimas 10, Tendência de 4 semanas), gráfico SVG
  próprio das últimas 30 rodadas (pontos, média móvel de 10, reta de
  tendência Theil–Sen, marca no melhor e tooltip ao passar o ponteiro),
  aviso de platô, recomendações e link para a Evolução. `RoundHistory` em
  `src/ui/shell/History.tsx` permanece intacto para as telas de Código até
  a T87.
- Os pares da Aritmética (**Adição e subtração** e **Multiplicação e
  divisão**) usam contêineres `role="group"` estilizados (`.arith-pair`)
  em vez de `<fieldset>`, preservando a regra do ADR-T19-1 contra
  `<fieldset>` fora de referências.
- `DEFAULT_ARITHMETIC.operations` passa de `["add", "sub", "mul", "div"]`
  para `["add", "mul"]`, sem migrar configurações já salvas no
  armazenamento local.

## Alternatives considered

- **Alterar `RoundHistory` para renderizar o gráfico** — quebraria a
  aparência e os testes das telas de Código e Digitação antes da T87.
- **Usar `<fieldset>` nos pares da Aritmética** — entraria em conflito com
  o teste da T19 AC-6; `div[role="group"]` dá a mesma semântica e aparência.
- **Adicionar biblioteca de gráficos** — proibida sem necessidade e
  desnecessária para um SVG de linhas, pontos e tooltip.

## Consequences

- As sete telas de Cálculo (e Revisar) passam a compartilhar os novos
  controles e o bloco **Desempenho**; as telas de Código podem adotá-los na
  T87 sem reescrever `ConfigScreen`.
- `PerformanceBlock.css` entra na lista `COMMON_COMPONENTS` verificada
  pelos testes de escala e tokens em `src/ui/coherence.test.tsx`.
- Testes existentes que buscavam `<select>` (`combobox`) para Duração,
  Limite ou Meta de acerto em Cálculo, ou todas as 4 operações marcadas
  por padrão na Aritmética, são atualizados para os novos papéis e padrão.

## Rollback plan

Reverter os commits da T86 devolve `ConfigScreen`, `RoundHistory`,
`src/ui/common/Form.tsx` e `DEFAULT_ARITHMETIC` ao estado anterior, e um
ADR de rollback marca este como `reverted`.
