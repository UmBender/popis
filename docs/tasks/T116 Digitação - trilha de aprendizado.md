---
id: T116
title: Digitação - trilha de aprendizado
status: review
wave: 0
branch: task/T116-typing-path
depends_on: []
adrs: [ADR-T116-1, ADR-T116-2]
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

Tudo em `src/typing/learn/`, TypeScript puro (sem DOM, sem tela: a tela
é a T117). Layout padrão **ABNT2**; a escolha na config e sua
persistência ficam para a T117.

### Layouts (`layouts.ts`, ADR-T116-1)

- `KeyboardLayout = "abnt2" | "us"`, `KEYBOARD_LAYOUTS = ["abnt2", "us"]`,
  `DEFAULT_KEYBOARD_LAYOUT = "abnt2"`.
- `Finger`: `left-pinky`, `left-ring`, `left-middle`, `left-index`,
  `right-index`, `right-middle`, `right-ring`, `right-pinky`, `thumb`.
- `LAYOUTS[layout] = { name, homeKeys: "fj", rows }`; cada linha tem
  `base`, `shifted` (mesmo comprimento) e `fingers` (um por tecla),
  como no protótipo:
  - ABNT2: `'1234567890-=` / `"!@#$%¨&*()_+`; `qwertyuiop´[` /
    `` QWERTYUIOP`{ ``; `asdfghjklç~]` / `ASDFGHJKLÇ^}`;
    `\zxcvbnm,.;/` / `|ZXCVBNM<>:?`.
  - US: `` `1234567890-= `` / `~!@#$%^&*()_+`; `qwertyuiop[]\` /
    `QWERTYUIOP{}|`; `asdfghjkl;'` / `ASDFGHJKL:"`; `zxcvbnm,./` /
    `ZXCVBNM<>?`.
  - Dedos por coluna: número `Emi Emi Ean Eme Ein Ein Din Din Dme Dan
    Dmi Dmi Dmi`; superior e base `Emi Ean Eme Ein Ein Din Din Dme Dan
    Dmi Dmi…` (o resto `Dmi`); inferior US `Emi Ean Eme Ein Ein Din Din
    Dme Dan Dmi`, inferior ABNT2 com `\` (`Emi`) antes do `z`.
- `keyStroke(layout, ch)`: `{ key, shift, finger }` da tecla que produz
  `ch` (`key` é o caractere da linha `base`); espaço é
  `{ key: " ", shift: false, finger: "thumb" }`; caractere fora do
  layout dá `null`. `fingerFor(layout, ch)` é o `finger` (ou `null`).

### Motor de lição (`lesson-engine.ts`, ADR-T116-2)

- `startLesson(target)` → `LessonState { target, cursor: 0, errors: 0,
  keystrokes: 0, lastError: null, startedAt: null, finishedAt: null }`.
- `pressKey(state, key, now)`: `key` é o `KeyboardEvent.key`.
  - `key` com comprimento ≠ 1 (`Backspace`, `Shift`, `Dead`…) ou lição
    já terminada: estado inalterado (mesma referência). Não há apagar
    letra nem apagar palavra (Ctrl+Backspace não faz nada).
  - Primeira tecla contada: `startedAt = now`.
  - Certa (`key === target[cursor]`): `cursor + 1`, `keystrokes + 1`,
    `lastError = null`; se chegou ao fim, `finishedAt = now`.
  - Errada: cursor parado, `errors + 1`, `keystrokes + 1`,
    `lastError = key`; o texto não muda.
- `lessonAccuracy(s)` = `cursor / keystrokes` (1 sem teclas).
- `lessonWpm(s, now)` = `(cursor / 5) / minutos`, com minutos de
  `startedAt` até `finishedAt ?? now`; 0 sem início ou tempo ≤ 0.
- `isLessonDone(s)` = `cursor === target.length`.

### Currículo (`curriculum.ts`)

- Metas num só lugar: `LESSON_ACCURACY_TARGET = 0.95`,
  `UNIT_TEST_ACCURACY_TARGET = 0.97`, `LESSON_LENGTH = 40`,
  `UNIT_WPM_TARGETS = { "cp-1": 15, "cp-2": 20, final: 30 }` (as outras
  unidades: `null`).
- `UNIT_DEFS(layout)` → 11 unidades, em ordem (id, título, teclas novas
  em ordem de ensino):
  `home-row` Fileira base `f j d k s l a ç` (US: `;` no lugar de `ç`);
  `index` Indicadores `g h`; `top-1` Fileira superior I `e i r u`;
  `top-2` Fileira superior II `t y o p q w`; `bottom` Fileira inferior
  `z x c v b n m , .`; `shift` Shift e maiúsculas `A`…`Z`; `numbers`
  Números `1`…`9 0`; `punctuation` Pontuação `; : ' " ? !` menos as já
  vistas (US: sem `;`); `cp-1` Símbolos de CP I `( ) [ ] { }`; `cp-2`
  Símbolos de CP II `< > = + - * / % & | _`; `final` Treino final (sem
  teclas novas).
