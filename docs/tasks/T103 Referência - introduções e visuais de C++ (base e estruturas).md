---
id: T103
title: Referência - introduções e visuais de C++ (base e estruturas)
status: todo
wave: 0
branch: task/T103-cpp-ref-visuals-core
depends_on: [T102]
adrs: [ADR-T97-1]
tags: [task]
---

# T103 Referência - introduções e visuais de C++ (base e estruturas)

## Goal

Escrever as introduções editoriais (com tabelas comparativas onde útil) e as
explicações visuais declarativas para os cinco primeiros tópicos da Referência
de C++ (`io`, `types`, `containers`, `algorithms` e `strings`), aplicando os
três formatos da [[T102 Referência - componentes declarativos de explicação visual|T102]]
apenas onde ajudam a entender o conceito.

## Escopo (a refinar no passo de spec)

- Tópicos cobertos:
  - `io` — Template e I/O
  - `types` — Tipos e limites
  - `containers` — Contêineres
  - `algorithms` — Algoritmos
  - `strings` — Strings
- Cada tópico ganha resumo curto para a capa, introdução para a página do
  tópico e tabela comparativa quando houver escolha entre alternativas.
- Revisar as explicações ligadas aos exemplos completos e adicionar diagramas
  SVG, passos de estado ou código/saída anotados nos verbetes que se
  beneficiam (ex.: `vector`, `deque`, `set`, `lower_bound`, `unique`, `sort`).

## Out of scope

- Demais tópicos de C++ (`T104`), Python (`T105`) e KACTL (`T106`).
- Mudanças nos componentes visuais ou na navegação (`T101`, `T102`).

## Log

- 2026-12-06: nota criada a partir da [[T97 Referência - reestruturação da documentação|T97]].
