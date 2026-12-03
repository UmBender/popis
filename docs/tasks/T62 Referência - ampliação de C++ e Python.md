---
id: T62
title: Referência - ampliação de C++ e Python
status: review
depends_on: []
branch: task/T62-reference-expansion
adrs: [ADR-T46-1, ADR-T47-1, ADR-T62-1]
tags: [task]
---

# T62 Referência - ampliação de C++ e Python

## Goal

A Referência de C++ e de Python fica mais completa, com verbetes que
explicam como cada coisa funciona.

## Pedidos do dono (2026-11-28)

- O link do verbete `rope` não leva à documentação do rope. No código
  (`src/ref/cpp/gnu.ts`) ele aponta para `std::basic_string`.
- O exemplo do `rope` é pobre e não deixa claro como funciona.
- Estender as duas referências: hoje cobrem o básico. Exemplo do que
  falta em C++: sobrecarga de operadores.

## Fatos (2026-11-28)

- Não há verbete sobre sobrecarga de operadores (busca por `operator` em
  `src/ref/cpp/`: só aparece dentro de outros assuntos).
- Para o `rope`, a única página do GCC encontrada que carrega e o cita é
  `https://gcc.gnu.org/onlinedocs/libstdc++/manual/ext_sgi.html`, sem a
  interface; a página antiga da SGI não abriu. A explicação precisa estar
  no próprio verbete.
- Verbetes são dados tipados com saídas gravadas pelo oráculo (ADR-T46-1,
  ADR-T47-1).

## Decisões do dono (2026-11-28)

- **Escopo:** lista fechada, **aprovada pelo dono antes de qualquer verbete
  ser escrito**. A task começa comparando as referências com o que se usa
  em programação competitiva e entrega a lista por prioridade, com fontes.
  Por causa dessa aprovação, a task não roda inteira em batch sem o dono.
- **Padrão do verbete:** diz quando usar, traz um ou mais exemplos
  completos e explica a saída. O `rope` é o primeiro refeito assim, e o
  link dele é corrigido.
- **Pontos de partida da lista** (não aparecem como título de verbete; o
  corpo dos verbetes não foi lido):
  - C++: `struct` com construtores; sobrecarga de operadores (comparação,
    `<=>`, aritmética, `<<`/`>>`, `()`); comparadores para `set`, `map` e
    `priority_queue`; templates; referências e `const&`; iteradores e
    invalidação.
  - Python: classes com `__slots__`; sobrecarga de operadores (`__lt__`,
    `__eq__`, `__hash__`, `__add__`); `dataclass` e `namedtuple`;
    geradores com `yield`.

## Decisões do dono (2026-12-02)

- **Lista aprovada** (substitui a etapa "levantar e aprovar a lista"; por
  isso a task pode rodar inteira em batch). Os títulos finais e os ids
  saem no spec, e o spec pode juntar dois itens, mas **não** troca nem
  tira nenhum sem registrar no _Log_.
  - **C++ (14):** 1) `struct` com construtores e lista de inicialização;
    2) `operator<` e `operator==` (e `<=>` do C++20); 3) `operator+`, `+=`,
    `-` e `*` (vetor, ponto, matriz); 4) `operator<<` e `>>` para ler e
    imprimir `struct`; 5) `operator()` (functor) e uso como comparador;
    6) comparador para `set` e `map` (`struct` e lambda); 7) comparador
    para `priority_queue` (`greater`, `struct`, lambda); 8) hash
    personalizado para `unordered_map` e `unordered_set` (`pair` e
    `struct`, com splitmix); 9) templates de função e de classe
    (`template<typename T>`, e `requires` do C++20); 10) referências e
    `const&` (passar `vector` sem copiar); 11) `auto&`, `for` com
    referência e captura de lambda (`[&]`, `[=]`); 12) invalidação de
    iteradores (`push_back`, `erase` em laço); 13) `emplace_back` contra
    `push_back`; 14) `std::function` e recursão com lambda (liga ao
    verbete existente).
  - **Python (10):** 1) classe simples com `__init__` e `__repr__`;
    2) `__slots__`; 3) `__lt__` e `__eq__` com `functools.total_ordering`;
    4) `__hash__` (chave de dict e set com classe própria); 5) `__add__`,
    `__sub__`, `__mul__`, `__neg__` (ponto, vetor, matriz); 6)
    `__getitem__`, `__len__` e `__iter__`; 7) `dataclass` (`order=True`,
    `frozen=True`, `slots=True`); 8) `namedtuple` e `typing.NamedTuple`; 9)
    geradores com `yield` e `yield from`; 10) generator expression contra
    lista (memória) e `next()` com valor padrão.
  - **`rope`:** refeito à parte, como o primeiro verbete do novo padrão
    (link e exemplo corrigidos).
