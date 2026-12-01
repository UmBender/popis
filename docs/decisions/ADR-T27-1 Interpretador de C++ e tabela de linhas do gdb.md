---
id: ADR-T27-1
title: Interpretador de um subconjunto de C++ e tabela de linhas do gdb
status: proposed
kind: decision
date: 2026-12-01
task: T27
builds_on: [ADR-0002, ADR-T25-1, ADR-T26-1]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T27-1 Interpretador de um subconjunto de C++ e tabela de linhas do gdb

## Context

A sessão GDB simulada (T53) precisa rodar no navegador (ADR-0002) um
programa C++ com uma entrada e parar exatamente nas linhas em que o GNU gdb
18.1 para com `step`, `next` e `finish` sobre um binário do g++ 16.2
compilado com `-g -O0 -std=c++17`. Não dá para rodar o gdb nem o g++ no
navegador. A tabela de linhas real depende do código que o g++ gera para
cada construção. Por isso o subconjunto de C++ e o layout do código-fonte
precisam ser restritos o bastante para que um modelo pequeno reproduza as
paradas, e um oráculo precisa conferir o modelo contra o gdb real.

As paradas foram gravadas do gdb real em 2026-12-01 (31 programas, 75
roteiros) antes de existir o interpretador. As regras abaixo descrevem o
que essa gravação mostra; a gravação é a referência, não estas frases.

## Decision

### 1. Subconjunto de C++ (rejeitado com `CompileError` fora dele)

- **Cabeçalho:** o programa começa com `#include <iostream>` e
  `using namespace std;`. Nenhuma outra diretiva de pré-processador.
- **Tipos:** `bool`, `char`, `signed char`, `unsigned char`, `short`,
  `unsigned short`, `int`, `unsigned int` (ou `unsigned`), `long`,
  `unsigned long`, `long long`, `unsigned long long`; ponteiros (`T *`,
  `T **`…); arrays de tamanho literal inteiro (1D e 2D); `struct` com
  campos desses tipos (incluindo arrays, ponteiros e outras structs já
  declaradas). Fora: ponto flutuante, `string`, STL, `class`, métodos,
  referências (`T &`), templates, `auto`, `const`, `typedef`, enums.
- **Global:** definições de `struct`, variáveis globais (sem inicializador
  ou com inicializador constante: literal ou lista `{…}` de literais) e
  funções. Uma função só é usada depois de definida (sem protótipos).
  `int main()` é obrigatório e não tem parâmetros.
- **Parâmetros:** `T nome`, `T *nome`, `T nome[]` (vira ponteiro, como em
  C) e struct por valor.
- **Comandos:** declaração (um ou mais declaradores, com ou sem
  inicializador `= expr` ou `= {…}`), expressão, `if`/`else if`/`else`,
  `for (init; cond; inc)` (cada parte pode ser vazia; `init` pode ser
  declaração), `while`, `break`, `continue`, `return [expr];`,
  `cin >> lvalue >> …;` e `cout << expr << …;` (com `endl`).
- **Expressões:** literais inteiros decimais sem sufixo (tipo `int` se
  couber, senão `long`), literais de char com escapes (`'\0'`, `'\n'`,
  `'\t'`, `'\\'`, `'\''`), literais de string só no `cout`, `true`,
  `false`, `nullptr`; `+ - * / %`, comparações, `&& || !` (com curto
  circuito), `= += -= *= /= %=`, `++`/`--` pré e pós, `-` e `+`
  unários, `&`, `*`, `[]`, `.`, `->`, chamadas e parênteses. Fora:
  `?:`, operadores de bits e deslocamento (fora do `<<` do `cout`),
  casts, `sizeof`, vírgula.
- **Layout (necessário para a tabela de linhas):** no máximo um comando
  por linha e cada comando termina na linha em que começa; o `{` fica no
  fim da linha do cabeçalho (`if`, `else`, `for`, `while`, função,
  `struct`); o corpo de `if`/`else`/`for`/`while` é sempre um bloco
  `{…}`; `} else {` e `} else if (…) {` ficam numa linha só; o `}` que
  fecha um bloco fica sozinho na sua linha (`};` no caso da struct).
- **Tipagem:** um nome não declarado, uma função não definida, `cin` de
  algo que não seja inteiro, `char` ou array de `char`, e `cout` de
  ponteiro que não seja `char *` são erros de compilação.

### 2. Semântica

- **Inteiros:** promoções e conversões aritméticas usuais de C na LP64
  (como `src/gdb/expr.ts`), com `BigInt`; estouro dá a volta em
  complemento de dois (com e sem sinal); atribuição converte para o tipo
  do destino truncando os bits. Divisão e resto truncam para zero.
  Divisor zero ou `MIN / -1` e `MIN % -1` no tipo promovido dão SIGFPE.
  Comparações e `!` têm tipo `bool`.
