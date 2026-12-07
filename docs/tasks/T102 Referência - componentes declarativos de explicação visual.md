---
id: T102
title: Referência - componentes declarativos de explicação visual
status: todo
wave: 0
branch: task/T102-reference-visuals
depends_on: [T101]
adrs: [ADR-T97-1]
tags: [task, ui]
---

# T102 Referência - componentes declarativos de explicação visual

## Goal

Implementar os tipos puros (fora de `src/ui/`) e os componentes declarativos
de explicação visual da Referência definidos no
[[ADR-T97-1 Reestruturação da Referência em tópicos, verbetes e explicações visuais|ADR-T97-1]],
usando apenas tokens da paleta Kanagawa Dragon (`src/ui/theme.css`), sem
dependências novas e com cobertura de testes unitários e de componente.

## Escopo (a refinar no passo de spec)

- **Três formatos declarativos:**
  1. **Código e saída anotados:** pares de trecho/linha + nota explicativa
     alinhada (com destaque de sintaxe quando for código).
  2. **Passo a passo de estado:** tabela ou sequência de fases mostrando a
     evolução de variáveis, índices ou estruturas.
  3. **Diagramas SVG declarativos:** primitivas puras para memória/vetores
     (`size` vs `capacity`), intervalos `[begin, end)`, pilhas/filas,
     árvores/heaps e máscaras de bits, estilizadas exclusivamente com
     `var(--token)`.
- Integração na página do verbete (`RefScreen`) e na camada opcional de notas
  do KACTL (`KactlScreen`), exibindo o bloco **Explicação visual** apenas
  quando o verbete possuir dados visuais.

## Out of scope

- Preenchimento em massa dos visuais para os tópicos de C++, Python e KACTL
  (`T103`–`T106`).
- Passo a passo interativo/animado (decidido fora de escopo na T97).

## Log

- 2026-12-06: nota criada a partir da [[T97 Referência - reestruturação da documentação|T97]].