- **Modelo:** o padrão novo (quando usar, exemplos completos, explicação da
  saída) vale para **todos** os verbetes, mas a migração dos ~240 existentes
  é outra task ([[T72 Referência - migrar verbetes para o padrão novo]]),
  depois da T62. A T62 entrega o modelo (campos opcionais em `Entry`, a
  tela e o oráculo), o `rope` e os 24 verbetes novos; os existentes ficam
  como estão. Vira ADR no passo de spec (emenda o ADR-T46-1).
- **Detalhes técnicos (fechados com os padrões propostos):**
  1. `Entry` ganha `when?`, `examples?` (`{title, code, input?}`, até 30
     linhas cada) e `explain?`. A saída de cada exemplo vem do oráculo,
     nunca à mão.
  2. `RefScreen` mostra os campos quando existem, e a busca passa a cobrir
     `when`.
  3. Os 24 verbetes novos e o `rope` exigem `when`, ao menos 1 exemplo e
     `explain`. Um teste de conteúdo cobra isso só para eles.
  4. `rope`: link para
     `https://gcc.gnu.org/onlinedocs/libstdc++/manual/ext_sgi.html`,
     exemplo com `insert`, `erase`, `substr` e cópia persistente, e
     `explain` dizendo como funciona (árvore de blocos, O(log n)).
  5. Recursos só de C++23 usam `judge`; em Python vale o `since` existente
     (ADR-T47-1). O spec confere o que o Python 3.9 do oráculo aceita
     (`dataclass(slots=True)` é 3.10) e marca.
  6. Verbete novo com par na outra linguagem ganha `pair` (operadores de
     C++ × dunders, comparador × `__lt__`).
  7. ADR novo emenda o ADR-T46-1 (campos novos, limite de linhas).
  8. Os testes existentes passam sem mudar asserção.

## Spec

Decisão de arquitetura: [[ADR-T62-1 Verbete com quando usar, exemplos completos e explicação]]
(emenda o ADR-T46-1). Saídas sempre gravadas pelo oráculo, como nas T46,
T47 e T50.

### Módulos, tipos e assinaturas

- `src/ref/model.ts` (acrescentar; nada existente muda de forma):

  ```ts
  /** A complete example of an entry, as written in a section file (ADR-T62-1). */
  export type ExampleDraft = {
    readonly title: string;
    /** A whole program: C++ with its own #include and int main(; at most 30 lines. */
    readonly code: string;
    readonly input?: string;
  };
  /** A complete example with the output recorded by the oracle. */
  export type Example = ExampleDraft & { readonly output: string };
  export const EXAMPLE_MAX_LINES = 30;
  // Entry ganha, depois de `link?`:
  //   readonly when?: string;              // quando usar
  //   readonly examples?: readonly Example[];
  //   readonly explain?: string;           // como funciona, por que a saída é essa
  // EntryDraft passa a ser:
  export type EntryDraft = Omit<Entry, "lang" | "section" | "output" | "examples"> & {
    readonly examples?: readonly ExampleDraft[];
  };
  ```

- `src/ref/join.ts` (novo):

  ```ts
  export function joinEntry(
    draft: EntryDraft,
    lang: Lang,
    section: string,
    outputs: Readonly<Record<string, string>>,
    exampleOutputs: Readonly<Record<string, readonly string[]>>,
  ): Entry;
  ```

  Copia o rascunho, põe `lang`, `section`, `output: outputs[id] ?? ""`.
  Sem `draft.examples`, o resultado **não tem** a chave `examples`. Com
  ela, cada exemplo vira `{ ...ex, output: exampleOutputs[id]?.[i] ?? "" }`,
  na ordem. `src/ref/cpp/index.ts` e `src/ref/py/index.ts` passam a usar
  `joinEntry` (com `CPP_EXAMPLE_OUTPUTS`/`PY_EXAMPLE_OUTPUTS`).
