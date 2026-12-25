---
id: T191
title: Biblioteca - árvore de sufixos, runs e hash por concatenação
status: review
branch: task/T191-library-strings-4
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T191 Biblioteca - árvore de sufixos, runs e hash por concatenação

## Goal

A biblioteca ganha 3 verbetes: árvore de sufixos, repetições maximais e hash que
concatena.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: alta.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `strings`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `suffix-tree` | `structure` | `SuffixTree(s)`: os nós com o intervalo `[l, r)` da aresta, o pai, a profundidade em letras e os filhos em ordem; `contains(t)` e `occurrences(t)` |
  | `string-runs` | `algorithm` | `stringRuns(s)`: todas as triplas `{p, l, r}` de repetições maximais, com período mínimo `p` e `r − l ≥ 2p`, em O(n log n) |
  | `concat-hash` | `structure` | `ConcatHash`: valor de hash com comprimento, módulo 2^61 − 1; `ConcatHash()` é o vazio, `ConcatHash(c)` uma letra, `a + b` a concatenação e `==` compara hash e comprimento |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. Assinaturas exatas:

  ```cpp
  struct SuffixTree {
      struct Node {
          int l, r;              // letras da aresta: s[l, r)
          int parent, depth;     // -1 na raiz; letras da raiz até o fim da aresta
          int suffix;            // início do sufixo que termina no nó, ou -1
          int lo, hi;            // sufixos da subárvore: sa[lo, hi)
          vector<int> children;  // em ordem da primeira letra
      };
      string s;
      vector<int> sa;
      vector<Node> nodes;        // nodes[0] é a raiz
      explicit SuffixTree(const string &text);
      bool contains(const string &t) const;
      vector<int> occurrences(const string &t) const;  // inícios, crescentes
  };

  struct Run { int p, l, r; };
  vector<Run> stringRuns(const string &s);  // ordenados por (l, r)

  struct ConcatHash {
      uint64_t h, pw;  // hash e base^len, módulo 2^61 − 1
      long long len;
      ConcatHash();
      explicit ConcatHash(char c);
      ConcatHash operator+(const ConcatHash &other) const;
      bool operator==(const ConcatHash &other) const;
  };
  ```

  Os nós da árvore de sufixos são a raiz, as bifurcações e o fim de cada
  sufixo (sem caractere terminador). O texto vazio dá só a raiz. O padrão
  vazio está contido, e suas ocorrências são `0..n − 1`.
  *Teste:* `src/lib/entries/strings/strings.test.ts` — `strings holds the fifteen
  entries in page order` (a lista do grupo, renomeada e com 3 linhas a mais),
  `T191 AC-1 entry %s defines its template`, `T191 AC-1 entry %s example calls
  its template` e `T191 AC-1 suffix-tree embeds the suffix array`.
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `suffix-tree`: memória; relação com o `suffix-array` e o LCP; sufixo que é prefixo de outro;
    quase sempre `suffix-array` basta;
  - `string-runs`: no máximo `n` runs; contar quadrados; `aaaa` é um run só; para o período da
    string toda, use `kmp`;
  - `concat-hash`: monoide para `segtree`, com letra que muda; base aleatória comum; string fixa
    pede `string-hashing`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/strings/strings.test.ts` —
  `T191 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T191 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/strings/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `suffix-tree`: contra a busca direta de todas as substrings e o número de substrings distintas;
  - `string-runs`: contra a definição, em todas as strings de 2 letras até 12 e de 3 letras até 8;
  - `concat-hash`: contra strings de verdade, com concatenações em ordens diferentes, vazios e a
    segment tree de uma string editada.

  `npm run lib:oracle -- strings` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T191.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Dependências e cuidados

`suffix-tree` e `string-runs` podem embutir `suffix-array`.

Quem embute outro verbete importa o `.cpp` dele com `?raw`, como `two-sat` faz
com `scc`, sem copiar o código para o arquivo novo, e o template mostrado
compila sozinho, com uma só linha SPDX.

### Ordem do trabalho

Até um commit de comportamento por verbete, na ordem da tabela, com a lista do
que falta no *Log*.

Esta task divide `src/lib/entries/strings/index.ts`,
`src/lib/entries/strings/outputs.ts` e `src/lib/entries/strings/strings.test.ts`
com as outras da fila `strings` de
[[Cobertura da biblioteca - KACTL e notebook]]. No batch, esta task parte de
`after:T190`, a anterior da mesma fila (se ela for cortada, da que vier antes).
Não é dependência de código: por isso `depends_on` fica vazio.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.
- Links antigos do KACTL ([[T203 Biblioteca - links antigos do KACTL]]).

## Files owned

- `src/lib/entries/strings/*`: os arquivos dos verbetes novos, `index.ts` e
  `outputs.ts`
- `src/lib/entries/strings/strings.test.ts`: os testes do grupo
- `src/lib/stress/strings/*`: os estresses novos
- `src/lib/guard/pending/T191.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T191): specify library strings 4`
- [x] tests — `test(T191): add failing tests for library strings 4`
- [x] behaviour — `feat(T191): implement library strings 4`
- [x] quality — `chore(T191): polish library strings 4`
- [x] docs — `docs(T191): record library strings 4 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-24.** UNATTENDED CHOICE: `occurrences(t)` da árvore de sufixos
  devolve os inícios em ordem crescente (não só a contagem); os nós guardam
  `suffix`, `lo` e `hi`, e não há caractere terminador.
- **2026-12-24.** UNATTENDED CHOICE: `stringRuns` devolve `Run{p, l, r}`
  ordenado por `(l, r)`, e `ConcatHash::len` é `long long`.
- **2026-12-24.** Sem passo de modelos: os tipos vêm da T144. Falta, no passo
  de comportamento: `suffix-tree`, `string-runs` e `concat-hash`, um commit por
  verbete.
- **2026-12-24.** Comportamento em três commits, um por verbete: `suffix-tree`
  (nós a partir do suffix array e do LCP), `string-runs` (raízes de Lyndon nas
  duas ordens do alfabeto, determinístico, com `suffix-array` embutido) e
  `concat-hash`. O último commit grava as saídas do oráculo e os ids em
  `guard/pending/T191.ts`.
- **2026-12-24.** Para caber em 390 px (o layout de árvore dá 64 px por nó), o
  diagrama da árvore de sufixos usa `abab`, e não `banana` como o exemplo.
  `concat-hash` ganhou um diagrama porque a rubrica pede `tree` ou `memory` em
  `structure`.
- **2026-12-24.** Qualidade: a ordem invertida de `stringRuns` passou a calcular
  só os ranks, sem tabela de LCP. `npm run check` verde (7238 testes) antes
  desse ajuste; depois dele, rodaram o estresse de `string-runs`, o oráculo de
  `strings`, os testes da biblioteca e o Prettier.
- **2026-12-24.** Verificações manuais: abrir as três páginas novas a 390 px; na
  integração, `npm run lib:similarity` (ADR-T163-1).
