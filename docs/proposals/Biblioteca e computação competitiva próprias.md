---
title: Biblioteca e computação competitiva próprias
task: ""
date: 2026-12-17
status: awaiting-verdicts   # faltam os vereditos de B6 e C5
tags: [proposal]
---

# Biblioteca e computação competitiva próprias

O dono quer que o popis tenha uma biblioteca de algoritmos própria e uma
seção própria de computação competitiva, para não depender de materiais e
permissões de terceiros. Esta nota levanta o que hoje vem de fora, propõe as
peças que o substituem e pede um veredito por ideia. As decisões que a
pontuação não resolve estão em *Decisões para o dono*.

## O que hoje vem de fora

| Onde | Fonte | Situação | Decisão |
|------|-------|----------|---------|
| Referência → KACTL | `kth-competitive-programming/kactl`, commit fixo | 123 arquivos completos por licença (CC0, Unlicense, MIT, Boost, GFDL 1.2); 23 só com nome e link | [[ADR-T63-1 KACTL importado de um commit fixo com política de licença por arquivo]] |
| Digitação → Notebook | `GEMPRO-CODE/gempro-notebook`, 134 templates | publicado com a concordância do time | [[ADR-T69-1 Templates de digitação importados do gempro-notebook]], [[ADR-T48-1 Templates do notebook publicados com crédito e treino próprio]] |
| Perfil de estilo da digitação | repositório `comp` do dono | código do dono; terceiros excluídos | [[ADR-T34-1 Mineração da biblioteca de trechos e perfil de estilo]] |
| Referência → C++ e Python | texto próprio | só links para cppreference, docs.python.org e gcc.gnu.org | — |
| Agenda de contests | APIs públicas de Codeforces, AtCoder, CodeChef e LeetCode | dados de agenda e links, sem material copiado | T38 |

Os treinos da Maratona (Ler o erro, Caça ao WA, STL, Placar, Guia) e os
currículos de Vim, GDB, Shell e Regex já são próprios: são gerados por código
ou escritos no popis.

Ficam fora da dependência a remover:

- os links para documentação oficial, que são citação e não cópia;
- a agenda de contests, que mostra dados públicos e aponta para o site de
  origem.

Os dois continuam, salvo decisão contrária (*Decisões*, item 5).

## Limites que toda ideia respeita

- **Autoria verificável.** Todo código e texto publicado é escrito no popis
  ou vem do código do próprio dono: a biblioteca da configuração do Neovim
  (`~/.config/nvim/lib`) e o repositório `comp`, com a mesma separação entre
  código do dono e de terceiros do ADR-T34-1. Algoritmo não tem dono, mas a
  forma de um código tem: nada é copiado nem parafraseado linha a linha do
  KACTL, do cp-algorithms, do AtCoder Library ou do notebook do time. O
  notebook do time serve só como referência do que cobrir (*Decisões*,
  item 1).
- **Pureza e gates.** A lógica nova fica em TypeScript puro, fora de
  `src/ui/`, com teste de propriedade em todo gerador. `npm run check`
  continua sem g++. O código C++ é conferido por um oráculo fora do `check`,
  como já fazem `compile:oracle`, `stl:oracle` e `wa:oracle`: as saídas
  ficam commitadas e o teste as confere.
- **Peso do app.** Hoje o bundle é um chunk só de 2,2 MB (683 kB com gzip),
  e o KACTL sozinho ocupa 504 kB em `src/ref/kactl/`. Dados novos grandes
  carregam sob demanda (`import()` dinâmico) em vez de engordar o chunk
  inicial.
- **Teto de recursos.** O oráculo e os testes de estresse cabem em 1,5 GiB
  (ADR-T122-1) e rodam um por vez.
- **Sem dependência npm nova**, salvo ADR próprio.

## Como as ideias são pontuadas

- **Valor** de 1 a 5, para quem usa o app.
- **Custo** = tamanho (S 1, M 2, L 4) + risco ao objetivo do projeto
  (baixo 0, médio 1, alto 2).
- **Nota** = valor ÷ custo.

## Ranking

O dono preenche *Veredito* com `accepted`, `later` ou `rejected`.