- `src/ref/cpp/outputs.ts` e `src/ref/py/outputs.ts` (gerados): depois do
  mapa atual, `export const CPP_EXAMPLE_OUTPUTS: Readonly<Record<string,
  readonly string[]>>` (e `PY_EXAMPLE_OUTPUTS`), só com os verbetes que têm
  `examples`, na ordem dos verbetes. Escritos pelo oráculo, nunca à mão.
- `scripts/ref-oracle.mjs`: para cada verbete com `examples`, confere cada
  exemplo `i` como um verbete à parte (`id` `<id>_ex<i+1>` nos nomes de
  arquivo e nas mensagens), com o `judge`/`since` do verbete e o `input`
  do exemplo. Em C++, o código do exemplo **não** passa por `wrap` (já é
  um programa inteiro). Em Python, a checagem de 3.9 (sintaxe e
  `findPost39Apis`) vale para o código do exemplo. `--write` grava os dois
  mapas; `formatOutputs` ganha o segundo `export` (formato
  `  <id>: [<JSON da saída 1>, …],`). `--only <id>` confere o verbete e
  seus exemplos.
- `src/ref/langs.ts`: `export const LANG_DOCS_HOST: Readonly<Record<Lang,
  string>> = { cpp: "en.cppreference.com", py: "docs.python.org" }` e
  `export function docsLabel(lang: Lang, link: string): string` —
  `LANG_DOCS[lang]` quando `new URL(link).hostname` é o host da
  linguagem, senão o próprio hostname.
- `src/ref/search.ts`: `normalize(entry.when ?? "")` entra **só** no texto
  do nível 4 (todos os termos em algum lugar). Os níveis 0–3 não mudam.
- `src/ref/py/compat.ts`: duas linhas novas em `POST_39_APIS`:
  `{ name: "dataclass slots=", since: "Python 3.10", pattern:
  /\bdataclass\([^)]*\bslots\s*=/ }` e `{ name: "dataclass kw_only=",
  since: "Python 3.10", pattern: /\bdataclass\([^)]*\bkw_only\s*=/ }`.
- `src/ref/cpp/classes.ts` (novo): `export const CLASSES: { readonly types:
  readonly EntryDraft[]; readonly containers: readonly EntryDraft[];
  readonly extras: readonly EntryDraft[] }`. Em `cpp/index.ts`, cada lista
  vai **depois** das existentes da seção (`[...TYPES, ...CLASSES.types]`
  etc.), para não mudar a ordem da busca nos empates.
- `src/ref/py/classes.ts` (novo): `export const CLASSES: { readonly
  structures: …; readonly sorting: …; readonly iter_func: … }`, ligado do
  mesmo jeito em `py/index.ts`.
- `src/ref/cpp/gnu.ts`: o `rope` ganha `when`, `examples`, `explain` e
  `link: "https://gcc.gnu.org/onlinedocs/libstdc++/manual/ext_sgi.html"`.
  O resto do verbete pode ser reescrito no padrão novo.
- `src/ui/RefScreen.tsx` (`EntryCard`), na ordem do cartão:
  1. depois da complexidade, se `when`:
     `<p className="ref-when" data-testid="ref-when"><span className="muted">quando usar:</span> {when}</p>`;
  2. depois de `ref-output`, se `examples`:
     `<div className="ref-examples" data-testid="ref-examples">` com um
     `<figure className="ref-full-example" data-testid="ref-full-example">`
     por exemplo: `<figcaption data-testid="ref-full-title">{title}</figcaption>`,
     `<pre className="ref-code" data-testid="ref-full-code"><code><Highlighted …/></code></pre>`,
     se `input`: `<span className="muted">entrada</span>` +
     `<pre className="ref-io" data-testid="ref-full-input">`, e
     `<span className="muted">saída</span>` +
     `<pre className="ref-io" data-testid="ref-full-output">`;
  3. antes das armadilhas, se `explain`:
     `<p className="ref-explain" data-testid="ref-explain"><span className="muted">como funciona:</span> {explain}</p>`;
  4. o rótulo do link de documentação passa a ser
     `docsLabel(entry.lang, entry.link)`.
  O botão "copiar" continua copiando só `example`. Estilo novo em
  `src/ui/app.css`, só com `var(--token)`.

