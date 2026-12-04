---
id: T86
title: Telas - configuração de Cálculo redesenhada
status: ready
wave: 0
branch: task/T86-calculation-config
depends_on: [T78, T80]
adrs: []
tags: [task]
---

# T86 Telas - configuração de Cálculo redesenhada

## Goal

As telas de configuração dos sete treinos de Cálculo ficam bonitas e
claras: blocos separados para configurar e para ver o desempenho, controles
com aparência atual e textos que se entendem sem explicação.

## Pedido do dono (2026-12-04)

- A tela ainda parece "o estilo quadrado antigo", com organização errática
  e textos de configuração estranhos.
- Os botões de seleção em estilo markdown (`[x]`, `[ ]`) não são bonitos.
- "Adição ao contrário" e "Multiplicação ao contrário", em Subtração e
  Divisão, são feios e pouco claros.
- Nada mostra graficamente que a divisão depende dos intervalos da
  multiplicação.
- Não há separação clara entre os blocos de desempenho e de configuração.

## O que está hoje

Visto em Aritmética: lista solta de linhas, caixas `[x]` (CSS em
`src/ui/app.css`), intervalos entre parênteses em campos numéricos nativos,
duração num seletor da largura toda, histórico em uma linha entre as opções
e o botão Começar, e o conjunto encostado à esquerda. A T78 padronizou os
componentes (`common/Form.tsx`), mas não o desenho.

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: a tela tem dois blocos visualmente separados e com título:
  **Configuração** e **Desempenho** (melhor, média, tendência com rótulo
  legível, gráfico das últimas 30 rodadas, recomendações e link para a
  Evolução). A Configuração cabe em 1280×720 sem rolar.
- **AC-2**: nenhuma caixa em estilo `[x]`; a seleção usa um controle
  desenhado (interruptor ou botão marcável), acessível por Tab e Espaço.
- **AC-3**: Adição e Subtração formam um grupo, e Multiplicação e Divisão
  outro. Cada grupo tem os intervalos uma vez só, ligados visualmente às
  duas operações, com a conta em letras no lugar de "ao contrário" (por
  exemplo, `A × B = C` e `C ÷ A = B`).
- **AC-4**: textos revistos: cada opção diz o que faz, com unidade; "Nível
  automático" e a tendência (`-13,1/sem`) ficam explicados.
- **AC-5**: os sete treinos de Cálculo usam a mesma estrutura, centrada na
  janela, sem rolagem horizontal em 390 px.
- **AC-6**: sem configuração salva, Aritmética vem só com Adição e
  Multiplicação ligadas.

## A resolver no spec

- Seguir o protótipo aprovado,
  `docs/proposals/telas/b/configuracao-calculo.html`.
- Se os controles novos pedirem token de cor, registrar em ADR.
- O desenho dos componentes novos (cartão marcável, botões segmentados,
  bloco Desempenho com gráfico) vira ADR no passo de spec, se mudar a
  decisão da T78 sobre `common/`.

## Decisões do dono (2026-12-04)

- O protótipo de Aritmética é feito e aprovado já na sessão de refinamento,
  em `docs/proposals/telas/`, antes da implementação.
- Blocos empilhados numa coluna central (~880 px), igual no celular:
  **Configuração**, com o botão Começar no fim, e **Desempenho** abaixo.
- No lugar das caixas `[x]`: cartão marcável (opção inteira clicável, borda
  de destaque e ✓ quando marcada; por baixo, um checkbox). Vale para
  operações, tipos e níveis.
- Ajuste ao protótipo: o cartão precisa parecer clicável (borda e relevo de
  botão, destaque ao passar o mouse), com uma caixa em volta do ✓, visível
  também quando desmarcada.
- Protótipo aprovado com esse ajuste:
  `docs/proposals/telas/b/configuracao-calculo.html`.
- Aritmética: um quadro por par (Adição e subtração; Multiplicação e
  divisão) com os dois cartões, os intervalos uma vez só, nomeados A e B, e
  os exemplos nas letras (`A × B = C`, `C ÷ A = B`). Substitui o exemplo
  numérico do AC-3.
- Nível automático ligado: interruptor no topo com o nível atual e uma
  explicação (ajusta a dificuldade depois de cada rodada para a meta de
  acerto); o que ele regrava (intervalos em Aritmética, tipos em Estimativa
  e Somatórios) fica visível, mas desabilitado.
- Desempenho: três números com rótulo e unidade (Melhor; Média das 10;
  Tendência, em acertos por semana), um gráfico de verdade (não um
  mini-gráfico) mostrando tendência, média etc., platô escrito como frase e
  o link para a Evolução.
- A página pode rolar, mas só para ver o desempenho: a Configuração, com o
  botão Começar, cabe inteira em 1280×720; os dois quadros de Aritmética
  ficam lado a lado. No celular a configuração pode rolar.
- Gráfico: as últimas 30 rodadas da configuração atual, um ponto por rodada,
  média móvel de 10, reta de tendência das últimas 4 semanas e marca no
  melhor; passar o mouse mostra data e placar.
- Duração, Limite (Primos) e Meta de acerto: botões segmentados, com radios
  por baixo (setas do teclado), quebrando linha em 390 px.
- Intervalos: campos numéricos sem as setinhas nativas ("A de [2] a [12]"),
  com o erro mostrado dentro do quadro do par. Sem predefinições.
- Revisar herda os blocos, o centramento e os controles; os cartões de Vim
  vencidos só ficam dentro do bloco, sem redesenho.
- As recomendações ficam no bloco Desempenho.
- Padrão de Aritmética para quem não tem configuração salva: só Adição e
  Multiplicação ligadas. Escolhas já salvas não mudam (sem migração).

Fatos para o passo de spec:

- `ConfigScreen` hoje recebe só os placares (`history`); o gráfico precisa
  também das datas, então `src/ui/App.tsx` muda junto.
- `RoundHistory` (`src/ui/shell/History.tsx`) também serve as telas de
  Código: o bloco Desempenho nasce como componente em `src/ui/common/`, e
  as telas de Código só migram na T87.
- Sem histórico, o bloco mostra o convite atual (`EMPTY_HISTORY`); sem dados
  para a tendência (menos de duas rodadas com um dia entre elas, nas últimas
  4 semanas), mostra `—` com o motivo.
- Os controles novos usam os tokens de cor que já existem.

## Out of scope

- Mudar o que cada treino sorteia ou como pontua (fora o padrão do AC-6).
- Telas de Código (T87).

## Files owned

- `src/ui/ConfigScreen.tsx`, `src/ui/App.tsx`, `src/ui/common/`,
  `src/ui/app.css`, `src/gen/arithmetic.ts` (só o padrão),
  `docs/proposals/telas/`, `tests/`

## Subtasks (one commit each)

- [ ] spec — `docs(T86): …`
- [ ] tests — `test(T86): …`
- [ ] models — `feat(T86): …`
- [ ] behaviour — `feat(T86): …`
- [ ] quality — `chore(T86): …`
- [ ] docs — `docs(T86): …`

## Log

- 2026-12-04: nota criada a pedido do dono.
