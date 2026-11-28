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

## Spec

A lista de verbetes, os critérios `AC-n` e seus testes são escritos no
passo de spec, e a lista passa pela aprovação do dono. Saídas conferidas
pelo oráculo, como nas T46, T47 e T50.

## Out of scope

- KACTL ([[T63 Referência - KACTL]]).
- Layout da Referência (diagnóstico da
  [[T59 Telas - auditoria e proposta de reformulação]]). A busca continua.

## Log

- 2026-11-28: criada no grill da T59.
