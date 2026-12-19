---
title: Heurística para notas da Referência
date: 2026-12-14
status: decided
tags: [proposal]
---

# Heurística para notas da Referência

O que se pede ao dono: validar uma **heurística e padrão editorial** para
construir e auditar notas e painéis da Referência (C++, Python e KACTL), antes
de mexer no código ou refatorar verbetes existentes.

O problema observado: com frequência informações essenciais ficam de fora das
notas (tipos e pré-condições de entrada, comportamento de saída em casos de
borda, quando *não* usar a estrutura/algoritmo, ou um recurso visual que acelere
o entendimento). A infraestrutura técnica já cresceu bastante (T97–T107), mas
falta um contrato claro do que **não pode faltar** em cada tipo de nota.

## O que já existe

- **Modelo de verbete** (`src/ref/model.ts`): `signature`, `complexity`,
  `when`, `example`, `examples` (com saída validada pelo oráculo), `explain`,
  `pitfalls`, `since`, `judge`, `pair`, `visuals`.
- **Blocos visuais declarativos** (`src/ref/visual.ts`, T102):
  - `annotated` (código/saída anotados linha a linha);
  - `steps` (tabela de evolução de estado passo a passo);
  - `diagram`: `memory`, `range`, `sequence` (stack/queue/deque), `tree`,
    `bitmask`.
- **KACTL** (`src/ref/kactl/model.ts`, T106–T107): descrições, uso, tempo,
  memória e notas/visuais em português acoplados aos algoritmos.
- **Testes de padrão** (`src/ref/standard.test.ts`): hoje validam invariantes
  básicos de preenchimento, mas não avaliam completude por tipo de assunto.

## 1. Taxonomia por arquétipo de verbete

Um molde único e genérico tende a deixar buracos (o que importa numa `SegTree`
não é o mesmo que importa numa `lambda` ou em `__builtin_clz`). Cada nota deve
ser classificada em um de **4 arquétipos**, que determinam os itens obrigatórios:

| Arquétipo | Exemplos | O que NÃO pode faltar |
|---|---|---|
| **A. Estrutura de dados / Container** | `vector`, `set`, `unordered_map`, `SegTree`, `DSU` | Invariante interna; tabela de custos por operação (tempo + memória); invalidação de iteradores/referências; diagrama de estado/memória. |
| **B. Algoritmo / Rotina** | `sort`, `lower_bound`, `Dijkstra`, `Dinic` | Contrato explícito de entrada e saída; **pré-condições** (ex.: ordenado, pesos ≥ 0, sem ciclos negativos); complexidade tempo + espaço; traço `steps` ou diagrama. |
| **C. Recurso de linguagem / Idioma** | `lambda`, structured bindings, `fast I/O`, `bisect` | Versão mínima (`since`); o que substitui/evita; exemplo anotado linha a linha (`annotated`) destacando a pegadinha de sintaxe. |
| **D. Matemática / Bits / Teoria** | `bitmask`, `modint`, `__builtin_clz`, `gcd` | Domínio e limites (overflow, sinal, comportamento em `0` ou negativo); identidade/fórmula curta; diagrama `bitmask` ou tabela de casos. |

## 2. Anatomia de leitura em duas velocidades

A nota deve funcionar em dois modos sem misturar tudo num parágrafo corrido:
**10 segundos para decidir** (durante um treino ou revisão rápida) e **2 minutos
para dominar** (estudo focado). Ordem fixa dos painéis:

