---
id: T27
title: GDB - interpretador e tabela de linhas
status: review
depends_on: [T26]
branch: task/T27-gdb-interpreter
adrs: [ADR-T27-1]
tags: [task]
---

# T27 GDB - interpretador e tabela de linhas

## Goal

A base da sessão GDB simulada: um **interpretador** de um subconjunto de
C++ que roda um programa com uma entrada e para nas mesmas linhas que o
gdb para (`next`, `step`, `finish`), com um **oráculo** que confere isso
contra o gdb e o g++ reais. Não há tela nesta task. O motor de sessão, o
treino Sessão e o modo "executar" do Aprender ficam na
[[T53 GDB - sessão simulada]], que depende desta.

**Divisão (decisão do dono, 2026-11-26):** a T27 original era grande
demais para uma sessão. Ela foi dividida em duas: esta (AC-1, AC-2 e
AC-4 do rascunho original) e a T53 (AC-3, AC-5, AC-6 e AC-7).

## Spec

As regras exatas (subconjunto, semântica, eventos de linha, paradas,
memória e oráculo) estão em [[ADR-T27-1 Interpretador de C++ e tabela de linhas do gdb]].
As paradas de referência foram **gravadas do gdb 18.1 real** no passo de
testes (`npm run gdb:oracle -- --interp --write`) e ficam em
`src/gdb/interp/programs/recorded.ts`: 31 programas, 75 roteiros.

