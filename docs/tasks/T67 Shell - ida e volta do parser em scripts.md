---
id: T67
title: Shell - ida e volta do parser em scripts
status: review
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
  - Redação do lote de 2026-12-01: `env FC_SEED=… npm run test:fuzz` é
    recusado na sessão, e uma rodada verde não imprime a seed.
  - Por isso o AC-3 é: `npm run test:fuzz` verde na sessão, registrado no
    *Log*. Uma rodada com seed fixa fica como conferência manual do dono.
  - Uma falha de fuzz em outro módulo é registrada no *Log* (contraexemplo e
    seed) e não faz parte desta task.
- **AC-4**: nomes que o bash aceita continuam aceitos, e as palavras
  reservadas continuam sendo palavras-chave quando não vêm seguidas de `()`.

### Casos reduzidos e testes

- **AC-1**, em `tests/regressions/T67-shell-script-round-trip.test.ts`:
  - `the first fuzz counterexample is rejected, whole and reduced`;
  - `the second fuzz counterexample is rejected as a reserved name`.
  - O primeiro contraexemplo se reduz a `do() { [[ -f : ]]; }`; o segundo já
    é mínimo (`if() { $a; }`).
- **AC-2**:
  - `parser rejects a function named with a reserved word`, no mesmo arquivo
    de regressão;
  - `parser rejects a reserved function name after a list operator`, em
    `src/shell/parse.test.ts` (describe `shell parser reserved function
    names (T67 AC-2)`);
  - a propriedade `parser rejects every function named after a word bash
    rejects`, em `src/shell/parse.prop.test.ts`;
  - a propriedade de ida e volta `parseShell(formatShell(t)) equals t for
    script constructs` e a de `any generated AST`, com o gerador de nomes de
    função estreitado (ver *Gerador*).
- **AC-3**: `npm run test:fuzz` (roda todos os `*.prop.test.ts`).
- **AC-4**, em `src/shell/parse.test.ts`, no mesmo describe do AC-2:
  - `parser accepts functions named after builtins bash accepts`;
  - `parser accepts function names that only start with a reserved word`;
  - `parser still reads reserved words as keywords without ()`.

### Decisão do AC-2

Referência: bash 5.3.9, `bash -n -c '<nome>() { a; }'`, rodado pela sessão
de plano em 2026-12-01 (ver *Log*).

- **Erro de sintaxe no bash** (nome **inválido**): `if do for in select [[ ]]
  while done case esac then else elif fi until { } ! function time coproc`.
  O parser rejeita a definição, e o gerador deixa de produzir esses nomes.
- **Aceitos pelo bash**: `getopts eval trap`. Continuam aceitos como nome de
  função, como hoje. Esta task não os torna "reservados"; o app só os rejeita
  onde o ADR-T39-1 e o ADR-T54-1 já rejeitam (como comando, via
  `UNSUPPORTED_COMMANDS`).

A decisão é a do dono no plano do lote (bash como referência) e só aplica uma
regra do próprio bash ao subconjunto do ADR-T54-1. Por isso não há ADR novo.

### Contrato da implementação

Tudo em `src/shell/parse.ts`; nenhum tipo novo, nenhuma assinatura exportada
muda (o passo de modelos é pulado).

1. Nova constante de módulo, ao lado de `RESERVED_WORDS`:

   ```ts
   /** Words bash rejects as a function name, `if() { a; }` (T67, bash 5.3.9). */
   const RESERVED_FUNC_NAMES: ReadonlySet<string> = new Set([
     "if", "do", "for", "in", "select", "[[", "]]", "while", "done", "case",
     "esac", "then", "else", "elif", "fi", "until", "{", "}", "!",
     "function", "time", "coproc",
   ]);
   ```

