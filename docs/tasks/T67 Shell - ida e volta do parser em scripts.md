---
id: T67
title: Shell - ida e volta do parser em scripts
status: ready
depends_on: []
branch: fix/shell-script-round-trip
adrs: []
tags: [task, bug]
---

# T67 Shell - ida e volta do parser em scripts

## Goal

`parseShell(formatShell(t))` devolve `t` para toda árvore de construções
de script que o gerador do teste de propriedade produz e o app aceita.

## Evidência

Em 2026-11-28, `npm run test:fuzz` falhou em
`src/shell/parse.prop.test.ts`, no teste
`parseShell(formatShell(t)) equals t for script constructs` (T54 AC-1).
As sessões da T60 e da T61 registraram a falha, e nenhuma das duas mudou o
parser. Contraexemplos formatados:

```text
for (( ; ;  )); do "$((0))"; done; do() { [[ -f : ]]; } && a() { (( 0 )); }
```

```text
if() { $a; }
```

O primeiro está no *Log* da T60 (falha depois de 16323 casos); o segundo,
no *Log* da T61. As notas não registram as seeds. O `npm run check`, com a
seed fixa (ADR-T37-1), passou.

## Hipótese (não confirmada)

Uma função com nome de palavra reservada (`do`, `if`) é formatada de um
jeito que o parser lê como a palavra reservada. Falta decidir se o gerador
produz uma árvore inválida ou se o parser ou o formatador está errado.

## Spec

Fluxo de regressão do `AGENTS.md`: reproduzir, reduzir, teste vermelho,
corrigir.

- **AC-1**: os dois contraexemplos são reduzidos, e o teste de regressão
  guarda o **texto e a árvore literais** em
  `tests/regressions/T67-shell-script-round-trip.test.ts`.
- **AC-2**: o passo de spec decide, com o comportamento do bash como
  referência, se um nome de função igual a uma palavra reservada é válido,
  e registra a decisão. Se for inválido, o parser o rejeita e o gerador
  deixa de produzi-lo, sem reduzir os outros casos gerados. Se for válido,
  a ida e volta funciona.
- **AC-3**: a propriedade passa no `npm run test:fuzz`; a seed usada fica
  no *Log*.

## Out of scope

- Construções de shell que o parser ainda não aceita.

## Files owned

- `src/shell/parse.ts`, o módulo de `formatShell` e seus testes
- `src/shell/parse.prop.test.ts`
- `tests/regressions/T67-shell-script-round-trip.test.ts`

## Subtasks (one commit each)

- [ ] spec — `docs(T67): specify script round trip fix`
- [ ] tests — `test(T67): add regression test for script round trip`
- [ ] models — pulado se não houver tipos novos
- [ ] behaviour — `fix(T67): …`
- [ ] quality — `chore(T67): pass check`
- [ ] docs — `docs(T67): record round trip log`

## Log

- 2026-11-28: criada na revisão do lote, a partir das falhas de fuzz
  registradas pela T60 e pela T61.
