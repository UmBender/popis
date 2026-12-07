---
id: T101
title: Referência - nova navegação, modelo e filtros
status: todo
wave: 0
branch: task/T101-reference-ui-and-model
depends_on: [T97]
adrs: [ADR-T97-1]
tags: [task, ui]
---

# T101 Referência - nova navegação, modelo e filtros

## Goal

Reestruturar a interface e o modelo da Referência (C++, Python e KACTL)
seguindo o [[ADR-T97-1 Reestruturação da Referência em tópicos, verbetes e explicações visuais|ADR-T97-1]]
e o protótipo aprovado em `docs/proposals/telas/b/referencia.html`: navegação
em três níveis (capa → tópico → verbete), topo unificado com `<GroupTabs>`,
busca local com filtros rápidos, blocos padronizados de verbete, preservação de
hashes e remoção da impressão.

## Escopo (a refinar no passo de spec)

- **Modelo (`src/ref/model.ts`):**
  - Tornar `when`, `examples` e `explain` obrigatórios em `Entry`.
  - Permitir explicação/anotação opcional ligada diretamente a cada `Example`.
  - Adicionar metadados editoriais opcionais em `Section` (resumo curto,
    introdução e tabela comparativa) para a capa e a página do tópico.
  - Adicionar ganchos de tipo para blocos de explicação visual (implementados
    na [[T102 Referência - componentes declarativos de explicação visual|T102]])
    e camada opcional de notas em português do KACTL (preenchida na
    [[T106 Referência - notas e visuais em português para o KACTL|T106]]).
- **Navegação e rotas:**
  - Capa (`#cpp`, `#py`, `#kactl`), página de tópico (`#cpp/<tópico>`,
    `#py/<tópico>`, `#kactl/<tópico>`) e página de verbete (`#cpp/<id>`,
    `#py/<id>`, `#kactl/<tópico>/<id>`), preservando todos os links existentes.
  - `<h1>Referência</h1>` + `<GroupTabs>` (`C++ | Python | KACTL`), com busca
    local (`/` foca) e filtros rápidos por tópico, tags e selos (`não existe na
    WF`, versão mínima), sem níveis ou pesos.
- **Layout consistente:**
  - Blocos uniformes em `RefScreen` e `KactlScreen` (Quando usar, Como
    utilizar com copiar no exemplo rápido e nos exemplos completos,
    Complexidade, Explicação visual quando houver, Exemplos completos,
    Armadilhas e Créditos no KACTL).
  - Remover botão `imprimir` e regras `@media print` da Referência.

## Out of scope

- Componentes declarativos de explicação visual (`T102`).
- Escrita das introduções de tópicos, visuais de C++/Python e notas em
  português do KACTL (`T103`–`T106`).
- Alterações em `src/ref/kactl/data.json` ou na política de licenças.

## Log

- 2026-12-06: nota criada a partir da [[T97 Referência - reestruturação da documentação|T97]].
