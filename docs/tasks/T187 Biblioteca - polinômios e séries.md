---
id: T187
title: Biblioteca - polinômios e séries
status: todo
branch: task/T187-library-math-7
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T187 Biblioteca - polinômios e séries

## Goal

A biblioteca ganha 4 verbetes: aritmética de polinômios, raízes reais, séries de
potências e o k-ésimo coeficiente de uma fração.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: alta.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `math`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `polynomial` | `math` | `Polynomial<T>`: `eval(x)`, soma, produto direto, `derivative()`, `integral()`, `divRoot(r)` (divide por `x − r`) e `divmod(q)` sobre um corpo |
  | `polynomial-roots` | `math` | `realRoots(p, lo, hi)`: as raízes reais em `[lo, hi]`, em ordem, por recursão na derivada |
  | `power-series` | `math` | `seriesInv`, `seriesLog`, `seriesExp` e `seriesPow(a, k)`: os primeiros `n` coeficientes, módulo 998244353, em O(n log n) |
  | `bostan-mori` | `math` | `bostanMori(p, q, k)`: o coeficiente de `x^k` em `P/Q`, com `k` até 1e18, em O(d log d log k) |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato.
  *Teste:* `src/lib/entries/math/math.test.ts` — a lista do grupo, renomeada
  e com 4 linhas a mais, e `T187 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `polynomial`: grau pequeno; zeros à esquerda; para grau grande, use `ntt` ou `fft`;
  - `polynomial-roots`: raiz dupla encosta sem trocar o sinal e pode se perder; grau até cerca de
    20; polinômio nulo;
  - `power-series`: condições do termo constante; duplicação de Newton; conjuntos rotulados e
    partições; `seriesPow` com zeros na frente e `k = 0`;
  - `bostan-mori`: recorrência linear como fração; `Q(0) ≠ 0`; com ordem pequena, use
    `linear-recurrence`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/math/math.test.ts` —
  `T187 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T187 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/math/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `polynomial`: contra avaliações em muitos pontos e `p = q · d + r`;
  - `polynomial-roots`: contra polinômios montados a partir de raízes separadas, com graus de 1 a 8;
  - `power-series`: contra as versões O(n²) por recorrência, com `n` fora de potência de 2 e
    `exp(log a) = a`;
  - `bostan-mori`: contra a divisão direta da série e a simulação da recorrência.

  `npm run lib:oracle -- math` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T187.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Dependências e cuidados

`power-series` e `bostan-mori` embutem `ntt`.

Quem embute outro verbete importa o `.cpp` dele com `?raw`, como `two-sat` faz
com `scc`, sem copiar o código para o arquivo novo, e o template mostrado
compila sozinho, com uma só linha SPDX.

### Ordem do trabalho

Até um commit de comportamento por verbete, na ordem da tabela, com a lista do
que falta no *Log*.

Esta task divide `src/lib/entries/math/index.ts`,
`src/lib/entries/math/outputs.ts` e `src/lib/entries/math/math.test.ts` com as
outras da fila `math` de [[Cobertura da biblioteca - KACTL e notebook]]. No
batch, esta task parte de `after:T186`, a anterior da mesma fila (se ela for
cortada, da que vier antes). Não é dependência de código: por isso `depends_on`
fica vazio.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.
- Links antigos do KACTL ([[T203 Biblioteca - links antigos do KACTL]]).

## Files owned

- `src/lib/entries/math/*`: os arquivos dos verbetes novos, `index.ts` e
  `outputs.ts`
- `src/lib/entries/math/math.test.ts`: os testes do grupo
- `src/lib/stress/math/*`: os estresses novos
- `src/lib/guard/pending/T187.ts`

## Subtasks (one commit each)

- [ ] spec — `docs(T187): specify library math 7`
- [ ] tests — `test(T187): add failing tests for library math 7`
- [ ] behaviour — `feat(T187): implement library math 7`
- [ ] quality — `chore(T187): polish library math 7`
- [ ] docs — `docs(T187): record library math 7 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
