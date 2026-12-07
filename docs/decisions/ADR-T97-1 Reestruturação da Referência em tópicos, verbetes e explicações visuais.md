---
id: ADR-T97-1
title: Reestruturação da Referência em tópicos, verbetes e explicações visuais
status: accepted
kind: decision
date: 2026-12-06
task: T97
builds_on: [ADR-0001, ADR-T46-1, ADR-T47-1, ADR-T62-1, ADR-T63-1, ADR-T70-1, ADR-T71-1, ADR-T74-1]
amends: [ADR-T46-1, ADR-T47-1, ADR-T62-1, ADR-T63-1]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr, ui]
---

# ADR-T97-1 Reestruturação da Referência em tópicos, verbetes e explicações visuais

## Context

Com a conclusão da T62 e da T72, a Referência passou a ter 166 verbetes de C++,
95 de Python e 145 algoritmos do KACTL. Na tela atual (`RefScreen.tsx`), todos
os verbetes de C++ ou Python ficam empilhados numa única página longa, com
blocos de hierarquia visual inconsistente (rótulos inline `.muted`, `figcaption`
e listas sem cabeçalho, inclusive no "como utilizar"), enquanto o KACTL já usa
navegação em três níveis (`KactlScreen.tsx`), mas com visual próprio. Além
disso, atribuir "níveis" ou "pesos" a partes da linguagem ou do KACTL pode ser
enganoso (*misleading*), e a folha de impressão da Referência não é mais
necessária porque a impressão de prova mora no Guia (`GuideScreen`).

O dono decidiu reestruturar a Referência como documentação educacional limpa,
visual e consistente, aprovando primeiro um protótipo HTML estático e a divisão
em tasks (T97, decisões de 2026-12-06).

## Decision

1. **Navegação em três níveis sem níveis ou pesos.** C++, Python e KACTL
   compartilham a mesma estrutura de leitura:
   - **Capa da linguagem** (`#cpp`, `#py`, `#kactl`): grade de cartões de
     tópicos com título, resumo curto e contagem de verbetes.
   - **Página do tópico** (`#cpp/<tópico>`, `#py/<tópico>`, `#kactl/<tópico>`):
     breadcrumb, introdução editorial (incluindo tabela comparativa quando útil)
     e lista limpa dos verbetes do tópico.
   - **Página do verbete** (`#cpp/<id>`, `#py/<id>`, `#kactl/<tópico>/<id>`):
     leitura focada com blocos padronizados, navegação anterior/próximo no
     tópico e links cruzados.
   Nenhum tópico, verbete ou algoritmo recebe peso ou rótulo de "básico" /
   "avançado".

2. **Topo unificado e busca local.** As três telas usam `<h1>Referência</h1>` +
   `<GroupTabs>` (`C++ | Python | KACTL`). Cada aba mantém seu catálogo, sua
   busca local (`/` foca o campo) e **filtros rápidos** por tópico, tags e selos
   (`não existe na WF`, versão mínima). Os links de par (`em Python` / `em C++`)
   continuam ligando os equivalentes entre linguagens.

3. **Tópicos e preservação de hashes.** Ficam mantidos os 11 tópicos de C++ e os
   9 de Python (além dos 11 tópicos do KACTL). Como nenhum id de seção colide
   com id de verbete em C++ ou Python, os hashes existentes `#cpp/<id>`,
   `#py/<id>`, `#kactl`, `#kactl/<tópico>` e `#kactl/<tópico>/<id>` continuam
   abrindo exatamente os mesmos destinos.

4. **Modelo evoluído do verbete (C++ e Python).** Em `src/ref/model.ts`:
   - `when`, `examples` e `explain` passam a ser **obrigatórios** (emenda o
     ADR-T62-1, onde eram opcionais antes da T72).
   - O **exemplo rápido** (`example`, até 6 linhas, com botão copiar) continua
     como cheatsheet no topo, dentro do bloco **Como utilizar** junto com a
     assinatura (`signature`).
   - Cada **exemplo completo** (`Example`, até 30 linhas, saída gravada pelo
     oráculo) ganha botão copiar próprio e pode carregar explicação/anotações
     ligadas diretamente a ele, além da explicação geral do verbete.
   - Cada `Section` (tópico) passa a aceitar metadados editoriais opcionais
     (resumo curto, introdução e tabela comparativa) usados na capa e na página
     do tópico.

