---
id: T106
title: Referência - notas e visuais em português para o KACTL
status: todo
wave: 0
branch: task/T106-kactl-pt-notes
depends_on: [T102]
adrs: [ADR-T97-1]
tags: [task]
---

# T106 Referência - notas e visuais em português para o KACTL

## Goal

Criar a camada opcional de notas e explicações visuais em português para o
KACTL em `src/ref/kactl/notes/`, completamente separada de
`src/ref/kactl/data.json`, populando a primeira leva com introduções dos
tópicos e explicações/visuais dos algoritmos mais usados em maratona sem
alterar o código importado nem a política de licenças (ADR-T63-1, ADR-T71-1).

## Escopo (a refinar no passo de spec)

- Estrutura `src/ref/kactl/notes/` indexada por `topic` (introdução do tópico)
  e por `topic/id` (nota do algoritmo: "quando usar" em português, observações
  de uso e explicação visual opcional usando os componentes da
  [[T102 Referência - componentes declarativos de explicação visual|T102]]).
- Testes garantindo que toda chave de nota aponta para um tópico ou algoritmo
  existente em `KACTL_DATA`, e que `data.json`, créditos e licenças permanecem
  intactos.
- Primeira leva de notas em português cobrindo os 11 tópicos e os algoritmos
  mais frequentes (estruturas de dados, grafos, strings, matemática e geometria).

## Out of scope

- Reescrever ou traduzir o código-fonte do KACTL em `data.json`.
- Alterar `KACTL_COMMIT` ou a política de licenças dos ADRs T63-1 e T71-1.
- Cobrir obrigatoriamente todos os 145 algoritmos de uma só vez (a camada é
  extensível de forma incremental).

## Log

- 2026-12-06: nota criada a partir da [[T97 Referência - reestruturação da documentação|T97]].