### Verbetes

Ids, seções, títulos e pares fixados pelo teste
`src/ref/standard.test.ts`. Os 14 itens de C++ e os 10 de Python da lista
aprovada viraram um verbete cada (nenhum foi juntado, trocado ou tirado).

| # | Ref | Seção | Título | Par |
|---|-----|-------|--------|-----|
| C1 | `cpp/struct_constructor` | types | struct com construtor e lista de inicialização | `py/dataclass` |
| C2 | `cpp/operator_compare` | types | operator< e operator== (e <=> do C++20) | `py/total_ordering` |
| C3 | `cpp/operator_arith` | types | operator+, +=, - e * (ponto, vetor, matriz) | `py/arith_dunders` |
| C4 | `cpp/operator_stream` | types | operator<< e >> para ler e imprimir struct | `py/class_init_repr` |
| C9 | `cpp/templates` | types | Templates de função e de classe (requires) | — |
| C10 | `cpp/const_ref` | types | Referências e const& (passar sem copiar) | — |
| C5 | `cpp/functor` | containers | operator() (functor) como comparador | — |
| C6 | `cpp/set_map_comparator` | containers | Comparador para set e map | — |
| C7 | `cpp/pq_comparator` | containers | Comparador para priority_queue | — |
| C8 | `cpp/custom_hash` | containers | Hash personalizado para unordered_map e unordered_set | `py/hash_dunder` |
| C12 | `cpp/iterator_invalidation` | containers | Invalidação de iteradores (push_back, erase em laço) | — |
| C13 | `cpp/emplace_back` | containers | emplace_back contra push_back | — |
| C11 | `cpp/auto_ref_capture` | extras | auto&, for com referência e captura de lambda | — |
| C14 | `cpp/std_function` | extras | std::function e recursão com lambda | — |
| P1 | `py/class_init_repr` | structures | Classe com __init__ e __repr__ | `cpp/operator_stream` |
| P2 | `py/slots` | structures | __slots__ | — |
| P4 | `py/hash_dunder` | structures | __hash__ e __eq__: classe como chave de dict e set | `cpp/custom_hash` |
| P5 | `py/arith_dunders` | structures | __add__, __sub__, __mul__ e __neg__ (ponto, vetor, matriz) | `cpp/operator_arith` |
| P6 | `py/container_dunders` | structures | __getitem__, __len__ e __iter__ | — |
| P7 | `py/dataclass` | structures | dataclass (order=True, frozen=True) | `cpp/struct_constructor` |
| P8 | `py/namedtuple` | structures | namedtuple e typing.NamedTuple | — |
| P3 | `py/total_ordering` | sorting | __lt__ e __eq__ com functools.total_ordering | `cpp/operator_compare` |
| P9 | `py/generators_yield` | iter_func | Geradores com yield e yield from | — |
| P10 | `py/genexpr_next` | iter_func | Generator expression contra lista e next() com padrão | — |

Regras de conteúdo (todas cobradas por teste, exceto onde dito):

- Os 24 verbetes e o `rope` têm `when`, ao menos 1 exemplo completo e
  `explain`; os demais campos seguem as regras existentes (exemplo curto
  de até 6 linhas, armadilhas de uma frase, tags, link do cppreference ou
  da doc 3.9; o `rope` é a única exceção de link).
- O que cada verbete precisa mostrar (texto exigido no exemplo curto ou
  num exemplo completo) está na tabela `COVERS` de
  `src/ref/standard.test.ts`.