| # | Ideia | Valor | Tamanho | Risco | Custo | Nota | Veredito |
|---|-------|-------|---------|-------|-------|------|----------|
| 1 | B1 Política de autoria e licença | 5 | S | baixo | 1 | 5,00 | accepted |
| 2 | B5 Digitação a partir da biblioteca | 4 | S | baixo | 1 | 4,00 | accepted |
| 3 | B2 Guarda contra cópia | 4 | S | baixo | 1 | 4,00 | accepted |
| 4 | C1 Pasta Computação competitiva | 3 | S | baixo | 1 | 3,00 | accepted |
| 5 | B4 Página Biblioteca na Referência | 4 | M | baixo | 2 | 2,00 | accepted |
| 6 | B3 Núcleo da biblioteca, testado | 5 | M | médio | 3 | 1,67 | accepted |
| 7 | B6 Caderno imprimível | 3 | M | baixo | 2 | 1,50 | pending |
| 8 | B7 Saída do KACTL e do notebook | 3 | S | médio | 2 | 1,50 | accepted |
| 9 | C5 Editoriais próprios | 3 | M | baixo | 2 | 1,50 | pending |
| 10 | C4 Problemas de entrada grande | 4 | M | médio | 3 | 1,33 | rejected |
| 11 | C2 Trilha de técnicas no Aprender | 5 | L | baixo | 4 | 1,25 | accepted |
| 12 | C3 Problemas próprios gerados | 5 | L | médio | 5 | 1,00 | rejected |
| 13 | C6 Juiz de C++ no navegador | 4 | L | alto | 6 | 0,67 | rejected |

## Lista curta recomendada

1. **B1**, que define o que pode entrar e de onde. Sem ela, as outras ideias
   não têm critério.
2. **B2**, que transforma a política num teste e impede a recaída.
3. **B3**, a biblioteca em si, começando por um núcleo pequeno e testado.
4. **B4**, que publica a biblioteca reaproveitando a navegação do KACTL.
5. **B5**, que pluga a biblioteca na digitação, onde hoje está o notebook
   do time.

Juntas, B1–B5 eliminam as duas dependências reais: o KACTL e o notebook do
time. A seção de computação competitiva (C1–C5) vem depois e se apoia na
biblioteca, porque lições, problemas e editoriais apontam para os verbetes
dela.

## Respostas do dono

Em 2026-12-17:

1. **Origem do código:** misturar. A base é a biblioteca da configuração do
   Neovim (`~/.config/nvim/lib`: 122 arquivos em `dsa`, `geometry`, `graph`,
   `math`, `strings` e `tree`, todos commitados pelo dono, com 150 testes em
   `tests/`), mais o `comp`. O `~/gempro-notebook` é do time (103 dos 105
   commits são de outro membro), então serve **só como referência** do que
   cobrir, sem código copiado; a B2 confere isso.
2. **Licença:** MIT.
3. **KACTL e notebook do time:** saem do app (B7). Não fica área "Fontes
   externas".
4. **Seção de computação competitiva:** lições (C2). Os problemas para
   praticar ficam nos juízes de fora: o site de contest do grupo de
   computação competitiva do dono, Codeforces e AtCoder. Por isso C3, C4 e
   C6 ficam `rejected`.
5. **Agenda de contests:** continua como está.
6. **Escopo do núcleo (B3):** em aberto. Fechado em 2026-12-19 (item 8).

Em 2026-12-19:

7. **Padrão editorial dos verbetes:** a biblioteca é construída já seguindo a
   [[Heurística para notas da Referência]], com o que o piloto
   ([[T142 Referência - piloto da heurística de notas]]) aprendeu, em vez de
   melhorar o KACTL que vai sair (a
   [[T143 KACTL - template, complexidade e exemplo na página do algoritmo]] foi
   `dropped`). Ver *Padrão dos verbetes*.
8. **Escopo do núcleo (B3):** a lista sugerida em B3, sem mudanças: 31
   verbetes em 7 grupos (infra, estruturas, grafos, matemática, strings,
   geometria e técnicas). Conferido em 2026-12-19: 27 vêm da biblioteca do
   Neovim (a ordenação topológica existe lá, em `graph/topo-sort.cpp`) e 4
   são escritos no popis: hash do arquivo, hashing de string, trie e
   mochila. Ampliações vêm depois, em tasks por tópico.

