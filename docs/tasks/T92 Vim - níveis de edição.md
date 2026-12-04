---
id: T92
title: Vim - níveis de edição
status: todo
wave: 0
branch: task/T92-vim-edit-levels
depends_on: []
adrs: []
tags: [task]
---

# T92 Vim - níveis de edição

## Goal

Vim Edição é configurado por níveis, como Movimento, no lugar da lista de
tipos.

## Pedido do dono (2026-12-04)

- Níveis na Edição, como na movimentação: simplifica a configuração,
  constrói um plano claro de aprendizagem e mantém a tela consistente.

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: a Edição tem 7 níveis no lugar da lista de tipos; cada um dos
  36 tipos pertence a exatamente um nível.
- **AC-2**: numa rodada do nível N, cerca de metade das edições é de tipos
  do nível N e o resto dos anteriores; no nível 1, todas são dele. A mesma
  seed sorteia o mesmo.
- **AC-3**: cada nível tem número e nome, e o hover ou o foco do teclado
  mostra o que ele acrescenta, como no Movimento (T90, AC-9).
- **AC-4**: qualquer nível pode ser escolhido, sem depender de lição.
- **AC-5**: "Praticar" numa lição de edição abre o treino só com os tipos
  dela, com "Praticando: <lição>" e um botão para voltar aos níveis; não
  muda a configuração salva e não entra no histórico.
- **AC-6**: "Nível automático" com meta de acerto, como no Movimento,
  desligado por padrão.
- **AC-7**: melhor, média e tendência da Edição são por nível e duração. As
  rodadas antigas continuam salvas e aparecem na Evolução como "sem
  nível".
- **AC-8**: quem já usa começa no nível 1; a lista de tipos salva é
  ignorada, sem erro.
- **AC-9**: depois dos 7 níveis há **Todos**: os 36 tipos com a mesma
  chance, livre para qualquer um, com melhor, média e tendência próprios; o
  nível automático fica desligado nele.

## Decisões do dono (2026-12-04)

- Task própria, feita antes da T90, que desenha Movimento e Edição com o
  mesmo seletor de nível.

- 7 níveis, cada um incluindo os anteriores, na ordem das lições:
  1. **Operadores** (un. 8): apagar e trocar palavra, apagar até um
     caractere, apagar, duplicar e trocar linhas, trocar dígito e operador.
  2. **Objetos** (un. 9): conteúdo de `( )`, `[ ]`, `{ }` e aspas, trocar
     `int` por `long long`.
  3. **Inserção** (un. 10–11): `;` no fim, comentar linha, abrir linha,
     apagar até o fim, corrigir índice.
  4. **Visual** (un. 12): comentar e descomentar bloco, indentar linhas,
     `;` em várias linhas.
  5. **Linhas** (un. 13): indentar e desindentar `{ }`, juntar linhas,
     renomear, trocar `endl`.
  6. **Registradores** (un. 14): copiar bloco, apagar sem perder a cópia,
     colar trecho guardado.
  7. **Macros** (un. 15): gerar 1…n, leituras com `cin`, inicializador,
     trocar colunas, incrementar índices.

- Sorteio: cerca de metade das edições vem dos tipos do nível escolhido, o
  resto dos níveis anteriores.
- A lista de tipos marcáveis some. "Praticar" numa lição abre um treino
  focado nos tipos dela, com o aviso "Praticando: <lição>" e um botão para
  voltar aos níveis; não grava a escolha nem entra no histórico.
- "Nível automático" como no Movimento (interruptor, meta, mesma regra),
  desligado por padrão.

- Qualquer nível é livre: sai o bloqueio dos tipos de registradores e
  macros por lição concluída.
- Rodadas antigas ficam guardadas à parte, como "sem nível".
- Todos começam no nível 1.

- Para competir sem viés de nível: o botão **Todos**, com sorteio
  uniforme. O desafio com a mesma seed é a T93.

## A resolver no spec

- Vira ADR no passo de spec: níveis da Edição, o sorteio, o formato do
  resultado salvo (com nível) e o treino focado; emenda os ADRs da T14 e da
  T16 no que tocarem em tipos marcáveis e no bloqueio.
- Todo gerador mexido mantém o teste de propriedade.
- Migrar o backup/importação se o formato mudar.

## Out of scope

- Tipos de edição novos, e o conteúdo das lições.
- O desenho novo da tela (T90): aqui o nível entra com os controles atuais.

## Files owned

- `src/vim/`, `src/storage/vim.ts`, `src/storage/adaptive.ts`,
  `src/stats/progress.ts`, `src/stats/recommend.ts`,
  `src/ui/vim/EditDrill.tsx`, `src/ui/VimScreen.tsx`, `src/ui/App.tsx`,
  `src/ui/DailyScreen.tsx`, `src/ui/progress/`, `tests/`

## Subtasks (one commit each)

- [ ] spec — `docs(T92): …`
- [ ] tests — `test(T92): …`
- [ ] models — `feat(T92): …`
- [ ] behaviour — `feat(T92): …`
- [ ] quality — `chore(T92): …`
- [ ] docs — `docs(T92): …`

## Log

- 2026-12-04: nota criada no refinamento da T90.
