---
id: T104
title: Referência - introduções e visuais de C++ (bits, matemática e extensões)
status: todo
wave: 0
branch: task/T104-cpp-ref-visuals-extra
depends_on: [T102]
adrs: [ADR-T97-1]
tags: [task]
---

# T104 Referência - introduções e visuais de C++ (bits, matemática e extensões)

## Goal

Escrever as introduções editoriais (com tabelas comparativas onde útil) e as
explicações visuais declarativas para os seis tópicos restantes da Referência
de C++ (`bits`, `math`, `random`, `pb_ds`, `gnu` e `extras`), aplicando os
formatos da [[T102 Referência - componentes declarativos de explicação visual|T102]]
apenas onde agregam clareza.

## Escopo (a refinar no passo de spec)

- Tópicos cobertos:
  - `bits` — Bits
  - `math` — Matemática
  - `random` — Aleatório e tempo
  - `pb_ds` — pb_ds
  - `gnu` — Extensões GNU
  - `extras` — Extras
- Cada tópico ganha resumo curto para a capa e introdução para a página do
  tópico (com alertas claros sobre o que não existe na WF onde aplicável).
- Adicionar diagramas de bits/máscaras, passos de estado e anotações de código
  nos verbetes onde o visual esclarece o comportamento (ex.: submáscaras,
  `bitset`, `order_of_key`/`find_by_order`, `gp_hash_table`).

## Out of scope

- Tópicos `io`, `types`, `containers`, `algorithms` e `strings` (`T103`).
- Python (`T105`) e KACTL (`T106`).

## Log

- 2026-12-06: nota criada a partir da [[T97 Referência - reestruturação da documentação|T97]].