5. **Explicação visual declarativa.** Os verbetes (e notas do KACTL) passam a
   aceitar blocos visuais opcionais descritos em dados TypeScript puros e
   renderizados com HTML/SVG usando apenas tokens da paleta Kanagawa Dragon
   (ADR-0001), sem dependências novas:
   - **Código e saída anotados:** pares de trechos/linhas com notas explicativas
     alinhadas.
   - **Passo a passo de estado:** tabelas ou fases mostrando a evolução de
     variáveis, índices ou estruturas.
   - **Diagramas SVG declarativos:** layouts de memória/contêineres, intervalos
     `[begin, end)`, árvores/heaps, pilhas/filas e máscaras de bits.
   Blocos visuais entram apenas onde ajudam a entender o conceito — nunca
   forçados em verbetes triviais.

6. **Consistência visual dos blocos.** A página do verbete usa blocos uniformes
   (sobre os componentes comuns da Direção B, ADR-T74-1):
   1. Cabeçalho (título, selos, link de par e documentação oficial);
   2. **Quando usar**;
   3. **Como utilizar** (assinatura/uso + dependências no KACTL + exemplo rápido
      ou código principal copiável);
   4. **Complexidade** (tabela ou cartão padronizado);
   5. **Explicação visual** (quando presente);
   6. **Exemplos completos** (código copiável, entrada, saída e explicação/anotações);
   7. **Armadilhas** (bloco de aviso com `--warning`);
   8. **Créditos** (no KACTL, mantendo integralmente os avisos dos ADRs T63-1 e
      T71-1).

7. **Camada opcional em português para o KACTL.** `src/ref/kactl/data.json`, o
   importador e a política de licenças (ADR-T63-1, ADR-T71-1) permanecem
   intactos. Explicações em português, "quando usar", exemplos e visuais para
   algoritmos do KACTL moram numa camada separada (`src/ref/kactl/notes/`),
   indexada por caminho (`topic/id`), unida apenas na leitura.

8. **Remoção da impressão na Referência.** O botão `imprimir` e as regras
   `@media print` da Referência (ADR-T46-1) são removidos na task de UI (`T101`).
   A impressão permanece exclusiva do Guia da prova (ADR-T44-1).

## Alternatives considered

- **Página única educacional por tópico (sem página de verbete)** — mistura
  leitura panorâmica com consulta rápida e gera páginas muito longas em tópicos
  grandes como Contêineres ou Algoritmos.
- **Catálogo único filtrável sem páginas de tópico** — perde o espaço de
  introdução e comparação entre ferramentas do mesmo tópico.
- **Remover o exemplo rápido (`example`)** — tiraria o atalho de consulta e
  cópia rápida que funciona bem como cheatsheet durante o treino.
- **Inserir notas em português direto em `data.json` do KACTL** — quebraria a
  reprodutibilidade de `npm run kactl:import` e misturaria texto autoral com
  código de terceiros.
- **Manter impressão na Referência** — o dono decidiu concentrar a folha
  impressa no Guia da prova, simplificando a UI e o CSS.

## Consequences

- O retrabalho divide-se em seis tasks independentes e fáceis de revisar:
  `T101` (nova navegação, modelo e filtros), `T102` (componentes declarativos
  de explicação visual), `T103` e `T104` (intros e visuais de C++), `T105`
  (intros e visuais de Python) e `T106` (camada de notas/visuais em português
  para o KACTL).
- As tasks de conteúdo (`T103`–`T106`) podem avançar em paralelo depois da `T102`,
  sem bloquear o uso imediato da nova interface entregue na `T101`.
- Nenhuma dependência externa é adicionada; toda visualização continua pura e
  testável no Vitest sem navegador.

## Rollback plan

Como a T97 altera apenas documentação, protótipo e notas de tasks, reverter a
decisão exige um ADR `kind: rollback` revertendo `ADR-T97-1` e um `revert(T97)`
(e, caso `T101`+ já tenham sido integradas, seus respectivos commits de
reversão).