- Exemplo completo de C++: programa inteiro (`#include`, `int main(`), até
  30 linhas, compila em `-std=gnu++20 -O2 -Wall` sem aviso. O exemplo
  curto continua embrulhado num `main` (ADR-T46-1): `struct` local com
  operadores membros funciona; `friend`, `template` e `std::hash` ficam nos
  exemplos completos.
- Python: tudo roda em Python 3.9 e PyPy com a mesma saída. Não use
  `sys.getsizeof` (o PyPy não tem): a memória da P10 é explicada no
  `explain`, não medida. `dataclass` não usa `slots=True`; o verbete o
  cita numa armadilha ou no `explain` com "3.10" (UNATTENDED CHOICE no
  *Log*). Nenhum verbete novo é `judge`.
- `operator_stream`: o primeiro exemplo completo lê da entrada (`input`).
- `std_function`: o `explain` cita o verbete "Lambda recursiva".
- `rope`: link do manual do GCC; um exemplo completo com `#include
  <ext/rope>`, `.insert(`, `.erase(`, `.substr(` e uma cópia `= r;`; o
  `explain` fala da "árvore" e de "O(log n)".
- **Busca (não está no teste novo, mas os testes de busca existentes
  precisam continuar verdes):** os verbetes novos vêm depois dos antigos
  na mesma seção e perdem os empates, mas não podem ganhar um nível. Nos
  títulos, tags e assinaturas dos verbetes novos de C++, **não** use:
  `lb`, `busca binaria`, `npos`, `padrao`/`padrão`, `prefix function`,
  `funcao z`/`função z`, `popcount`, `submascara`, `potencia`, `inverso`,
  `find first`, `heap` (no título), `anti-hash` (no título). Nos de
  Python das seções `structures` e `sorting`, não use `cmp_to_key`,
  `pairwise`, `isqrt`, `lcm`, `f-string`, `match`. Nenhum título novo
  começa com `priority`, `sort`, `deque`, `lower`, `upper` ou `ordered`.

### Critérios de aceitação

- **AC-1 — Modelo e junção.** `src/ref/join.test.ts`:
  `joinEntry adds lang, section and the recorded output`,
  `joinEntry leaves examples out when the draft has none`,
  `joinEntry gives each example its recorded output in order`,
  `joinEntry gives a missing output an empty string`.
- **AC-2 — Exemplos completos bem formados e gravados.**
  `src/ref/examples.test.ts`: `EXAMPLE_MAX_LINES is 30`,
  `every full example has a title and trimmed code of at most 30 lines`,
  `every full example has its recorded output`,
  `every recorded example output belongs to an entry with that many examples`,
  `when and explain are trimmed non-empty text when present`,
  `every C++ full example is a whole program`,
  `Python full examples of non-judge entries use no post-3.9 API`.
- **AC-3 — Os 24 verbetes e o rope no padrão novo.**
  `src/ref/standard.test.ts`: `the T62 entries exist with their section and title`,
  `every T62 entry and rope has when, a full example and explain`,
  `every T62 entry shows what its list item asks`,
  `T62 pairs point to their counterpart`,
  `rope links to the GCC manual and explains the block tree`,
  `std_function points to the recursive lambda entry`,
  `dataclass stays on Python 3.9 and warns about slots=True`,
  `operator_stream reads its first full example from the input`.
- **AC-4 — Busca cobre `when`.** `src/ref/search.test.ts`:
  `search finds an entry by a word of its when`,
  `search ranks a signature match above a when match`,
  `search matches terms split between title and when`.
- **AC-5 — `dataclass(slots=True)` é pós-3.9.** `src/ref/py/compat.test.ts`:
  `findPost39Apis catches dataclass slots= and kw_only=`.
- **AC-6 — Rótulo do link.** `src/ref/langs.test.ts`:
  `docsLabel names the language site for its own host`,
  `docsLabel names any other host by its hostname`.
- **AC-7 — Tela.** `src/ui/RefScreen.test.tsx`, `describe("RefScreen T62")`:
  `rope card shows when, full examples and explain`,
  `rope card links to gcc.gnu.org`,
  `full example input is shown when present`,
  `card without the new fields shows none of them`,
  `python dataclass card shows the new fields`.
