---
id: ADR-T66-1
title: Orçamento de trabalho nos gates e tempo à parte
status: accepted
kind: decision
date: 2026-11-29
task: T66
builds_on: [ADR-T21-1, ADR-T37-1]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T66-1 Orçamento de trabalho nos gates e tempo à parte

## Context

A T21 pede que `recalculateOptimal` responda em menos de 16 ms, porque
roda a cada tecla. O teste que provava isso media o relógio dentro do
`check` e da `coverage`. Lá o tempo depende da instrumentação do V8 e da
carga da máquina. No lote de 2026-11-28, ele falhou na `coverage` da T61
(`cpp-sieve`: 18,2 ms), logo depois de passar no `check`, mesmo usando a
mais rápida de 5 execuções.

Tempos em ms medidos em 2026-11-29 (mais rápida de 5, incluindo o replay
da resposta):

| Trecho | Isolado | Isolado, coverage | Suíte completa | Suíte completa, coverage |
|--------|---------|-------------------|----------------|--------------------------|
| cpp-dijkstra | 1,56 | 3,72 | 2,29 | 7,54 |
| py-dijkstra | 0,86 | 1,56 | 0,96 | 3,07 |
| cpp-bfs | 0,71 | 1,51 | 0,98 | 3,33 |
| cpp-sieve | 1,30 | 4,20 | 2,63 | 9,23 |
| cpp-fast-io | 0,94 | 2,71 | 1,87 | 6,25 |
| cpp-dsu | 1,18 | 3,09 | 2,45 | 7,48 |

O mesmo código fica até 7 vezes mais lento só pelo ambiente. A falha da
T61 equivale a 14 vezes o tempo isolado.

## Decision

1. **O solver conta o próprio trabalho.** `optimalSolution` e
   `recalculateOptimal` somam num `SolverWork` opcional, sem mudar as
   teclas que devolvem:
   - `commands`: cada comando que o solver simula no motor de movimentos
     (na busca, na busca direta com `/` e `?` e no caminho direto);
   - `scans`: cada vez que o solver varre o buffer inteiro para comparar os
     resultados de um padrão, inclusive ao montar a lista de padrões. A
     lista é guardada por buffer, mas o custo dela entra na conta em todo
     uso. Assim a contagem não depende do que já está em cache.
2. **`check` e `coverage` verificam um orçamento** por trecho, nos mesmos
   seis piores casos de antes (nível 7). Cada limite é a contagem medida
   mais 10%, arredondada para cima:

   | Trecho | `commands` medido → limite | `scans` medido → limite |
   |--------|----------------------------|-------------------------|
   | cpp-dijkstra | 666 → 733 | 2 → 3 |
   | py-dijkstra | 248 → 273 | 2 → 3 |
   | cpp-bfs | 274 → 302 | 2 → 3 |
   | cpp-sieve | 852 → 938 | 2 → 3 |
   | cpp-fast-io | 556 → 612 | 2 → 3 |
   | cpp-dsu | 561 → 618 | 2 → 3 |

3. **O limite de 16 ms continua**, com o mesmo valor, os mesmos trechos e
   a mesma regra (a mais rápida de 5). Ele passa para
   `src/vim/optimal.timing.test.ts`, que só roda em `npm run test:timing`
   (`vitest run --mode timing`). `check` e `coverage` excluem os arquivos
   `*.timing.test.ts`.

### O que cada um protege

- **O orçamento protege o algoritmo:** quanto o solver procura. Ele pega
  uma busca mais funda, a perda de uma poda ou da deduplicação de estados,
  mais contagens por comando e a volta dos padrões de busca à lista de
  candidatos. O resultado é o mesmo em qualquer máquina. Ele **não** vê o
  custo de cada passo: um movimento que ficou lento em
  `src/vim/motions.ts` (por exemplo, sem o cache de buscas), ou trabalho
  novo no solver que não simula comando nem varre o buffer.
- **O `test:timing` protege o requisito em milissegundos**, inclusive o
  custo por passo. Ele não faz parte dos gates, então precisa ser rodado
  de propósito: em toda mudança em `src/vim/optimal.ts` ou
  `src/vim/motions.ts`, numa máquina sem outra carga.

### Como a contagem se relaciona com os 16 ms

Isolado, cada comando custa de 1,5 µs (`cpp-sieve`: 1,30 ms para 852) a
3,5 µs (`py-dijkstra`: 0,86 ms para 248, onde a parte fixa da chamada pesa
mais). Pelo pior valor, 16 ms comportam cerca de 4500 comandos. O maior
orçamento (938) fica em torno de 3,3 ms, perto de um quinto do limite. É
uma estimativa, não uma garantia: se o custo por passo mudar, só o
`test:timing` percebe.

Os testes mostram que a contagem cresce com o trabalho: nos seis trechos,
`commands` e `scans` sobem a cada tecla a mais de profundidade (de 2 para
3 e para 4), e a busca completa com padrões, com até 4 teclas, passa dos
dois limites em todos eles (de 399 a 4015 comandos e de 174 a 684
varreduras).

### Por que 10%

A contagem não tem ruído, então a folga serve só para mudanças pequenas e
legítimas. Um movimento simples novo, com as contagens de 2 a 9, aumenta
em cerca de 4% os candidatos de cada estado. Já uma tecla a mais de
profundidade, com padrões, ultrapassa o limite nos seis trechos (de 25% a
mais de 4 vezes). Um orçamento só sobe com a contagem nova e o motivo no
*Log* da task que o mudar, com o resultado do `test:timing`.

## Alternatives considered

- **Subir o limite de 16 ms ou repetir mais vezes**: enfraquece o
  requisito, e a falha continua possível numa máquina mais carregada.
- **Rodar o teste de tempo sem paralelismo dentro do `check`**: a
  instrumentação da `coverage` e a carga de fora da suíte continuam.
- **Contar só estados expandidos**: não vê o custo de cada candidato nem
  as varreduras da lista de padrões, que são a parte cara.
- **Contar só as varreduras que não estavam em cache**: a contagem passaria
  a depender da ordem das chamadas.
- **Apagar o teste de tempo**: nada mais verificaria os milissegundos.

## Consequences

- `check` e `coverage` dão o mesmo resultado para este requisito em
  qualquer máquina.
- Uma regressão só de custo por passo deixa de ser barrada pelos gates. Ela
  só aparece no `test:timing`.
- Mudar o corpus pode trocar os seis piores trechos. O teste do orçamento
  falha, e os limites precisam ser medidos de novo.
- O teste de 16 ms de `recalculateEditPreview`
  (`src/vim/preview.test.ts`) continua nos gates, com o mesmo tipo de
  risco. Está fora do escopo da T66.

## Rollback plan

Reverter os commits da branch `fix/vim-optimal-timing-flake` (o teste de
16 ms volta para `src/vim/optimal.test.ts`) e escrever um ADR
`kind: rollback` que aponte para este.
