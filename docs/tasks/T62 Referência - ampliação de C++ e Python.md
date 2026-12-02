---
id: T62
title: Referência - ampliação de C++ e Python
status: ready
depends_on: []
branch: task/T62-reference-expansion
adrs: []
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

A lista de verbetes, os critérios `AC-n` e seus testes são escritos no
passo de spec, e a lista passa pela aprovação do dono. Saídas conferidas
pelo oráculo, como nas T46, T47 e T50.

## Out of scope

- KACTL ([[T63 Referência - KACTL]]).
- Migrar os ~240 verbetes existentes ([[T72 Referência - migrar verbetes para o padrão novo]]).
- Layout da Referência (diagnóstico da
  [[T59 Telas - auditoria e proposta de reformulação]]). A busca continua.

## Log

- 2026-11-28: criada no grill da T59.