- **AC-1**: **Interpretador** em `src/gdb/interp/`, TypeScript puro e
  determinístico, do subconjunto da seção 1 do ADR (tipos inteiros,
  `char`, `bool`, arrays 1D/2D, structs, ponteiros, funções e recursão,
  `if`/`else if`/`else`, `for`, `while`, `break`, `continue`, `cin >>`
  de inteiros, `char` e palavras, `cout <<`), com a semântica da seção 2:
  memória no modelo da T26; índice fora do array dentro de um objeto não
  falha; ponteiro nulo, fora da memória ou pilha estourada dão SIGSEGV;
  divisão ou resto por zero e `MIN / -1` dão SIGFPE; limite de passos.
  - Testes: `src/gdb/interp/parser.test.ts` ("parser accepts every
    catalog program", "parser accepts every integer type name", "parser
    accepts the documented constructs together", "parser rejects <caso>
    at line <n>" para 25 casos, "compile error is an Error named
    CompileError with the line in it");
    `src/gdb/interp/trace.test.ts` ("interpreter <id> run to the end
    matches g++ output and exit", um por programa; inclui `null-deref`,
    `far-pointer`, `div-zero`, `rem-overflow`, `struct-overflow`,
    `int-semantics`, `cin-eof`, `read-kinds`, `wide-types`);
    `src/gdb/interp/run.prop.test.ts` ("division and remainder truncate
    toward zero and trap like x86", "unsigned int arithmetic wraps modulo
    2^32", "signed overflow wraps in two's complement and assignment
    truncates"); `src/gdb/interp/run.test.ts` ("step limit ends a session
    stuck in an infinite loop", "deep recursion stops with SIGSEGV in the
    recursive function at its header line", "locals read as zero and are
    visible in their whole block", "start throws CompileError outside the
    subset").
- **AC-2**: **Tabela de linhas:** as paradas de `start`, `next`, `step`
  e `finish` seguem as seções 3 e 4 do ADR (cabeçalho do `for` e do
  `while` a cada volta, `return` e depois o `}` da função, retorno no meio
  da linha do chamador, `finish` com valor, parada em
  `__libc_start_call_main` depois do `main`, parada no sinal) e são
  iguais às gravadas do gdb real.
  - Testes: `src/gdb/interp/trace.test.ts` ("interpreter <id> script
    <script> stops where gdb stopped", um por roteiro gravado: 75);
    `src/gdb/interp/run.prop.test.ts` ("next stops at the for header once
    per iteration and once more on the failing check").
- **AC-3**: **API de execução** (`src/gdb/interp/run.ts`), que a T53 vai
  usar: carregar um programa e uma entrada (`startSession`, que já faz o
  `start`); avançar por `step`, `next` e `finish` (com o valor devolvido);
  ler variáveis de qualquer quadro (`memory(level)`, um `MemoryState` da
  T26) e a pilha de quadros (`frames()`); saber a parada atual
  (`current`), a saída já impressa (`output`) e o fim (código de saída,
  sinal ou limite de passos); erros do gdb para `finish` no `main` e para
  comandos depois do fim.
  - Testes: `src/gdb/interp/run.test.ts` ("start stops at the first
    recorded line of main with no arguments", "step enters a user function
    and next steps over it", "frames list the call stack innermost first
    with the call line of each caller", "finish returns to the caller with
    the value formatted like print", "finish after a call whose result is
    discarded stops at the next line with the value", "finish in main is
    an error and the position stays", "memory exposes each frame's
    variables to the T26 evaluator", "memory hides a for variable outside
    the loop and shows it inside", "globals are visible in every frame",
    "memory throws RangeError for a level outside the stack", "output
    holds what cout already wrote", "main return stops in
    __libc_start_call_main and the next command exits", "commands after
    the end report that the program is not being run", "a signal stops in
    the faulting frame and the next command ends with it").
- **AC-4**: **Oráculo de linhas** (`npm run gdb:oracle`, suíte 6 de
  `scripts/gdb-oracle.mjs`, fora do `check`; seção 6 do ADR):
  - compila cada programa de `src/gdb/interp/programs/catalog.ts` com
    `g++ -g -O0 -std=c++17`;
  - roda no gdb real os roteiros de `step`, `next` e `finish` e compara,
    passo a passo, a linha, a função, os argumentos e a profundidade de
    cada parada (e o sinal e o valor do `finish`) com a gravação e com o
    interpretador (`src/gdb/interp/trace.ts`);
  - compara também a saída do programa (rodado sem gdb) e o sinal ou
    código de saída;
  - 31 programas (mínimo 20), cobrindo `for`, `while`, recursão, `return`
    no meio da função, struct, array, ponteiro, SIGSEGV e SIGFPE.
  - Testes: `src/gdb/interp/trace.test.ts` ("oracle catalog has at least
    20 programs, each recorded with every script", "oracle catalog covers
    for, while, recursion, early return, struct, array, pointer, SIGSEGV
    and SIGFPE", "program source joins the lines and ends with a
    newline"), mais `npm run gdb:oracle` verde, com o resultado no *Log*.

## Implementação (contrato para os passos 4–7)

Arquivos novos em `src/gdb/interp/`. Os nomes exportados abaixo são os que
os testes importam; o resto é recomendação.

- `errors.ts`:
  - `export class CompileError extends Error { readonly line: number;
    constructor(line: number, message: string) }`, com `name =
    "CompileError"`. A linha é a do comando ou declaração que sai do
    subconjunto (1 para cabeçalho errado e para programa sem `main`).
- `lexer.ts` (recomendado): `tokenize(source: string): Token[]`, cada
  token com `line`.
- `ast.ts` (recomendado): tipos do programa. Use `CType`/`StructType` de
  `../memory` para os tipos de dados. Sugestão:
  `ProgramAst = { structs: ReadonlyMap<string, StructType>; globals:
  GlobalDecl[]; functions: ReadonlyMap<string, FunctionDef> }`;
  `FunctionDef = { name; returnType: CType | "void"; params: { name;
  type: CType }[]; body: Stmt[]; line: number /* cabeçalho */; endLine:
  number /* } */ }`; `Stmt` com `kind` `decl | expr | if | for | while |
  break | continue | return | cin | cout`, cada um com `line` (o `if`
  guarda a linha de cada `else if`), e `Expr` com `kind` por operador.
  Guarde em cada comando de expressão se ele é uma chamada inteira
  (`f(x);`), por causa da regra do `finish`.
- `parser.ts`: `export function parseProgram(source: string):
  ProgramAst`. Faz a checagem de layout e de tipos da seção 1 do ADR e
  lança `CompileError`.
- `machine.ts` (recomendado): executor com gerador, para pausar entre
  eventos: `class Machine { constructor(program: ProgramAst, input:
  string, options: Required<SessionOptions>); run(): Generator<ExecEvent,
  ExitStatus>; readonly output: string; frames(): FrameInfo[];
  memory(level: number): MemoryState }` com `ExecEvent = { kind: "line";
  line: number; depth: number } | { kind: "call"; depth: number } | {
  kind: "return"; depth: number; value: string | undefined;
  statementCall: boolean } | { kind: "fault"; signal: Signal }`. A
  memória e a aritmética seguem a seção 2 do ADR (use `sizeOf`,
  `alignOf`, `structLayout`, `writeLittleEndian`, `readLittleEndian` e
  `formatValue`/`formatCharLiteral` da T26).
- `run.ts` (AC-3), exportando exatamente:
  ```ts
  export type Signal = "SIGSEGV" | "SIGFPE";
  export type ExitStatus =
    | { readonly kind: "exited"; readonly code: number }
    | { readonly kind: "signaled"; readonly signal: Signal }
    | { readonly kind: "step-limit"; readonly limit: number };
  export type FrameArg = { readonly name: string; readonly value: string };
  export type FrameInfo = {
    readonly level: number; // 0 = mais interno
    readonly func: string;
    readonly line: number; // do chamador: a linha da chamada; 0 no quadro da libc
    readonly args: readonly FrameArg[];
  };
  export type StopEvent =
    | { readonly kind: "stop"; readonly frame: FrameInfo; readonly depth: number;
        readonly signal?: Signal; readonly value?: string }
    | { readonly kind: "end"; readonly exit: ExitStatus };
  export type CommandResult =
    | { readonly ok: true; readonly event: StopEvent }
    | { readonly ok: false; readonly error: string };
  export type SessionOptions = { readonly stepLimit?: number; readonly stackSize?: number };
  export const DEFAULT_STEP_LIMIT = 100_000;
  export const DEFAULT_STACK_SIZE = 1_048_576;
  export const ERR_NOT_RUNNING = "The program is not being run.";
  export const ERR_FINISH_OUTERMOST = '"finish" not meaningful in the outermost frame.';
  export const LIBC_FRAME = "__libc_start_call_main";
  export interface InterpSession {
    readonly current: StopEvent; // a parada atual ou o fim; não muda num comando com erro
    readonly output: string;
    frames(): readonly FrameInfo[]; // [] depois do fim; [{0, LIBC_FRAME, 0, []}] na parada da libc
    memory(level?: number): MemoryState; // padrão 0; RangeError fora de [0, frames().length)
    step(): CommandResult;
    next(): CommandResult;
    finish(): CommandResult;
  }
  export function startSession(source: string, input: string, options?: SessionOptions): InterpSession;
  ```
  `stop` sem `signal`/`value` não tem essas chaves (ou as tem
  `undefined`). Na parada da libc, `depth` é 3 e `memory(0)` só tem as
  globais. A parada por estouro de pilha (stackSize pequeno) é no quadro
  novo, na linha do cabeçalho da função.
- `trace.ts` (AC-4, usado pelos testes e pelo oráculo), exportando:
  - `export function programSource(program: InterpProgram): string` —
    `program.lines.join("\n") + "\n"`;
  - `export function traceScript(program: InterpProgram, script:
    OracleScript): RecordedEvent[]` — `startSession(programSource(p),
    p.input)`; o primeiro evento é `current`; roda `script.commands` e
    depois repete `script.thenRepeat` (até 300 vezes, como o oráculo),
    parando no primeiro evento de fim. Converte cada parada para
    `{ kind: "stop", func, args: args.map(a => `${a.name}=${a.value}`).join(", "), line, depth }`
    mais `signal`/`value` quando existem; `exited`/`signaled` viram
    `{ kind: "exited", code }`/`{ kind: "signaled", signal }`. Um comando
    com erro ou um fim `step-limit` lança `Error`.
  - `export function runToEnd(program: InterpProgram): { output: string;
    end: RecordedEnd }` — `next` até o fim; `step-limit` lança `Error`.
- Já existem (passo 3) e **não mudam**: `programs/catalog.ts` (programas,
  roteiros e os tipos `StepCommand`, `OracleScript`, `InterpProgram`,
  `RecordedEnd`, `RecordedStop`, `RecordedEvent`, `RecordedProgram`) e
  `programs/recorded.ts` (gerado; nunca editar à mão).

## Out of scope

- Tudo da T53: motor de sessão (breakpoints, watch, print), treino
  Sessão, modo "executar" do Aprender e a árvore.
- C++ além do subconjunto: templates, STL, classes com métodos,
  exceções (exceto `catch throw` da T25, que continua gravado), ponto
  flutuante e entrada/saída formatada.
- Assembly, threads e TUI.

## Files owned

- `src/gdb/interp/` (novo), com `src/gdb/interp/programs/`
- `scripts/gdb-oracle.mjs` (suíte nova; as cinco que já existem ficam
  como estão)
- `vite.config.ts`, só para **subir** limiares de cobertura no passo 6, se
  a cobertura subir. `src/gdb/**` exige 99/99/100/96: o passo 6 pode
  acrescentar testes novos em `src/gdb/interp/` para cobrir ramos (sem
  mudar os existentes); baixar limiar exige ADR.

## Subtasks (one commit each)

- [x] spec: ADR-T27-1 (subconjunto, modelo de execução e tabela de linhas) e testes nomeados
- [x] tests: programas, suíte 6 do oráculo, gravação e testes vermelhos
- [x] models
- [x] behaviour
- [x] quality: `npm run check`, coverage e `npm run gdb:oracle`
- [x] docs: *Log* e status `review`; o ADR-T27-1 segue `proposed` até a
  revisão do dono (ver *Log*)

## Notas para o batch

- **Tamanho:** já dividida (ver *Goal*). Ainda é a maior do batch de
  2026-11-26.
- **Bloquear se:** uma construção do subconjunto não tiver tabela de
  linhas estável entre o g++ e o simulador. Nesse caso, tire a
  construção do subconjunto e registre num ADR.
- **Fase 2:** os testes e `recorded.ts` são fixos. `npm run gdb:oracle --
  --interp` confere só a suíte 6 (rápido); `--show <id>` imprime as
  paradas gravadas de um programa com o código numerado. Nunca rode
  `--interp --write` na fase 2.

## Log

- 2026-12-01 — Spec (batch, fase 1). Gravação feita com GNU gdb 18.1
  (Fedora 18.1-1.fc44) e g++ 16.2.1 20261029: 31 programas, 75 roteiros,
  todos estáveis numa segunda execução (`--interp` sem `--write`: 75/75
  iguais à gravação).
- 2026-12-01 — Achado do oráculo: sem configuração, o `step` do gdb entra
  em `std::operator>><char>` (`/usr/include/c++/16/istream`) no `cin >>`
  de array de `char`. A suíte usa `skip -rfu ^std::` (ADR-T27-1, seção 4).
  `skip -gfi /usr/include/*` não serve: o `*` não atravessa `/`.
- 2026-12-01 — UNATTENDED CHOICE: o subconjunto exato (sem `?:`, bits,
  casts, `sizeof`, `const`, referências) e as regras de layout ficam como
  no ADR-T27-1, que segue `proposed` até a revisão do dono.
- 2026-12-01 — UNATTENDED CHOICE: valores fora do que o oráculo grava
  ficam definidos no ADR para não haver escolha na fase 2: variáveis não
  inicializadas valem 0, pilha de 1 MiB com 16 bytes por quadro, parada do
  estouro de pilha na linha do cabeçalho, limite de 100 000 eventos.
- 2026-12-01 — Testes (passo 3): `parser.test.ts`, `run.test.ts`,
  `run.prop.test.ts` e `trace.test.ts` falham com `Cannot find module
  './errors'`/`'./trace'` (interpretador ausente), como esperado. Os
  testes do resto do repositório seguem verdes. `npm run gdb:oracle`:
  prefixes 159/159, transcripts 42/42, equivalences 119/119, format 99/99,
  output 54/54, interp runs 75/75 contra a gravação; a única falha é
  `src/gdb/interp/trace.ts is missing`. Os erros de lint dos testes novos
  vêm só dos módulos que ainda não existem.
- 2026-12-01 — Implementação (batch, fase 2, passos 4–7, um commit por
  passo). Além dos arquivos do contrato há `types.ts` (regras de inteiros
  de C usadas pelo parser e pelo executor) e `input.ts` (o `cin`). O
  executor guarda os geradores das funções numa pilha própria, então a
  recursão do programa não aprofunda a pilha do JavaScript. Os testes do
  contrato, `programs/`, o oráculo e o ADR não mudaram.
- 2026-12-01 — Passo 6: `semantics.test.ts` (novo) cobre regras do ADR que
  nenhum programa gravado exercita (falhas do `cin`, conversões com e sem
  sinal, erros de tipo, argumentos do `bt`, casos de `finish`). Sem ele,
  `src/gdb/**` ficava abaixo dos limiares. No mesmo commit, o argumento
  `char *` passou a aparecer até o `'\0'`, sem o corte em 200 caracteres
  que o passo 5 tinha.
- 2026-12-01 — Gates: `npm run check` verde (243 arquivos, 5082 testes e
  build). `npm run coverage` verde; o agregado de `src/gdb/**` é
  99,2/96,93/100/99,57 (comandos/ramos/funções/linhas) e subiu sem passar
  de um inteiro, então os limiares e o `vite.config.ts` ficam como estão.
  `npm run test:fuzz`: 44 arquivos, 307 testes verdes. `npm run
  gdb:oracle` completo (depois do passo 5): prefixes 159/159, transcripts
  42/42, equivalences 119/119, format 99/99, output 54/54, interp runs
  75/75; a suíte 6 rodou de novo depois do passo 6: 31 programas, 75/75.
  `recorded.ts` não mudou. `test:e2e` não rodou: a task não mexe em
  `src/ui/`.
- 2026-12-01 — ADR-T27-1 continua `proposed`: o *Log* da fase 1 diz que ele
  espera a revisão do dono, e um ADR `accepted` não pode mais ser
  reescrito. Para aceitar, basta mudar o `status`.
- 2026-12-01 — UNATTENDED CHOICE (não conferida pelo oráculo): os
  argumentos de uma chamada são avaliados do último para o primeiro, como o
  g++ costuma fazer em x86-64; o ADR não diz a ordem. Só aparece quando
  dois argumentos da mesma chamada têm efeito ou falham (ex.: com
  `f(g(), h())`, o `step` entra primeiro em `h`). Nenhum programa do
  catálogo tem esse caso: a T53 não deve usá-lo sem gravar um.
- 2026-12-01 — UNATTENDED CHOICE: fora do subconjunto, com `CompileError`:
  retorno de struct, comentários, bloco `{…}` solto, lista sem as chaves
  internas, `0` como ponteiro nulo, `cin` de `char *` e objetos (ou o total
  das globais ou das locais de uma função) acima de 16 MiB.
- 2026-12-01 — UNATTENDED CHOICE: valores que o ADR não fixa. Função não
  `void` que chega ao `}` sem `return` devolve 0. No `cin`, texto que não é
  número grava 0 e número fora da faixa grava o limite do tipo, ambos com o
  `cin` em falha (como no padrão do C++). Um argumento `char *` fora da
  memória aparece como `ADDR <error: Cannot access memory at address
  ADDR>`. Entre as globais e a pilha há uma folga do tamanho do maior
  quadro, onde ficam os argumentos do quadro que estoura a pilha; um
  ponteiro para ela não dá SIGSEGV.
- 2026-12-01 — Limites de fidelidade a conferir antes de a T53 depender
  deles (nenhum programa gravado os cobre): `for (;;)` e `while (true)`
  seguem à risca a seção 3 do ADR (evento no cabeçalho na entrada e a cada
  volta), e o g++ `-O0` pode diferir; um argumento `char *` com muitos
  caracteres repetidos ou muito longo aparece inteiro, sem as abreviações
  que o gdb pode usar (`<repeats N times>`, `...`).
