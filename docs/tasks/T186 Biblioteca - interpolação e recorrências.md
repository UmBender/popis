---
id: T186
title: Biblioteca - interpolação e recorrências
status: review
branch: task/T186-library-math-6
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T186 Biblioteca - interpolação e recorrências

## Goal

A biblioteca ganha 4 verbetes: interpolação de Lagrange num ponto, o polinômio
interpolador, Berlekamp-Massey e recorrência linear.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `math`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `lagrange-interpolation` | `math` | `interpolateAt(xs, ys, x)` em O(n²) e `interpolateAt(ys, x)`, com abscissas `0..n−1`, em O(n), módulo primo |
  | `lagrange-polynomial` | `math` | `interpolate(xs, ys)`: os coeficientes, do menor para o maior grau, em O(n²), módulo primo |
  | `berlekamp-massey` | `math` | `berlekampMassey(s)`: os coeficientes `c` da menor recorrência `s[i] = Σ c[j]·s[i−1−j]`, módulo primo, em O(n²) |
  | `linear-recurrence` | `math` | `linearRecurrence(s, c, k)`: o termo `k`, até 1e18, da recorrência com início `s`, em O(n² log k) |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca.

  Assinaturas, todas `template <class Mint>`, com `Mint` = `ModInt<M>` de
  módulo primo (o template traz o `modint` junto):

  - `Mint interpolateAt(const vector<Mint>& xs, const vector<Mint>& ys, Mint x)`:
    o valor em `x` do polinômio de grau `< n` que passa pelos `n` pontos, com
    `xs` distintos e `n = 0` devolvendo 0;
  - `Mint interpolateAt(const vector<Mint>& ys, Mint x)`: o mesmo com
    `xs = 0..n−1`, `n` menor ou igual ao primo, e `x` qualquer, inclusive uma
    abscissa;
  - `vector<Mint> interpolate(const vector<Mint>& xs, const vector<Mint>& ys)`:
    exatamente `n` coeficientes (os zeros do fim ficam), vazio se `n = 0`;
  - `vector<Mint> berlekampMassey(const vector<Mint>& s)`: exatamente `L`
    coeficientes, `L` a menor ordem com `s[i] = Σ c[j]·s[i−1−j]` para todo
    `i ≥ L` (pode terminar em zeros); vazio se `s` é toda zero;
  - `Mint linearRecurrence(const vector<Mint>& s, const vector<Mint>& c, long long k)`:
    o termo `k ≥ 0`; usa os primeiros `c.size()` termos de `s` (que precisa
    ter ao menos isso) e devolve 0 se `c` é vazio.

  *Teste:* `src/lib/entries/math/math.test.ts` — `math holds the thirty-three
  entries in page order` (a lista do grupo, renomeada e com 4 linhas a mais),
  `math templates bring the code they require` e `T186 AC-1 entry %s defines
  its template` (assinaturas e chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `lagrange-interpolation`: grau menor que o número de pontos; soma de potências; abscissas
    repetidas não valem; `x` igual a uma abscissa;
  - `lagrange-polynomial`: quando precisa dos coeficientes; em `double` perde precisão rápido; para
    um valor só, use `lagrange-interpolation`;
  - `berlekamp-massey`: precisa de ao menos 2k termos para ordem k; sequência toda zero devolve
    vazio; sempre conferir com termos a mais;
  - `linear-recurrence`: mesma convenção de `c` do Berlekamp-Massey; `k` menor que `n`; com `n`
    grande, use `bostan-mori`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/math/math.test.ts` —
  `T186 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T186 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/math/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `lagrange-interpolation`: contra a avaliação direta de polinômios aleatórios, dentro e fora das
    abscissas;
  - `lagrange-polynomial`: ida e volta com polinômios aleatórios e o caso de 1 ponto;
  - `berlekamp-massey`: contra a menor ordem achada por sistema linear, com recorrências aleatórias
    e zeros no começo;
  - `linear-recurrence`: contra a simulação até k = 2000 e contra a potência de matriz para k
    grande.

  `npm run lib:oracle -- math` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T186.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Dependências e cuidados

Os quatro embutem `modint`.

Quem embute outro verbete importa o `.cpp` dele com `?raw`, como `two-sat` faz
com `scc`, sem copiar o código para o arquivo novo, e o template mostrado
compila sozinho, com uma só linha SPDX.

### Ordem do trabalho

O comportamento pode sair em até 3 commits, com a lista do que falta no *Log*.

Esta task divide `src/lib/entries/math/index.ts`,
`src/lib/entries/math/outputs.ts` e `src/lib/entries/math/math.test.ts` com as
outras da fila `math` de [[Cobertura da biblioteca - KACTL e notebook]]. No
batch, esta task parte de `after:T185`, a anterior da mesma fila (se ela for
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
- `src/lib/guard/pending/T186.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T186): specify library math 6`
- [x] tests — `test(T186): add failing tests for library math 6`
- [x] behaviour — `feat(T186): implement library math 6`
- [x] quality — `chore(T186): polish library math 6`
- [x] docs — `docs(T186): record library math 6 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-25.** UNATTENDED CHOICE: os casos de borda das assinaturas (AC-1):
  `interpolate` devolve `n` coeficientes sem cortar zeros; `berlekampMassey`
  devolve `L` coeficientes mesmo que os últimos sejam zero; `linearRecurrence`
  aceita `s` mais longo que `c` (a saída do Berlekamp-Massey entra direto) e
  devolve 0 com `c` vazio.
- **2026-12-25.** Sem passo de modelos (os tipos vêm da T144). Testes
  vermelhos em `math.test.ts` (25 falhas, todas por falta dos verbetes).
  Falta: comportamento, um verbete por vez, na ordem de AC-1.
- **2026-12-25.** Comportamento: os 4 verbetes num commit, com estresses,
  `guard/pending/T186.ts` e `npm run lib:oracle -- math` verde.
- **2026-12-25.** Qualidade: a primeira linha da tabela do Berlekamp-Massey
  dizia `c = 0` (o código dá `c = 1`) e o buffer do `linear-recurrence` passou a
  nascer com o tamanho final. `npm run check` verde (416 arquivos, 7294 testes,
  2 pulados); cobertura de `src/lib/entries/math` em 100%. Sem E2E: nenhuma tela
  mudou. Nenhum ADR novo.
- **2026-12-25.** Verificação manual pendente: ver os 4 verbetes e suas tabelas
  na tela da biblioteca, em 390 px. A similaridade fica para a integração
  (`npm run lib:similarity`). O link `verify` de `berlekamp-massey` não foi
  aberto (sem rede).
