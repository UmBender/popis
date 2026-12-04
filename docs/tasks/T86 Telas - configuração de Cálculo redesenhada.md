---
id: T86
title: Telas - configuração de Cálculo redesenhada
status: ready
wave: 0
branch: task/T86-calculation-config
depends_on: [T78, T80]
adrs: []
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

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: a tela tem dois blocos visualmente separados e com título:
  **Configuração** e **Desempenho** (últimas rodadas, melhor, média,
  tendência com rótulo legível, link para a Evolução).
- **AC-2**: nenhuma caixa em estilo `[x]`; a seleção usa um controle
  desenhado (interruptor ou botão marcável), acessível por Tab e Espaço.
- **AC-3**: Adição e Subtração formam um grupo, e Multiplicação e Divisão
  outro. Cada grupo tem os intervalos uma vez só, ligados visualmente às
  duas operações, com um exemplo no lugar de "ao contrário" (por exemplo,
  `7 × 8 = 56` e `56 ÷ 7 = 8`).
- **AC-4**: textos revistos: cada opção diz o que faz, com unidade; "Nível
  automático" e a tendência (`-13,1/sem`) ficam explicados.
- **AC-5**: os sete treinos de Cálculo usam a mesma estrutura, centrada na
  janela, sem rolagem horizontal em 390 px.

## A resolver no spec

- Desenho: seguir `docs/proposals/telas/b/configuracao.html` como base e
  mostrar ao dono um protótipo de Aritmética antes de implementar.
- Se os controles novos pedirem token de cor, registrar em ADR.

## Out of scope

- Mudar o que cada treino sorteia ou como pontua.
- Telas de Código (T87).

## Files owned

- `src/ui/ConfigScreen.tsx`, `src/ui/common/`, `src/ui/app.css`,
  `docs/proposals/telas/`, `tests/`

## Subtasks (one commit each)

- [ ] spec — `docs(T86): …`
- [ ] tests — `test(T86): …`
- [ ] models — `feat(T86): …`
- [ ] behaviour — `feat(T86): …`
- [ ] quality — `chore(T86): …`
- [ ] docs — `docs(T86): …`

## Log

- 2026-12-04: nota criada a pedido do dono.
