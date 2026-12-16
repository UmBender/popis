---
id: T141
title: Aprender - progresso e resultado padrão em Vim, GDB, Shell e Regex
status: in-progress
branch: task/T141-learn-lesson-result
depends_on: [T140]
adrs: [ADR-T141-1]
tags: [task]
---

# T141 Aprender - progresso e resultado padrão em Vim, GDB, Shell e Regex

## Goal

Ao praticar uma lição de Vim, GDB, Shell ou Regex, a pessoa vê o progresso na
`RoundBar` e, ao terminar, um cartão de resultado como o da Digitação, com
**Próxima lição**, **Refazer**, `Enter` e `Esc`.

## Spec

O modelo é o `ResultView` e os atalhos de `src/ui/TypingLearnScreen.tsx`.

- **AC-1** — **Barra:** em Praticar, `RoundBar` mostra `exercício` (`k/3`) e `erros`
  (tentativas erradas na lição, somando os exercícios). No Vim, que não tem
  tentativa errada, o segundo valor é `teclas` (digitadas no exercício atual).
  *Teste:* `src/ui/learn/learn-screens.test.tsx` (`T141 AC-1 …`).
- **AC-2** — **Resultado:** ao concluir, `LessonResult`
  (`src/ui/learn/LessonResult.tsx` e `.css`) substitui o exercício: título
  `Lição concluída` em `--correct` e `<dl className="pairs">` com `Exercícios`
  (quantos foram feitos, 2 ou 3, porque acertar de primeira pula um) e `Erros`
  (no Vim, `Teclas`, somando os exercícios feitos). `data-testid="learn-done"`
  continua, agora no cartão. No GDB, a saída do último comando executado continua
  visível abaixo do cartão (T121).
  *Testes:* `src/ui/learn/LessonResult.test.tsx`, `src/ui/*ScreenLearn*.test.tsx`.
- **AC-3** — **Ações do resultado:** **Próxima lição** (primário: a próxima não
  concluída na ordem do currículo), **Refazer** (volta ao exercício 1 com os
  contadores zerados), **Treinar** (quando a lição tem treino) e **Voltar à
  trilha**. Sem próxima lição, aparece `Trilha completa` e nenhum botão primário
  de avanço.
  *Testes:* `src/ui/learn/LessonResult.test.tsx`, `src/ui/learn/learn-screens.test.tsx`.
- **AC-4** — **`Enter`:** no resultado, fora de controles, faz **Próxima lição**. O
  `Enter` que enviou a última resposta não pode avançar sozinho: o atalho ignora
  o mesmo evento (`defaultPrevented`) e teclas repetidas (`event.repeat`).
  *Testes:* `src/ui/learn/LessonResult.test.tsx` (`useLessonResultEnter`), `src/ui/learn/learn-screens.test.tsx` ("the Enter that ends the lesson
  does not open the next one").
- **AC-5** — **`Esc`:** volta à trilha em Entender, Ver, Praticar e no resultado.
  **Exceção:** no Praticar do Vim, `Esc` é tecla do editor e continua indo para o
  exercício; lá se sai por `:q` ou pelo botão.
  *Teste:* `src/ui/learn/learn-screens.test.tsx`.
- **AC-6** — **Lição já concluída:** continua abrindo em Praticar, com o aviso
  `Esta lição já foi concluída.` e **Treinar**.
  *Testes:* `src/ui/*ScreenLearn.test.tsx`.
- **AC-7** — **Registro:** um ADR `ADR-T141-1` emenda o ADR-T77-1 (*Sem atalhos
  novos*): a lição ganha `Enter` no resultado e `Esc`, com a exceção do Vim.
- **AC-8** — **Navegador:** os specs `vim`, `gdb`, `shell-drill`, `regex`,
  `mobile`, `coherence` e `typing-learn` de `tests/e2e/` passam, adaptados só onde
  esta nota muda a tela. Sem rolagem horizontal em 390 px.

### Testes existentes a adaptar

Ao concluir, o exercício some e dá lugar ao cartão. Os testes que refaziam o
exercício depois do fim usam **Refazer**; os que digitavam depois do fim conferem
que nada muda no resultado.

Adaptar é trocar o seletor ou o texto que mudou aqui; a verificação de
comportamento continua a mesma. Nenhum caso é apagado nem afrouxado.

## Out of scope

- Reprovação, metas de tempo ou de precisão nesses módulos.
- Gravar erros ou teclas no histórico.
- Conteúdo dos currículos e regras dos exercícios. O dono quer estender as
  lições no futuro, em tasks próprias.
- Trancar unidades: nos quatro módulos toda lição continua aberta.
- Tela de Aprender da Digitação, que é o modelo.

## Files owned

- `src/ui/learn/LessonResult*`, `src/ui/learn/learn-screens.test.tsx`
- `docs/decisions/ADR-T141-1 *.md`
- `src/ui/vim/LearnDrill.tsx`, `src/ui/gdb/LearnDrill.tsx`,
  `src/ui/shell-drill/LearnDrill.tsx`, `src/ui/regex/LearnDrill.tsx`
- `src/ui/*ScreenLearn*.test.tsx` (menos `TypingLearnScreen*`), `src/ui/App*.test.tsx`,
  `src/ui/Adaptive.test.tsx`, `src/ui/coherence.test.tsx`, os specs de
  `tests/e2e/` citados no último AC
- `src/ui/app.css`, `src/ui/common/Card.css` (remover estilos que ficarem sem uso)

### Contrato (modelos)

`src/ui/learn/LessonResult.tsx` exporta:

- `LessonResult({ exercises, errors, errorLabel?, onNext, onRetry, onPractice?, onBack, children? })`.
  `errorLabel` é `"Erros"` (padrão) ou `"Teclas"` (Vim). `onNext === null` mostra
  `Trilha completa`. `onPractice` ausente esconde **Treinar**. Habilita o
  `Enter` (hook interno `useLessonResultEnter(onNext)`).
- `useLessonResultEnter(onNext: (() => void) | null): void`: `keydown` em `window`;
  chama `onNext` com `Enter` sem `ctrl/meta/alt`, sem `defaultPrevented`, sem
  `repeat` e fora de campos e controles.
- `useLessonEscape(onBack: () => void): void`: `keydown` `Escape` em `window`
  chama `onBack` se o evento não tem `defaultPrevented`. Os quatro `LessonView`
  o usam.

Cada `LearnDrill.tsx` passa `onNext` (a próxima lição não concluída, ou `null`)
ao exercício. UNATTENDED CHOICE: a próxima lição é a primeira não concluída do
currículo, exceto a atual, e abre em Entender.

## Subtasks (one commit each)

- [ ] spec — `docs(T141): …`
- [ ] tests — `test(T141): …`
- [ ] models — `feat(T141): …`
- [ ] behaviour — `feat(T141): …`
- [ ] quality — `chore(T141): …`
- [ ] docs — `docs(T141): …`

## Log

- 2026-12-16 — task criada. Depende da T140, que mexe nos mesmos arquivos.