**Tasks (2026-12-19):**

- B1: [[T144 Biblioteca - autoria, licença e formato do verbete]];
- B2: [[T145 Biblioteca - guarda contra cópia]];
- B3, um grupo por task:
  - [[T146 Biblioteca - oráculo, infra e estruturas]];
  - [[T147 Biblioteca - grafos e diagrama graph]];
  - [[T148 Biblioteca - matemática]];
  - [[T149 Biblioteca - strings]];
  - [[T150 Biblioteca - geometria e técnicas]];
- B4: [[T151 Biblioteca - página na Referência]];
- B5: [[T152 Biblioteca - digitação a partir da biblioteca]];
- B7: [[T153 Biblioteca - saída do KACTL e do notebook]].

**Ampliação (2026-12-22)**, com código da biblioteca do Neovim:

- [[T157 Biblioteca - grafos, ampliação]];
- [[T158 Biblioteca - Li Chao tree]];
- [[T159 Biblioteca - algoritmo de Mo]];
- [[T160 Biblioteca - NTT e matriz]];
- [[T161 Biblioteca - Aho-Corasick]];
- [[T162 Biblioteca - suffix array e LCP]].

**Ampliação de 2026-12-23**, com código escrito do zero no popis. O KACTL e o
notebook do time servem só como lista de temas, e a similaridade é conferida na
integração ([[ADR-T163-1 Similaridade dos verbetes novos conferida na integração]]).
O dono escolheu a lista essencial, de 20 verbetes:

- [[T163 Biblioteca - similaridade conferida na integração]], que vem antes;
- [[T164 Biblioteca - estruturas, ampliação]]: DSU com rollback, BIT 2D, treap
  e line container;
- [[T165 Biblioteca - grafos, segunda ampliação]]: Bellman-Ford, caminho
  euleriano, block-cut tree, húngaro e árvore virtual;
- [[T166 Biblioteca - matemática, ampliação]]: base XOR, eliminação gaussiana,
  logaritmo discreto, FFT e convolução XOR;
- [[T167 Biblioteca - Manacher e suffix automaton]];
- [[T168 Biblioteca - geometria, ampliação]]: interseção de segmentos, ponto em
  polígono e par mais próximo;
- [[T169 Biblioteca - DP divisão e conquista]].

Ficaram para depois, sem task: wavelet matrix, trie XOR, matching geral,
arborescência mínima, corte mínimo global, link-cut tree, floor sum,
Berlekamp-Massey, Lyndon e rotação mínima, menor círculo envolvente, interseção
de semiplanos e soma sobre subconjuntos.

**Ampliação de 2026-12-24.** O dono pediu a lista exaustiva do que existe no
KACTL ou no notebook do time e falta na biblioteca, para cortar depois. São 130
verbetes em 31 tasks (T172 a T202), mais a dos links antigos (T203), e incluem
todos os que tinham ficado para depois. A lista, a ordem para o batch e a
conferência item a item estão em [[Cobertura da biblioteca - KACTL e notebook]].

## Decisões para o dono

1. **Origem do código.** Escrever a biblioteca do zero no popis, curar o
   código do próprio dono no `comp` (1299 arquivos do dono, segundo
   [[Biblioteca de trechos]]) ou misturar os dois? Curar do `comp` é mais
   rápido e mantém o estilo da pessoa, mas exige revisar cada arquivo
   contra a lista de terceiros.
2. **Licença da biblioteca.** CC0, MIT ou sem licença (só uso no app)? Com
   CC0 ou MIT, o time pode imprimir o caderno e outros podem reaproveitá-lo.
3. **KACTL e notebook do time.** Substituir e remover (B7), ou manter os dois
   lado a lado numa área "Fontes externas"? O notebook já tem a concordância
   do time, então a dependência real é só o KACTL.