- **Ponteiros:** `p + n` anda `n * sizeof(*p)` bytes; `p - q` dá a
  diferença em elementos (`long`); comparação de ponteiros compara
  endereços. Arrays decaem para ponteiro em expressões e argumentos.
- **Memória (modelo da T26):** um único `Uint8Array` little-endian com
  base `0x10000`. As globais vêm primeiro, na ordem de declaração,
  alinhadas como em `buildMemoryState` e zeradas antes de receberem o
  inicializador. A pilha ocupa os últimos `stackSize` bytes (padrão
  1 MiB) e cresce para baixo; cada quadro reserva seus parâmetros e todas
  as variáveis locais da função (cada uma alinhada ao seu `alignOf`, sem
  sobreposição) mais 16 bytes, e a memória do quadro é zerada ao ser
  reservada, de modo que uma variável sem inicializador vale 0. O layout
  das structs é o de `structLayout` (T26), então um índice fora do array
  dentro de uma struct escreve no campo vizinho sem falhar. Acesso ao
  endereço 0 ou fora de `[base, base + tamanho)` dá SIGSEGV. Uma chamada
  cujo quadro não cabe no que resta da pilha dá SIGSEGV; a parada é no
  quadro novo (já contado na profundidade), na linha do cabeçalho da
  função, com os argumentos passados.
- **Entrada:** `cin >>` pula espaços em branco. Inteiro: sinal opcional e
  dígitos decimais (as entradas dos programas cabem no tipo). `char`: o
  próximo caractere que não é espaço. Array de `char`: a próxima palavra
  seguida de `'\0'`, sem limite de tamanho, como em C. Uma leitura que
  encontra o fim da entrada deixa o destino como estava e põe o `cin` em
  falha; depois disso toda leitura deixa o destino como estava (confere
  com o g++: programa `cin-eof`).
- **Saída:** `cout <<` escreve inteiros em decimal, `char` como o
  caractere, `bool` como `1`/`0`, string literal, array de `char` e
  `char *` até o `'\0'`; `endl` escreve `"\n"`. A saída é registrada
  sem buffer: tudo o que já foi escrito aparece na hora, mesmo que o
  programa morra depois (o oráculo roda o binário com `stdbuf -o0`).
- **Fim:** o código de saída é o valor do `return` do `main` (`& 0xff`),
  ou 0 se o `main` chega ao `}`. SIGSEGV e SIGFPE terminam o programa.

### 3. Eventos de linha (a tabela de linhas do g++ -O0)

O interpretador gera um **evento de linha** `(linha, quadro)` sempre que a
execução chega ao início de uma entrada da tabela de linhas:

1. no início de cada comando com código: expressão, declaração com pelo
   menos um inicializador, `cin`, `cout`, `return`, `break`,
   `continue`, `if` (linha do `if`) e cada `else if` avaliado (linha do
   `} else if`);
2. no início de um `for` (linha do `for`, antes do `init`) e de um
   `while` (linha do `while`); a primeira avaliação da condição não gera
   outro evento;
3. no fim de cada volta do corpo de um laço (inclusive por `continue`):
   evento na linha do `for` (incremento e condição) ou do `while`
   (condição);
4. no `}` que fecha a função, quando a execução chega ao fim do corpo ou
   depois de um `return` (o `return` gera o seu evento e depois o do
   `}`).

Não geram eventos: declaração sem inicializador, `else`, as chaves de
blocos internos, definições de struct, globais e o cabeçalho da função (o
prólogo é pulado). O primeiro evento de uma função chamada é o do seu
primeiro comando com código (ou do `}`, se não houver nenhum).

### 4. Paradas (semântica do gdb sobre os eventos)

A posição atual é `(quadro F, linha L)`. A **profundidade** é o número de
quadros que o `bt` mostra (o `main` sozinho é 1).

- **start:** para no primeiro evento do `main`.
- **next:** executa até um evento no quadro F com linha diferente de L.
  Eventos em quadros mais internos são ignorados. Se F retorna, a
  execução continua "no meio da linha" do chamador: F passa a ser o
  chamador, L passa a ser a linha da chamada, e a regra continua (por
  isso, depois do `}` de uma função, a parada é na próxima linha do
  chamador, ou numa nova chamada da mesma linha no caso do `step`).
- **step:** como `next`, mas uma chamada de função do programa para no
  primeiro evento da função chamada. Funções do `std` (`cin`, `cout`)
  nunca são entradas: o oráculo usa `skip -rfu ^std::`, porque sem isso o
  gdb entra no `operator>>` de `char *` do cabeçalho `<istream>`.
- **finish:** no `main` é o erro `"finish" not meaningful in the outermost
  frame.` e a posição não muda. Fora dele, executa até o quadro F
  retornar. Se a chamada é a expressão inteira de um comando de expressão
  (`f(x);`, com o resultado descartado), a parada é no próximo evento do
  chamador; senão, a parada é na linha da chamada, no meio dela. Se a
  função não é `void`, a parada traz `value`, o valor devolvido formatado
  como `print` (`formatValue` da T26 com `topLevel: true`).
