---
id: T201
title: Biblioteca - intervalos gulosos e maior retângulo
status: review
branch: task/T201-library-techniques-5
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T201 Biblioteca - intervalos gulosos e maior retângulo

## Goal

A biblioteca ganha 4 verbetes: cobertura por intervalos, trechos constantes,
inteiros distintos em intervalos e maior retângulo.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: baixa.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `techniques`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `interval-cover` | `algorithm` | `intervalCover(alvo, intervalos)`: os índices do menor número de intervalos que cobrem `[l, r)`, em `optional`, vazio se impossível, em O(n log n) |
  | `constant-intervals` | `algorithm` | `constantIntervals(lo, hi, f, g)`: chama `g(a, b, v)` em cada trecho em que `f` monótona vale `v`, em O(k log(n / k)) avaliações |
  | `distinct-intervals` | `algorithm` | `distinctIntegers(intervalos)`: um inteiro distinto em cada `[l, r)`, na ordem de entrada, em `optional`, vazio se impossível, em O(n log n) |
  | `largest-rectangle` | `algorithm` | `largestRectangle(h)`: a maior área num histograma e o trecho `[l, r)`, em O(n), e `largestRectangle(grade)`, o maior retângulo de células livres, em O(h · w) |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. Assinaturas em C++:

  - `interval-cover`: `template <class T> optional<vector<int>> intervalCover(pair<T, T> target, const vector<pair<T, T>> &iv)`;
    índices na ordem em que cobrem o alvo, da esquerda para a direita; alvo vazio (`r <= l`) devolve vetor vazio.
  - `constant-intervals`: `template <class F, class G> void constantIntervals(long long lo, long long hi, F f, G g)`;
    `g(a, b, v)` recebe os trechos maximais `[a, b)` de `[lo, hi)`, da esquerda para a direita; nada é chamado se `hi <= lo`.
  - `distinct-intervals`: `optional<vector<long long>> distinctIntegers(const vector<pair<long long, long long>> &iv)`;
    a posição `i` é o inteiro do intervalo `i`; um intervalo vazio torna o pedido impossível.
  - `largest-rectangle`: `struct HistRect { long long area; int l, r; }` e
    `HistRect largestRectangle(const vector<long long> &h)` (alturas `>= 0`);
    `struct GridRect { long long area; int top, left, bottom, right; }` e
    `GridRect largestRectangle(const vector<string> &grid, char freeCell = '.')`, com o retângulo
    `[top, bottom) × [left, right)`. Sem área positiva, todos os campos são 0.
  *Teste:* `src/lib/entries/techniques/techniques.test.ts` — a lista do grupo, renomeada
  e com 4 linhas a mais, e `T201 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `interval-cover`: guloso pelo fim mais distante; buraco de um ponto; alvo vazio pede zero
    intervalos;
  - `constant-intervals`: poucos valores distintos; `f` não monótona pula trechos sem aviso;
    quocientes `n / i` como exemplo;
  - `distinct-intervals`: guloso pelo fim que acaba antes; Hall; coordenadas até 1e18 sem percorrer
    os inteiros;
  - `largest-rectangle`: pilha monótona; sentinela no fim; alturas iguais; matriz vazia ou sem
    célula livre.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/techniques/techniques.test.ts` —
  `T201 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T201 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/techniques/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `interval-cover`: contra todos os subconjuntos em até 10 intervalos, com repetidos e encostados;
  - `constant-intervals`: contra o laço direto, com função constante, estritamente crescente e
    intervalo de 1;
  - `distinct-intervals`: contra um matching bipartido em coordenadas pequenas, com intervalos
    vazios e iguais;
  - `largest-rectangle`: contra todos os trechos e todos os retângulos, em casos pequenos.

  `npm run lib:oracle -- techniques` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T201.ts` (ADR-T163-1), no commit de comportamento.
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
task parte de `after:T200`, a anterior da mesma fila (se ela for cortada, da que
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
- `src/lib/guard/pending/T201.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T201): specify library techniques 5`
- [x] tests — `test(T201): add failing tests for library techniques 5`
- [x] behaviour — `feat(T201): implement library techniques 5`
- [x] quality — `chore(T201): polish library techniques 5`
- [x] docs — `docs(T201): record library techniques 5 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- 2026-12-25 — UNATTENDED CHOICE: assinaturas do AC-1; `largestRectangle` devolve
  `struct`s nomeados (`HistRect`, `GridRect`), a grade é `vector<string>` com a célula
  livre `'.'` por padrão, e um retângulo de área 0 zera todos os campos.
- 2026-12-25 — Sem passo de modelos: os tipos vêm da T144. Fase 1 feita (spec e testes
  vermelhos, 25 falhas por verbete ausente).
- 2026-12-25 — Fase 2 feita: os 4 verbetes, estresses e exemplos, saídas gravadas com
  `lib:oracle -- techniques`, ids em `guard/pending/T201.ts`. `npm run check` verde
  (7254 testes, 2 pulados); cobertura dos `.ts` de `entries/techniques` em 100%. Depois
  do `check`, o passo de qualidade só acrescentou ao estresse de `constant-intervals`
  o limite de avaliações (oráculo e testes da biblioteca repetidos, verdes). Nenhuma
  tela mudou, então não houve E2E.
- Verificações manuais: `npm run lib:similarity` na integração; textos e quadros dos
  4 verbetes em Referência → Biblioteca a 390 px.