4. **O que é a seção de computação competitiva.** Lições por técnica (C2),
   problemas gerados com resposta conferida no app (C3), problemas de entrada
   grande resolvidos no computador da pessoa (C4), ou uma combinação? E um
   juiz de C++ no navegador (C6) entra no horizonte ou fica rejeitado?
5. **Agenda de contests.** Continua como está (dados públicos e links) ou
   também sai?
6. **Escopo do núcleo (B3).** A lista sugerida está na ideia B3. Algum tópico
   entra ou sai?

## Padrão dos verbetes

Decidido pelo dono em 2026-12-19 (*Respostas do dono*, item 7). Vale para B1
(o que o tipo `LibraryEntry` guarda), B3 (o que cada verbete traz) e B4 (como
a página mostra).

- **Arquétipo.** Cada verbete declara um dos 5 arquétipos da heurística:
  Estrutura, Algoritmo, Linguagem, Matemática/Bits ou Infra/Template. O
  template do contest e o hash do arquivo são Infra/Template e ficam fora da
  rubrica. A rubrica de cada arquétipo vira teste em todo verbete, não só num
  piloto.
- **Cartão de decisão.** `when` e `whenNot`: quando usar, e quando não usar
  com a alternativa direta, de preferência outro verbete da biblioteca.
- **Contrato de entrada e saída.** Campo `io` em texto livre, com as linhas
  `Entrada:`, `Saída:`, `Bordas:` e `Efeitos:` (ADR-T142-1). No piloto, foi o
  bloco que mais achou o que faltava: `s == t` no fluxo, `m[k]` que cria a
  chave, rehash que invalida iteradores.
- **Complexidade** obrigatória, de tempo e de memória, sempre num bloco
  próprio da página.
- **Template.** O código aparece no bloco **Template**, com **copiar**.
- **Exemplo de uso** logo depois do template, **colapsável** (fechado por
  padrão, porque pode ser grande). É um `int main()` que usa o verbete, com a
  saída gravada pelo `lib:oracle`, nunca escrita à mão.
- **Visual** que explique o mecanismo, escolhido pela árvore de decisão da
  heurística. Fica o diagrama `graph`, priorizado na decisão 4 da heurística,
  para os verbetes de grafo e fluxo.
- **Armadilhas** no formato `sintoma → causa → como evitar`.
- **Origem.** O cabeçalho da biblioteca do Neovim (*Title*, *Description*,
  *Usage*, *Complexity*, *Verify*) já cobre parte disso. Ao importar, o
  *Usage* vira `io` e exemplo, e `whenNot`, armadilhas e visual são escritos
  em português no popis.

## Ideias

## Biblioteca

### B1 Política de autoria e licença

- **Valor** — 5. Sem ela, "própria" não tem significado verificável.
- **Problema** — Hoje cada fonte tem a sua regra (licença por arquivo no
  KACTL, permissão do time no notebook). A biblioteca própria precisa de uma
  regra só.
- **Em uso** — Nenhuma tela. Um ADR define o que conta como próprio (escrito
  no popis, ou do dono no `comp` fora da lista de terceiros do ADR-T34-1), a
  licença escolhida (*Decisões*, item 2) e o cabeçalho de cada verbete
  (autor, data, complexidade, testes que o cobrem).
- **Tamanho** — S. Um ADR e o tipo `LibraryEntry` em `src/lib/` (nome
  provisório).
- **Custo** — Nenhum em tempo de execução.
- **Risco** — baixo.
- **Estende** — ADR-T63-1 e ADR-T69-1 (que continuam valendo para o que
  ficar importado).
- **Dependência** — Nenhuma.
- **Orçamentos** — Nenhum em risco.

### B2 Guarda contra cópia

- **Valor** — 4. Garante que o código "próprio" não seja o KACTL com outros
  nomes, inclusive quando um agente o escreve de memória.
- **Problema** — Algoritmos famosos têm implementações famosas, e é fácil
  reproduzir uma delas sem perceber.
- **Em uso** — Um teste do Vitest compara cada verbete da biblioteca com o
  `src/ref/kactl/data.json` e com o notebook. Compara n-gramas de tokens,
  com os identificadores normalizados como no agrupamento do ADR-T34-1, e
  falha acima de um limiar. O dono revisa os casos de fronteira e os
  libera um a um, com motivo.
