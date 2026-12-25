---
id: T202
title: Biblioteca - entrada rápida, alocador e SIMD
status: review
branch: task/T202-library-infra-2
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T202 Biblioteca - entrada rápida, alocador e SIMD

## Goal

A biblioteca ganha 3 verbetes: leitura rápida, alocador sem liberação e laços
com SIMD.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: baixa.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `infra`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `fast-input` | `infra` | `FastInput`: lê inteiros com sinal e palavras direto de um buffer de `stdin`, com `readInt()` e `readWord()`, e diz quando a entrada acabou |
  | `bump-allocator` | `infra` | `BumpAllocator<T>` para os contêineres da STL e `SmallPtr<T>`, um ponteiro de 32 bits para o mesmo bloco, sem nunca liberar |
  | `simd-loops` | `infra` | os `#pragma GCC target` e `optimize` e um laço de soma e outro de máximo com intrínsecos AVX2, com o resto do vetor |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. Assinaturas exatas:

  ```cpp
  // fast-input
  struct FastInput {
      FastInput(FILE *in = stdin);
      bool done();          // pula os brancos; true se não sobrou nada
      long long readInt();  // '-' opcional; vale até LLONG_MIN
      string readWord();    // vazia no fim da entrada
  };

  // bump-allocator
  constexpr size_t BUMP_BYTES = 1 << 26;
  void *bumpAlloc(size_t bytes, size_t align);  // lança bad_alloc se não couber
  template <class T> struct BumpAllocator {
      using value_type = T;
      T *allocate(size_t n);
      void deallocate(T *, size_t);  // não faz nada
  };
  template <class T> struct SmallPtr {
      SmallPtr(T *p = nullptr);  // p nulo ou dentro do bloco
      T &operator*() const;
      T *operator->() const;
      explicit operator bool() const;
  };

  // simd-loops
  long long simdSum(const int *a, int n);  // 0 se n == 0
  int simdMax(const int *a, int n);        // INT_MIN se n == 0
  ```

  *Teste:* `src/lib/outputs.test.ts` — a lista do grupo, renomeada
  e com 3 linhas a mais, e `T202 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `fast-input`: quando `cin` com `sync_with_stdio(false)` não basta; não misturar com `cin`; no
    terminal, espera o fim da entrada;
  - `bump-allocator`: troca memória por tempo; o tamanho do bloco é fixo; vários testes no mesmo
    processo acumulam;
  - `simd-loops`: o compilador já vetoriza muito com `-O3`; juiz sem AVX2 dá erro de execução;
    alinhamento e resto do vetor.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/outputs.test.ts` —
  `T202 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/infra/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `fast-input`: contra `cin` em entradas geradas, com negativos, `LLONG_MIN`, espaços repetidos e
    sem quebra no fim;
  - `bump-allocator`: `set` e `map` com o alocador contra os normais, com alinhamento e o limite do
    bloco;
  - `simd-loops`: contra o laço comum, com tamanhos de 0 a 40 e estouro de 32 bits evitado.

  `npm run lib:oracle -- infra` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T202.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Dependências e cuidados

São do arquétipo `infra`, fora de parte da rubrica, e não precisam de diagrama.
Se a máquina do batch não tiver AVX2 (`grep avx2 /proc/cpuinfo`), a sessão
registra e deixa `simd-loops` fora.

### Ordem do trabalho

O comportamento pode sair em até 3 commits, com a lista do que falta no *Log*.

Esta task divide `src/lib/entries/infra/index.ts`,
`src/lib/entries/infra/outputs.ts` e `src/lib/outputs.test.ts` com as outras da
fila `structures` de [[Cobertura da biblioteca - KACTL e notebook]]. No batch,
esta task parte de `after:T176`, a anterior da mesma fila (se ela for cortada,
da que vier antes). Não é dependência de código: por isso `depends_on` fica
vazio.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.
- Links antigos do KACTL ([[T203 Biblioteca - links antigos do KACTL]]).

## Files owned

- `src/lib/entries/infra/*`: os arquivos dos verbetes novos, `index.ts` e
  `outputs.ts`
- `src/lib/outputs.test.ts`: os testes do grupo
- `src/lib/stress/infra/*`: os estresses novos
- `src/lib/guard/pending/T202.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T202): specify library infra 2`
- [x] tests — `test(T202): add failing tests for library infra 2`
- [x] behaviour — `feat(T202): implement library infra 2`
- [x] quality — `chore(T202): polish library infra 2`
- [x] docs — `docs(T202): record library infra 2 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- 2026-12-25 — UNATTENDED CHOICE: o bloco do `bump-allocator` tem 64 MiB
  (`BUMP_BYTES = 1 << 26`) e, cheio, lança `bad_alloc`.
- 2026-12-25 — UNATTENDED CHOICE: `simdMax` de vetor vazio devolve `INT_MIN`;
  `FastInput::done()` é quem diz que a entrada acabou.
- 2026-12-25 — Sem passo de modelos (os tipos vêm da T144). Fase 1 encerrada
  com os testes vermelhos; falta: comportamento (`fast-input`,
  `bump-allocator`, `simd-loops`), qualidade e docs.
- 2026-12-25 — Comportamento em um commit: `fast-input`, `bump-allocator` e
  `simd-loops` (a máquina tem AVX2), com os estresses e
  `npm run lib:oracle -- infra` verde. Os ids estão em
  `src/lib/guard/pending/T202.ts`.
- 2026-12-25 — Qualidade: a complexidade de `simd-loops` passou a ser dita como
  O(n). `npm run check` verde (7976 testes, 2 pulados). Sem tela alterada, sem
  E2E.
- 2026-12-25 — Pendências do dono: `npm run lib:similarity` na integração e ler
  os três textos em Referência → Biblioteca a 390 px.
