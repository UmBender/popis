---
id: T97
title: Referência - reestruturação da documentação
status: review
wave: 0
branch: task/T97-reference-restructure
depends_on: [T72]
adrs: [ADR-T97-1]
tags: [task, ui]
---

# T97 Referência - reestruturação da documentação

## Goal

Definir a nova arquitetura, o modelo de verbetes, os formatos de explicação
visual e a proposta gráfica da Referência (C++, Python e KACTL), entregando o
ADR de arquitetura, um protótipo HTML navegável para aprovação e o conjunto de
tasks filhas (`T101`–`T106`) que executam o retrabalho sem tocar em `src/`.

## Pedido do dono (2026-12-04)

- Uma reestruturação maior da Referência, a discutir depois da T72.
- Dar peso ou "níveis" às partes da documentação, da linguagem e do KACTL,
  pode ser enganoso (*misleading*).
- Explicação mais completa e visual.
- Proposta gráfica nova: as páginas estão feias; falta consistência entre
  os blocos, inclusive no "como utilizar".
- Provavelmente atualiza parte do que a T72 faz.

## Decisões do dono (2026-12-06)

- **Organização (estilo livro/docs, sem níveis):** três níveis de navegação —
  capa da linguagem (lista de tópicos) → página do tópico (introdução, visão
  geral/comparação e lista de verbetes) → página dedicada por verbete.
- **Topo unificado:** `<h1>Referência</h1>` + `<GroupTabs>` (`C++ | Python |
  KACTL`), mantendo catálogo e busca local por aba e os links de par
  (`em Python` / `em C++`).
- **Tópicos e filtros:** manter os 11 tópicos atuais de C++ e os 9 de Python
  (além dos 11 tópicos do KACTL) e adicionar filtros rápidos por tópico, tags
  e selos (`não existe na WF`, versão mínima), sem rótulos de nível ou peso.
- **Modelo do verbete (C++ e Python):** `when`, `examples` e `explain` passam
  a ser obrigatórios; manter o exemplo rápido copiável (estilo cheatsheet) e
  os exemplos completos (cada um com botão copiar próprio e explicação/anotação
  ligada diretamente a ele); bloco padronizado para **Como utilizar**.
- **Explicação visual:** três formatos declarativos (TS puro + SVG/HTML com
  tokens do tema), aplicados apenas onde ajudam de verdade:
  1. código e saída anotados;
  2. passo a passo de estado (tabelas/fases);
  3. diagramas SVG declarativos (estruturas, memória, intervalos, bits).
- **KACTL:** mesma estrutura visual e consistência de blocos (descrição,
  "como utilizar", complexidade, dependências, código copiável e créditos) +
  camada opcional de notas/explicações/visuais em português fora de
  `src/ref/kactl/data.json`, preservando código importado e licenças
  ([[ADR-T63-1 KACTL importado de um commit fixo com política de licença por arquivo|ADR-T63-1]],
  [[ADR-T71-1 Arquivos do KACTL publicados com permissão do mantenedor|ADR-T71-1]]).
- **Links e impressão:** preservar `#cpp/<id>`, `#py/<id>` e
  `#kactl`/`#kactl/<tópico>`/`#kactl/<tópico>/<id>`; remover suporte a
  impressão da Referência (impressão permanece apenas no Guia da prova).
- **Protótipo e divisão em tasks:** a T97 entrega o protótipo HTML em
  `docs/proposals/telas/b/referencia.html`, o [[ADR-T97-1 Reestruturação da Referência em tópicos, verbetes e explicações visuais|ADR-T97-1]]
  e as tasks filhas `T101`–`T106`.

## Spec

Baseada no [[ADR-T97-1 Reestruturação da Referência em tópicos, verbetes e explicações visuais|ADR-T97-1]].
Esta task não modifica código de produção em `src/`.

### Critérios de aceitação

- **AC-1**: `docs/decisions/ADR-T97-1 Reestruturação da Referência em tópicos, verbetes e explicações visuais.md`
  registra todas as decisões de arquitetura (navegação em 3 níveis sem níveis
  ou pesos, `GroupTabs`, tópicos e filtros, modelo do verbete com `when`,
  `examples` e `explain` obrigatórios, os três formatos de explicação visual,
  camada opcional do KACTL fora de `data.json`, preservação de hashes e
  remoção da impressão) e emenda `ADR-T46-1`, `ADR-T47-1`, `ADR-T62-1` e
  `ADR-T63-1`.
  *Teste:* `tests/ref-restructure.test.ts`,
  `ADR-T97-1 records every architecture decision and amends prior reference ADRs`.