### Bloco 1 — Cartão de decisão (topo, 10s)
1. **Resumo em 1 frase:** o que resolve.
2. **Quando usar** e **Quando NÃO usar** (apontando a alternativa direta, ex.:
   *"se precisa de ordem, use `std::map`; se o hash pode sofrer colisão em
   Codeforces, use hash customizado"*).
3. **Assinatura + `#include` + selos** (`since`, `judge` / WF).
4. **Custo:** tempo (médio e pior caso quando diferirem) e memória auxiliar.

### Bloco 2 — Contrato de Entrada e Saída
Bloco dedicado para evitar que pré-condições e casos de borda se percam no texto:
- **Entrada:** tipos esperados, indexação (`0-indexed` vs `1-indexed`), domínio
  (permite negativos? duplicatas? grafo dirigido/desconexo?), **pré-condições**.
- **Saída:** tipo de retorno, **invariante garantida**, valor em **casos de
  borda** (container vazio, elemento ausente, empate, overflow).
- **Efeitos colaterais:** muta a entrada? invalida iteradores/ponteiros/referências?

### Bloco 3 — Modelo mental visual (heurística de escolha do gráfico)
Regra: **todo verbete não-trivial deve ter ao menos 1 visual** que explique o
*mecanismo* (e não apenas repita o código).

Árvore de decisão para escolher o visual:
1. Envolve layout contíguo, capacidade × tamanho, realocação ou ponteiros em
   vetor? → **`memory`**
2. Envolve intervalos `[l, r)`, busca binária, partição ou dois ponteiros? →
   **`range`**
3. Envolve extremidades (pilha, fila, deque, janela deslizante)? →
   **`sequence`**
4. Envolve hierarquia, heap, árvore binária, SegTree, Fenwick ou trie? →
   **`tree`**
5. Envolve máscaras, deslocamentos ou operações bit a bit? → **`bitmask`**
6. Envolve evolução de variáveis/estado por iteração (DP, guloso, dois
   ponteiros passo a passo)? → **`steps`**
7. O ponto difícil é sintaxe, captura, tipo deduzido ou detalhe de chamada? →
   **`annotated`**

**Lacunas mapeadas no conjunto atual de diagramas (`src/ref/visual.ts`):**
- **`graph` (grafo geral):** nós + arestas com direção e peso (essencial para
  KACTL e algoritmos de grafos — hoje só existe `tree`).
- **`grid` (matriz 2D):** células com coordenadas e destaque de fronteira/estado
  (útil para DP 2D, BFS em grade e prefix sum 2D).

### Bloco 4 — Exemplos com I/O explícito
- **Exemplo mínimo:** copiável em segundos, sempre exibindo **entrada → saída**
  (validada pelo oráculo).
- **Exemplo de contest:** caso realista anotado (por que aquela linha existe).

### Bloco 5 — Armadilhas estruturadas (`pitfalls`)
Trocar frases genéricas pelo formato fixo **Sintoma/Erro → Causa → Como
evitar** (ex.: *"UB em `__builtin_clz(0)` → instrução indefinida para zero →
tratar `x == 0` antes"*).

## 3. Rubrica de completude e verificação

Para evitar auditorias subjetivas, cada verbete pode ser avaliado contra um
checklist por arquétipo:

1. **Verificável por código** (expansão gradual de `src/ref/standard.test.ts`):
   - Presença do arquétipo declarado no verbete.
   - Campos obrigatórios do arquétipo preenchidos (ex.: `io` para Algoritmos,
     tabela de operações para Containers, `since` quando aplicável).
   - Pelo menos 1 `VisualBlock` nos verbetes dos arquétipos que exigem visual.
2. **Verificável em revisão editorial:**
   - Contrato de I/O cobre casos de borda reais (vazio, zero, overflow, empate).
   - O visual explica o mecanismo e não apenas duplica o código.
   - Existe indicação clara de quando **não** usar.

## 4. Plano incremental (sem refatoração big-bang)

1. **Fechar a heurística (esta proposta):** aprovar os arquétipos, os blocos do
   painel e as lacunas de modelo/diagrama.
2. **Piloto controlado (3–4 verbetes):** aplicar a heurística em 1 verbete de
   cada arquétipo (misturando C++, Python e KACTL) para medir na prática se a
   leitura fica mais rápida e se algum bloco sobra ou falta.
3. **Evolução do modelo (task dedicada):** adicionar os campos que o piloto
   provar necessários (ex.: `archetype`, `io`, `whenNot`, diagramas `graph`/`grid`).
4. **Auditoria por lotes:** revisar seção por seção usando a rubrica, sem
   bloquear o restante do projeto.

## Decisões para o dono

| # | Decisão | Opções | Veredito |
|---|---|---|---|
| 1 | Adotar os 4 arquétipos (Estrutura, Algoritmo, Linguagem, Matemática/Bits)? | sim / ajustar | **ajustar** (2026-12-19): os 4 arquétipos valem, mais um quinto, **E. Infra/Template** (`contest`, `template-cpp`, `tex`, `badlicense`, `preprocessor-py`), que fica fora da rubrica |
| 2 | Criar bloco estruturado de **Contrato de I/O** (`entrada`, `pré-condições`, `saída`, `bordas`, `efeitos`) no modelo? | sim / texto livre com checklist | **texto livre com checklist** no piloto (2026-12-19): um campo de texto, sem subcampos; estruturar só se o piloto provar a necessidade |
| 3 | Incluir **"Quando não usar"** como campo próprio no topo do verbete? | sim / manter dentro de `when` | **sim** (2026-12-19): campo `whenNot`, ao lado do `when` |
| 4 | Priorizar novos diagramas `graph` e `grid` em `src/ref/visual.ts` após o piloto? | sim / depois | **`graph` sim, `grid` depois** (2026-12-19): `dinic`, `floydwarshall`, `mincut` e `2sat` precisam do `graph`; nenhum verbete atual depende do `grid` |
| 5 | Escolher os 3–4 verbetes do piloto para validar a heurística antes de evoluir o modelo? | indicar verbetes | **4 verbetes** (2026-12-19): `cpp/unordered_map` (A), KACTL `graph/dinic` (B), `py/late_binding_closure` (C), `cpp/clz` (D) |
| 6 | Armadilhas no formato **Sintoma → Causa → Como evitar** (Bloco 5)? | mudar o tipo de `pitfalls` / texto no formato | **texto no formato** no piloto (2026-12-19): `pitfalls` continua `string[]`; mudar o tipo só se o piloto provar a necessidade |

O piloto é a [[T142 Referência - piloto da heurística de notas]].

## Desdobramento (2026-12-19)

Depois do piloto, o dono decidiu que a heurística **não** é aplicada ao
KACTL, que sai do app (B7 de [[Biblioteca e computação competitiva próprias]]).
Ela passa a ser o padrão editorial dos verbetes da **biblioteca própria**,
desde a construção. A auditoria por lotes do passo 4 do plano vale só para
C++ e Python. O achado 5 do piloto (falta custo na nota do KACTL) deixa de
importar: na biblioteca, a complexidade é obrigatória no cabeçalho.
