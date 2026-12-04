---
id: T94
title: Treinos - opção Todos sem viés
status: todo
wave: 0
branch: task/T94-unbiased-all
depends_on: [T92]
adrs: []
tags: [task]
---

# T94 Treinos - opção Todos sem viés

## Goal

Todo treino com progressão educacional tem uma opção sem viés, igual para
quem quer que jogue.

## Pedido do dono (2026-12-04)

- Todo treino que tenha progressão educacional deve ter uma opção sem viés
  de nível nem de pontos fracos, para competir.

## Decisões do dono (2026-12-04)

- A opção é o botão **Todos**, como o da Edição do Vim (T92, AC-9).

## A refinar antes do spec

- Quais treinos entram. Têm níveis hoje: Vim Movimento (1–7), Fatoração
  (1–6), GDB Saída (1–3) e STL (1–4); Aritmética, Estimativa e Somatórios
  têm nível automático (`src/stats/elo.ts`). Conferir os demais.
- O que **Todos** sorteia em cada um (chance igual por nível ou por tipo) e
  se algum nível atual já é equivalente.
- Histórico próprio e nível automático desligado, como na Edição.

## Log

- 2026-12-04: nota criada no refinamento da T90; falta refinar.
