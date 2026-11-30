---
id: T67
title: Shell - ida e volta do parser em scripts
status: in-progress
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

### Casos reduzidos e testes

Testes em `tests/regressions/T67-shell-script-round-trip.test.ts`:

- **AC-1**: `the first fuzz counterexample is rejected, whole and reduced` e
  `the second fuzz counterexample is rejected as a reserved name`. O primeiro
  contraexemplo se reduz a `do() { [[ -f : ]]; }`; o segundo já é mínimo
  (`if() { $a; }`).
- **AC-2**: `parser rejects a function named with a reserved word`.
- **AC-3**: `npm run test:fuzz` sobre `src/shell/parse.prop.test.ts`.

### Decisão do AC-2 (parcial)

Com o bash 5.3.9, na fase de plano, `if`, `do`, `for`, `in`, `select` e `[[`
como `nome()` são erros de sintaxe: para essas palavras o nome é **inválido**.
`trap() { a; }` é aceito pelo bash; o app ainda pode rejeitá-lo por estar fora
do subconjunto (ADR-T39-1, ADR-T54-1).

Pendente de conferência com `bash -n -c`: `while`, `done`, `case`, `esac`,
`then`, `else`, `elif`, `fi`, `until`, `]]`, `{`, `}`, `getopts` e `eval`.
O gerador só é estreitado, e a decisão fechada, depois dessa conferência.
Vale conferir também `time` e `coproc`, que não estão em `RESERVED_WORDS`,
mas o gerador de nomes pode produzi-los.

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
- 2026-11-30 — BLOCKED (batch): falta conferir as palavras reservadas com
  `bash -n -c '<código>'`. O modo de permissão recusou todas as chamadas,
  inclusive `bash -n -c true`, embora `.batch/settings.json` tenha a regra
  `Bash(bash -n -c *)`. Não rodei o bash por outro comando (`timeout`, `env`,
  `python3`), porque isso contornaria a recusa. Feito: spec parcial e teste de
  regressão vermelho (3 testes falham porque o parser não rejeita o nome como
  reservado), só com os resultados de bash já registrados no plano. Parser e
  `src/shell/parse.prop.test.ts` não mudaram; `npm run test:fuzz` não rodou.
  Antes da mudança, `npm run check` passava na `main` (4818 testes e build).
  Correção recomendada: fazer a sessão aceitar `bash -n -c`, ou o dono rodar
  `bash -n -c '<nome>() { a; }'` para cada palavra pendente (ver *Decisão do
  AC-2*) e anotar aqui quais são erro de sintaxe.
  Observado no código: hoje o parser aceita `do() { a; }` e `in() { a; }`
  isolados. Em `a; do() { a; }` ele para no `do`, porque a palavra está em
  `CLOSERS`.