- **Tamanho** — S. Tokenizador simples de C++, n-gramas e uma lista de
  exceções liberadas.
- **Custo** — Uma passada no `check`, medida contra o orçamento de trabalho
  do ADR-T66-1.
- **Risco** — baixo. Falsos positivos em trechos curtos e inevitáveis (um
  `for` de BFS) são tratados por limiar mínimo de tamanho.
- **Estende** — ADR-T34-1 (normalização) e B1.
- **Dependência** — Nenhuma. Se o KACTL sair (B7), o teste guarda uma
  impressão digital dos n-gramas em vez dos dados completos.
- **Orçamentos** — Tempo do `check`.

### B3 Núcleo da biblioteca, testado

- **Valor** — 5. É a biblioteca.
- **Problema** — Substituir os algoritmos que hoje vêm do KACTL por código
  com autoria e testes conhecidos.
- **Origem** — `~/.config/nvim/lib`, que já traz cabeçalho (*Title*,
  *Description*, *Usage*, *Complexity*, *Verify*) e testes por arquivo. Dos
  cerca de 30 verbetes abaixo, faltam lá só o hash do arquivo, a ordenação
  topológica, o hashing de string, a trie e a mochila.
- **Operações no tipo** — As estruturas genéricas recebem as operações como
  ponteiros de função nos argumentos do template, como no notebook do time:
  `Segtree<T, op, e>`, `LazySegtree<T, op, e, U, mapping, compose, id>`,
  `SparseTable<T, op>`. Com as mesmas funções, duas estruturas têm o mesmo
  tipo e podem ser comparadas, guardadas num `vector` e passadas à mesma
  função. A biblioteca do Neovim já foi convertida a pedido do dono (T-032 e
  D-026 daquele repositório), então o popis importa o código nesse formato.
- **Em uso** — Cada verbete é um `.cpp` com cabeçalho (B1), descrição em
  português, complexidade e um teste de estresse contra uma solução ingênua.
  O oráculo `npm run lib:oracle` compila com g++ (`-O2`, sanitizers no modo
  de teste), roda o estresse com seeds fixas e grava os resultados. O
  Vitest confere os resultados gravados, sem precisar de g++.
- **Núcleo sugerido (cerca de 30 verbetes)**:
  - template do contest e hash do arquivo;
  - DSU, BIT, segment tree com e sem lazy, sparse table;
  - Dijkstra, BFS 0-1, ordenação topológica, SCC, LCA por binary lifting,
    Dinic;
  - aritmética modular, exponenciação, inverso, crivo, fatoração, CRT,
    combinações com fatoriais;
  - KMP, função Z, hashing de string, trie;
  - produto vetorial, orientação, casco convexo, área de polígono;
  - busca binária na resposta, LIS, mochila.
- **Tamanho** — M para o núcleo. A ampliação vem em tasks por tópico.
- **Custo** — Os dados ficam fora do chunk inicial (`import()` sob demanda).
- **Risco** — médio. É conteúdo extenso, e a qualidade depende do estresse
  cobrir os casos de borda.
- **Estende** — o padrão dos oráculos (`compile:oracle`, ADR-T40-1).
- **Dependência** — g++ na máquina de quem roda o oráculo (já existe).
- **Orçamentos** — Peso do bundle, se não for sob demanda.

### B4 Página Biblioteca na Referência

- **Valor** — 4. Torna a biblioteca consultável e copiável no app.
- **Problema** — A navegação boa já existe para o KACTL (tópicos, lista
  compacta, página por algoritmo, copiar, busca com `/`, link direto). Ela
  só precisa de outra fonte de dados.
- **Em uso** — Pasta Referência → **Biblioteca**, com a navegação do KACTL
  (T63, T107) e os visuais declarativos da T102. Cada verbete mostra
  complexidade, código, a lista dos testes que o cobrem e "Treinar
  digitação" (B5).
- **Tamanho** — M. Generalizar `KactlScreen` para receber qualquer
  `LibraryEntry` e criar o adaptador de dados.
