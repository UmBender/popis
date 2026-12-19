---
id: ADR-T145-1
title: Guarda contra cópia por impressão digital de n-gramas de tokens
status: accepted
kind: decision
date: 2026-12-19
task: T145
builds_on:
  - "[[ADR-T34-1 Mineração da biblioteca de trechos e perfil de estilo]]"
  - "[[ADR-T66-1 Orçamento de trabalho nos gates e tempo à parte]]"
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T145-1 Guarda contra cópia por impressão digital de n-gramas de tokens

## Context

O código da biblioteca não pode ser o KACTL nem o notebook do time com
outros nomes, inclusive quando um agente o escreve de memória. A guarda
precisa continuar valendo depois que a T153 apagar os dados de origem.

Medidas de 2026-12-19, sobre 145 trechos do KACTL e 134 do notebook (83 664
tokens) e sobre os 121 arquivos genéricos (sem variantes) de
`~/.config/nvim/lib` mais o template. "Acima" é o número de arquivos do dono
com mais n-gramas em comum que o limiar, contando trechos de 40 tokens ou
mais, com n = 8:

| Fonte | com algum trecho | acima de 60 | acima de 100 |
|-------|------------------|-------------|--------------|
| só KACTL | 10 | 6 | 2 |
| só notebook | 41 | 19 | 7 |
| as duas | 50 | 28 | 13 |

- n = 6 é comum demais (29 089 hashes; com trechos de 40 tokens, 78 dos 121
  arquivos têm algum em comum). Com n = 8 são 50 arquivos (46 611 hashes), e
  com n = 10, 37 (59 100 hashes).
- O Dinic do KACTL tem 462 tokens (455 n-gramas). As menores estruturas
  nomeadas do KACTL: `UnionFind` 167 tokens, `FenwickTree` 173, `Manacher`
  202, `SegmentTree` 213.
- O `graph/dinic.cpp` do dono, outro jeito de escrever o mesmo algoritmo,
  não tem nenhum trecho de 40 tokens em comum com o KACTL (o maior tem 29) e
  tem 81 n-gramas em comum com as duas fontes juntas, por causa do notebook.

## Decision

1. **Tokens:** `tokenize` e `normalizeTokenTexts` da T34, em C++
   (`src/lib/guard/tokens.ts`). Comentários e espaços somem, identificadores
   do usuário viram `$k` e literais ficam como estão.
2. **n-grama de 8 tokens.** Os `$k` são renumerados dentro de cada janela,
   para um identificador a mais no começo do arquivo não mudar os n-gramas
   seguintes. O hash é o FNV-1a de 32 bits.
3. **Trecho:** sequência máxima de janelas seguidas presentes nas fontes.
   Só conta o trecho que cobre **40 tokens** ou mais.
4. **Limiar: 100 n-gramas** somados nos trechos que contam. O verbete falha
   com mais de 100. Isso equivale a um trecho contínuo de 108 tokens ou mais,
   menor que qualquer das estruturas do KACTL acima.
5. A guarda olha o `code` e o `example.code` de cada verbete, um por vez.
6. **Impressão digital:** `npm run lib:fingerprint` grava
   `src/lib/guard/fingerprint.json` com o `n` e os hashes ordenados e sem
   repetição, numa só string (8 dígitos hexadecimais por hash).
7. **Exceções** só em `src/lib/guard/allowed.ts`, pelo id do verbete, com o
   motivo, e só o dono as cria.

## Alternatives considered

- **Limiar de 60:** pega cópias menores (68 tokens), mas 28 arquivos do dono
  ficam acima, contra 13 com 100.
- **Proporção do verbete em vez de contagem:** uma função copiada passaria
  num arquivo grande.
- **Numeração global dos identificadores:** uma declaração inserida esconde
  o resto da cópia.
- **Guardar o código das fontes:** a T153 quer apagá-lo.

## Consequences

- A partir da T146, verbetes importados do Neovim podem ficar acima do
  limiar, sobretudo por trechos iguais aos do notebook. Entre os medidos:
  `dsa/simplex.cpp` (344), `strings/manacher.cpp` (233),
  `dsa/lazy-segtree.cpp` (201), `strings/suffix-automaton.cpp` (167). O dono
  decide caso a caso (plano do batch: `blocked-owner`).
- Copiar uma estrutura de menos de 108 tokens passa. Mudanças espalhadas a
  cada menos de 40 tokens também passam: a guarda não substitui a revisão.
- Mudar `n` pede gerar a impressão digital de novo, o que só é possível
  enquanto os dados de origem existirem.

## Rollback plan

Apagar `src/lib/guard/`, `scripts/lib-fingerprint.mjs` e o script
`lib:fingerprint`, e registrar um ADR de rollback.