- **AC-2**: Protótipo HTML estático em `docs/proposals/telas/b/referencia.html`
  (usando `style.css` da Direção B e apenas tokens da paleta Kanagawa Dragon
  de `docs/architecture/Theme.md`) apresenta as quatro visões navegáveis:
  1. capa da linguagem (`GroupTabs`, busca, filtros rápidos e cartões de tópicos);
  2. página de tópico (breadcrumb, introdução, tabela comparativa e lista de verbetes);
  3. página de verbete C++/Python (blocos consistentes de Quando usar, Como
     utilizar, Complexidade, Explicação visual com os 3 formatos — código/saída
     anotados, passo a passo de estado e diagrama SVG declarativo —, Exemplos
     completos com copiar e Armadilhas);
  4. página de algoritmo KACTL (descrição, Como utilizar, dependências, código
     copiável, nota opcional em português e créditos).
  *Teste:* `tests/ref-restructure.test.ts`,
  `prototype covers all four reference views and three visual formats` e
  `prototype uses only Kanagawa Dragon palette tokens`.
- **AC-3**: Nenhum id de seção de C++ (11) ou Python (9) colide com id de
  verbete existente, garantindo compatibilidade dos hashes `#cpp/<id>`,
  `#py/<id>` e `#kactl/<tópico>/<id>`.
  *Teste:* `tests/ref-restructure.test.ts`,
  `section ids do not collide with entry ids in cpp or py`.
- **AC-4**: As seis tasks filhas (`T101` a `T106`) existem em `docs/tasks/`
  com frontmatter válido (`status: todo`, `branch`, `depends_on` formando grafo
  acíclico a partir de `T97`), `Goal`, `Out of scope` e cobertura completa dos
  11 tópicos de C++, dos 9 de Python e da camada do KACTL.
  *Teste:* `tests/ref-restructure.test.ts`,
  `child tasks T101–T106 exist with valid frontmatter and dependency graph` e
  `child tasks cover every C++ and Python section`.

## Out of scope

- Qualquer alteração em `src/` (implementação ocorre em `T101`–`T106`).
- Revisão textual dos 261 verbetes existentes ou escrita das notas do KACTL.

## Files owned

- `docs/tasks/T97 Referência - reestruturação da documentação.md`
- `docs/decisions/ADR-T97-1 Reestruturação da Referência em tópicos, verbetes e explicações visuais.md`
- `docs/proposals/telas/b/referencia.html`
- `docs/tasks/T101 Referência - nova navegação, modelo e filtros.md`
- `docs/tasks/T102 Referência - componentes declarativos de explicação visual.md`
- `docs/tasks/T103 Referência - introduções e visuais de C++ (base e estruturas).md`
- `docs/tasks/T104 Referência - introduções e visuais de C++ (bits, matemática e extensões).md`
- `docs/tasks/T105 Referência - introduções e visuais de Python.md`
- `docs/tasks/T106 Referência - notas e visuais em português para o KACTL.md`
- `tests/ref-restructure.test.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T97): specify reference restructure and record ADR-T97-1`
- [x] tests — `test(T97): add failing tests for reference restructure deliverables`
- [x] models — pulado (sem mudanças em `src/`; ver *Log*)
- [x] behaviour — `feat(T97): add reference prototype and child tasks T101-T106`
- [x] quality — `chore(T97): pass lint and format checks`
- [x] docs — `docs(T97): record reference restructure log`

## Log

- 2026-12-04: nota criada a pedido do dono; falta refinar.
- 2026-12-06: refinamento concluído com o dono; spec e ADR-T97-1 escritos.
- 2026-12-06: passo `models` pulado porque a T97 não altera `src/` (entrega ADR, protótipo HTML e divisão em tasks).
- 2026-12-06: entregues o protótipo navegável `docs/proposals/telas/b/referencia.html` (4 visões, 3 formatos visuais e paleta Kanagawa Dragon) e as tasks filhas `T101`–`T106`.
- 2026-12-06: gates: `npm run check` verde (typecheck, eslint 0 avisos, prettier sem diff, 307 arquivos / 5925 testes passando, vite build ok). Cobertura e E2E não alterados (nenhum arquivo de `src/` modificado).
- Para o dono conferir: abrir `docs/proposals/telas/b/referencia.html` no navegador e aprovar o visual antes de liberar `T101`.
