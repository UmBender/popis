---
id: T70
title: Destaque de sintaxe nos códigos
status: todo
wave: 0
branch: task/T70-syntax-highlight
depends_on: []
adrs: []
tags: [task, ui]
---

# T70 Destaque de sintaxe nos códigos

## Goal

Todo bloco de código mostrado no app (Referência de C++ e Python, KACTL,
Digitação, GDB, Vim) ganha destaque de sintaxe, com as cores do tema
Kanagawa Dragon e sem mudar o texto copiado.

## Pedido do dono (2026-12-02)

- "Algum syntax highlight nos códigos."

## Fatos (2026-12-02)

- `src/ui/theme.css` tem só 10 tokens, e `--correct`, `--wrong` e
  `--warning` significam acerto, erro e aviso. Não há cor para palavra-chave,
  string, número nem comentário.
- Não existe tokenizador no repositório. O bundle tem 1,5 MB.
- Blocos de código em `src/ui`: `RefScreen`, `KactlScreen`, `TypingScreen`,
  `gdb/CodeView`, `vim/Preview`, `vim/EditDrill`, `vim/LearnDrill`,
  `StlScreen`, `CompileScreen`, `WaScreen`.

## Decisões do dono (2026-12-02)

- **Abordagem:** tokenizador próprio em TypeScript puro (fora de `src/ui/`),
  sem biblioteca. Vira ADR no passo de spec.
- **Linguagens:** C++, Python e bash/shell. Qualquer outra (Java, texto)
  fica em texto puro.
- **Telas:** todas, inclusive a Digitação.
- **Digitação:** a marca `mark-*` (acerto, erro, cursor) vence. O destaque
  só aparece onde não há marca, e o contrato dos spans não muda.
- **Cores:** tokens novos `--syn-*` em `theme.css`, com valores da paleta de
  origem, e nenhum dos tokens de acerto/erro/aviso. Vira ADR no passo de
  spec. Mapa:
  - keyword: magenta `#aa88ac`
  - tipo: ciano `#82b0ab`
  - função: bright green `#7bb57b`
  - string: bright blue `#75b8d3` (não repete o `--accent`; padrão
    delegado ao agente, o dono pode trocar)
  - número: indexed 16 `#c28f6f`
  - comentário: `--muted`
  - pré-processador: bright yellow `#ecc57e`
- **Detalhes técnicos (fechados com os padrões propostos):**
  1. `tokenize(lang, texto)` devolve tokens que, concatenados, dão o texto
     exato (teste de propriedade). Também funciona por linha para o GDB,
     com comentários e strings de várias linhas.
  2. Linguagem desconhecida fica em texto puro.
  3. O texto copiado e o `textContent` não mudam.
  4. Um teste confere o contraste mínimo (WCAG AA, 4,5:1) de cada `--syn-*`
     sobre `--surface`.
  5. Os testes de componente dos blocos existentes passam sem alteração.
  6. Uma task só, sem dividir.

## Spec

A escrever no passo de spec, com cada `AC-n` apontando para seu teste.
Pontos que o spec precisa cobrir: o tokenizador por linguagem (C++, Python,
bash), a propriedade de concatenação, os tokens `--syn-*` e o contraste, a
composição com `mark-*` na Digitação, o `CodeView` do GDB por linha e a
garantia de que o texto copiado não muda.

## Out of scope

- Outras linguagens além de C++, Python e bash.
- Mudar o contrato dos spans `mark-*` da Digitação.
- Trocar o tema ou os tokens de interface existentes.

## Files owned

- `src/highlight/` (tokenizador, TypeScript puro)
- `src/ui/theme.css` (tokens `--syn-*`)
- Os blocos de código de `src/ui` listados em *Fatos*.

## Subtasks (one commit each)

- [ ] spec — `docs(T70): specify syntax highlight`
- [ ] tests — `test(T70): add failing tests for syntax highlight`
- [ ] models — `feat(T70): add highlight types and signatures`
- [ ] behaviour — `feat(T70): implement the tokenizer and wire the blocks`
- [ ] quality — `chore(T70): pass lint, format and coverage ratchet`
- [ ] docs — `docs(T70): record syntax highlight log`

## Log
