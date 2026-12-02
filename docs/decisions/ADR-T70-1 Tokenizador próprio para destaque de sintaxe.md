---
id: ADR-T70-1
title: Tokenizador próprio para destaque de sintaxe
status: accepted
kind: decision
date: 2026-12-02
task: T70
builds_on: ["ADR-0002"]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T70-1 Tokenizador próprio para destaque de sintaxe

## Context

O dono pediu destaque de sintaxe em todos os blocos de código do app
(Referência, KACTL, Digitação, GDB, Vim, STL, Compilação, Caça ao WA). Não há
tokenizador no repositório, o bundle já tem 1,5 MB, e tudo fora de `src/ui/`
é TypeScript puro. As linguagens são C++, Python e bash. O GDB e os seletores
de linha mostram o código linha a linha, mas comentários de bloco e strings
triplas atravessam linhas.

## Decision

- Um tokenizador próprio em `src/highlight/tokenize.ts`, sem biblioteca, com
  as listas de palavras em `src/highlight/words.ts`. Ele é léxico: não
  monta árvore e não entende escopo.
- `tokenize(lang, text)` devolve tokens `{ kind, text }` com sete classes
  além de `plain`: `keyword`, `type`, `function`, `string`, `number`,
  `comment` e `preprocessor`. Os tokens concatenados dão o texto exato, não
  há token vazio e dois tokens vizinhos nunca têm a mesma classe.
- A linguagem desconhecida (`null`) devolve um único token `plain`.
- `tokenizeLines(lang, lines)` é, por definição, `tokenize` do texto
  `lines.join("\n")` cortado nas quebras de linha. Assim o estado de
  comentário ou string de várias linhas passa de uma linha para a outra.
- `charKinds` e `charKindsByLine` dão a classe de cada unidade UTF-16, para
  as telas que desenham um `span` por caractere (Digitação e Vim).
- As regras de cada linguagem estão na nota da T70 (seção *Regras do
  tokenizador*) e são fixadas por testes de tabela e de propriedade.

## Alternatives considered

- **Prism, highlight.js ou Shiki** — cresce o bundle, devolve HTML ou
  árvore própria (difícil de compor com as marcas `mark-*` da Digitação e
  com o cursor do Vim) e pede dependência nova.
- **Gramáticas TextMate** — precisas, mas pesadas e com motor de regex
  próprio; bem mais do que o app precisa.
- **Destacar por linha, sem estado** — mais simples, mas erra comentários
  `/* */` e strings `"""` de várias linhas no GDB.

## Consequences

- Sem dependência nova e sem custo de bundle relevante.
- O destaque é aproximado: um construtor `v(n)` sai como função, uma
  string crua `R"(...)"` sai como identificador seguido de string, e uma
  string de bash com quebra de linha é cortada no fim da linha.
- Uma linguagem nova é uma função de varredura nova e suas listas.

## Rollback plan

Os blocos voltam a renderizar o texto puro (tirar `Highlighted`, `Tokens` e
as classes `syn-*` das telas) e `src/highlight/` é apagado num commit
`revert(T70)`, com um ADR `kind: rollback`.
