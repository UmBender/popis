import type { KactlTopicNote } from "./index";

/** Portuguese topic introductions and comparison tables indexed by KACTL topic id. */
export const TOPIC_NOTES: Readonly<Record<string, KactlTopicNote>> = {
  contest: {
    summary: "Template base, flags de compilação e utilitários de prova em C++.",
    intro:
      "Configuração mínima para começar uma prova de maratona sem perder tempo com includes, typedefs, I/O rápido ou geração de casos de teste.",
  },
  "data-structures": {
    summary: "Consultas em intervalo, conjuntos disjuntos, ordem estatística e matrizes.",
    intro:
      "Estruturas para manter agregados dinâmicos, responder mínimos/somas em subvetores e unir componentes conexas em tempo quase constante.",
    comparison: {
      head: ["Estrutura", "Consulta", "Atualização", "Quando preferir"],
      rows: [
        [
          "FenwickTree",
          "O(log N)",
          "O(log N)",
          "Soma/prefixo com operação inversível e código mínimo",
        ],
        [
          "SegmentTree",
          "O(log N)",
          "O(log N)",
          "Qualquer monoide associativo sem atualização em faixa",
        ],
        [
          "LazySegmentTree",
          "O(log N)",
          "O(log N)",
          "Atualizações e consultas em intervalos [L, R)",
        ],
        ["RMQ", "O(1)", "Estático", "Mínimo/máximo em vetor imutável com muitas consultas"],
        ["UnionFind", "O(α(N))", "O(α(N))", "Conectividade incremental e componentes disjuntas"],
        [
          "OrderStatisticTree",
          "O(log N)",
          "O(log N)",
          "k-ésimo menor elemento e contagem de menores",
        ],
      ],
    },
  },
  numerical: {
    summary: "Álgebra linear, polinômios, FFT/NTT, busca e otimização numérica.",
    intro:
      "Ferramentas para sistemas lineares, convolução polinomial rápida em O(N log N), programação linear e métodos numéricos.",
    comparison: {
      head: ["Algoritmo", "Domínio", "Complexidade", "Quando preferir"],
      rows: [
        [
          "FastFourierTransform",
          "Reais / complexos",
          "O(N log N)",
          "Convolução de inteiros pequenos sem módulo primo especial",
        ],
        [
          "NumberTheoreticTransform",
          "Módulo primo NTT",
          "O(N log N)",
          "Convolução exata mod 998244353 sem erro de ponto flutuante",
        ],
        [
          "SolveLinear / Matrix",
          "R ou F_2",
          "O(N³)",
          "Sistemas lineares, posto e inversão de matrizes",
        ],
      ],
    },
  },
  "number-theory": {
    summary: "Aritmética modular, crivos, Euclides estendido, CRT e fatoração.",
    intro:
      "Primitivas essenciais para operar módulo M, inverter elementos, resolver congruências simultâneas e fatorar ou testar primalidade de inteiros grandes.",
    comparison: {
      head: ["Algoritmo", "Problema", "Complexidade", "Observação"],
      rows: [
        [
          "ModularArithmetic / ModPow",
          "Potência e inverso mod M",
          "O(log e)",
          "ModPow funciona para qualquer módulo; inverso exige primo",
        ],
        [
          "euclid",
          "ax + by = gcd(a, b)",
          "O(log min(a, b))",
          "Calcula inverso modular quando gcd(a, M) = 1",
        ],
        [
          "CRT",
          "Sistema de congruências",
          "O(log n)",
          "Combina restos módulo m e n com gcd arbitrário",
        ],
        [
          "FastEratosthenes",
          "Primos até LIM",
          "O(N log log N)",
          "Crivo segmentado em bits para limites até ~10^9",
        ],
      ],
    },
  },
  combinatorial: {
    summary: "Coeficientes multinomiais e geração de permutações com índice.",
    intro:
      "Utilitários diretos para contagem combinatória sem overflow prematuro e conversão entre permutações e sua ordem lexicográfica.",
  },
  graph: {
    summary: "Fluxo máximo, caminhos mínimos, DAGs, conectividade e árvores.",
    intro:
      "Algoritmos para grafos direcionados e não direcionados: fluxo em redes, detecção de ciclos negativos, componentes fortes, biconectividade e consultas em árvores.",
    comparison: {
      head: ["Algoritmo", "Problema", "Complexidade", "Quando preferir"],
      rows: [
        [
          "Dinic",
          "Fluxo máximo / emparelhamento",
          "O(V²E) / O(E√V)",
          "Fluxo máximo geral e grafos bipartidos",
        ],
        [
          "MinCostMaxFlow",
          "Fluxo de custo mínimo",
          "O(F · E log V)",
          "Enviar fluxo respeitando custos por unidade",
        ],
        [
          "BellmanFord",
          "Menor caminho com pesos < 0",
          "O(VE)",
          "Detectar ciclos negativos alcançáveis a partir da fonte",
        ],
        [
          "FloydWarshall",
          "Menor caminho todos-para-todos",
          "O(V³)",
          "Grafos densos pequenos (N ≤ 400) com pesos negativos",
        ],
        [
          "TopoSort / SCC",
          "Ordem topológica e DAG de fortes",
          "O(V + E)",
          "Decompor grafo direcionado ou detectar ciclos",
        ],
        [
          "LCA / HLD",
          "Ancestral comum e caminhos em árvore",
          "O(N log N) / O(log² N)",
          "Consultas estáticas (LCA) ou atualizações em caminho (HLD)",
        ],
      ],
    },
  },
  geometry: {
    summary: "Pontos 2D/3D, interseções, envoltória convexa e polígonos.",
    intro:
      "Primitivas geométricas baseadas em produto vetorial e escalar para evitar divisão sempre que possível e controlar precisão com inteiros ou double.",
    comparison: {
      head: ["Ferramenta", "Entrada", "Complexidade", "Cuidado principal"],
      rows: [
        [
          "Point<T>",
          "Coordenadas 2D",
          "O(1)",
          "Use long long para evitar erro de precisão em predicados",
        ],
        [
          "lineIntersection",
          "Duas retas por 2 pontos",
          "O(1)",
          "Produtos cúbicos podem dar overflow em long long",
        ],
        [
          "ConvexHull",
          "Conjunto de pontos 2D",
          "O(N log N)",
          "Retorna vértices anti-horários sem colineares na borda",
        ],
        [
          "PolygonArea",
          "Vértices em ordem",
          "O(N)",
          "Retorna o dobro da área com sinal para manter exatidão inteira",
        ],
      ],
    },
  },
  strings: {
    summary: "Prefixos, função Z, hashing, autômato Aho-Corasick e suffix array.",
    intro:
      "Estruturas lineares e quase lineares para busca de padrões, comparação de substrings em O(1) e ordenação de sufixos com LCP.",
    comparison: {
      head: ["Algoritmo", "Uso principal", "Complexidade", "Observação"],
      rows: [
        [
          "KMP",
          "Função de prefixo e busca de 1 padrão",
          "O(N + M)",
          "Menor código e determinístico sem colisões",
        ],
        [
          "Zfunc",
          "Maior prefixo comum com a própria string",
          "O(N)",
          "Ideal para períodos, bordas e matching simples",
        ],
        [
          "Hashing",
          "Comparar substrings em O(1)",
          "O(N) pré / O(1)",
          "Usa aritmética mod 2^64-1 para reduzir colisões",
        ],
        [
          "AhoCorasick",
          "Busca simultânea de vários padrões",
          "O(Σ|p| + |texto|)",
          "Autômato pronto para DP em strings",
        ],
        [
          "SuffixArray",
          "Ordenar sufixos e calcular LCP",
          "O(N log N)",
          "Base para contar substrings distintas e LCP",
        ],
      ],
    },
  },
  various: {
    summary: "Otimizações de DP, busca ternária, LIS, intervalos e truques rápidos.",
    intro:
      "Técnicas recorrentes fora das famílias clássicas: divisão e conquista em DP, Knuth DP, programação dinâmica em subconjuntos e manipulação eficiente de bits.",
    comparison: {
      head: ["Técnica", "Aplicação", "Complexidade", "Condição"],
      rows: [
        [
          "DivideAndConquerDP",
          "Particionar k camadas",
          "O(k N log N)",
          "Ponto ótimo monótono opt(i, j) ≤ opt(i, j+1)",
        ],
        [
          "KnuthDP",
          "DP em intervalos [i, j]",
          "O(N²)",
          "Desigualdade quadrangular e monotonicidade",
        ],
        [
          "LIS",
          "Maior subsequência crescente",
          "O(N log N)",
          "Troque lower_bound por upper_bound para não-decrescente",
        ],
      ],
    },
  },
  tex: {
    summary: "Fluxo de compilação e formatação do documento impresso do KACTL.",
    intro:
      "Instruções de referência do próprio repositório KACTL para gerar o PDF compacto de 25 páginas usado em competições presenciais.",
  },
};