- `curriculum(layout)` → `UnitSpec[]` (`{ id, title, lessons }`). Regra
  das lições de cada unidade com `n` teclas novas:
  - `kind: "new-keys"`: as teclas em blocos consecutivos de
    `ceil(n / 4)`, um bloco por lição (`focusKeys` = o bloco; título =
    as teclas unidas por `" "`);
  - `kind: "practice"` (título `Prática`): uma lição, ou duas se `n = 0`;
  - `kind: "unit-test"` (título `Teste da unidade`), sempre a última;
    `focusKeys` de prática e teste = todas as teclas novas da unidade.
  - `id` = `<unidade>-<n>` (1, 2, …); `keys` = todas as teclas vistas
    até esta lição, inclusive o bloco dela (sem o espaço);
    `accuracyTarget` = 0.97 no teste, 0.95 nas outras; `wpmTarget` =
    `UNIT_WPM_TARGETS` da unidade.
  - Lições por unidade: `6 4 6 5 5 6 6 5 5 6 3` (57 nos dois layouts).
- `lessonPassed(lesson, { accuracy, wpm })`: precisão ≥ meta e, se há
  `wpmTarget`, WPM ≥ meta.
- Bloqueio rígido: `isLessonUnlocked(units, id, passed)` é verdade só
  para a primeira lição ou se a anterior (na ordem achatada) está em
  `passed`; id desconhecido dá `false`. `nextLesson(units, passed)` é a
  primeira lição não aprovada (`null` com tudo aprovado).
- Acentos: **fora desta task** (T119 acrescenta a unidade no ABNT2).

### Texto das lições (`lesson-text.ts`)

`generateLesson(layout, lesson, seed)` é determinístico (RNG com seed)
e devolve um texto que:

- tem comprimento entre `LESSON_LENGTH` e `LESSON_LENGTH + 12`;
- usa só caracteres de `lesson.keys` e o espaço; não começa nem termina
  com espaço e não tem espaço duplo;
- em `new-keys` e `unit-test`, contém cada tecla de `focusKeys`; em
  `new-keys`, pelo menos metade dos caracteres não-espaço são do bloco;
- em `practice` com 15 letras minúsculas vistas ou mais, é feito só de
  palavras da lista do T12 (`wordList(pt|en, 1000)`: ABNT2 usa `pt`, US
  usa `en`) formadas pelas teclas vistas; antes disso, grupos de teclas.

### Critérios

- **AC-1** Mapas tecla→dedo por layout, com Shift, espaço e `null` —
  `src/typing/learn/layouts.test.ts`.
- **AC-2** Motor de lição: cursor parado no erro, erro conta na
  precisão, teclas não imprimíveis e Backspace ignorados, WPM e fim —
  `src/typing/learn/lesson-engine.test.ts`.
- **AC-3** Currículo como dados: 11 unidades, contagem de lições,
  metas, teclas vistas, todo caractere existe no layout —
  `src/typing/learn/curriculum.test.ts`.
- **AC-4** Bloqueio rígido e próxima lição —
  `src/typing/learn/curriculum.test.ts` (`isLessonUnlocked`,
  `nextLesson`, `lessonPassed`).
- **AC-5** Texto das lições: só teclas vistas, limites, foco, mesma seed
  → mesmo texto — `src/typing/learn/lesson-text.prop.test.ts`; palavras
  reais na prática — `src/typing/learn/lesson-text.test.ts`.

## Files owned

- `src/typing/learn/layouts.ts`, `layouts.test.ts`
- `src/typing/learn/lesson-engine.ts`, `lesson-engine.test.ts`
- `src/typing/learn/curriculum.ts`, `curriculum.test.ts`
- `src/typing/learn/lesson-text.ts`, `lesson-text.test.ts`,
  `lesson-text.prop.test.ts`
- `docs/decisions/ADR-T116-1 …`, `docs/decisions/ADR-T116-2 …`
- `vite.config.ts` (só limiar de cobertura, se subir)

## Subtasks

- [x] Spec e ADRs
- [x] Testes falhando
- [x] Modelos
- [x] Comportamento
- [x] Qualidade
- [x] Docs

## Out of scope

- Trilha só para quem já digita (ver decisão de público).
- Jogos e histórias animadas; vídeos.
- Celular; layout US-Internacional.
- Pulo de lição ou teste de nivelamento (bloqueio rígido).

## Log

- 2026-12-09: nota criada durante o `grill`; spec ainda por escrever.
- 2026-12-09: spec escrito (batch). UNATTENDED CHOICE: a unidade de
  Acentos fica para a T119 (decisão do dono no plano), então a T116
  entrega 11 unidades nos dois layouts, não 12/11 como no protótipo.
- 2026-12-09: UNATTENDED CHOICE: a prática usa a lista `pt` no ABNT2 e
  `en` no US; o teste de unidade mistura grupos e não exige palavras.
- 2026-12-09: fase de spec (passos 1–4) feita no batch; falta comportamento,
  qualidade e docs. `LAYOUTS` tem `rows: []` no modelo: as fileiras do spec
  entram no passo 5.
- 2026-12-09: comportamento implementado (batch, fase 2): `layouts.ts`
  (fileiras e dedos do spec), `lesson-engine.ts`, `curriculum.ts` (11
  unidades, 57 lições nos dois layouts, bloqueio rígido) e
  `lesson-text.ts`. Sem desvios do spec e nenhum teste alterado.
- 2026-12-09: qualidade: `npm run check` verde (350 arquivos, 6454
  testes); cobertura de `src/typing/learn/` em 100% (linhas, ramos,
  funções), então o limiar de `src/typing/**` não mudou. Um ramo
  inalcançável (lista de palavras vazia) foi removido do gerador.
- 2026-12-09: `lesson-text.ts`: teste de unidade e prática com menos de 15
  letras usam grupos de 3 a 5 teclas; a prática com 15 letras ou mais usa
  palavras de até 10 letras da lista do T12 (sorteadas por seed).
- Verificações manuais: nenhuma (sem tela nesta task; a tela é a T117).
