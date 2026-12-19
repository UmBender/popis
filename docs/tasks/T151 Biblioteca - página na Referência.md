---
id: T151
title: Biblioteca - página na Referência
status: review
branch: task/T151-library-page
depends_on: [T146]
adrs: [ADR-T151-1]
tags: [task]
---

# T151 Biblioteca - página na Referência

## Goal

A pasta Referência ganha **Biblioteca**, com a navegação do KACTL (T63, T107)
e a página de verbete do *Padrão dos verbetes*. Ideia B4. Também recebe as
exigências do dono que vieram da T143, descartada.

## Spec

- **AC-1** — **Navegação:** Referência → **Biblioteca**, com tópicos (os 7
  grupos), lista compacta, página por verbete, busca com `/` e link direto
  `#lib/<grupo>/<id>`. Decisão do dono (2026-12-19): **aba nova** `Biblioteca`
  nas abas da Referência (C++, Python, KACTL, Biblioteca) e uma
  `LibraryScreen` própria. As peças comuns com o `KactlScreen` são extraídas
  para `src/ui/ref/`, sem mudar o comportamento dele. O `KactlScreen` fica
  como está até sair na T153.
  *Testes:* `src/ui/LibraryScreen.test.tsx` (`T151 AC-1 …`),
  `src/ui/ref/libraryLink.test.ts`, `src/ui/App.library.test.tsx`, e as listas
  de abas em `src/ui/shell/sections.test.ts`, `src/ui/shell/Shell.test.tsx` e
  `src/ui/RefScreen.test.tsx` (ganham a aba `Biblioteca`).
- **AC-2** — **Página do verbete, nesta ordem:**
  1. título e selo do arquétipo;
  2. **Quando usar** e **Quando não usar**;
  3. **Template**, com o código e **copiar**;
  4. **Exemplo**, colapsável e fechado por padrão, logo depois do template,
     com código, **copiar**, entrada e saída gravada;
  5. **Complexidade**, sempre num bloco próprio, com tempo e memória;
  6. **Entrada e saída**, com as linhas preservadas (ADR-T142-1);
  7. **Explicação visual**;
  8. **Armadilhas**;
  9. **Testes** (o estresse e o link `verify`, se houver);
  10. **Créditos e licença** (MIT).

  *Teste:* `src/ui/LibraryScreen.test.tsx` (`T151 AC-2 …`), conferindo a
  ordem pela posição no documento.
- **AC-3** — **Carga sob demanda:** os dados entram com `import()` ao abrir a
  Biblioteca, com um estado de carregamento. *Teste:*
  `src/ui/LibraryScreen.test.tsx` (`T151 AC-3 …`), com o import simulado pela
  prop `load` (ADR-T110-1). Uma falha do import mostra um aviso.
- **AC-4** — **Navegador:** `tests/e2e/library.spec.ts` abre um verbete pelo
  link direto, abre o exemplo e copia o template. Sem rolagem horizontal em
  390 px.

## Out of scope

- Treinar digitação a partir do verbete (T152).
- Remover o KACTL (T153).
- Caderno imprimível (B6, sem veredito).

## Files owned

- `src/ui/LibraryScreen.tsx`, `src/ui/LibraryScreen.test.tsx`, `src/ui/ref/*`
- `src/ui/KactlScreen.tsx` e `src/ui/RefScreen.tsx` (só a aba nova e a
  extração das peças comuns), `src/ui/App.tsx` e `src/ui/shell/*` (rota
  `#lib/…` e entrada na árvore), com os testes deles
- `tests/e2e/library.spec.ts`
- `src/ui/App.library.test.tsx` (teste novo da rota no `App`)
- `docs/decisions/ADR-T151-1 *.md`

## Subtasks (one commit each)

- [x] spec — `docs(T151): specify library page`
- [x] tests — `test(T151): add failing tests for library page`
- [x] models — `feat(T151): add library page types`
- [x] behaviour — `feat(T151): implement library page`
- [x] quality — `chore(T151): map the library screen with its captures`
- [x] docs — `docs(T151): record library page log`

## Log

- **2026-12-19.** Nota criada a partir de [[Biblioteca e computação competitiva próprias]], com o *Padrão dos verbetes*
  e o escopo do núcleo decididos pelo dono.
- **2026-12-19.** Spec detalhado. UNATTENDED CHOICE: os 7 tópicos aparecem
  mesmo vazios ("Ainda sem verbetes"), porque os grupos chegam em tasks
  separadas (T147–T150). UNATTENDED CHOICE: a descrição da pasta na árvore
  passa a "C++, Python, KACTL e Biblioteca". Os testes que listam as abas da
  Referência mudam o valor esperado só para incluir a aba nova (AC-1).
- **2026-12-19.** — TEST REPAIR: `sections.test.ts` (lista de pastas e descrição
  do grupo Referência) e `KactlScreen.test.tsx` (lista de abas) ainda
  esperavam as três abas; o AC-1 e a escolha registrada acima pedem a aba
  `Biblioteca` e a descrição "C++, Python, KACTL e Biblioteca".
- **2026-12-19.** — TEST REPAIR: `coherence.test.tsx` não tinha o título do
  grupo da aba nova (`ref-lib` → "Referência", AC-1); e o
  `LibraryScreen.test.tsx` deixava `#lib` no endereço, o que, com
  `isolate: false`, fazia o `leaveHome.test.tsx` abrir fora do Início.
- **2026-12-19.** — TEST REPAIR: `tests/e2e/coherence.spec.ts` não tinha o
  título do grupo da aba nova (`Biblioteca` → "Referência", AC-1).
- **2026-12-19.** Implementado. `LibraryScreen` em `src/ui/`; `RefViewLink`,
  `RefExternalLink` e `RefTopicList` saíram do `KactlScreen` para
  `src/ui/ref/RefParts.tsx`, sem mudar o que ele mostra. A busca olha título,
  id e "quando usar". `check:full` verde e `test:e2e` com 130 de 131 casos; o
  que falhou (`coherence.spec.ts`) foi reparado e o arquivo passou sozinho.
- **2026-12-19.** UNATTENDED CHOICE: fora de *Files owned*, a linha `ref-lib`
  em `docs/architecture/Telas.md`, o item em `scripts/screenshots.mjs` e as
  duas capturas em `docs/attachments/telas/2026-12-19/`. O
  `tests/ui-proposal.test.ts` exige isso de todo item do menu.
- **2026-12-19.** *Manual checks:* (1) olhar a aba e um verbete no computador
  e no celular; (2) as linhas de "Entrada e saída" e "Armadilhas" mostram as
  crases como texto (sem formatação de código); decidir se vale formatar.

