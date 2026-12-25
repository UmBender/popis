---
id: T189
title: Biblioteca - otimização e integração numérica
status: review
branch: task/T189-library-math-9
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T189 Biblioteca - otimização e integração numérica

## Goal

A biblioteca ganha 4 verbetes: simplex, busca da seção áurea, descida por
vizinhança e integração de Simpson.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `math`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `simplex` | `math` | `Simplex(a, b, c)`: maximiza `c·x` com `A·x ≤ b` e `x ≥ 0`; `solve(x)` devolve o valor, `-inf` se inviável e `inf` se ilimitado |
  | `golden-section-search` | `math` | `goldenSectionSearch(lo, hi, f)`: o `x` real que minimiza uma função unimodal, com uma avaliação por passo |
  | `hill-climbing` | `math` | `hillClimb(f, start, step, eps)`: um mínimo local de uma função de `D` variáveis reais, com o passo caindo pela metade |
  | `simpson-integration` | `math` | `integrate(f, a, b, n)` com passos fixos e `integrateAdaptive(f, a, b, eps)` com tolerância e limite de profundidade |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato. As assinaturas:

  ```cpp
  // simplex
  struct Simplex {
      Simplex(const vector<vector<double>>& a, const vector<double>& b, const vector<double>& c);
      double solve(vector<double>& x);
  };
  // golden-section-search
  template <class F> double goldenSectionSearch(double lo, double hi, F f);
  // hill-climbing
  template <size_t D, class F>
  array<double, D> hillClimb(F f, array<double, D> start, double step, double eps);
  // simpson-integration
  template <class F> double integrate(F f, double a, double b, int n);
  template <class F>
  double integrateAdaptive(F f, double a, double b, double eps, int depth = 40);
  ```

  `n` em `integrate` é o número de subintervalos, cada um com a sua parábola
  (três pontos), e não precisa ser par. A busca da seção áurea olha o
  intervalo fechado `[lo, hi]`, de reais, e faz um número fixo de passos.
  `solve` só preenche `x` quando há um ótimo finito.
  *Teste:* `src/lib/entries/math/math.test.ts` —
  `math holds the forty-four entries in page order`,
  `T189 AC-1 entry %s defines its template` (assinaturas e chamadas do
  exemplo), `math templates bring the code they require`,
  `every math entry names its own stress test` e
  `every math entry records the output of its example`.
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `simplex`: minimização e igualdade; `b` negativo pede a fase 1; ciclo em casos degenerados; a
    resposta pode não ser inteira;
  - `golden-section-search`: platô fora do mínimo quebra; precisão de cerca de √eps em `x`; em
    inteiros, use `ternary-search`;
  - `hill-climbing`: mínimo global só em função convexa; recomeçar de vários pontos; mediana
    geométrica como exemplo;
  - `simpson-integration`: exato até grau 3; picos estreitos enganam a versão adaptativa; separar em
    descontinuidades; `a > b` troca o sinal.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/math/math.test.ts` —
  `T189 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T189 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/math/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `simplex`: contra a enumeração de todos os vértices em até 3 variáveis, com casos inviáveis,
    ilimitados e degenerados;
  - `golden-section-search`: contra funções com mínimo conhecido, inclusive nas pontas do intervalo;
  - `hill-climbing`: funções convexas de mínimo conhecido em 1, 2 e 3 dimensões;
  - `simpson-integration`: contra primitivas conhecidas de polinômios, seno e raiz, nas duas
    versões.

  `npm run lib:oracle -- math` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T189.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Dependências e cuidados

Compare `double` com tolerância e imprima os exemplos com casas fixas, para a
saída não mudar.

### Ordem do trabalho

O comportamento pode sair em até 3 commits, com a lista do que falta no *Log*.

Esta task divide `src/lib/entries/math/index.ts`,
`src/lib/entries/math/outputs.ts` e `src/lib/entries/math/math.test.ts` com as
outras da fila `math` de [[Cobertura da biblioteca - KACTL e notebook]]. No
batch, esta task parte de `after:T188`, a anterior da mesma fila (se ela for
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
- `src/lib/guard/pending/T189.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T189): specify library math 9`
- [x] tests — `test(T189): add failing tests for library math 9`
- [x] behaviour — `feat(T189): implement library math 9`
- [x] quality — `chore(T189): polish library math 9`
- [x] docs — `docs(T189): record library math 9 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-25.** Não há passo de modelos: os tipos dos verbetes vêm da T144.
- **2026-12-25.** Implementados os 4 verbetes, com os estresses e
  `npm run lib:oracle -- math` verde (44 verbetes). `npm run check` verde
  (416 arquivos, 7362 testes, 2 pulados que já eram pulados); cobertura de
  100% nos arquivos `.ts` alterados. Sem E2E: nenhuma tela mudou.
  `UNATTENDED CHOICE:` a descida por vizinhança olha os 3^D − 1 vizinhos da
  grade, com diagonais, e não só os 2D eixos; trava menos em funções com
  quinas, ao custo de crescer exponencialmente em `D`.
- **Conferir à mão** (opcional): as quatro páginas novas na biblioteca. A
  similaridade dos verbetes (`guard/pending/T189.ts`) fica para a integração.
  O texto da seção áurea cita `ternary-search`, verbete que ainda não existe
  (vem na T199).