- **Custo** — Uma tela a mais na árvore, com dados carregados sob demanda.
- **Risco** — baixo.
- **Estende** — T63, T106, T107.
- **Dependência** — B1 e B3.
- **Orçamentos** — Nenhum em risco.

### B5 Digitação a partir da biblioteca

- **Valor** — 4. A pessoa treina digitar o código que vai usar na prova.
- **Problema** — O treino Notebook depende do gempro-notebook.
- **Em uso** — Digitação → **Notebook** passa a usar a biblioteca própria
  como única fonte. Os templates do notebook do time saem junto com a B7.
- **Tamanho** — S. O treino já recebe templates; muda só a fonte.
- **Custo** — Nenhum novo.
- **Risco** — baixo.
- **Estende** — ADR-T48-1 e ADR-T69-1.
- **Dependência** — B3.
- **Orçamentos** — Nenhum em risco.

### B6 Caderno imprimível

- **Valor** — 3. O time imprime a biblioteca própria para a maratona.
- **Problema** — O caderno impresso hoje é o do time, em LaTeX, fora do
  popis.
- **Em uso** — Na página Biblioteca, **Imprimir caderno** gera um A4 em duas
  colunas, com fonte mono e índice, e no máximo 25 páginas, o limite usual
  do ICPC. É o mesmo caminho de impressão do Guia (T44).
- **Tamanho** — M. CSS de impressão, quebra de página e um teste E2E de
  contagem de páginas, como o do Guia.
- **Custo** — Nenhum em tempo de execução.
- **Risco** — baixo.
- **Estende** — T44 (página imprimível).
- **Dependência** — B3 e B4.
- **Orçamentos** — Nenhum em risco.

### B7 Saída do KACTL e do notebook

- **Valor** — 3. Fecha a dependência, mas só depois que a biblioteca cobrir
  o que se usa.
- **Problema** — Enquanto o KACTL estiver no app, há uma dependência de
  licença por arquivo e 23 verbetes que são só link.
- **Em uso** — Duas opções, conforme *Decisões*, item 3:
  - **remover:** sai o KACTL da Referência, e um link para a Biblioteca
    fica no lugar;
  - **arquivar:** ele vai para uma área "Fontes externas", fora da
    navegação principal.
- **Tamanho** — S.
- **Custo** — Tira 504 kB de dados do código-fonte (ou do chunk, se ficar
  sob demanda).
- **Risco** — médio. A Referência perde conteúdo se a saída vier antes de B3
  cobrir os tópicos.
- **Estende** — ADR-T63-1, que ganharia um ADR `supersedes`.
- **Dependência** — B3 e B4.
- **Orçamentos** — Alivia o peso do bundle.

## Computação competitiva

### C1 Pasta Computação competitiva

- **Valor** — 3. Junta em um lugar o que hoje está espalhado.
- **Problema** — A Maratona trata da prova (erros, WA, STL, placar, guia);
  técnicas, problemas e a biblioteca não têm casa.
- **Em uso** — A árvore ganha a pasta **Computação competitiva**, com
  Aprender (C2), Problemas (C3/C4) e Biblioteca (B4). A Maratona fica como
  está, ou vira uma subseção dela.
- **Tamanho** — S. Mudança em `src/ui/shell/sections.ts` e nos testes da
  árvore.
- **Custo** — Nenhum.
- **Risco** — baixo.
- **Estende** — T79 (árvore com um grupo aberto por vez), T96.
- **Dependência** — Pelo menos uma das ideias C2–C4 ou B4.
- **Orçamentos** — Nenhum em risco.

### C2 Trilha de técnicas no Aprender

- **Valor** — 5. Ensina as técnicas, que é o que falta entre os treinos de
  cálculo e a prova.
- **Problema** — O app treina contas, ferramentas e a prova, mas não as
  técnicas (prefix sums, dois ponteiros, BFS, DP, busca binária na
  resposta…).
