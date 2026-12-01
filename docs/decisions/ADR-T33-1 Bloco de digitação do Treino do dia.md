---
id: ADR-T33-1
title: Bloco de digitação do Treino do dia
status: accepted
kind: decision        # decision | rollback
date: 2026-12-01
task: T33
builds_on: ["ADR-T24-1", "ADR-T30-1", "ADR-T31-1"]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T33-1 Bloco de digitação do Treino do dia

## Context

A T33 põe um bloco curto de digitação no Treino do dia (T24). Ele
intercala os pontos fracos (T30), a Rajada e o código gerado (T31). O
Treino do dia já roda os blocos de cálculo em sequência e registra cada
sessão no experimento Intercalado × Em bloco (`dailySessions`). A task
não pode mudar o algoritmo do Treino do dia nem o FSRS.

## Decision

- **Montagem pura** em `src/stats/daily-typing.ts`. A
  `buildDailyTypingBlock` recebe seed, minutos, linguagens e os alvos de
  `selectWeakSpots`, e devolve a duração e uma lista fixa de itens.
  - São 4 itens por minuto, mais do que se digita no tempo. O bloco acaba
    no fim do tempo ou quando os itens acabam.
  - Os tipos disponíveis são `weak` (só com alvos), `burst` e `code`. Eles
    giram em rodízio a partir de um deslocamento sorteado pela seed. Assim,
    o mesmo tipo nunca vem duas vezes seguidas, e cada tipo aparece a cada
    volta.
  - O k-ésimo item `weak` usa o alvo `k mod n` e duas linhas de
    `generateWeakLines`.
  - `burst` usa `generateBurst`, e `code` usa `generateCodeSnippet`.
  - O item `i` usa `deriveSeed(seed, i)`.
  - Nenhum arquivo `.cpp` de `src/typing/library/` é usado, porque a T69
    os remove.
- **Um só motor de digitação.** Os três tipos são digitados com o motor
  de código (`src/typing/engine.ts`): os pontos fracos viram texto de
  duas linhas. O bloco tem um componente próprio,
  `src/ui/DailyTypingBlock.tsx`, e não reaproveita `TypingScreen` nem
  `WeakTypingScreen`, que cuidam de histórico, ritmo-alvo e formatura.
- **Início separado.** O bloco tem um botão próprio ("Começar bloco de
  digitação"). Ele não é encadeado depois do "Começar treino do dia", para
  que o experimento `dailySessions` siga medindo só o cálculo, como antes.
- **Sem registro de resultados.** O bloco não grava `TypingResult`, eventos
  nem `dailySessions`. O resumo por tipo aparece só na tela. Isso deixa
  intactas as médias e os pontos fracos das telas de digitação.
- **Configuração** em `popis.adaptive.v1`, no campo
  `dailyTyping: { enabled, minutes }`. O padrão é `{ enabled: true,
  minutes: 5 }`, e não há chave nova.

## Alternatives considered

- **Encadear o bloco no fim do treino de cálculo.** Mudaria o fluxo
  testado da T24 e misturaria digitação no experimento semanal.
- **Reusar `TypingScreen` e `WeakTypingScreen`.** Exigiria tirar dessas
  telas o histórico, o ritmo-alvo e a formatura. É uma refatoração grande,
  fora dos arquivos da task.
- **Gravar eventos de digitação.** Os pontos fracos passariam a contar o
  bloco, o que é bom. Mas isso exige traço de teclas por item. Fica para
  uma task futura, se o dono quiser.

## Consequences

- O bloco é barato de manter: uma função pura e um componente pequeno.
- A prática do bloco não aparece na Evolução nem muda os pontos fracos.
  Essa é a limitação mais visível, e a correção natural é uma task nova
  que grave eventos `typing.code`/`typing.weak`.

## Rollback plan

Remover `src/stats/daily-typing.ts`, `src/ui/DailyTypingBlock.tsx` e o
grupo "Bloco de digitação" da `DailyScreen`. O campo `dailyTyping` de
`popis.adaptive.v1` é ignorado por versões antigas e pode ficar.
