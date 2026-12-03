---
id: ADR-T62-1
title: Verbete com quando usar, exemplos completos e explicação
status: accepted
kind: decision
date: 2026-12-02
task: T62
builds_on: [ADR-T46-1, ADR-T47-1, ADR-T70-1]
amends: [ADR-T46-1]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T62-1 Verbete com quando usar, exemplos completos e explicação

## Context

O dono quer que cada verbete da Referência diga quando usar, traga
exemplos completos e explique a saída (T62, decisões de 2026-12-02). O
ADR-T46-1 só prevê um exemplo de até 6 linhas, embrulhado num `main`, com
uma saída gravada por verbete. Exemplos completos precisam de `struct`
com `friend`, `template` e especialização de `std::hash`, que não podem
ficar dentro de `main`. Os ~240 verbetes existentes só migram na T72.
O `rope` precisa apontar para o manual do GCC, que não é o cppreference.

## Decision

1. **Campos opcionais em `Entry`** (`src/ref/model.ts`):
   `when?: string` (quando usar), `examples?: readonly Example[]` e
   `explain?: string` (como funciona e por que a saída é aquela).
   `Example = { title, code, input?, output }`; no rascunho
   (`ExampleDraft`) não há `output`. O exemplo curto (`example`, até 6
   linhas, ADR-T46-1) continua obrigatório.
2. **Exemplo completo tem até 30 linhas** (`EXAMPLE_MAX_LINES`) e é um
   programa inteiro: em C++ traz os próprios `#include` e `int main(`, e o
   oráculo compila o código como está, sem embrulhar; em Python roda como
   está. Valem as mesmas regras do exemplo curto: `-std=gnu++20 -O2
   -Wall` sem aviso, `pypy3` e `python3` com a mesma saída, Python 3.9
   (sintaxe e `POST_39_APIS`), `judge` do verbete.
3. **Saídas dos exemplos gravadas pelo oráculo** em
   `src/ref/<lang>/outputs.ts`, num segundo mapa
   (`CPP_EXAMPLE_OUTPUTS`/`PY_EXAMPLE_OUTPUTS`: `id → saídas na ordem dos
   exemplos`), só para verbetes com `examples`. `src/ref/join.ts` junta
   rascunho, saída e saídas dos exemplos (`joinEntry`).
4. **A tela mostra o que existe**: "quando usar" depois da complexidade,
   os exemplos completos depois da saída do exemplo curto (título,
   código com destaque, entrada, saída) e "como funciona" antes das
   armadilhas. Sem os campos, o cartão fica como antes.
5. **Busca**: o texto de `when` entra só no último nível do ranking
   (todos os termos em algum lugar), abaixo da assinatura.
6. **Link fora do site da linguagem**: o rótulo do link vem de
   `docsLabel(lang, link)`: o nome do site da linguagem (`LANG_DOCS`)
   quando o host é o dela, senão o próprio host (ex.: `gcc.gnu.org` no
   `rope`).
7. **`dataclass(slots=True)` e `kw_only=` são pós-3.9**: entram em
   `POST_39_APIS`. O verbete `dataclass` fica em Python 3.9 e cita
   `slots=True` como armadilha.

## Alternatives considered

- **Aumentar o limite do exemplo curto** — mistura o lembrete rápido com o
  programa completo e quebra o teste de 6 linhas dos verbetes existentes.
- **Embrulhar também o exemplo completo** — impede `friend`, `template` e
  `std::hash<...>` especializado, justamente o assunto da T62.
- **Chaves `id#n` no mapa de saídas existente** — o teste "every recorded
  output belongs to an entry" falharia; um segundo mapa é mais claro.

## Consequences

- A T72 migra os verbetes existentes preenchendo os mesmos campos.
- Mudar um exemplo completo exige `npm run ref:oracle -- <lang> --write`.
- O teste de link de C++ passa a aceitar o manual do GCC só para o
  `rope` (lista explícita no teste).

## Rollback plan

Remover os campos de `Entry`, `src/ref/join.ts`, os mapas de saídas dos
exemplos, o ramo do oráculo e os blocos novos do `RefScreen`, num
`revert(T62)` com um ADR `kind: rollback`.
