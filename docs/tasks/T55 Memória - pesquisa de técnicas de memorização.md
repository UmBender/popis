---
id: T55
title: Memória - pesquisa de técnicas de memorização
status: ready
depends_on: []
branch: task/T55-memory-techniques-research
adrs: []
tags: [task, research]
---

# T55 Memória - pesquisa de técnicas de memorização

## Goal

O popis não tem nenhum treino de memória. Antes de escrever qualquer
gerador, esta task pesquisa **como se memoriza**: quais técnicas de
codificação e de recuperação funcionam, com que evidência, para que tipo
de material e com que custo de aprendizado. O resultado é a nota
`docs/architecture/Memorização - técnicas.md`, no mesmo formato de
[[Métricas e evolução]]: cada técnica com a fonte, o que ela diz, o
limite dela e como poderia entrar no app.

A pergunta de *como praticar* (sessões, medida, progressão) fica na
[[T56 Memória - pesquisa de métodos de prática]]. As duas notas alimentam
a proposta da [[T57 Memória - proposta de treinos]].

## Perguntas que a pesquisa responde

1. Quais técnicas têm evidência forte de melhorar a retenção, e quais
   são populares mas fracas?
2. Para cada tipo de material, qual técnica serve melhor?
   - sequências de dígitos e números (constantes, potências, primos);
   - listas ordenadas e desordenadas de palavras;
   - pares associados (nome ↔ rosto, termo ↔ definição, comando ↔ efeito);
   - procedimentos e código (templates de CP, atalhos do Vim e do GDB);
   - fatos estruturados (tabelas de complexidade, limites de entrada).
3. Quanto tempo leva para uma técnica passar a ajudar (custo de montar
   um palácio da memória, de decorar um sistema major ou PAO)?
4. Que partes podem ser **geradas por código e corrigidas
   automaticamente**, sem banco de questões fixo (premissa do popis)?

## Técnicas a cobrir (mínimo)

- **Mnemônicos de codificação:**
  - método dos lugares (palácio da memória);
  - sistema major e sistema de pinos (peg);
  - PAO (pessoa–ação–objeto) e sistemas de cartas e dígitos dos
    campeonatos de memória;
  - método da palavra-chave (vocabulário e pares associados);
  - acrônimos, acrósticos e histórias encadeadas (link method).
- **Princípios gerais de codificação:**
  - agrupamento (*chunking*) e a capacidade da memória de trabalho;
  - codificação elaborativa e níveis de processamento;
  - codificação dupla (palavra + imagem);
  - efeito de geração e efeito de autorreferência.
- **Princípios de recuperação** (detalhados na T56, citados aqui para
  ligar técnica e prática):
  - efeito de teste (*retrieval practice*);
  - espaçamento.
- **O que não funciona ou é fraco**, com a evidência contra:
  - reler e grifar;
  - estilos de aprendizagem;
  - treino de memória de trabalho (n-back, *span*) com promessa de
    transferência distante.

## Spec

- **AC-1**: **A nota existe e segue o formato.**
  `docs/architecture/Memorização - técnicas.md` tem frontmatter com
  `tags: [architecture, research]`, `status: proposed` e `tasks` listando
  T55, T56 e T57, e as seções `## O que o app tem hoje`, `## Técnicas`,
  `## Comparação`, `## O que não funciona` e `## Fontes`.
  *Teste:* `tests/research-notes.test.ts` ("memory techniques note has
  the required frontmatter and sections").
- **AC-2**: **Cada técnica tem quatro campos.** Toda subseção `###` de
  `## Técnicas` tem os parágrafos **Evidência:**, **Limite:**,
  **Material:** (para que tipo de material serve) e **No app:** (como
  poderia virar treino gerado e corrigido por código, ou "não se aplica").
  *Teste:* `tests/research-notes.test.ts` ("every memory technique has
  evidence, limit, material and app fields").
- **AC-3**: **Fontes rastreáveis.** Cada técnica cita pelo menos uma fonte
  da seção `## Fontes`, e cada fonte tem autor, ano e um DOI ou URL.
  Preferência, nesta ordem: meta-análises e revisões (ex.: Dunlosky et al.,
  2013), estudos experimentais, e só por último livros de divulgação ou
  material de campeonatos. *Teste:* `tests/research-notes.test.ts`
  ("every memory technique cites a listed source", "every listed source
  has an author, a year and a DOI or URL").
- **AC-4**: **Comparação.** `## Comparação` tem uma tabela com uma linha
  por técnica e as colunas *Evidência* (forte, moderada, fraca), *Custo de
  aprender* (S, M, L), *Material* e *Gerável* (sim, parcial, não).
  *Teste:* `tests/research-notes.test.ts` ("memory techniques comparison
  table has one row per technique").
- **AC-5**: **O que o app tem hoje.** A seção lista o que já toca memória:
  FSRS e Revisar ([[T24 Treino adaptativo]]), De memória
  ([[T32 Digitação - de memória]]), Aprender do Vim
  ([[T20 Vim - Aprender do básico ao avançado]]) e as referências de
  C++ e Python (T46, T47, T50), dizendo o que cada um cobre e o que falta.
  *Verificação:* revisão do dono na etapa `review`.

## Out of scope

- Código de treino, geradores ou telas (isso é depois da T57).
- Métodos de prática, agenda e medida de progresso (T56).
- Suplementos, sono, exercício e outros fatores fora do treino: no máximo
  uma linha em `## O que não funciona` ou em `Limite`.

## Files owned

- `docs/architecture/Memorização - técnicas.md`
- `tests/research-notes.test.ts` (criado aqui; a T56 acrescenta casos)

## Subtasks (one commit each)

- [ ] spec — `docs(T55): specify memory techniques research`
- [ ] tests — `test(T55): check structure of memory techniques note`
- [ ] models — pulado: a task não tem tipos nem código de produção.
- [ ] behaviour — `docs(T55): write memory techniques research note`
  (é o passo que faz os testes passarem)
- [ ] quality — `chore(T55): pass check`
- [ ] docs — `docs(T55): record memory techniques research log`

## Log

- 2026-11-27: task criada. É uma task de pesquisa: o "comportamento" é a
  nota, e os testes conferem só a estrutura dela. A qualidade do conteúdo
  é conferida pelo dono no `review`.
