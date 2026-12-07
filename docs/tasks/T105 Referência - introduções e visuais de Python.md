---
id: T105
title: Referência - introduções e visuais de Python
status: todo
wave: 0
branch: task/T105-py-ref-visuals
depends_on: [T102]
adrs: [ADR-T97-1]
tags: [task]
---

# T105 Referência - introduções e visuais de Python

## Goal

Escrever as introduções editoriais (com tabelas comparativas onde útil) e as
explicações visuais declarativas para os nove tópicos da Referência de Python
(`io`, `perf`, `recursion`, `structures`, `sorting`, `iter_func`, `numbers`,
`strings` e `pitfalls`), aplicando os formatos da
[[T102 Referência - componentes declarativos de explicação visual|T102]] apenas
onde ajudam a compreender o comportamento em Python 3.9 / PyPy.

## Escopo (a refinar no passo de spec)

- Tópicos cobertos:
  - `io` — Entrada e saída rápidas
  - `perf` — Desempenho
  - `recursion` — Recursão
  - `structures` — Estruturas
  - `sorting` — Ordenação
  - `iter_func` — itertools e functools
  - `numbers` — Números
  - `strings` — Strings
  - `pitfalls` — Armadilhas
- Cada tópico ganha resumo curto para a capa e introdução para a página do
  tópico.
- Adicionar diagramas, passos de estado e código/saída anotados nos verbetes
  onde o visual ajuda (ex.: `heapq`, `bisect_left`/`bisect_right`, `deque`,
  fatiamento, referências em listas 2D, `itertools`).

## Out of scope

- C++ (`T103`, `T104`) e KACTL (`T106`).
- Mudanças nos componentes visuais ou nas regras do oráculo Python 3.9.

## Log

- 2026-12-06: nota criada a partir da [[T97 Referência - reestruturação da documentação|T97]].
