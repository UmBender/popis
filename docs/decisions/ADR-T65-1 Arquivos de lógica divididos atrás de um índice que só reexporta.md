---
id: ADR-T65-1
title: Arquivos de lógica divididos atrás de um índice que só reexporta
status: accepted
kind: decision
date: 2026-12-02
task: T65
builds_on: []
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr, refactor]
---

# ADR-T65-1 Arquivos de lógica divididos atrás de um índice que só reexporta

## Context

Sete arquivos de lógica fora de `src/ui/` têm entre 865 e 1498 linhas
(medição no *Log* da T65). Ler um deles inteiro para mudar uma regra gasta
tempo e tokens. Cerca de setenta arquivos importam esses caminhos (código,
testes e oráculos), e a T65 não pode mudar asserções de teste.

## Decision

- Cada arquivo `src/<m>/<f>.ts` vira o **índice** do módulo: o caminho de
  import continua o mesmo, e o arquivo só tem `export … from "./<f>/…"`
  (sem código, sem `import`). Os módulos novos ficam em `src/<m>/<f>/`,
  um por responsabilidade, cada um com menos de 600 linhas. É o mesmo
  desenho da T60 (`curriculum.ts` mais `curriculum/`).
- O índice reexporta exatamente os nomes públicos de antes (valores e
  tipos). Nomes que os módulos novos exportam entre si (ex.: `ItemSpec`,
  `ParseFailure`, `genAndar`) **não** entram no índice.
- A classe `Parser` do Shell (cerca de 800 linhas) é dividida por herança:
  `abstract class Scanner` (`shell/parse/scanner.ts`) guarda o cursor e a
  leitura de palavras, e declara `abstract parseList(…)` e
  `abstract readBacktick()`; `class Parser extends Scanner`
  (`shell/parse/parser.ts`) guarda a gramática e implementa os dois. Assim
  `scanner.ts` não importa `parser.ts`, e não há ciclo entre os dois.
- Funções que se chamam em ciclo ficam no mesmo módulo (ex.: no Vim,
  `runCommand`, `repeatChange`, `runMacro` e `dispatch` ficam todos em
  `vim/edit/dispatch.ts`).
- Os corpos das funções são movidos sem mudar; só mudam `export`, imports
  e, no `Scanner`, as duas declarações abstratas.

## Alternatives considered

- **Trocar os imports de todos os consumidores** para os módulos novos —
  mexe em cerca de setenta arquivos, inclusive testes e oráculos, sem ganho
  para quem lê.
- **`export *` no índice** — vaza os nomes internos dos módulos para a API
  pública; o teste de nomes exportados pegaria isso.
- **Deixar a classe `Parser` inteira** num arquivo de cerca de 830 linhas —
  não resolve o arquivo mais lido e mais alterado.
- **Converter os métodos do `Parser` em funções com estado explícito** —
  muda todo o corpo da classe, o oposto de uma refatoração mecânica.

## Consequences

- Para mudar uma regra basta ler o índice (curto) e um módulo de menos de
  600 linhas.
- `src/logic-split.test.ts` fixa a lista de módulos, o tamanho, o índice só
  de reexportação, os nomes públicos e a saída dos geradores. Um módulo novo
  num desses diretórios exige mudar a lista do teste.
- Ciclos de import entre módulos de função (ex.: `vim/edit/*` e
  `vim/visual.ts`, que já existiam entre `edit.ts` e `visual.ts`) só são
  seguros porque nenhum módulo usa um import no nível de cima; uma
  constante calculada a partir de outro módulo do ciclo quebraria isso.

## Rollback plan

Reverter os commits `feat`/`refactor` da T65: cada índice volta a ser o
arquivo inteiro e os diretórios novos somem. Os testes de
`src/logic-split.test.ts` que fixam a disposição seriam removidos num ADR
`kind: rollback`.
