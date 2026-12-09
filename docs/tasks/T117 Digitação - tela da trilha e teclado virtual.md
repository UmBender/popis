---
id: T117
title: Digitação - tela da trilha e teclado virtual
status: todo
wave: 0
branch: task/T117-typing-learn-screen
depends_on: [T116]
adrs: []
tags: [task]
---

# T117 Digitação - tela da trilha e teclado virtual

## Goal

A tela `typing-learn` ("Aprender" do grupo Digitação): lista de unidades e
lições em ordem, a lição em andamento com o teclado virtual e o dedo da
próxima tecla, e o resultado com a meta de precisão. Usa o núcleo da
[[T116 Digitação - trilha de aprendizado]] (mapas de teclas, motor de lição
e currículo); esta task só desenha e liga as peças.

## Decisões do dono (2026-12-09)

Tomadas no `grill` da T116; aqui só o que toca a tela.

- **Tela:** `typing-learn`, seguindo a convenção `<área>-learn` de
  `docs/architecture/Telas.md`; entra como linha nova da tabela de telas.
- **Teclado virtual:** mostra o teclado do layout escolhido na config (US
  ou ABNT2) e o dedo da próxima tecla. A ajuda é retirada nas unidades
  finais (fading, como no T20).
- **Erro:** o cursor não avança até a tecla certa; a tecla errada pisca.
  O comportamento vem do motor da T116.
- **Avanço:** bloqueio rígido, sem pulo. A lista mostra as lições futuras
  trancadas.
- **Celular:** não. Só teclado físico; a tela fica marcada sem celular,
  como a de Código.
- **Ctrl+Backspace:** a trilha **não** dá suporte (decisão do dono,
  2026-12-09; o atalho vale nos treinos, ver
  [[T120 Digitação - Ctrl+Backspace no código e no Treino do dia]]). Como
  o cursor não avança no erro, não há o que apagar. O spec inclui um
  teste de que Ctrl+Backspace não muda a lição.

## Protótipo

`docs/proposals/telas/b/trilha-digitacao.html` (direção B, só cores da
paleta; abrir no navegador). A barra do topo alterna os estados e o
layout (ABNT2 ou US). A lição aceita teclado de verdade, ou clique nas
teclas:

- **Trilha:** quarta aba "Aprender" no grupo Digitação, resumo com
  "Continuar", 12 unidades (11 no US, sem Acentos), a atual aberta com
  as lições em chips, as seguintes trancadas.
- **Lição:** texto grande com cursor, teclado virtual com a próxima
  tecla e o dedo em destaque, precisão ao vivo.
- **Erro:** a tecla errada pisca, o cursor fica, e a dica diz o que o
  cursor espera.
- **Ajuda retirada:** sem teclado nem dedo, e a dica de erro não revela
  a tecla certa.
- **Acentos:** tecla morta mostrada como "´ depois a" sob o cursor.
- **Resultado:** aprovada (libera a próxima) ou reprovada (a próxima
  continua trancada), com as teclas que erraram.
- **Celular:** aviso de que a trilha precisa de teclado físico.

**Escolhas do protótipo, a confirmar no spec** (não vieram do `grill`):
o teste da unidade é a última lição de cada unidade; reprovar não limita
tentativas e a repetição usa outra sequência; unidade trancada mostra
"libera ao fechar a unidade N"; os dedos aparecem como rótulos de texto
(E/D), sem cor por dedo, para não criar token de cor; o mapa de dedos
do protótipo é ilustrativo, o final é o da T116.

## Spec

_A escrever no passo de spec, quando a T116 estiver em `review` ou
`done`. Cada AC nomeia o teste que o prova e confere a tela contra o
protótipo acima._

## Out of scope

- Mapas de teclas, motor de lição e currículo (T116).
- Gravar no `keytrace`, pontos fracos e passo sugerido no Início (T118).
- Unidade de acentos e teclas mortas (T119).
- Jogos, histórias animadas e vídeos; celular.

## Files owned

- `src/ui/TypingLearnScreen.tsx` e seus testes (nome a confirmar no spec).
- `src/ui/learn/` (peças de lição reaproveitadas ou novas).
- `docs/architecture/Telas.md` (linha nova).

## Subtasks (one commit each)

- [ ] spec — `docs(T117): …`
- [ ] tests — `test(T117): …`
- [ ] models — `feat(T117): …`
- [ ] behaviour — `feat(T117): …`
- [ ] quality — `chore(T117): …`
- [ ] docs — `docs(T117): …`

## Log

- 2026-12-09: nota criada depois do `grill` da T116; spec por escrever.