- **Em uso** — Mesmo padrão das T139–T141: trilha com **Continuar**, lição
  em Entender → Ver → Praticar e cartão de resultado. O Ver anima a técnica
  com os visuais da T102. O Praticar usa exercícios gerados com seed, como
  "qual o prefix sum de i a j", "onde o ponteiro para" ou "qual o próximo
  estado da DP". Cada lição liga ao verbete da biblioteca e termina com
  uma lista de problemas para resolver fora do app: no site de contest do
  grupo do dono, no Codeforces e no AtCoder (só links, como na agenda).
- **Tamanho** — L, pelo conteúdo. A estrutura já existe.
- **Custo** — Dados de currículo sob demanda.
- **Risco** — baixo. Componentes e regras são os mesmos de Vim, GDB, Shell
  e Regex.
- **Estende** — T139, T140, T141 e T102.
- **Dependência** — B4, para os links. Pode começar sem.
- **Orçamentos** — Nenhum em risco.

### C3 Problemas próprios gerados

- **Valor** — 5. Problemas de verdade, sem depender de juiz externo.
- **Problema** — Os treinos atuais são micro-habilidades; falta resolver um
  problema inteiro.
- **Em uso** — Problemas paramétricos escritos no popis: enunciado,
  restrições e uma entrada pequena gerada pela seed. A pessoa responde a
  saída, e uma solução de referência em TypeScript confere. Erros e tempo
  entram no histórico e no Revisar, como os outros treinos.
- **Tamanho** — L. Cada problema tem gerador, solução de referência, teste
  de propriedade (a resposta canônica é aceita, os limites são respeitados,
  a mesma seed gera o mesmo problema) e enunciado.
- **Custo** — Pequeno por problema.
- **Risco** — médio. Responder a saída de entrada pequena treina simular,
  não implementar. C4 cobre o outro lado.
- **Estende** — o padrão dos geradores de `src/gen/` e o Revisar (T06).
- **Dependência** — Nenhuma.
- **Orçamentos** — Nenhum em risco.

### C4 Problemas de entrada grande

- **Valor** — 4. Treina implementar e acertar a complexidade.
- **Problema** — Sem juiz, não há como conferir uma implementação.
- **Em uso** — O mesmo problema de C3 oferece **Baixar entrada**: um arquivo
  grande, gerado no navegador pela seed. A pessoa roda a própria solução no
  computador e cola a saída, que o app confere pela solução de referência
  em TypeScript, no estilo dos problemas *output-only*. O tempo de execução
  não é medido: o enunciado diz o tamanho da entrada e o limite esperado.
- **Tamanho** — M, sobre C3.
- **Custo** — Gerar e conferir a entrada no navegador, limitado por um
  orçamento de trabalho (ADR-T66-1).
- **Risco** — médio. A solução de referência em TypeScript precisa ser
  rápida o bastante para o tamanho da entrada.
- **Estende** — C3.
- **Dependência** — C3.
- **Orçamentos** — Tempo de quadro ao gerar e conferir (em worker, se
  preciso).

### C5 Editoriais próprios

- **Valor** — 3. Fecha o ciclo do problema: tentar, errar e ler a solução.
- **Problema** — Depois de errar, falta a explicação.
- **Em uso** — Cada problema de C3/C4 tem editorial em português, liberado
  depois de resolver ou desistir, com links para a lição (C2) e o verbete
  (B4).
- **Tamanho** — M.
- **Custo** — Texto sob demanda.
- **Risco** — baixo.
- **Estende** — C3, C2 e B4.
- **Dependência** — C3.
- **Orçamentos** — Nenhum em risco.

### C6 Juiz de C++ no navegador

- **Valor** — 4. Rodaria a solução da pessoa sem sair do app.
- **Problema** — C4 depende de a pessoa ter um compilador.
- **Em uso** — Compilador C++ em WebAssembly (clang ou similar), com a
  solução rodando contra os testes gerados.
- **Tamanho** — L.
- **Custo** — Dezenas de MB de download e segundos de compilação; o app
  perde a leveza.
- **Risco** — alto. Dependência grande, carregamento pesado e manutenção do
  toolchain.
- **Estende** — C4.
- **Dependência** — Uma dependência grande, com ADR próprio.
- **Orçamentos** — Peso do bundle e tempo de abertura.
- **Recomendação** — `rejected` por ora. C4 cobre o mesmo treino sem esse
  custo.
