import type { KactlEntryNote } from "./index";

/** Portuguese notes and visuals for KACTL graph entries. */
export const GRAPH_NOTES: Readonly<Record<string, KactlEntryNote>> = {
  "graph/dinic": {
    when: "Fluxo máximo em redes gerais, corte mínimo ou emparelhamento máximo em grafo bipartido.",
    explain:
      "Alterna BFS para montar o grafo de níveis e DFS com ponteiro atual (ptr) para enviar fluxos bloqueantes. Usa scaling de potência de 2 (lim = 1 << 30) para melhorar o pior caso.",
    whenNot:
      "Não use quando as arestas têm custo e você quer o fluxo mais barato (use MinCostMaxFlow), para emparelhamento bipartido sem capacidades (HopcroftKarp já devolve o par de cada vértice) ou para o corte mínimo global, sem fonte e sorvedouro fixos (use GlobalMinCut).",
    io: [
      "Entrada: Dinic(n) com vértices de 0 a n-1; addEdge(a, b, c, rcap = 0) com capacidades c ≥ 0 em ll; arestas paralelas são aceitas; calc(s, t) com s != t.",
      "Saída: calc devolve o fluxo máximo em ll; depois dele, e.flow() dá o fluxo de cada aresta e leftOfMinCut(v) diz se v fica do lado de s no corte mínimo.",
      "Bordas: t inalcançável dá 0; com s == t, calc entra em laço infinito; aresta de capacidade 0 nunca recebe fluxo.",
      "Efeitos: calc consome as capacidades residuais (e.c); uma segunda chamada com o mesmo s e t parte do fluxo já enviado e devolve 0.",
    ].join("\n"),
    pitfalls: [
      "Fluxo menor que o esperado em grafo não direcionado → addEdge(a, b, c) cria só a aresta de a para b, com a volta de capacidade 0 → passe rcap = c em addEdge(a, b, c, c).",
      "Resposta estourada ou negativa → calc devolve ll, mas guardar o retorno em int corta somas acima de 2^31 - 1 → guarde o resultado de calc() em long long.",
      "leftOfMinCut devolve false para todos os vértices → ele lê os níveis da última BFS de calc → chame leftOfMinCut só depois de calc(s, t).",
    ],
    visuals: [
      {
        kind: "steps",
        title: "Fases do algoritmo de Dinic com scaling",
        caption: "Cada limitação de capacidade só aceita arestas com folga >= lim.",
        columns: ["Fase", "Operação", "Efeito"],
        rows: [
          {
            cells: [
              "1. Níveis",
              "BFS a partir de s",
              "Define dist[v] usando apenas arestas com cap >= lim",
            ],
          },
          {
            cells: [
              "2. Bloqueio",
              "DFS com ptr[v]",
              "Envia fluxo até saturar caminhos de aumento em dist",
            ],
          },
          {
            cells: [
              "3. Corte",
              "leftOfMinCut(a)",
              "Após calc(), dist[a] != 0 indica lado de s no corte mínimo",
            ],
          },
        ],
      },
    ],
  },
  "graph/mincostmaxflow": {
    when: "Enviar o máximo de fluxo possível (ou k unidades) minimizando o custo total.",
    explain:
      "Calcula potenciais iniciais pi com Bellman-Ford (caso haja custos negativos sem ciclo negativo) e depois busca caminhos aumentantes de menor custo via Dijkstra com pesos reduzidos não negativos.",
    pitfalls: [
      "setpi(s) precisa ser chamado antes de maxflow(s, t) se existirem arestas de custo negativo.",
      "Não suporta ciclos de custo negativo alcançáveis a partir da fonte.",
    ],
  },
  "graph/bellmanford": {
    when: "Caminhos mínimos a partir de uma fonte s quando há arestas de peso negativo e você precisa marcar vértices afetados por ciclos negativos.",
    explain:
      "Relaxa todas as arestas V-1 vezes mantendo ponteiros de pai. Em seguida executa mais V iterações propagando dist = -inf para qualquer vértice alcançável por um ciclo negativo.",
    pitfalls: [
      "O limite de segurança exige V² · max|w| < 2^63 para que distâncias negativas não gerem overflow em inf.",
      "Vértices inalcançáveis permanecem com dist == inf.",
    ],
  },
  "graph/floydwarshall": {
    when: "Menor caminho entre todos os pares em grafos pequenos (V <= 400), inclusive com pesos negativos.",
    explain:
      "Testa cada vértice k como intermediário e atualiza m[i][j] = min(m[i][j], m[i][k] + m[k][j]). Depois verifica m[k][k] < 0 para propagar -inf nos pares afetados por ciclos negativos.",
    pitfalls: [
      "Inicialize m[i][i] = min(m[i][i], 0) antes de chamar, caso contrário auto-laços positivos não zeram a diagonal.",
      "Sempre cheque m[i][k] < inf e m[k][j] < inf antes de somar (o código KACTL já faz isso).",
    ],
  },
  "graph/toposort": {
    when: "Ordenar tarefas com dependências em um DAG ou detectar se existe ciclo em um grafo direcionado.",
    explain:
      "Implementação por algoritmo de Kahn: calcula o grau de entrada indeg de cada vértice, enfileira os de indeg == 0 e remove suas arestas sucessivamente.",
    pitfalls: [
      "Se o vetor retornado tiver tamanho < n, o grafo possui ciclo (vértices ligados a ciclos ficam de fora).",
    ],
  },
  "graph/scc": {
    when: "Condensar um grafo direcionado em suas componentes fortemente conexas (DAG de SCCs) para problemas como 2-SAT.",
    explain:
      "Usa Tarjan com pilha única e tempos de descoberta val/low. As componentes são numeradas em ordem topológica reversa: arestas só vão de comp maior para menor.",
    pitfalls: [
      "A numeração comp[u] sai em ordem topológica reversa (comp de sumidouro recebe 0).",
      "Sempre zere val/comp se rodar múltiplas vezes no mesmo processo.",
    ],
  },
  "graph/biconnectedcomponents": {
    when: "Encontrar componentes biconexas por arestas (blocos sem pontos de articulação internos) e identificar pontes em grafo não direcionado.",
    explain:
      "DFS estilo Tarjan empilhando IDs de arestas (eid). Sempre que up == me ao voltar de um filho, desempilha todas as arestas até eid para formar uma componente.",
    pitfalls: [
      "Cada aresta recebe um eid único de 0 a E-1; arestas paralelas devem ter eids distintos.",
      "Uma ponte aparece como uma componente isolada de tamanho 1 no callback f.",
    ],
  },
  "graph/lca": {
    when: "Responder muitas consultas de ancestral comum mais baixo (LCA) e distância em árvore estática.",
    explain:
      "Converte o passeio de Euler da árvore (profundidade e tempo de entrada) em um problema de RMQ, respondendo lca(a, b) em O(1) após O(N log N) de pré-processamento.",
    pitfalls: [
      "A raiz fixa é o vértice 0 e C deve representar uma árvore conexa.",
      "Para distância entre u e v: depth[u] + depth[v] - 2 * depth[lca(u, v)].",
    ],
    visuals: [
      {
        kind: "diagram",
        title: "LCA via passeio de Euler + RMQ",
        caption:
          "O menor nó (em profundidade) entre time[u] e time[v] no passeio de Euler é o LCA(u, v).",
        diagram: {
          type: "tree",
          nodes: [
            { id: "0", label: "0 (raiz)", tone: "muted" },
            { id: "1", label: "1 (LCA)", parent: "0", side: "left", tone: "accent" },
            { id: "2", label: "2", parent: "0", side: "right" },
            { id: "3", label: "3 (u)", parent: "1", side: "left", tone: "correct" },
            { id: "4", label: "4 (v)", parent: "1", side: "right", tone: "correct" },
          ],
        },
      },
    ],
  },
  "graph/hld": {
    when: "Consultas e atualizações em caminhos u -> v ou subárvores inteiras de uma árvore dinâmica.",
    explain:
      "Reordena os filhos para que a subárvore mais pesada venha primeiro, garantindo posições contíguas no vetor pos[] para cada caminho pesado e para cada subárvore.",
    pitfalls: [
      "Se VALS_EDGES = true, valores nas arestas ficam armazenados no vértice filho (excluindo o LCA em process).",
      "A raiz da árvore é sempre o vértice 0.",
    ],
    visuals: [
      {
        kind: "annotated",
        title: "Mapeamento de subárvore e caminho em HLD",
        lang: "cpp",
        rows: [
          {
            code: "modifyPath(u, v, val)",
            note: "Sobe pelos caminhos pesados dividindo u->v em O(log N) blocos contíguos no segtree.",
          },
          {
            code: "querySubtree(v)",
            note: "Consulta [pos[v] + VALS_EDGES, pos[v] + siz[v]) em O(log N).",
          },
        ],
      },
    ],
  },
};
