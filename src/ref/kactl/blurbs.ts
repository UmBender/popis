/** One sentence written by us for each link-only file, by path (T63, ADR-T63-1). */
export const LINK_ONLY_BLURBS: Readonly<Record<string, string>> = {
  "combinatorial/multinomial.h":
    "Calcula o coeficiente multinomial a partir dos tamanhos dos grupos.",
  "contest/hash.sh":
    "Gera um hash curto de um arquivo, sem espaços nem comentários, para conferir a digitação.",
  "contest/template.cpp": "Modelo inicial de um programa C++ de maratona, com atalhos comuns.",
  "data-structures/Treap.h":
    "Árvore balanceada ao acaso que guarda uma sequência, com divisão e junção rápidas.",
  "geometry/3dHull.h": "Encontra as faces do fecho convexo de um conjunto de pontos em 3D.",
  "geometry/DelaunayTriangulation.h":
    "Monta a triangulação de Delaunay de pontos no plano, em tempo quadrático.",
  "geometry/PolygonUnion.h": "Calcula a área da união de vários polígonos no plano.",
  "geometry/PolyhedronVolume.h": "Calcula o volume com sinal de um poliedro a partir das faces.",
  "geometry/kdTree.h": "Árvore k-d no plano para achar o ponto mais próximo de uma consulta.",
  "graph/LinkCutTree.h":
    "Mantém uma floresta dinâmica: ligar, cortar arestas e testar se dois nós estão conectados.",
  "graph/MaximumIndependentSet.h":
    "Explica como obter um conjunto independente máximo a partir da clique no grafo complementar.",
  "graph/MinCostMaxFlow.h": "Encontra o fluxo máximo de custo mínimo em uma rede.",
  "graph/MinCut.h": "Explica como recuperar o corte mínimo depois de calcular o fluxo máximo.",
  "graph/TopoSort.h": "Ordena topologicamente os vértices de um grafo dirigido e acusa ciclos.",
  "number-theory/euclid.h":
    "Algoritmo de Euclides estendido: acha os coeficientes de Bézout e o mdc.",
  "numerical/IntDeterminant.h": "Calcula o determinante de uma matriz de inteiros com módulo.",
  "numerical/MatrixInverse-mod.h": "Inverte uma matriz módulo um primo e devolve o posto.",
  "numerical/MatrixInverse.h": "Inverte uma matriz de números reais e devolve o posto.",
  "numerical/Polynomial.h":
    "Estrutura de polinômio com avaliação, derivada e divisão por uma raiz.",
  "numerical/Simplex.h": "Resolve problemas de maximização linear pelo método simplex.",
  "strings/Manacher.h":
    "Acha, em tempo linear, o maior palíndromo centrado em cada posição de uma string.",
  "strings/SuffixArray.h":
    "Constrói o vetor de sufixos de uma string e os prefixos comuns entre vizinhos.",
  "strings/SuffixTree.h": "Constrói a árvore de sufixos de uma string com o algoritmo de Ukkonen.",
};