- **Fim do main:** um comando que sai do `}` do `main` para numa parada
  sem linha: função `__libc_start_call_main`, argumentos vazios, linha 0,
  profundidade 3. O comando seguinte (qualquer um) termina o programa com
  o código de saída.
- **Sinal:** se um comando provoca SIGSEGV ou SIGFPE, a parada é no
  quadro mais interno, na linha do comando que falhou, com `signal`. O
  comando seguinte (qualquer um) termina o programa com esse sinal.
- **Depois do fim:** todo comando é o erro `The program is not being
  run.`.
- **Argumentos** de cada quadro, como no `bt`: `nome=valor`, separados por
  `", "`. Inteiro, `bool` e `char` como o `print` da T26 (`98 'b'`);
  ponteiro como `0x0` ou `ADDR`; `char *` não nulo como `ADDR "texto"`
  (até o `'\0'`, escapes de `formatCharLiteral`); struct como `...`.
- **Limite de passos:** cada evento de linha conta um passo; ao passar de
  `stepLimit` (padrão 100 000) a sessão termina com
  `{ kind: "step-limit" }`. Todo laço gera ao menos um evento por volta.

### 5. Variáveis visíveis

`memory(level)` devolve um `MemoryState` da T26 sobre a memória da sessão,
com as globais, os parâmetros e as variáveis locais de todos os blocos que
contêm a linha atual daquele quadro (a variável do `init` de um `for`
pertence ao `for`); o nome mais interno esconde o de fora. Uma variável
vale em todo o seu bloco, como no gdb. Assim `evalExpr` e
`evalGdbCommand` da T26 funcionam sobre a sessão sem mudança.

### 6. Oráculo (`npm run gdb:oracle`, suíte 6)

- Os programas ficam em `src/gdb/interp/programs/catalog.ts`; cada um tem
  uma entrada e roteiros (`next` até o fim, `step` até o fim e, quando faz
  sentido, um roteiro com `finish`).
- `npm run gdb:oracle -- --interp --write` compila cada programa com
  `g++ -g -O0 -std=c++17`, roda cada roteiro no gdb real (`start <
  in.txt`, `skip -rfu ^std::`, `bt` depois de cada comando) e grava em
  `src/gdb/interp/programs/recorded.ts` as paradas (função, argumentos com
  endereços mascarados como `ADDR`, linha, profundidade, sinal e valor do
  `finish`), a saída do binário rodado sem gdb e o fim. Funciona antes de
  o interpretador existir. `--show <id>…` imprime as paradas gravadas.
- `npm run gdb:oracle` (e `-- --interp`) confere o gdb ao vivo contra a
  gravação e o interpretador (`src/gdb/interp/trace.ts`) contra os dois.
- Os testes unitários usam a gravação como dados; ela nunca é editada à
  mão nem ajustada para o interpretador passar.

## Alternatives considered

- **Rodar gdb e g++ em WebAssembly** — pesado demais para o app e sem
  ptrace no navegador.
- **Gravar o trace completo de cada programa e só reproduzir** — não serve
  para programas e entradas novos da T53, e não deixa ler variáveis em
  qualquer parada.
- **Pré-executar o programa inteiro e guardar um snapshot da memória por
  evento** — simples de navegar, mas a memória cresce com o número de
  eventos; um executor que pausa (gerador) guarda só o estado atual.
- **Modelar instruções e endereços (uma tabela de linhas real)** — exigiria
  reproduzir a geração de código do g++; os eventos por construção,
  restritos pelo layout, bastam e são conferidos pelo oráculo.
- **Deixar o gdb entrar em `std::`** — a parada cairia em cabeçalhos da
  libstdc++ que o simulador não tem; `skip -rfu ^std::` é uma
  configuração real do gdb e a T53 pode mostrá-la ao usuário.

## Consequences

- Toda construção nova no subconjunto precisa de um programa no catálogo
  e de uma gravação nova do oráculo; se o gdb não parar de forma estável
  nela, ela sai do subconjunto por um ADR novo.
- A T53 constrói a sessão (breakpoints, `print`, `watch`) sobre
  `startSession` e reaproveita `evalExpr`, `evalGdbCommand` e
  `formatValue` da T26 com `memory(level)`.
- Valores de variáveis não inicializadas diferem do programa real (aqui
  valem 0); a T53 não pode perguntar por eles.
- Uma versão nova do gdb ou do g++ pode mudar paradas; o oráculo acusa a
  diferença contra `recorded.ts`.

## Rollback plan

Apagar `src/gdb/interp/` e a suíte 6 de `scripts/gdb-oracle.mjs`
(`checkInterpreter`, `runInterpSuite` e as funções `*Interp*`), e marcar
este ADR como `reverted` com um ADR de rollback. Nada fora da pasta usa o
interpretador antes da T53.
