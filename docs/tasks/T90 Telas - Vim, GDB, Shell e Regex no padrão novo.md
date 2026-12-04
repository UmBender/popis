---
id: T90
title: Telas - Vim, GDB, Shell e Regex no padrão novo
status: todo
wave: 0
branch: task/T90-code-drills-config
depends_on: [T87, T92]
adrs: []
tags: [task]
---

# T90 Telas - Vim, GDB, Shell e Regex no padrão novo

## Goal

Os treinos de Vim, GDB, Shell e Regex seguem o padrão da T87.

## Pedido do dono (2026-12-04)

- Os problemas das telas de Cálculo valem também para as de Código.

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: Vim (Movimento, Edição), GDB (Comandos, Saída), Shell
  (Comandos) e Regex (Prática) têm a página de configuração e a página só
  da rodada, com o fluxo, os blocos e os controles da T87.
- **AC-2**: em GDB, Shell e Regex, os tipos viram cartões marcáveis numa seção recolhida, com a
  contagem no título ("12 de 18 marcados"). Recolhida, a Configuração cabe
  em 1280×720; aberta, a página pode rolar.
- **AC-3**: em Vim Movimento e Edição, "Comandos deste nível" fica só na
  página de configuração, num bloco entre Configuração e Desempenho.
- **AC-4**: em Aprender (Vim, GDB, Shell, Regex), a lista de unidades ganha
  bloco, centramento e itens com cara de clicáveis; a lição não muda.
- **AC-5**: título do grupo e barra unida com todas as telas do item (Vim,
  GDB, Shell, Regex), Aprender inclusive, na configuração e na lista de
  unidades; a barra some na rodada e na lição.
- **AC-6**: as listas de consulta (Comandos no Vim, GDB e Shell; Formatos no
  GDB Saída; Referência rápida no Regex) ficam só na configuração, num bloco
  recolhido entre Configuração e Desempenho.
- **AC-7**: o Desempenho do Regex mede o tempo da rodada (melhor, média e
  tendência em segundos, só com rodadas completas); as incompletas aparecem
  numa frase à parte.
- **AC-8**: nenhuma caixa em estilo `[x]` nas páginas de configuração e nas
  listas destes treinos (tipos em cartão marcável, "Nível automático" em
  interruptor); sem rolagem horizontal em 390 px.
- **AC-9**: no Vim Movimento e Edição, o mesmo seletor de nível (número e
  nome; hover ou foco mostra o que o nível acrescenta), com "Nível
  automático" em interruptor.
- **AC-10**: em toda lista de consulta, cada comando com lição é um botão
  que abre essa lição em Aprender, acessível por Tab e Enter.

## Decisões do dono (2026-12-04)

- Todo treino cronometrado do grupo Código vira duas páginas.
- Tipos recolhidos, com contagem (GDB, Shell e Regex; a Edição do Vim
  passa a níveis, T92).
- "Comandos deste nível" só na configuração.
- Aprender: só a lista de unidades.
- Fora do grupo Código, só a troca das caixas.
- Um controle por natureza: listas de tipos, grupos e classes em cartão
  marcável; liga/desliga em interruptor; itens do Guia e linhas do Regex em
  quadradinho com ✓ desenhado e a linha inteira clicável, sem relevo.
- A task foi dividida: as caixas `[x]` de Maratona, Diário e das linhas do
  Regex, e o apagamento do CSS, foram para a T91.
- Um protótipo (Vim Movimento e a lista de unidades de Aprender), em
  `docs/proposals/telas/b/`, é feito e aprovado na sessão de refinamento.
- Vim, GDB, Shell e Regex têm título do grupo e barra unida com todas as
  telas do item, Aprender inclusive; a barra aparece na configuração e na
  lista de unidades, e some na rodada e na lição.
- As listas de consulta (Comandos no Vim, GDB e Shell; Formatos no GDB
  Saída; Referência rápida no Regex) ficam só na página de configuração,
  num bloco recolhido entre Configuração e Desempenho.
- Desempenho do Regex mede o tempo da rodada: melhor, média e tendência em
  segundos, só com rodadas 5/5; as incompletas aparecem numa frase à parte.
- No Vim Movimento, o nível é um grupo de botões segmentados com número e
  nome (1 Setas, 2 Palavras, 3 Linha, 4 Caractere, 5 Contagens, 6 Saltos,
  7 Busca). Passar o mouse (ou focar pelo teclado) mostra os comandos que
  aquele nível acrescenta, cada um com a explicação (textos de
  `src/vim/levels.ts`). No toque, tocar escolhe o nível e a lista fica em
  "Comandos deste nível".
- Nas listas de consulta, cada comando é um botão inteiro clicável (tecla
  desenhada, explicação e "lição →", com relevo e realce no hover e no
  foco) que abre a lição dele em Aprender; sai o link solto "aprender". Um
  comando por botão, em duas colunas (uma em 390 px); os "já valem" usam o
  mesmo botão. Comando sem lição aparece sem relevo e sem "lição →".
- Protótipo aprovado com esse ajuste:
  `docs/proposals/telas/b/configuracao-codigo.html`.

## Out of scope

- Redesenho das telas de Maratona e do Diário, o conteúdo das aulas e as
  teclas dos treinos de Vim.
- Caixas `[x]` de Maratona, Diário e das linhas do Regex, e apagar o CSS
  (T91).

## Files owned

- `src/ui/VimScreen.tsx`, `src/ui/GdbScreen.tsx`, `src/ui/ShellScreen.tsx`,
  `src/ui/RegexScreen.tsx`, `src/ui/App.tsx`, `src/ui/vim/`, `src/ui/gdb/`,
  `src/ui/shell-drill/`, `src/ui/regex/`, `src/ui/shell/`,
  `src/ui/common/`, `src/ui/app.css`, `src/vim/levels.ts` (só os nomes dos
  níveis), `docs/proposals/telas/`, `tests/`

## Subtasks (one commit each)

- [ ] spec — `docs(T90): …`
- [ ] tests — `test(T90): …`
- [ ] models — `feat(T90): …`
- [ ] behaviour — `feat(T90): …`
- [ ] quality — `chore(T90): …`
- [ ] docs — `docs(T90): …`

## Log

- 2026-12-04: nota criada na divisão da T87.
- 2026-12-04: refinada com o dono e dividida; ver T91.