- **AC-8 — Oráculo.** `npm run ref:oracle -- cpp` e `-- py` terminam com
  `N/N ok` e 0 output mismatches, conferindo também os exemplos completos
  (passo de comportamento; resultado no *Log*). Fora do `check`.
- **AC-9 — Testes existentes.** Nenhuma asserção existente muda, exceto o
  teste de link do cppreference de `src/ref/cpp/content.test.ts`, que
  passa a aceitar o manual do GCC **só** para o `rope`, com o link exato
  (commit próprio antes do de testes; ver *Log*).

## Out of scope

- KACTL ([[T63 Referência - KACTL]]).
- Migrar os ~240 verbetes existentes ([[T72 Referência - migrar verbetes para o padrão novo]]).
- Layout da Referência (diagnóstico da
  [[T59 Telas - auditoria e proposta de reformulação]]). A busca continua.

## Files owned

- `src/ref/model.ts`, `src/ref/join.ts` (novo), `src/ref/search.ts`,
  `src/ref/langs.ts`
- `src/ref/cpp/index.ts`, `src/ref/cpp/classes.ts` (novo),
  `src/ref/cpp/gnu.ts`, `src/ref/cpp/outputs.ts` (gerado)
- `src/ref/py/index.ts`, `src/ref/py/classes.ts` (novo),
  `src/ref/py/compat.ts`, `src/ref/py/outputs.ts` (gerado)
- `scripts/ref-oracle.mjs`
- `src/ui/RefScreen.tsx`, `src/ui/app.css` (classes `ref-when`,
  `ref-examples`, `ref-full-example`, `ref-explain`)
- Testes: `src/ref/join.test.ts`, `src/ref/examples.test.ts`,
  `src/ref/standard.test.ts`, `src/ref/langs.test.ts` (novos);
  `src/ref/search.test.ts`, `src/ref/py/compat.test.ts`,
  `src/ui/RefScreen.test.tsx` (casos novos); `src/ref/cpp/content.test.ts`
  (só a exceção do `rope`, AC-9)
- `vite.config.ts` (só subir limiar de cobertura, se subir)

## Subtasks (one commit each)

- [x] spec — `docs(T62): specify reference expansion acceptance criteria`
- [x] test fix — `test(T62): accept the GCC manual link for rope only`
- [x] tests — `test(T62): add failing tests for reference expansion`
- [x] models — `feat(T62): add entry example types and signatures`
- [x] behaviour — `feat(T62): implement full examples, rope and 24 entries`
- [x] quality — `chore(T62): pass lint, format and coverage ratchet`
- [x] docs — `docs(T62): record reference expansion log`

## Log

- 2026-11-28: criada no grill da T59.
- 2026-12-02 — Spec escrito na execução em lote (fase 1 de 2). ADR-T62-1
  (emenda o ADR-T46-1).
- 2026-12-02 — UNATTENDED CHOICE: conflito entre a decisão 4 (link do
  `rope` para o manual do GCC) e a 8 (testes existentes sem mudar
  asserção): o teste `every entry links to cppreference` não admite o
  link do GCC. Segui a decisão mais específica (4): o teste ganha uma
  lista explícita `OTHER_DOCS = { rope: <link exato> }`, continua exigindo
  o cppreference de todos os outros e fica mais estrito para o `rope`.
  Commit próprio antes dos testes novos (AGENTS.md). O dono revê.
- 2026-12-02 — UNATTENDED CHOICE: `dataclass(slots=True)` é Python 3.10.
  Em vez de marcar o verbete inteiro como `judge` (o que esconderia que
  `order=True` e `frozen=True` valem na WF), o verbete fica em 3.9 e cita
  `slots=True` (3.10) como armadilha; `compat.ts` passa a pegar
  `dataclass(slots=` e `kw_only=`.
- 2026-12-02 — UNATTENDED CHOICE: nenhuma seção nova (o
  `model.test.ts` fixa a lista de seções). Os verbetes de C++ entram em
  `types`, `containers` e `extras`; os de Python em `structures`,
  `sorting` e `iter_func` (tabela *Verbetes*).
