---
id: T190
title: Biblioteca - strings, rotação e palíndromos
status: todo
branch: task/T190-library-strings-3
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T190 Biblioteca - strings, rotação e palíndromos

## Goal

A biblioteca ganha 4 verbetes: rotação mínima, fatoração de Lyndon, árvore de
palíndromos e maior substring comum.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `strings`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `min-rotation` | `algorithm` | `minRotation(s)`: o índice em que começa a menor rotação, o menor em caso de empate, em O(n) |
  | `lyndon` | `algorithm` | `lyndonFactorization(s)`: os inícios dos fatores, com `n` no fim, em O(n) (Duval) |
  | `palindromic-tree` | `structure` | `PalindromicTree(s)`: um nó por palíndromo distinto, com comprimento, link de sufixo e `occurrences()`; `add(c)` devolve o nó do maior sufixo palíndromo |
  | `longest-common-substring` | `algorithm` | `longestCommonSubstring(a, b)`: o tamanho e o início em `a` e em `b`, `{0, 0, 0}` se não há letra comum, em O(\|a\| + \|b\|) |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato.
  *Teste:* `src/lib/entries/strings/strings.test.ts` — a lista do grupo, renomeada
  e com 4 linhas a mais, e `T190 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `min-rotation`: comparar strings circulares; string periódica; string vazia dá 0;
  - `lyndon`: fatores em ordem não crescente e únicos; relação com a menor rotação e o menor sufixo;
    string vazia;
  - `palindromic-tree`: no máximo `n` palíndromos distintos; as duas raízes; contagem pelos links em
    ordem inversa; para testar um intervalo, use `manacher`;
  - `longest-common-substring`: substring não é subsequência; pelo autômato de sufixos; para várias
    strings, use `suffix-array` ou hashing.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/strings/strings.test.ts` —
  `T190 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T190 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/strings/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `min-rotation`: contra todas as rotações das strings pequenas de 2 e 3 letras;
  - `lyndon`: contra a definição de palavra de Lyndon e a ordem dos fatores, em todas as strings
    pequenas;
  - `palindromic-tree`: contra o conjunto de todas as substrings palíndromas e suas contagens;
  - `longest-common-substring`: contra a DP O(n · m), com strings vazias, iguais e sem letra comum.

  `npm run lib:oracle -- strings` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T190.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Dependências e cuidados

`longest-common-substring` pode embutir `suffix-automaton`.

Quem embute outro verbete importa o `.cpp` dele com `?raw`, como `two-sat` faz
com `scc`, sem copiar o código para o arquivo novo, e o template mostrado
compila sozinho, com uma só linha SPDX.

### Ordem do trabalho

O comportamento pode sair em até 3 commits, com a lista do que falta no *Log*.

Esta task divide `src/lib/entries/strings/index.ts`,
`src/lib/entries/strings/outputs.ts` e `src/lib/entries/strings/strings.test.ts`
com as outras da fila `strings` de
[[Cobertura da biblioteca - KACTL e notebook]]. No batch, ela é a primeira da
sua fila e parte de `main`. Não é dependência de código: por isso `depends_on`
fica vazio.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.
- Links antigos do KACTL ([[T203 Biblioteca - links antigos do KACTL]]).

## Files owned

- `src/lib/entries/strings/*`: os arquivos dos verbetes novos, `index.ts` e
  `outputs.ts`
- `src/lib/entries/strings/strings.test.ts`: os testes do grupo
- `src/lib/stress/strings/*`: os estresses novos
- `src/lib/guard/pending/T190.ts`

## Subtasks (one commit each)

- [ ] spec — `docs(T190): specify library strings 3`
- [ ] tests — `test(T190): add failing tests for library strings 3`
- [ ] behaviour — `feat(T190): implement library strings 3`
- [ ] quality — `chore(T190): polish library strings 3`
- [ ] docs — `docs(T190): record library strings 3 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
