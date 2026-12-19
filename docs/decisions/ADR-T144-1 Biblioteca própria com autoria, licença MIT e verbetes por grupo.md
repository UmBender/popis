---
id: ADR-T144-1
title: Biblioteca própria com autoria, licença MIT e verbetes por grupo
status: accepted
kind: decision
date: 2026-12-19
task: T144
builds_on: [ADR-T34-1, ADR-T142-1]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T144-1 Biblioteca própria com autoria, licença MIT e verbetes por grupo

## Context

A Referência depende do KACTL (licença por arquivo, ADR-T63-1) e a digitação
do notebook do time (permissão do time, ADR-T69-1). A
[[Biblioteca e computação competitiva próprias]] propõe uma biblioteca do
próprio dono, que precisa de uma regra só: o que pode entrar, com que licença,
onde os dados vivem e o que cada verbete traz.

## Decision

### Autoria

- É próprio o que foi **escrito no popis**, ou o que é **do dono** em
  `~/.config/nvim/lib` ou no `comp` fora da lista de terceiros do ADR-T34-1.
- **Nada é copiado nem parafraseado** do KACTL, do cp-algorithms, do AtCoder
  Library ou do notebook do time. O notebook serve só como referência do que
  cobrir.
- Cada verbete declara a **origem** (`popis` ou o caminho dentro da lib do
  Neovim, como `graph/dinic.cpp`), o **autor** (o usuário git do repositório)
  e a **data**.

### Licença

A biblioteca é **MIT**. O texto fica em `src/lib/LICENSE`, e todo `.cpp` de
verbete (template e exemplo) começa com
`// SPDX-License-Identifier: MIT`.

### Onde os dados vivem

| Arquivo | Conteúdo |
|---------|----------|
| `src/lib/entries/<grupo>/<id>.cpp` | o template, importado com `?raw` |
| `src/lib/entries/<grupo>/<id>.example.cpp` | o exemplo, importado com `?raw` |
| `src/lib/entries/<grupo>/<id>.ts` | metadados e texto em português |
| `src/lib/entries/<grupo>/index.ts` | `export const entries`, os verbetes do grupo |
| `src/lib/entries/<grupo>/outputs.ts` | `export const outputs`, a saída de cada exemplo por `id` |
| `src/lib/stress/` | os testes de estresse e o `test.h` copiados da lib do Neovim |

Os grupos são `infra`, `structures`, `graphs`, `math`, `strings`, `geometry`
e `techniques`. `src/lib/entries.ts` junta os registros com
`import.meta.glob`, na ordem dos grupos, e falha quando um verbete está na
pasta de outro grupo, repete um `id`, não tem saída gravada ou quando sobra
uma saída sem verbete. Assim, uma task de grupo não toca em arquivo de outro
grupo. O oráculo não depende de `~/.config`, porque os testes são copiados.

### Formato do verbete

O tipo `LibraryEntry` (`src/lib/model.ts`) guarda o *Padrão dos verbetes* da
proposta. Os arquétipos são `structure`, `algorithm`, `language`, `math` e
`infra`. A função pura `rubric(entry)` (`src/lib/rubric.ts`) devolve, em
mensagens estáveis em português, o que falta:

- todo arquétipo: `when`, `code` e complexidade com tempo e memória;
- fora `infra`: `whenNot`; `io` com as linhas `Entrada:`, `Saída:`, `Bordas:`
  e `Efeitos:`; ao menos uma armadilha, cada uma em três partes separadas por
  ` → `; e o visual do arquétipo:
  - `structure`: diagrama `memory` ou `tree`;
  - `algorithm`: bloco `steps` ou diagrama `graph` (que a T147 adiciona);
  - `language`: bloco `annotated`;
  - `math`: diagrama `bitmask` ou bloco `steps`. A "tabela de casos" da
    heurística é um bloco `steps`, que já é uma tabela, e não um bloco novo.

## Alternatives considered

- **Registro central com um import por verbete**: toda task de grupo editaria
  o mesmo arquivo, o que gera conflito entre branches paralelas.
- **Código C++ dentro de strings TypeScript**: o oráculo e o editor não
  compilariam o arquivo direto, e o escape atrapalha a leitura.
- **Rubrica só em um piloto, como no ADR-T142-1**: aqui todo verbete é novo, e
  não há passivo que justifique a exceção.
- **CC0**: decisão do dono pela MIT.

## Consequences

- Um verbete incompleto faz `src/lib/entries.test.ts` falhar.
- Os `.cpp` ficam fora das varreduras de pureza e de cores, porque são C++.
  Os `.ts` de `src/lib/` continuam sob elas.
- A regra de não copiar é editorial até a guarda da T145 virar teste.
- O KACTL e o notebook continuam com os ADR-T63-1 e ADR-T69-1 até a T153.

## Rollback plan

Apagar `src/lib/`, a exclusão dos `.cpp` em `tests/purity.test.ts` e
`tests/colors.test.ts` e a linha de `src/lib/` no `AGENTS.md`, com um ADR
`kind: rollback` que reverte este.
