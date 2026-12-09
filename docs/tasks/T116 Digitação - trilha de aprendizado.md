---
id: T116
title: Digitação - trilha de aprendizado
status: todo
wave: 0
branch: task/T116-typing-path
depends_on: []
adrs: []
tags: [task]
---

# T116 Digitação - trilha de aprendizado

## Goal

Uma trilha em ordem para **aprender a digitar sem olhar**, do zero, no
espírito do TypingClub/EdClub (curso 3). Hoje o app só tem treinos soltos
de digitação (Texto, Código, pontos fracos, ritmo-alvo); falta o caminho
que leva alguém da fileira base até os símbolos de código.

## Referência

`https://www.edclub.com/student/course/3` é uma página só de JavaScript
e não pôde ser lida (2026-12-09): a estrutura exata do curso (unidades,
lições, metas) **não foi verificada**. O que as páginas públicas do
TypingClub dizem: lições de ancoragem de mão, histórias animadas, jogos,
teclado e mãos virtuais, replay das tentativas, e "dominar cada lição
antes de passar ao próximo nível". Nada além disso é tomado como fato.

## Decisões do dono (2026-12-09)

- **Público e conteúdo:** aprender a digitar sem olhar, **do zero**:
  fileira base, depois as outras fileiras, números e símbolos de
  código, em lições curtas, com meta de precisão/WPM para avançar. Os
  treinos de Texto e Código viram o destino depois da trilha. Fora:
  trilha só de velocidade para quem já digita.
- **Layout:** US e ABNT2, escolhido na config. Um mapa de teclas
  (tecla → dedo) por layout; a trilha usa o escolhido. Vira ADR no
  passo de spec.
- **Avanço:** meta de **precisão** mínima para liberar a lição seguinte;
  o WPM-alvo só entra nas unidades finais. **Bloqueio rígido, sem
  pulo** (2026-12-09, escolhido no lugar do botão "já sei"): quem já
  digita também passa por todas as lições, em ordem. Isso difere do
  Aprender do Vim (T20), que deixa pular. Metas em *Metas* abaixo.
- **Tipos de lição (v1):** teclas novas (sequências por seed, nova tecla
  em destaque); palavras e frases restritas às letras já vistas
  (reaproveita as listas do T12); revisão com teste de unidade. Fora:
  jogos e histórias animadas.
- **Teclado virtual:** mostra o teclado e o dedo da próxima tecla; a
  ajuda é retirada nas unidades finais (fading, como no T20).
- **Tela:** `typing-learn` ("Aprender" do grupo Digitação), seguindo a
  convenção `<área>-learn` de `docs/architecture/Telas.md`. Vira
  linha nova na tabela de telas.
- **Erro:** o cursor **não avança** até a tecla certa. O erro conta na
  precisão e a tecla errada pisca, mas não entra no texto. Isso pede um
  motor de lição próprio (o `src/typing/engine.ts` deixa o erro no
  texto); os treinos Texto e Código não mudam.
- **Celular:** não. Só teclado físico; a tela fica marcada sem celular,
  como a de Código.
- **Ordem das teclas:** clássica (fileira base, superior, inferior,
  Shift e maiúsculas, números), com a unidade de **símbolos de CP**
  (`( ) [ ] { } < > ; : = + - * / % & | ! _ " '`) antes dos treinos
  finais. Palavras reais só depois de ~15 teclas.
- **Integração:** cada tecla das lições entra no registro por tecla
  (`keytrace`, T22), então o painel (T23) e os pontos fracos (T30)
  usam o que foi errado na trilha. Fechar uma unidade gera o próximo
  passo sugerido no Início.
- **Acentos:** a trilha ganha uma **unidade de acentos em português**
  (`ç`, `´`, `~`, `^`, crase), apesar da recomendação de ficar fora da
  v1. Isso exige tratar **teclas mortas** no motor de lição (a tecla
  de acento não produz caractere sozinha). Vira ADR no passo de
  spec.
- **Acentos x layout:** a unidade só existe no ABNT2; no US a unidade
  some e a trilha segue, com texto sem acento. Sem US-Internacional.
- **Entrega:** 4 tasks em cadeia, cada uma deixando `main` verde:
  - **T116** (esta): mapas de teclas por layout, motor de lição
    (cursor não avança no erro) e currículo como dados.
  - **T117**: tela `typing-learn` e teclado virtual com dedo.
  - **T118**: integração (keytrace, pontos fracos, passo sugerido no
    Início).
  - **T119**: unidade de acentos e teclas mortas (ABNT2).
  Notas: [[T117 Digitação - tela da trilha e teclado virtual]],
  [[T118 Digitação - trilha nas estatísticas e no Início]],
  [[T119 Digitação - acentos e teclas mortas]]. T118 e T119 dependem da
  T117, e a T117 da T116.
- **Metas (valores iniciais, ajustáveis):** lição 95% de precisão;
  teste de unidade 97%; WPM-alvo só a partir da unidade de símbolos,
  subindo de 15 para 30 WPM nas unidades finais. Todos os valores ficam
  num só lugar do currículo.
- **Tamanho:** lição de ~40 teclas (1 a 2 min), 4 a 6 lições por
  unidade, uma tecla nova a cada 1 ou 2 lições.
- **Ctrl+Backspace:** o motor de lição não tem apagar palavra nem apagar
  letra. O atalho vale nos treinos (T120), e os tópicos educacionais
  não dão suporte a ele.

## Protótipo

As telas estão em `docs/proposals/telas/b/trilha-digitacao.html`
(descrição na [[T117 Digitação - tela da trilha e teclado virtual]]). O
núcleo desta task precisa entregar o que a tela mostra: unidades e
lições como dados, o mapa tecla→dedo por layout e a precisão ao vivo.

## Spec

_A escrever depois que as decisões fecharem._

## Out of scope

- Trilha só para quem já digita (ver decisão de público).
- Jogos e histórias animadas; vídeos.
- Celular; layout US-Internacional.
- Pulo de lição ou teste de nivelamento (bloqueio rígido).

## Log

- 2026-12-09: nota criada durante o `grill`; spec ainda por escrever.
