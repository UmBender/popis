---
id: T199
title: Biblioteca - busca ternária, Knuth e divisão no tempo
status: review
branch: task/T199-library-techniques-3
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T199 Biblioteca - busca ternária, Knuth e divisão no tempo

## Goal

A biblioteca ganha 4 verbetes: busca ternária inteira, DP de Knuth, remoção
offline e LIS em três dimensões.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `techniques`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `ternary-search` | `algorithm` | `ternarySearch(lo, hi, f)`: o índice inteiro em `[lo, hi)` que maximiza uma função que cresce e depois decresce |
  | `knuth-dp` | `algorithm` | `knuthDp(n, cost)`: o menor custo de juntar `[0, n)` numa DP de intervalos, em O(n²), com o corte ótimo entre os dos vizinhos |
  | `offline-deletions` | `algorithm` | `offlineDeletions(eventos, add, undo, query)`: responde inserções, remoções e consultas com uma estrutura que só insere e desfaz, em O(q log q) inserções |
  | `lis-3d` | `algorithm` | `lis3d(ps, w)`: os índices de uma cadeia de peso máximo com as três coordenadas estritamente crescentes, em O(n log² n) |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. Assinaturas em C++:

  - `template <class T, class F> T ternarySearch(T lo, T hi, F f)`: `f` cresce
    estritamente, pode ter um platô só no máximo e depois decresce
    estritamente; devolve o primeiro índice que atinge o máximo; `lo >= hi`
    devolve `hi`, sem chamar `f`.
  - `template <class F> long long knuthDp(int n, F cost)`: `dp[l][r] = 0` se o
    intervalo tem um elemento, senão `cost(l, r)` mais o mínimo de
    `dp[l][m] + dp[m][r]`, com `l < m < r`; `n <= 1` devolve 0. `cost` cumpre a
    desigualdade quadrangular e não diminui quando o intervalo cresce. A árvore
    de busca ótima de `n` chaves é o caso de `n + 1` folhas (as lacunas), com a
    chave `m - 1` na raiz.
  - `template <class K, class Add, class Undo, class Query> void
    offlineDeletions(const vector<pair<char, K>> &events, Add add, Undo undo,
    Query query)`: o evento é `'+'` (insere `x`), `'-'` (remove uma cópia de
    `x`, sem efeito se não há cópia) ou `'?'` (consulta). `add(x)` insere,
    `undo()` desfaz o último `add` ainda não desfeito e `query(i)` recebe o
    índice do evento, em ordem crescente. `K` é ordenável. No fim, todo `add`
    foi desfeito.
  - `vector<int> lis3d(const vector<array<long long, 3>> &ps, const
    vector<long long> &w)`: os índices na ordem da cadeia; a cadeia vazia vale
    0, então sem pontos ou só com pesos não positivos a resposta pode ser
    vazia.
  *Teste:* `src/lib/entries/techniques/techniques.test.ts` — a lista do grupo, renomeada
  e com 4 linhas a mais, e `T199 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `ternary-search`: platô só no máximo; comparar `f(m)` com `f(m + 1)` é mais seguro; em reais,
    use `golden-section-search`;
  - `knuth-dp`: desigualdade quadrangular e monotonicidade do custo; sem a condição, a resposta sai
    errada em silêncio; para `k` cortes, use `dnc-dp`;
  - `offline-deletions`: divisão e conquista no tempo; conectividade com remoção de arestas;
    elemento repetido no multiconjunto; exemplo com `dsu-rollback`;
  - `lis-3d`: CDQ: a ordem das três etapas importa; coordenadas iguais não encadeiam; pesos
    negativos; em uma dimensão, use `lis`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/techniques/techniques.test.ts` —
  `T199 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T199 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/techniques/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `ternary-search`: contra o máximo direto, com o pico nas pontas e intervalos de 1 a 4 elementos;
  - `knuth-dp`: contra a DP O(n³), com soma de não negativos e árvore de busca ótima;
  - `offline-deletions`: conectividade contra uma BFS por consulta, com arestas repetidas e remoções
    sem efeito;
  - `lis-3d`: contra a DP O(n²), com muitos empates e pesos negativos.

  `npm run lib:oracle -- techniques` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T199.ts` (ADR-T163-1), no commit de comportamento.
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
`techniques` de [[Cobertura da biblioteca - KACTL e notebook]]. No batch, ela é
a primeira da sua fila e parte de `main`. Não é dependência de código: por isso
`depends_on` fica vazio.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.
- Links antigos do KACTL ([[T203 Biblioteca - links antigos do KACTL]]).

## Files owned

- `src/lib/entries/techniques/*`: os arquivos dos verbetes novos, `index.ts` e
  `outputs.ts`
- `src/lib/entries/techniques/techniques.test.ts`: os testes do grupo
- `src/lib/stress/techniques/*`: os estresses novos
- `src/lib/guard/pending/T199.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T199): specify library techniques 3`
- [x] tests — `test(T199): add failing tests for library techniques 3`
- [x] behaviour — `feat(T199): implement library techniques 3`
- [x] quality — `chore(T199): polish library techniques 3`
- [x] docs — `docs(T199): record library techniques 3 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-24.** UNATTENDED CHOICE: em `lis-3d`, a cadeia vazia é válida
  (peso 0), e com empate qualquer cadeia de peso máximo serve.
- **2026-12-24.** UNATTENDED CHOICE: em `ternary-search`, o empate no platô
  devolve o primeiro índice do máximo, e o intervalo vazio devolve `hi`, como
  em `binary-search`.
- **2026-12-24.** UNATTENDED CHOICE: em `offline-deletions`, os eventos são
  pares (caractere, chave), e a consulta recebe o índice do evento.
- **2026-12-24.** Fase 1 concluída: spec e testes que falham (26 vermelhos em
  `techniques.test.ts`, pela ausência dos verbetes; typecheck e lint limpos).
  Sem passo de modelos (tipos da T144); os estresses entram com cada verbete no
  passo de comportamento.
- **2026-12-24.** Fase 2 concluída: os 4 verbetes, com exemplo, estresse e saída
  gravada (`npm run lib:oracle -- techniques` verde). Os ids estão em
  `src/lib/guard/pending/T199.ts`. No passo de qualidade, `lis3d` passou a
  liberar os vetores temporários antes da metade direita, para a memória ficar
  em O(n). `npm run check` verde; cobertura de 100% nos `.ts` dos verbetes. Sem
  E2E: nenhuma tela mudou. Sem ADR novo.
- **2026-12-24.** Verificações manuais: olhar os 4 verbetes na tela da
  biblioteca (tabelas de passos em 390 px) e, na integração, rodar
  `npm run lib:similarity`.