- 2026-12-02 — UNATTENDED CHOICE: exemplo completo é um programa inteiro,
  sem `wrap` (o assunto da task precisa de `friend`, `template` e
  `std::hash` fora de `main`); as saídas dos exemplos ficam num segundo
  mapa gerado. Pares: 5 novos (tabela *Verbetes*); `templates`,
  `functor`, comparadores, `iterator_invalidation`, `emplace_back`,
  `auto_ref_capture` e `std_function` ficam sem par (não há verbete
  Python livre equivalente).
- 2026-12-02 — Testes (passo 3): `join.test.ts`, `examples.test.ts`,
  `standard.test.ts`, `langs.test.ts` (novos) e casos novos em
  `search.test.ts`, `py/compat.test.ts` e `RefScreen.test.tsx`. Vermelhos
  pelo motivo certo: `Cannot find module './join'`, `EXAMPLE_MAX_LINES`,
  `docsLabel` e `CPP_EXAMPLE_OUTPUTS` indefinidos, verbetes novos ausentes,
  busca sem `when`, `compat.ts` sem `dataclass slots=`, link do `rope`
  ainda no cppreference. `card without the new fields shows none of them`
  já passa (é guarda). Fase 2: os passos 4–7 não mudam nenhum teste.
  Resultado: `src/ref` com 7 arquivos e 19 testes vermelhos (270
  verdes); `RefScreen.test.tsx` com 4 vermelhos e 16 verdes (todos os
  antigos verdes). O `eslint` dos testes novos acusa `no-unsafe-*` só
  porque os tipos (`examples`, `joinEntry`, `docsLabel`,
  `EXAMPLE_MAX_LINES`, `*_EXAMPLE_OUTPUTS`) ainda não existem; some no
  passo 4.
- 2026-12-02 — Fase 2 (passos 4–7), sem mudar nenhum teste. Modelos: tipos
  em `model.ts`, `join.ts` e `docsLabel` com `todo`, `classes.ts` vazios e
  mapas de saída vazios; os índices já chamavam `joinEntry`, então o commit
  do passo 4 deixa a suíte inteira vermelha até o passo 5 (só o `tsc`
  passa). Comportamento: `joinEntry`, `docsLabel`, busca com `when`,
  `compat.ts`, oráculo (cada exemplo vira um verbete `<id>_ex<n>`, em C++
  sem `wrap`; `--write` grava os dois mapas), `RefScreen` e `app.css`, o
  `rope` refeito (link do manual do GCC, 2 exemplos, `explain`) e os 24
  verbetes em `cpp/classes.ts` e `py/classes.ts`.
- 2026-12-02 — Oráculo (AC-8): `ref:oracle -- cpp` 189/189 ok e
  `-- py` 112/112 ok, 0 output mismatches (23 e 17 exemplos completos).
  Dois ajustes de conteúdo pelo próprio oráculo: em C++ a função `apply`
  do exemplo de `std_function` colidiu com `std::apply` por ADL (virou
  `twice_call`); em Python a mensagem do `TypeError` de `unhashable`
  difere entre PyPy e CPython 3.14, então o exemplo imprime só
  `unhashable`.
- 2026-12-02 — Gates: `npm run check` verde (279 arquivos, 5523 testes),
  `npm run coverage` sem `ERROR` (limiares inalterados: `src/ref` está fora
  dos limiares por pasta e `src/ui` segue em 100% de statements),
  `npm run test:e2e` 78/78 e `npm run test:fuzz` 327/327.
- 2026-12-02 — UNATTENDED CHOICE: no exemplo curto de `total_ordering` (6
  linhas no máximo) `__eq__` e `__lt__` vão numa linha só, como lambdas
  separadas por `;`; os exemplos completos usam `def`. O exemplo curto de
  `operator_stream` usa uma lambda que devolve `ostream&`, porque um
  `friend` ou uma função livre não cabem dentro do `main` do `wrap`.
- 2026-12-02 — Para o dono conferir à mão: ler os 24 verbetes novos e o
  `rope` no app (texto de `when`/`explain`, que descrevem a saída gravada),
  e o aspecto dos exemplos completos (`ref-full-example`) com o destaque da
  T70.
