---
id: T160
title: Biblioteca - NTT e matriz
status: review
branch: task/T160-library-ntt-matrix
depends_on: [T148]
adrs: []
tags: [task]
---

# T160 Biblioteca - NTT e matriz

## Goal

A biblioteca ganha a convolução por NTT e a matriz com potência rápida.

## Spec

- **AC-1** — **Verbetes**, depois de `binomials` e nesta ordem:

  | `id` | `origin` | Arquétipo | O template define |
  |------|----------|-----------|-------------------|
  | `matrix` | `math/matrix.cpp` | `math` | `Matrix`, com `pow` e `identity` |
  | `ntt` | `dsa/ntt.cpp` | `algorithm` | `ntt`, `nttConv`, `convMod` |

  Os `.cpp` são os do dono com a linha SPDX. `matrix` não embute o `ModInt`: o
  tipo é parâmetro, e o texto aponta para o verbete `modint`.
  *Teste:* `src/lib/entries/math/math.test.ts` — `math holds the nine entries in
  page order` (o teste da lista do grupo, renomeado e com duas linhas a mais),
  `math templates bring the code they require`, `matrix entry points to ModInt`.
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144):
  `when`, `whenNot` com a alternativa, `io` com as 4 linhas, complexidade de
  tempo e memória, exemplo, visual do arquétipo e armadilhas no formato
  `sintoma → causa → como evitar`. O texto cobre pelo menos:

  - `matrix`: recorrência linear em O(k³ log n); `pow` exige matriz quadrada e
    `e >= 0`; com `long long` sem módulo, estoura;
  - `ntt`: `nttConv` só com primo NTT, `convMod` para módulo qualquer abaixo de
    2^31; `ntt` pede tamanho potência de 2; para tamanhos pequenos, o produto
    ingênuo basta.

  O exemplo de `matrix` calcula Fibonacci com `n` grande e define o próprio tipo
  modular mínimo. Os dois verbetes têm um bloco `steps`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/math/<id>.cpp`, cópia do teste do dono em
  `~/.config/nvim/tests/`, mudando só os `#include`. `npm run lib:oracle --
  math` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Guarda contra cópia:** os 2 passam sem exceção nova em `allowed.ts`.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Guarda contra cópia

Se um verbete passar do limiar da guarda (T145), a task para em
`blocked-owner`, com o trecho e a similaridade no *Log*. A sessão não reescreve
o código para escapar da guarda e não põe exceção por conta própria.

## Out of scope

- FFT com ponto flutuante, inverso e raiz de séries formais.
- Determinante, inversa e sistemas lineares.

## Files owned

- `src/lib/entries/math/*`: os arquivos dos verbetes novos, `index.ts`,
  `outputs.ts` e `math.test.ts`
- `src/lib/stress/math/*`: os estresses novos

## Subtasks (one commit each)

- [x] spec — `docs(T160): specify library NTT and matrix`
- [x] tests — `test(T160): add failing tests for library NTT and matrix`
- [x] behaviour — `feat(T160): implement library NTT and matrix`
- [x] quality — `chore(T160): polish library NTT and matrix`
- [x] docs — `docs(T160): record library NTT and matrix log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-22.** Nota criada a pedido do dono, na ampliação da biblioteca. O
  código vem de `~/.config/nvim/lib`.
- **2026-12-22.** Na lib de origem, os testes dos 2 passam (g++ `-O2`, sem
  sanitizers; o oráculo do popis os liga). Guarda, no código: NTT 60, matriz 0; o limite é
  100.
- **2026-12-22.** O commit de origem da matriz cita "KACTL", mas a nota T-035 do
  repositório do Neovim registra o código como escrito do zero, com o KACTL só
  como lista de temas.
- **2026-12-22.** Spec conferido no início do batch: ACs e testes mantidos como
  escritos. O passo de modelos é pulado (tipos da T144).
- **2026-12-22.** — TEST REPAIR: `math templates bring the code they require`, procurava `convMod(` e achava o comentário de uso do cabeçalho; agora procura a definição (`> convMod(`). O AC-1 manda copiar o `.cpp` do dono sem mudança.
- **2026-12-23.** Comportamento: `matrix` e `ntt` copiados sem mudança além da
  linha SPDX; `npm run lib:oracle -- math` passou e gravou saídas e digests.
  Guarda verde, sem exceção nova.
- **2026-12-23.** Qualidade: nada a refatorar. `npm run check` verde (7057
  testes, 2 pulados que já existiam, build ok), cobertura 100% em
  `src/lib/entries/math/*.ts`, `tests/e2e/library.spec.ts` verde.
- **2026-12-23.** Pronta para revisão. Sem ADR novo. Conferência manual: ver os
  verbetes `matrix` e `ntt` na página Biblioteca (texto e blocos `steps`).
