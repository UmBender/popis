---
id: T200
title: Biblioteca - mochilas e soma de subconjunto
status: review
branch: task/T200-library-techniques-4
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T200 Biblioteca - mochilas e soma de subconjunto

## Goal

A biblioteca ganha 3 verbetes: soma de subconjunto com bitset, soma de
subconjunto com pesos pequenos e mochila com quantidades.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `techniques`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `subset-sum-bitset` | `algorithm` | `subsetSum(w)`: para cada soma até o total, se é possível, e `subsetFor(s)`, os índices de um subconjunto com essa soma, em O(n · S / 64) |
  | `bounded-subset-sum` | `algorithm` | `boundedSubsetSum(w, t)`: a maior soma de subconjunto menor ou igual a `t`, em O(n · max w) |
  | `bounded-knapsack` | `algorithm` | `boundedKnapsack(itens, cap)`: o maior valor para cada peso exato até `cap`, com `{peso, valor, quantidade}`, em O(n · cap) |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato.

  ```cpp
  // subset-sum-bitset
  struct SubsetSum {
      vector<int> w;     // os pesos, todos >= 0
      vector<bool> can;  // can[s], s em [0, total]
      vector<int> last;  // último item de s; -1 na soma 0 e nas impossíveis
      vector<int> subsetFor(int s) const;  // exige can[s]; índices crescentes
  };
  SubsetSum subsetSum(const vector<int> &w);

  // bounded-subset-sum: pesos >= 0 e t >= 0
  int boundedSubsetSum(const vector<int> &w, int t);

  // bounded-knapsack: weight >= 0, count >= 0, value de qualquer sinal
  struct Item { int weight; long long value; int count; };
  constexpr long long UNREACHABLE = LLONG_MIN;
  vector<long long> boundedKnapsack(const vector<Item> &items, int cap);
  ```

  *Teste:* `src/lib/entries/techniques/techniques.test.ts` — a lista do grupo, renomeada
  e com 3 linhas a mais, e `T200 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `subset-sum-bitset`: guardar o último item de cada soma para recuperar; soma 0 é sempre
    possível; itens iguais se agrupam em O(S √S / 64);
  - `bounded-subset-sum`: só vale a pena com pesos pequenos e `t` grande; só não negativos; com
    total pequeno, use `subset-sum-bitset`;
  - `bounded-knapsack`: fila monótona por resto; peso exato contra peso até; peso inatingível tem
    valor próprio; com um de cada, use `knapsack`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/techniques/techniques.test.ts` —
  `T200 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T200 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/techniques/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `subset-sum-bitset`: contra todos os subconjuntos em até 14 itens, com pesos 0 e repetidos;
  - `bounded-subset-sum`: contra a DP O(n · t), com `t` 0, maior que o total e pesos iguais;
  - `bounded-knapsack`: contra a mochila 0/1 com os itens repetidos, com quantidade 0 e valor
    negativo.

  `npm run lib:oracle -- techniques` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T200.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Ordem do trabalho

O comportamento pode sair em até 3 commits, com a lista do que falta no *Log*.

Esta task divide `src/lib/entries/techniques/index.ts`,
`src/lib/entries/techniques/outputs.ts` e
`src/lib/entries/techniques/techniques.test.ts` com as outras da fila
`techniques` de [[Cobertura da biblioteca - KACTL e notebook]]. No batch, esta
task parte de `after:T199`, a anterior da mesma fila (se ela for cortada, da que
vier antes). Não é dependência de código: por isso `depends_on` fica vazio.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.
- Links antigos do KACTL ([[T203 Biblioteca - links antigos do KACTL]]).

## Files owned

- `src/lib/entries/techniques/*`: os arquivos dos verbetes novos, `index.ts` e
  `outputs.ts`
- `src/lib/entries/techniques/techniques.test.ts`: os testes do grupo
- `src/lib/stress/techniques/*`: os estresses novos
- `src/lib/guard/pending/T200.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T200): specify library techniques 4`
- [x] tests — `test(T200): add failing tests for library techniques 4`
- [x] behaviour — `feat(T200): implement library techniques 4`
- [x] quality — `chore(T200): polish library techniques 4`
- [x] docs — `docs(T200): record library techniques 4 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-24.** UNATTENDED CHOICE: `subsetSum` devolve um `struct SubsetSum`
  e `subsetFor(s)` é um método dele, com `can[s]` como pré-condição (vetor
  vazio já é a resposta da soma 0). O bitset é um `vector<uint64_t>` feito à
  mão, porque o total só se conhece na execução.
- **2026-12-24.** UNATTENDED CHOICE: a sentinela de `bounded-knapsack` é
  `UNREACHABLE = LLONG_MIN`, um valor que nenhuma soma válida alcança.
- **2026-12-24.** Fase 1 concluída: spec e testes commitados (21 falham porque
  os 3 verbetes ainda não existem; typecheck verde). Sem passo de modelos: os
  tipos vêm da T144. Falta: comportamento, qualidade e docs.
- **2026-12-24.** Comportamento: os 3 verbetes, com estresse, saídas gravadas
  e `guard/pending/T200.ts`.
- **2026-12-24.** Bug da própria feature, achado pelo UBSan no estresse:
  `boundedSubsetSum` estourava com um item muito maior que `t` (vetor de
  tamanho `2 · max w`). Agora os itens maiores que `t` são descartados antes, e
  o caso fica em `src/lib/stress/techniques/bounded-subset-sum.cpp`. Foi achado
  antes do commit de comportamento, por isso não há arquivo em
  `tests/regressions/`. A memória passou a O(n + max w).
- **2026-12-24.** Qualidade: `npm run check` verde (7230 testes, 2 pulados) e
  cobertura de 100% nos `.ts` alterados. Sem E2E: nenhuma tela mudou.
- **2026-12-24.** Verificações manuais: ver os 3 verbetes novos na tela da
  biblioteca; na integração, rodar `npm run lib:similarity`.