2. Novo método na classe `Parser`:

   ```ts
   /** Throws when the next word is a reserved word used as a function name (`do() {`). */
   rejectReservedFuncName(): void
   ```

   Ele lê `this.peekUnquotedWord()`. Se a palavra estiver em
   `RESERVED_FUNC_NAMES` e, depois dela e de espaços (`isSpace`), o texto
   começar com `()`, lança
   `new ParseFailure(`${kw} é palavra reservada e não pode ser nome de função`)`.
   Senão, não muda `this.pos` e não lança.

3. Chamadas:
   - em `parseStage`, logo depois do teste `this.pos >= this.src.length` e
     antes do teste de `((`;
   - em `parseList`, no ramo `op === ";"`, depois dos testes de fim, `)` e
     `;;` e **antes** do `break` por `stopWords`/`CLOSERS` (senão `a; do() {
     a; }` para no `do` e o erro vira `sintaxe inesperada`).

4. `formatShell` não muda.

A mensagem precisa conter o nome e a palavra `reservada`, que é o que os
testes conferem: `/\b<nome>\b.*reservada/` no arquivo de regressão e
`toContain("<nome> é palavra reservada")` nos outros.

### Gerador

Em `src/shell/parse.prop.test.ts` (já no commit de testes):

- `BASH_REJECTED_FUNC_NAMES` lista as palavras da decisão, e
  `funcNameArb = identArb.filter((name) => !BASH_REJECTED_FUNC_NAMES.has(name))`.
- Só o nome dos dois `funcdef` (em `stageArb` e em `compoundArb`) passa a
  usar `funcNameArb`. `identArb` continua igual para variáveis e nomes
  aritméticos, e nenhum outro peso ou número de casos muda.

## Out of scope

- Construções de shell que o parser ainda não aceita.

## Files owned

- `src/shell/parse.ts`, o módulo de `formatShell` e seus testes
- `src/shell/parse.test.ts` (testes do AC-2 e do AC-4)
- `src/shell/parse.prop.test.ts`
- `tests/regressions/T67-shell-script-round-trip.test.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T67): specify script round trip fix` e
      `docs(T67): close the reserved function name decision`
- [x] tests — `test(T67): add regression test for script round trip` e
      `test(T67): add failing tests for reserved function names`
- [x] models — pulado: não há tipos nem assinaturas exportadas novas
- [x] behaviour — `fix(T67): reject reserved words as function names`
- [x] quality — pulado: nada mudou
- [x] docs — `docs(T67): record round trip log`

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
- 2026-12-01: bloqueio resolvido pela sessão de plano do lote, que rodou
  `bash -n -c '<nome>() { a; }'` no GNU bash 5.3.9:
  - erro de sintaxe: `if do for in select [[ ]] while done case esac then
    else elif fi until { } ! function time coproc`;
  - aceitos: `getopts eval trap`.
  Com isso a decisão do AC-2 foi fechada (ver *Decisão do AC-2*), e o AC-3
  foi redigido de novo, porque `env FC_SEED=…` é recusado na sessão.
  Conferências manuais do dono: a decisão dos nomes reservados e uma rodada
  de `npm run test:fuzz` com seed fixa.
- 2026-12-01: implementação.
  - **Bug:** o parser aceitava `do() { a; }` e `if() { $a; }`, que o bash
    rejeita. Depois de `;`, palavras como `do` encerravam a lista, e o erro
    não falava do nome.
  - **Causa:** o parser não tinha uma lista de nomes inválidos para função,
    e o gerador da propriedade produzia esses nomes.
  - **Correção:** `RESERVED_FUNC_NAMES` e `rejectReservedFuncName()` em
    `src/shell/parse.ts`, chamado em `parseStage` e em `parseList` depois de
    `;`, como no *Contrato da implementação*. `formatShell` não mudou.
  - **Teste de regressão:**
    `tests/regressions/T67-shell-script-round-trip.test.ts`.
  - **Passos pulados:** modelos (não há tipos nem assinaturas exportadas
    novas) e qualidade (nada mudou; os limiares de `src/shell/**` ficam como
    estão).
  - **Gates:** `npm run test:fuzz` verde (43 arquivos, 304 testes);
    `npm run check` verde (239 arquivos, 4841 testes e build);
    `npm run coverage` verde (`src/shell`: statements 98,96%, branches
    96,08%, linhas 99,32%). `npm run test:e2e` não rodou, porque nada em
    `src/ui/` mudou.
  - Sem desvios do spec e sem ADR novo.
