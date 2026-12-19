import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;
const REF = "https://en.cppreference.com/w/cpp/";

/** Editorial metadata for Section 3 (`containers`). */
export const CONTAINERS_META: SectionMeta = {
  summary: "Estruturas padrão da STL: sequências, pilhas/filas, heaps, conjuntos ordenados e hash.",
  intro:
    "Escolher o contêiner certo define a complexidade e o uso de memória da solução. Prefira vector como padrão por localidade de cache; recorra a deque para duas pontas, priority_queue para máximo/mínimo dinâmico, set/map para ordem e vizinhos em O(log n), e unordered_map (com cuidado contra anti-hash) quando a ordem não importa.",
  comparison: {
    caption: "Comparação rápida dos contêineres mais usados da STL",
    head: ["Contêiner", "Acesso / busca", "Inserção / remoção", "Ordem", "Uso típico"],
    rows: [
      ["vector", "O(1) por índice", "O(1) amort. no fim", "Sequência", "Lista padrão, grafos, DP"],
      [
        "deque",
        "O(1) por índice",
        "O(1) nas duas pontas",
        "Sequência",
        "BFS 0-1, janela deslizante",
      ],
      [
        "priority_queue",
        "O(1) no topo",
        "O(log n)",
        "Heap (máximo)",
        "Dijkstra, guloso com maior/menor",
      ],
      ["set / map", "O(log n)", "O(log n)", "Ordenado", "Predecessor/sucessor, coordenadas"],
      [
        "unordered_map",
        "O(1) médio / O(n) pior",
        "O(1) médio / O(n) pior",
        "Nenhuma",
        "Contagem rápida (usar hash seguro)",
      ],
    ],
  },
};

/** Section 3: the standard containers, each with a table of costs. */
export const CONTAINERS: readonly EntryDraft[] = [
  {
    id: "vector",
    title: "vector",
    signature: "vector<T> v(n, valor);  v.push_back(x);  v.reserve(n);  v.assign(n, x);",
    complexity: [
      ["push_back / pop_back", "O(1) amortizado"],
      ["v[i]", "O(1)"],
      ["insert / erase no meio", "O(n)"],
      ["reserve(n) / assign(n, x)", "O(n)"],
    ],
    example: c`vector<int> v;
v.reserve(3);
for (int i = 0; i < 3; i++) v.push_back(i * i);
v.assign(2, 7);
cout << v.size() << ' ' << v[0] << ' ' << v[1] << '\n';`,
    pitfalls: [
      "v[i] fora do tamanho não dá erro, então use v.at(i) ou -D_GLIBCXX_DEBUG para pegar.",
      "O reserve muda só a capacidade, e o tamanho continua 0.",
    ],
    tags: ["vetor", "array dinâmico", "push_back", "reserve", "assign"],
    pair: "py/list",
    link: `${REF}container/vector`,
    when: "Use como contêiner padrão para qualquer sequência que cresce no fim ou é acessada por índice.",
    examples: [
      {
        title: "Ler, ordenar e tirar repetidos",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  int n;
  cin >> n;
  vector<int> v(n);
  for (int& x : v) cin >> x;
  sort(v.begin(), v.end());
  v.erase(unique(v.begin(), v.end()), v.end());
  v.insert(v.begin(), 0);
  for (int x : v) cout << x << ' ';
  cout << '\n' << v.size() << ' ' << v.back() << '\n';
}`,
        input: "6\n5 2 5 9 2 5\n",
        explain:
          "Ordenar coloca valores iguais lado a lado, permitindo que unique + erase removam duplicatas em O(n log n) no total.",
        annotations: [
          {
            code: "v.erase(unique(v.begin(), v.end()), v.end());",
            note: "Remove a cauda duplicada deixada por unique.",
          },
          {
            code: "v.insert(v.begin(), 0);",
            note: "Desloca todos os elementos para a direita em O(n).",
          },
        ],
      },
    ],
    visuals: [
      {
        kind: "diagram",
        title: "Memória contígua: size() vs capacity()",
        caption:
          "push_back usa os slots livres até esgotar capacity(); quando dobra, realoca em bloco contíguo.",
        diagram: {
          type: "memory",
          cells: [
            { value: "2", label: "0", state: "used" },
            { value: "5", label: "1", state: "used" },
            { value: "9", label: "2", state: "active" },
            { value: "livre", label: "3", state: "free" },
          ],
          ranges: [
            { from: 0, to: 3, label: "size() = 3", tone: "correct", position: "top" },
            { from: 0, to: 4, label: "capacity() = 4", tone: "muted", position: "bottom" },
          ],
          markers: [{ index: 3, label: "end()", tone: "accent", position: "top" }],
        },
      },
    ],
    explain:
      "O unique junta os iguais vizinhos no começo e o erase corta a sobra, restando 2 5 9. O insert no início desloca todos os elementos (O(n)), por isso a lista final é 0 2 5 9, com 4 elementos.",
  },
  {
    id: "vector_2d",
    title: "vector 2D",
    signature: "vector<vector<int>> g(n, vector<int>(m, 0));",
    complexity: "O(n · m) para criar",
    example: c`int n = 2, m = 3;
vector<vector<int>> g(n, vector<int>(m, 0));
g[1][2] = 5;
cout << g.size() << ' ' << g[0].size() << ' ' << g[1][2] << '\n';`,
    pitfalls: [
      "Criar a matriz dentro do laço de casos de teste custa O(n · m) a cada caso.",
      "Para grafos use vector<vector<int>> adj(n) e push_back em cada lista.",
    ],
    tags: ["matriz", "grid", "2d", "lista de adjacência", "grafo"],
    pair: "py/flat_list_2d",
    link: `${REF}container/vector`,
    when: "Use para grades, tabelas de DP e listas de adjacência com dimensões lidas da entrada.",
    examples: [
      {
        title: "Contar vizinhos livres numa grade",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  int n, m;
  cin >> n >> m;
  vector<string> g(n);
  for (string& s : g) cin >> s;
  vector<vector<int>> viz(n, vector<int>(m, 0));
  int di[] = {-1, 1, 0, 0}, dj[] = {0, 0, -1, 1};
  for (int i = 0; i < n; i++)
    for (int j = 0; j < m; j++)
      for (int d = 0; d < 4; d++) {
        int a = i + di[d], b = j + dj[d];
        if (a >= 0 && a < n && b >= 0 && b < m && g[a][b] == '.') viz[i][j]++;
      }
  for (auto& linha : viz) {
    for (int x : linha) cout << x;
    cout << '\n';
  }
}`,
        input: "2 3\n..#\n.#.\n",
      },
    ],
    explain:
      "Cada célula soma os 4 vizinhos que estão dentro da grade e são '.'. O teste de limites vem antes do acesso, e a tabela viz sai com as mesmas 2 linhas e 3 colunas da grade.",
  },
  {
    id: "array",
    title: "array",
    signature: "array<int, N> a{};",
    complexity: [
      ["a[i]", "O(1)"],
      ["fill(x)", "O(N)"],
      ["==, < (lexicográfico)", "O(N)"],
    ],
    example: c`array<int, 3> a{};
a[1] = 4;
array<int, 3> b = {0, 4, 0};
cout << a.size() << ' ' << (a == b) << '\n';`,
    pitfalls: [
      "Sem o {} os valores de um array local começam com lixo.",
      "O tamanho precisa ser constante de compilação.",
    ],
    tags: ["array fixo", "estático", "chave de map"],
    since: "C++11",
    link: `${REF}container/array`,
    when: "Use quando o tamanho é fixo e pequeno e você quer copiar, comparar ou usar o bloco como chave.",
    examples: [
      {
        title: "Estados como chave de um set",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  set<array<int, 3>> vistos;
  array<int, 3> estado = {3, 1, 2};
  for (int i = 0; i < 7; i++) {
    vistos.insert(estado);
    rotate(estado.begin(), estado.begin() + 1, estado.end());
  }
  cout << vistos.size() << '\n';
  for (const auto& a : vistos) cout << a[0] << a[1] << a[2] << '\n';
}`,
      },
    ],
    explain:
      "O array já tem operator<, então entra num set sem comparador próprio. Rotacionar 3 elementos só produz 3 estados distintos, listados em ordem lexicográfica: 123, 231 e 312.",
  },
  {
    id: "deque",
    title: "deque",
    signature: "deque<T> d;  d.push_front(x);  d.push_back(x);",
    complexity: [
      ["push / pop nas duas pontas", "O(1)"],
      ["d[i]", "O(1)"],
      ["insert no meio", "O(n)"],
    ],
    example: c`deque<int> d = {2, 3};
d.push_front(1);
d.push_back(4);
d.pop_front();
cout << d.front() << ' ' << d.back() << ' ' << d[1] << '\n';`,
    pitfalls: [
      "Gasta bem mais memória que o vector, e milhares de deques pequenos estouram o limite.",
      "É a base da BFS 0-1, com peso 0 na frente e peso 1 no fim.",
    ],
    tags: ["fila dupla", "bfs 0-1", "duas pontas"],
    pair: "py/deque",
    link: `${REF}container/deque`,
    when: "Use quando precisa inserir e remover nas duas pontas e ainda acessar por índice.",
    examples: [
      {
        title: "Máximo de cada janela de tamanho k",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v = {1, 3, -1, -3, 5, 3, 6, 7};
  int k = 3;
  deque<int> d;
  for (int i = 0; i < (int)v.size(); i++) {
    while (!d.empty() && v[d.back()] <= v[i]) d.pop_back();
    d.push_back(i);
    if (d.front() <= i - k) d.pop_front();
    if (i >= k - 1) cout << v[d.front()] << ' ';
  }
  cout << '\n';
}`,
        explain:
          "O deque mantém índices em ordem decrescente de v[idx]; a frente sempre guarda o índice do maior elemento da janela atual.",
        annotations: [
          {
            code: "while (!d.empty() && v[d.back()] <= v[i]) d.pop_back();",
            note: "Descarta por trás quem nunca mais será máximo.",
          },
          {
            code: "if (d.front() <= i - k) d.pop_front();",
            note: "Remove pela frente o índice que saiu da janela.",
          },
        ],
      },
    ],
    visuals: [
      {
        kind: "diagram",
        title: "Operações O(1) nas duas pontas do deque",
        caption:
          "Diferente do vector, o deque insere e remove tanto na frente quanto atrás em tempo constante.",
        diagram: {
          type: "sequence",
          mode: "deque",
          items: ["1", "2", "3", "4"],
          ops: [
            { label: "push_front / pop_front", side: "front", tone: "accent" },
            { label: "push_back / pop_back", side: "back", tone: "correct" },
          ],
        },
      },
    ],
    explain:
      "O deque guarda índices com valores decrescentes: quem é menor que o novo sai por trás, quem saiu da janela sai pela frente. A frente é sempre o máximo, e cada índice entra e sai uma vez, O(n) no total.",
  },
  {
    id: "stack",
    title: "stack",
    signature: "stack<T> s;  s.push(x);  s.top();  s.pop();",
    complexity: [
      ["push / pop / top", "O(1)"],
      ["size / empty", "O(1)"],
    ],
    example: c`stack<int> s;
for (int x : {1, 2, 3}) s.push(x);
cout << s.top() << '\n';
s.pop();
cout << s.top() << ' ' << s.size() << '\n';`,
    pitfalls: [
      "O pop() não devolve o valor, então leia o top() antes.",
      "Chamar top() numa pilha vazia é comportamento indefinido.",
    ],
    tags: ["pilha", "lifo"],
    pair: "py/stack_list",
    link: `${REF}container/stack`,
    when: "Use quando o último que entrou é o primeiro a ser resolvido: parênteses, próximo maior, DFS sem recursão.",
    examples: [
      {
        title: "Parênteses balanceados",
        code: c`#include <bits/stdc++.h>
using namespace std;

bool valida(const string& s) {
  stack<char> p;
  for (char c : s) {
    if (c == '(' || c == '[') {
      p.push(c);
      continue;
    }
    if (p.empty() || p.top() != (c == ')' ? '(' : '[')) return false;
    p.pop();
  }
  return p.empty();
}

int main() {
  for (string s : {"([])", "([)]", "(("}) cout << s << ' ' << valida(s) << '\n';
}`,
      },
    ],
    explain:
      "Cada fechamento precisa casar com a abertura no topo. A primeira string é válida (1); a segunda fecha na ordem errada e a terceira deixa a pilha cheia, e as duas imprimem 0.",
  },
  {
    id: "queue",
    title: "queue",
    signature: "queue<T> q;  q.push(x);  q.front();  q.pop();",
    complexity: [
      ["push / pop / front / back", "O(1)"],
      ["size / empty", "O(1)"],
    ],
    example: c`queue<int> q;
q.push(1);
q.push(2);
cout << q.front() << ' ' << q.back() << '\n';
q.pop();
cout << q.front() << '\n';`,
    pitfalls: [
      "O pop() não devolve o valor, então leia o front() antes.",
      "Não existe clear(), então esvazie com q = {}.",
    ],
    tags: ["fila", "fifo", "bfs"],
    pair: "py/queue_deque",
    link: `${REF}container/queue`,
    when: "Use para processar na ordem de chegada, em especial na BFS.",
    examples: [
      {
        title: "BFS com distâncias num grafo",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  int n = 5;
  vector<vector<int>> adj = {{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}};
  vector<int> d(n, -1);
  queue<int> q;
  d[0] = 0;
  q.push(0);
  while (!q.empty()) {
    int u = q.front();
    q.pop();
    for (int v : adj[u])
      if (d[v] < 0) {
        d[v] = d[u] + 1;
        q.push(v);
      }
  }
  for (int x : d) cout << x << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "A fila devolve os vértices em ordem de distância, então a primeira visita já é o menor caminho. O vértice 3 está a 2 arestas e o 4 a 3.",
  },
  {
    id: "priority_queue",
    title: "priority_queue",
    signature: "priority_queue<T> pq;  // o maior fica no topo",
    complexity: [
      ["push / pop", "O(log n)"],
      ["top", "O(1)"],
      ["construir de um vetor", "O(n)"],
    ],
    example: c`priority_queue<int> pq;
for (int x : {3, 1, 4, 1, 5}) pq.push(x);
cout << pq.top() << '\n';
pq.pop();
cout << pq.top() << ' ' << pq.size() << '\n';`,
    pitfalls: [
      "É de máximo por padrão, ao contrário do heap da maioria dos livros.",
      "Não dá para mudar a prioridade de um item, então no Dijkstra empurre de novo e ignore os velhos.",
    ],
    tags: ["heap", "fila de prioridade", "máximo", "dijkstra"],
    pair: "py/heapq_max_tuples",
    link: `${REF}container/priority_queue`,
    when: "Use quando precisa tirar sempre o maior (ou o melhor) de um conjunto que muda.",
    examples: [
      {
        title: "Juntar as duas maiores pedras até sobrar uma",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> pedras = {2, 7, 4, 1, 8, 1};
  priority_queue<int> pq(pedras.begin(), pedras.end());
  while (pq.size() > 1) {
    int a = pq.top();
    pq.pop();
    int b = pq.top();
    pq.pop();
    cout << a << '-' << b << ' ';
    if (a > b) pq.push(a - b);
  }
  cout << "| " << (pq.empty() ? 0 : pq.top()) << '\n';
}`,
        explain:
          "Construir o heap a partir dos iteradores custa O(n); a cada passo saem os dois maiores e a diferença positiva volta para a fila.",
        annotations: [
          {
            code: "priority_queue<int> pq(pedras.begin(), pedras.end());",
            note: "Heapify em O(n) no construtor.",
          },
          {
            code: "if (a > b) pq.push(a - b);",
            note: "Reinsere o resto apenas quando as pedras têm pesos distintos.",
          },
        ],
      },
    ],
    visuals: [
      {
        kind: "diagram",
        title: "Heap binário de máximo (priority_queue)",
        caption:
          "O maior elemento fica sempre na raiz (top()); filhos são menores ou iguais ao pai.",
        diagram: {
          type: "tree",
          nodes: [
            { id: "n8", label: "8", note: "top()", tone: "accent" },
            { id: "n7", label: "7", parent: "n8", side: "left", tone: "correct" },
            { id: "n4", label: "4", parent: "n8", side: "right" },
            { id: "n2", label: "2", parent: "n7", side: "left" },
            { id: "n1", label: "1", parent: "n7", side: "right" },
          ],
        },
      },
    ],
    explain:
      "O construtor com dois iteradores monta o heap em O(n). A cada volta saem os dois maiores (8-7, 4-2, 2-1, 1-1) e a diferença volta, quando não é zero; no fim sobra 1.",
  },
  {
    id: "priority_queue_min",
    title: "priority_queue de mínimo",
    signature: "priority_queue<T, vector<T>, greater<T>> pq;",
    complexity: "O(log n) por push e pop",
    example: c`priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;
pq.push({5, 1});
pq.push({2, 7});
auto [d, u] = pq.top();
cout << d << ' ' << u << '\n';`,
    pitfalls: [
      "O greater<> sem o tipo também funciona e evita repetir o pair.",
      "Guardar -x num heap de máximo também funciona, mas -INT_MIN estoura.",
    ],
    tags: ["heap de mínimo", "min heap", "greater", "dijkstra"],
    pair: "py/heapq_min",
    link: `${REF}container/priority_queue`,
    when: "Use quando o próximo a sair deve ser o menor, como no Dijkstra.",
    examples: [
      {
        title: "Dijkstra com pares (distância, vértice)",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<vector<pair<int, int>>> adj = {{{1, 4}, {2, 1}}, {{3, 1}}, {{1, 2}, {3, 5}}, {}};
  vector<long long> d(4, LLONG_MAX);
  priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
  d[0] = 0;
  pq.push({0, 0});
  while (!pq.empty()) {
    auto [du, u] = pq.top();
    pq.pop();
    if (du > d[u]) continue;
    for (auto [v, w] : adj[u])
      if (du + w < d[v]) {
        d[v] = du + w;
        pq.push({d[v], v});
      }
  }
  for (long long x : d) cout << x << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "Com greater<> o topo é o par de menor distância. Quando uma distância melhora, um novo par é empurrado e o antigo é ignorado pelo if; o vértice 1 termina com 3, pelo caminho que passa pelo 2.",
  },
  {
    id: "set",
    title: "set e multiset",
    signature: "set<T> s;  s.insert(x);  s.count(x);  s.erase(x);",
    complexity: [
      ["insert / erase / find / count", "O(log n)"],
      ["*begin() / *rbegin() (mínimo, máximo)", "O(1)"],
      ["percorrer em ordem", "O(n)"],
    ],
    example: c`set<int> s = {5, 1, 3};
s.insert(3);
multiset<int> m = {2, 2, 7};
m.erase(m.find(2));
cout << s.size() << ' ' << *s.begin() << ' ' << m.count(2) << '\n';`,
    pitfalls: [
      "m.erase(x) num multiset apaga todas as cópias, então use m.erase(m.find(x)) para apagar uma.",
      "No multiset, count(x) custa O(log n + k) e fica lento com muitas cópias.",
    ],
    tags: ["conjunto", "ordenado", "multiset", "árvore"],
    pair: "py/set",
    link: `${REF}container/set`,
    when: "Use quando precisa manter elementos em ordem enquanto insere e apaga, e consultar vizinhos.",
    examples: [
      {
        title: "Vizinho mais próximo já inserido",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  set<int> s = {-1000, 1000};
  for (int x : {50, 10, 30, 31}) {
    auto it = s.lower_bound(x);
    int depois = *it, antes = *prev(it);
    cout << x << ": " << min(x - antes, depois - x) << '\n';
    s.insert(x);
  }
  multiset<int> m(s.begin(), s.end());
  m.insert(30);
  cout << m.count(30) << '\n';
}`,
        explain:
          "Os sentinelas -1000 e 1000 garantem que lower_bound(x) e prev(it) sempre apontem para elementos válidos sem checar begin()/end().",
        annotations: [
          {
            code: "auto it = s.lower_bound(x);",
            note: "Primeiro elemento >= x na árvore em O(log n).",
          },
          {
            code: "antes = *prev(it);",
            note: "Maior elemento < x, imediatamente anterior em ordem.",
          },
        ],
      },
    ],
    visuals: [
      {
        kind: "diagram",
        title: "Árvore balanceada do set e consulta de vizinhos",
        caption:
          "Ao consultar x = 31 no conjunto {10, 30, 50}, lower_bound(31) acha 50 e prev(it) acha 30.",
        diagram: {
          type: "tree",
          nodes: [
            { id: "n30", label: "30", note: "prev(it)", tone: "correct" },
            { id: "n10", label: "10", parent: "n30", side: "left" },
            {
              id: "n50",
              label: "50",
              parent: "n30",
              side: "right",
              note: "lower_bound(31)",
              tone: "accent",
            },
          ],
        },
      },
    ],
    explain:
      "O lower_bound acha o primeiro elemento maior ou igual e prev dá o anterior; os sentinelas -1000 e 1000 evitam testar as bordas. A distância do 31 é 1, e o multiset guarda as duas cópias de 30.",
  },
  {
    id: "map",
    title: "map",
    signature: "map<K, V> m;  m[k];  m.count(k);  m.find(k);",
    complexity: [
      ["m[k] / insert / erase / find", "O(log n)"],
      ["percorrer em ordem de chave", "O(n)"],
    ],
    example: c`map<string, int> m;
m["b"] += 2;
m["a"]++;
for (auto& [k, v] : m) cout << k << '=' << v << ' ';
cout << m.count("z") << ' ' << m.size() << '\n';`,
    pitfalls: [
      "m[k] cria a chave com valor 0 quando ela não existe, então consulte com count ou find.",
      "As chaves ficam em ordem crescente, e rbegin() aponta a maior.",
    ],
    tags: ["dicionário", "chave valor", "árvore", "ordenado"],
    link: `${REF}container/map`,
    when: "Use para associar valores a chaves quando você também precisa delas em ordem.",
    examples: [
      {
        title: "Frequência de palavras em ordem alfabética",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  map<string, int> freq;
  string w;
  while (cin >> w) freq[w]++;
  for (const auto& [palavra, n] : freq) cout << palavra << ' ' << n << '\n';
  auto it = freq.upper_bound("c");
  cout << it->first << '\n';
}`,
        input: "uva banana uva figo banana uva\n",
      },
    ],
    explain:
      'O freq[w]++ cria a chave com 0 na primeira vez. O percurso sai em ordem alfabética, e upper_bound("c") aponta a primeira chave depois de "c", que é figo.',
  },
  {
    id: "unordered_map",
    title: "unordered_map",
    signature: "unordered_map<K, V, Hash> m;  m.reserve(n);",
    complexity: [
      ["m[k] / find / erase", "O(1) médio, O(n) no pior caso"],
      ["insert com rehash", "O(n), O(1) amortizado"],
      ["reserve(n)", "O(n)"],
      ["memória", "um nó alocado por elemento mais o vetor de buckets"],
    ],
    example: c`struct H { size_t operator()(uint64_t x) const {
  x += 0x9e3779b97f4a7c15; x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9;
  x = (x ^ (x >> 27)) * 0x94d049bb133111eb; return x ^ (x >> 31); } };
unordered_map<long long, int, H> m;
m[5] = 1;
cout << m.count(5) << ' ' << m.count(6) << '\n';`,
    pitfalls: [
      "TLE nos testes anti-hash do Codeforces → o hash padrão de inteiros é a identidade e o teste põe todas as chaves no mesmo bucket, O(n) por operação → use um hash como o splitmix64 somado a um valor do relógio.",
      "Iterador inválido depois de inserir num laço → a inserção pode disparar um rehash, que invalida todos os iteradores → chame reserve(n) antes ou guarde chaves em vez de iteradores.",
      "O mapa cresce só de consultar → m[k] insere k com V() quando a chave falta → teste a presença com count ou find.",
      "Mais lento que o esperado com chaves pequenas e densas → hash, nós alocados e cache ruim custam mais que indexar → use um vector indexado pela chave.",
    ],
    tags: ["hash", "anti-hash", "tabela hash", "splitmix64", "dicionário"],
    pair: "py/dict_antihash",
    link: `${REF}container/unordered_map`,
    when: "Use quando só precisa buscar por chave, sem ordem, e o O(log n) do map está caro.",
    whenNot:
      "Não use se precisa percorrer as chaves em ordem ou achar a vizinha mais próxima (use map com lower_bound), se as chaves são inteiros pequenos e densos (use vector) ou se não há hash resistente para a chave num juiz com testes anti-hash (use map).",
    io: [
      "Entrada: chave K com hash (std::hash ou um functor como o splitmix64) e operator==; aceita qualquer valor de K, inclusive negativos.",
      "Saída: m[k] devolve V&; find devolve um iterador, ou end() se a chave não existe; count devolve 0 ou 1.",
      "Bordas: m[k] com chave ausente cria o par com V() em silêncio; no mapa vazio, begin() == end(); a ordem do percurso não é definida e muda entre compiladores e depois de um rehash.",
      "Efeitos: um rehash (quando size() passa de bucket_count() · max_load_factor()) invalida todos os iteradores, mas não ponteiros nem referências aos elementos; erase invalida só o elemento apagado.",
    ].join("\n"),
    examples: [
      {
        title: "Pares com soma alvo em O(n)",
        code: c`#include <bits/stdc++.h>
using namespace std;

struct H {
  size_t operator()(uint64_t x) const {
    static const uint64_t s = chrono::steady_clock::now().time_since_epoch().count();
    x += s + 0x9e3779b97f4a7c15;
    x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9;
    x = (x ^ (x >> 27)) * 0x94d049bb133111eb;
    return x ^ (x >> 31);
  }
};

int main() {
  vector<long long> v = {3, 5, 2, 5, 3, 4};
  long long alvo = 8, pares = 0;
  unordered_map<long long, int, H> visto;
  visto.reserve(v.size());
  for (long long x : v) {
    if (auto it = visto.find(alvo - x); it != visto.end()) pares += it->second;
    visto[x]++;
  }
  cout << pares << '\n';
}`,
      },
    ],
    explain:
      "Para cada x, o mapa diz quantos complementos já apareceram, o que conta cada par uma vez: 4 pares somam 8. O hash soma um valor do relógio, mas a resposta não depende da ordem interna do mapa.",
    visuals: [
      {
        kind: "diagram",
        title: "Buckets de um unordered_map",
        caption:
          "O hash da chave escolhe o bucket. Chaves no mesmo bucket formam uma lista, e a busca nele é linear: é isso que o teste anti-hash explora.",
        diagram: {
          type: "memory",
          cells: [
            { value: "vazio", label: "b0", state: "free" },
            { value: "5", label: "b1", state: "used" },
            { value: "12, 7", label: "b2", state: "warning" },
            { value: "vazio", label: "b3", state: "free" },
            { value: "9", label: "b4", state: "used" },
          ],
          ranges: [
            { from: 0, to: 5, label: "bucket_count() = 5", tone: "muted", position: "bottom" },
          ],
          markers: [{ index: 2, label: "colisão", tone: "warning", position: "top" }],
        },
      },
    ],
  },
  {
    id: "bitset",
    title: "bitset",
    signature: "bitset<N> b;  b.set(i);  b.count();  b << k;",
    complexity: [
      ["b[i] / set / reset", "O(1)"],
      ["count, &, |, ^, <<", "O(N / 64)"],
    ],
    example: c`bitset<8> b("00010110");
b.set(0);
cout << b << ' ' << b.count() << '\n';
cout << (b << 2) << ' ' << b.to_ulong() << '\n';`,
    pitfalls: [
      "O N tem de ser constante de compilação, então declare com o máximo do problema.",
      "Divide por 64 o tempo de DPs de soma de subconjunto e de alcançabilidade.",
    ],
    tags: ["bits", "máscara", "subset sum", "dp"],
    link: `${REF}utility/bitset`,
    when: "Use para conjuntos de booleanos de tamanho fixo em que operações em bloco aceleram a DP.",
    examples: [
      {
        title: "Somas possíveis de um subconjunto",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> pesos = {3, 5, 11};
  bitset<100> pode;
  pode[0] = 1;
  for (int p : pesos) pode |= pode << p;
  cout << pode.count() << '\n';
  for (int s = 0; s < 100; s++)
    if (pode[s]) cout << s << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "O shift soma o peso p a todas as somas de uma vez, e o OU mantém as antigas. Com 3 pesos saem 8 subconjuntos, todos com somas diferentes, de 0 a 19.",
  },
  {
    id: "pair_tuple",
    title: "pair e tuple",
    signature: "pair<A, B> p = {a, b};  tuple<A, B, C> t;  get<i>(t);",
    complexity: "comparação campo a campo",
    example: c`pair<int, string> p = {2, "b"};
vector<pair<int, int>> v = {{2, 1}, {1, 5}, {1, 3}};
sort(v.begin(), v.end());
tuple<int, char, double> t = {1, 'x', 2.5};
cout << p.first << v[0].second << get<1>(t) << '\n';`,
    pitfalls: [
      "Ordenar pares ordena pelo first e desempata pelo second.",
      "Prefira {a, b} ao make_pair, que deduz o tipo e pode criar um pair<int, int> sem querer.",
    ],
    tags: ["par", "tupla", "get", "ordenar pares"],
    link: `${REF}utility/pair`,
    when: "Use para agrupar dois ou mais valores sem declarar um struct, sobretudo quando precisa ordená-los.",
    examples: [
      {
        title: "Classificação por pontos e depois por tempo",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<tuple<int, int, string>> times = {
      {-3, 200, "beta"}, {-5, 410, "alfa"}, {-3, 150, "gama"}};
  sort(times.begin(), times.end());
  for (const auto& [menosPontos, tempo, nome] : times)
    cout << nome << ' ' << -menosPontos << ' ' << tempo << '\n';
}`,
      },
    ],
    explain:
      "A tupla é comparada campo a campo. Guardar os pontos negativos coloca quem fez mais na frente, e o empate em 3 pontos é decidido pelo menor tempo: gama antes de beta.",
  },
  {
    id: "structured_bindings",
    title: "Structured bindings",
    signature: "auto [a, b] = par;  for (auto& [k, v] : m)",
    example: c`map<int, int> m = {{1, 10}, {2, 20}};
for (auto& [k, v] : m) v += k;
auto [mn, mx] = minmax({3, 9, 4});
cout << m[2] << ' ' << mn << ' ' << mx << '\n';`,
    pitfalls: [
      "Sem o & a variável é uma cópia, e alterar v não muda o map.",
      "Os nomes não podem ser capturados por uma lambda antes do C++20.",
    ],
    tags: ["auto", "desempacotar", "binding", "c++17"],
    since: "C++17",
    link: `${REF}language/structured_binding`,
    when: "Use para dar nomes aos campos de pares, tuplas e structs em vez de first e second.",
    examples: [
      {
        title: "Percorrer arestas e atualizar um mapa",
        code: c`#include <bits/stdc++.h>
using namespace std;

struct Aresta {
  int u, v, peso;
};

int main() {
  vector<Aresta> es = {{1, 2, 5}, {2, 3, 7}, {1, 3, 2}};
  map<int, int> grau;
  int total = 0;
  for (const auto& [u, v, w] : es) {
    grau[u]++;
    grau[v]++;
    total += w;
  }
  for (auto& [vertice, g] : grau) g *= 10;
  for (const auto& [vertice, g] : grau) cout << vertice << ':' << g << ' ';
  cout << total << '\n';
}`,
      },
    ],
    explain:
      "A ligação desmonta o struct na ordem dos campos. Com auto& a variável g é o próprio valor do mapa, então a multiplicação fica gravada: cada vértice tem grau 2 e imprime 20, e a soma dos pesos é 14.",
  },
  {
    id: "node_extract_merge",
    title: "extract e merge (node handles)",
    signature: "a.merge(b);  auto nh = m.extract(k);  nh.key() = k2;  m.insert(move(nh));",
    complexity: "O(log n) por nó, sem copiar nem realocar",
    example: c`set<int> a = {1, 3}, b = {2, 3, 4};
a.merge(b);
map<int, string> m = {{1, "um"}};
auto nh = m.extract(1); nh.key() = 10; m.insert(move(nh));
cout << a.size() << ' ' << b.size() << ' ' << m[10] << '\n';`,
    pitfalls: [
      "a.merge(b) transfere apenas chaves que ainda não existem em a, deixando as duplicadas em b.",
      "Em small-to-large, sempre garanta a.size() >= b.size() com swap(a, b) antes de a.merge(b) para manter O(n log² n) total.",
    ],
    tags: ["extract", "merge", "node handle", "small to large", "set", "map", "c++17"],
    since: "C++17",
    link: `${REF}container/set/merge`,
    when: "Use para juntar sets ou mapas movendo os nós, ou para trocar a chave de um item sem copiar o valor.",
    examples: [
      {
        title: "Juntar o conjunto menor no maior",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  set<int> a = {1, 2}, b = {2, 3, 4, 5};
  if (a.size() < b.size()) swap(a, b);
  a.merge(b);
  cout << a.size() << ' ' << b.size() << ' ' << *b.begin() << '\n';
  auto no = a.extract(5);
  no.value() = 50;
  a.insert(move(no));
  for (int x : a) cout << x << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "Depois do swap, a é o maior e recebe os nós de b. O 2 já existia e fica para trás em b, por isso b termina com um elemento. O extract tira o nó do 5, que volta com o valor 50 sem nova alocação.",
  },
  {
    id: "contains_erase_if",
    title: "contains e erase_if (C++20)",
    signature: "s.contains(x);  erase_if(c, pred);  erase(v, val);",
    complexity: "O(log n) ou O(1) em contains; O(n) em erase_if",
    example: c`set<int> s = {1, 2, 3};
vector<int> v = {1, 2, 3, 4, 5};
erase_if(v, [](int x) { return x % 2 == 0; });
cout << s.contains(2) << ' ' << v.size() << '\n';`,
    pitfalls: [
      "s.contains(x) existe em set, multiset, map e unordered_* no C++20 e evita o custo extra de multiset::count.",
      "erase_if substitui o idioma v.erase(remove_if(...), v.end()) e funciona direto em map e set sem invalidar iteradores.",
    ],
    tags: ["contains", "erase_if", "erase", "remove_if", "c++20"],
    since: "C++20",
    link: `${REF}container/vector/erase2`,
    when: "Use em C++20 para testar presença e para apagar por condição sem o par erase e remove_if.",
    examples: [
      {
        title: "Filtrar um mapa e um vetor",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  map<string, int> estoque = {{"uva", 0}, {"figo", 3}, {"caju", 0}};
  auto n = erase_if(estoque, [](const auto& p) { return p.second == 0; });
  cout << n << ' ' << estoque.contains("uva") << ' ' << estoque.contains("figo") << '\n';
  vector<int> v = {7, 1, 7, 3};
  cout << erase(v, 7) << ' ' << v.size() << '\n';
}`,
      },
    ],
    explain:
      "erase_if apaga as entradas que satisfazem a condição e devolve quantas foram: 2. Por isso contains é falso para uva e verdadeiro para figo. A função erase(v, 7) remove os dois 7 e deixa 2 elementos.",
  },
  {
    id: "try_emplace",
    title: "try_emplace e insert_or_assign",
    signature: "auto [it, ok] = m.try_emplace(k, args...);",
    complexity: "O(log n) em map, O(1) médio em unordered_map",
    example: c`map<int, string> m;
auto [it1, ok1] = m.try_emplace(1, 3, 'a');
auto [it2, ok2] = m.try_emplace(1, 3, 'b');
cout << ok1 << ' ' << ok2 << ' ' << it1->second << ' ' << it2->second << '\n';`,
    pitfalls: [
      "Se a chave já existe, try_emplace não constrói nem move o valor, diferente de emplace que pode alocar antes de checar.",
      "Para sobrescrever quando a chave já existe sem exigir construtor padrão no valor, use insert_or_assign.",
    ],
    tags: ["try_emplace", "insert_or_assign", "map", "unordered_map", "c++17"],
    since: "C++17",
    link: `${REF}container/map/try_emplace`,
    when: "Use para inserir só quando a chave não existe, sem construir o valor à toa.",
    examples: [
      {
        title: "Guardar a primeira posição de cada letra",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string s = "abacaba";
  map<char, int> primeira, ultima;
  for (int i = 0; i < (int)s.size(); i++) {
    primeira.try_emplace(s[i], i);
    ultima.insert_or_assign(s[i], i);
  }
  for (auto [c, i] : primeira) cout << c << ' ' << i << ' ' << ultima[c] << '\n';
}`,
      },
    ],
    explain:
      "try_emplace ignora a chave repetida, então guarda a primeira posição. insert_or_assign sobrescreve sempre e acaba com a última: a letra a vai de 0 a 6.",
  },
  {
    id: "unordered_reserve",
    title: "unordered_map::reserve e max_load_factor",
    signature: "m.max_load_factor(0.25f);  m.reserve(n);",
    complexity: "O(n) no reserve, reduz colisões nas consultas seguintes",
    example: c`unordered_map<int, int> m;
m.max_load_factor(0.25f);
m.reserve(1 << 10);
m[7] = 42;
cout << m[7] << ' ' << (m.bucket_count() >= (1u << 10)) << '\n';`,
    pitfalls: [
      "Defina max_load_factor(0.25f) antes de reserve(n) para criar mais buckets e diminuir drasticamente as colisões.",
      "Mesmo com reserve, ainda é obrigatório usar hash próprio contra testes anti-hash.",
    ],
    tags: ["reserve", "max_load_factor", "unordered_map", "buckets", "rehash", "desempenho"],
    link: `${REF}container/unordered_map/reserve`,
    when: "Use quando já sabe quantas chaves vão entrar num unordered_map e quer evitar rehash no meio.",
    examples: [
      {
        title: "Os buckets não mudam depois do reserve",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  unordered_map<int, int> m;
  m.max_load_factor(0.25f);
  m.reserve(1000);
  size_t antes = m.bucket_count();
  for (int i = 0; i < 1000; i++) m[i] = i;
  cout << (m.bucket_count() == antes) << '\n';
  cout << (antes >= 4000) << ' ' << (m.load_factor() <= 0.25f) << '\n';
}`,
      },
    ],
    explain:
      "O reserve(1000) com fator 0,25 pede pelo menos 4000 buckets de uma vez. Nenhuma das 1000 inserções provoca rehash, e o fator de carga fica dentro do limite: as três condições imprimem 1.",
  },
  {
    id: "multiset_erase_one",
    title: "Apagar uma cópia só no multiset",
    signature: "if (auto it = m.find(x); it != m.end()) m.erase(it);",
    complexity: "O(log n)",
    example: c`multiset<int> m = {2, 2, 5};
if (auto it = m.find(2); it != m.end()) m.erase(it);
if (auto it = m.find(9); it != m.end()) m.erase(it);
cout << m.count(2) << ' ' << m.size() << '\n';`,
    pitfalls: [
      "m.erase(m.find(x)) sem checar it != m.end() passa end() para erase e gera comportamento indefinido.",
      "m.erase(x) passando o valor apaga todas as ocorrências de x de uma vez.",
    ],
    tags: ["multiset", "erase", "uma cópia", "find", "remover um"],
    link: `${REF}container/multiset/erase`,
    when: "Use quando o multiset representa uma coleção com repetidos e só uma unidade deve sair.",
    examples: [
      {
        title: "Janela deslizante com mínimo e máximo",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v = {4, 4, 2, 8, 4};
  int k = 3;
  multiset<int> janela;
  for (int i = 0; i < (int)v.size(); i++) {
    janela.insert(v[i]);
    if (i >= k) janela.erase(janela.find(v[i - k]));
    if (i >= k - 1) cout << *janela.begin() << '-' << *janela.rbegin() << ' ';
  }
  cout << '\n';
}`,
      },
    ],
    explain:
      "Quando um elemento sai da janela, erase com o iterador do find remove só uma cópia. Se apagasse pelo valor, o outro 4 também sumiria. Cada janela imprime mínimo e máximo: 2-4, 2-8, 2-8.",
  },
  {
    id: "list_splice",
    title: "list::splice",
    signature: "a.splice(pos, b);  a.splice(pos, b, it);  a.splice(pos, b, first, last);",
    complexity:
      "O(1) para lista inteira ou um elemento; O(k) para subintervalo entre listas diferentes",
    example: c`list<int> a = {1, 4}, b = {2, 3};
a.splice(next(a.begin()), b);
for (int x : a) cout << x;
cout << ' ' << b.size() << '\n';`,
    pitfalls: [
      "Move os nós apenas religando ponteiros, sem copiar elementos nem invalidar iteradores para os nós movidos.",
      "Em C++11+, splice de um subintervalo entre listas diferentes custa O(distância) para manter size() em O(1).",
    ],
    tags: ["list", "splice", "lista ligada", "mover nós", "o(1)"],
    link: `${REF}container/list/splice`,
    when: "Use quando precisa mover blocos inteiros entre sequências em O(1), mantendo os iteradores válidos.",
    examples: [
      {
        title: "Mover um item para o começo (como num cache LRU)",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  list<int> l = {1, 2, 3, 4};
  auto it = next(l.begin(), 2);
  l.splice(l.begin(), l, it);
  for (int x : l) cout << x;
  cout << ' ' << *it << '\n';
  list<int> outra = {8, 9};
  l.splice(l.end(), outra);
  for (int x : l) cout << x;
  cout << ' ' << outra.empty() << '\n';
}`,
      },
    ],
    explain:
      "O nó do 3 só muda de lugar, então o iterador it continua apontando para ele: 3124. O segundo splice leva a lista inteira para o fim e deixa a outra vazia.",
  },
  {
    id: "complex_point",
    title: "complex<double> como ponto 2D",
    signature: "using pt = complex<double>;  // abs, arg, polar, conj(a) * b",
    complexity: "O(1) por operação geométrica",
    example: c`using pt = complex<double>;
pt a(3, 4), b(1, 0);
pt r = b * polar(1.0, numbers::pi / 2);
double cross = imag(conj(a) * pt(4, 3));
cout << fixed << setprecision(1) << abs(a) << ' ' << imag(r) << ' ' << cross << '\n';`,
    pitfalls: [
      "real(conj(a) * b) é o produto escalar e imag(conj(a) * b) é o produto vetorial 2D.",
      "complex<long long> é comportamento indefinido no padrão ISO, então use apenas double ou long double.",
    ],
    tags: ["complex", "geometria", "ponto 2d", "polar", "conj", "produto vetorial", "rotação"],
    since: "C++20",
    link: `${REF}numeric/complex`,
    when: "Use em geometria simples, quando somar, rotacionar e medir pontos com operadores poupa um struct.",
    examples: [
      {
        title: "Perímetro e área de um polígono",
        code: c`#include <bits/stdc++.h>
using namespace std;
using pt = complex<double>;

int main() {
  vector<pt> p = {{0, 0}, {4, 0}, {4, 3}};
  double perimetro = 0, area2 = 0;
  for (int i = 0; i < (int)p.size(); i++) {
    pt a = p[i], b = p[(i + 1) % p.size()];
    perimetro += abs(b - a);
    area2 += imag(conj(a) * b);
  }
  cout << fixed << setprecision(1) << perimetro << ' ' << abs(area2) / 2 << '\n';
}`,
      },
    ],
    explain:
      "abs(b - a) é o comprimento de cada lado e imag(conj(a) * b) é o produto vetorial, cuja soma dá o dobro da área. O triângulo 3-4-5 tem perímetro 12.0 e área 6.0.",
  },
  {
    id: "exchange",
    title: "exchange",
    signature: "auto antigo = exchange(obj, novo);",
    complexity: "O(1)",
    example: c`int x = 10;
int old = exchange(x, 25);
int a = 1, b = 1;
for (int i = 0; i < 4; i++) a = exchange(b, a + b);
cout << old << ' ' << x << ' ' << a << ' ' << b << '\n';`,
    pitfalls: [
      "Atribui o novo valor e devolve o antigo numa única expressão, muito útil para atualizar estados de DP sem variável temporária.",
      "Em a = exchange(b, a + b), o novo valor de b é calculado antes de a ser atualizado.",
    ],
    tags: ["exchange", "trocar", "valor antigo", "utility", "c++14"],
    since: "C++14",
    link: `${REF}utility/exchange`,
    when: "Use para trocar um valor e aproveitar o antigo na mesma expressão.",
    examples: [
      {
        title: "Imprimir separadores sem vírgula sobrando",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  const char* sep = "";
  for (int x : {10, 20, 30}) cout << exchange(sep, ", ") << x;
  cout << '\n';
  vector<int> fila = {1, 2};
  vector<int> lote = exchange(fila, {});
  cout << lote.size() << ' ' << fila.size() << '\n';
}`,
      },
    ],
    explain:
      "Na primeira volta exchange devolve a string vazia e deixa a vírgula guardada para as próximas. No vetor, o conteúdo antigo vai para lote e fila fica vazia, numa linha só.",
  },
  {
    id: "tie_tuple_cmp",
    title: "tie e comparação lexicográfica de tuple",
    signature: "tie(a.x, a.y) < tie(b.x, b.y);  tie(u, ignore, v) = tup;",
    complexity: "O(número de campos), sem copiar",
    example: c`struct P { int x, y; };
P a{1, 5}, b{1, 3};
bool lt = tie(a.x, a.y) < tie(b.x, b.y);
int u, v;
tie(u, ignore, v) = make_tuple(7, 8, 9);
cout << lt << ' ' << u << ' ' << v << '\n';`,
    pitfalls: [
      "tie guarda referências lvalue, então não aceita temporários como a.x + 1 (nesse caso use make_tuple ou tuple{...}).",
      "Escrever operator< com tie(...) evita erros de ordem estrita em comparadores com vários critérios.",
    ],
    tags: ["tie", "tuple", "lexicográfica", "comparador", "ignore", "operator<"],
    since: "C++11",
    link: `${REF}utility/tuple/tie`,
    when: "Use para escrever comparadores com vários critérios sem uma cadeia de ifs.",
    examples: [
      {
        title: "operator< com critérios em direções diferentes",
        code: c`#include <bits/stdc++.h>
using namespace std;

struct Aluno {
  string nome;
  int nota, idade;
  bool operator<(const Aluno& o) const {
    return tie(o.nota, idade, nome) < tie(nota, o.idade, o.nome);
  }
};

int main() {
  vector<Aluno> v = {{"bia", 8, 20}, {"ana", 9, 22}, {"caio", 8, 19}};
  sort(v.begin(), v.end());
  for (const auto& a : v) cout << a.nome << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "Trocar os lados de nota (o.nota à esquerda) inverte só esse critério: nota maior vem antes. Entre os dois com nota 8, o mais novo vem primeiro, e a ordem é ana, caio, bia.",
  },
  {
    id: "ssize",
    title: "ssize",
    signature: "ssize(v)  // tamanho com sinal (ptrdiff_t)",
    complexity: "O(1)",
    example: c`vector<int> v;
cout << ssize(v) - 1 << ' ';
string s = "abc";
for (int i = 0; i < ssize(s) - 1; i++) cout << s[i];
cout << '\n';`,
    pitfalls: [
      "Evita o bug clássico de v.size() - 1 virar 2^64 - 1 quando o contêiner está vazio.",
      "Funciona também para arrays C de tamanho fixo.",
    ],
    tags: ["ssize", "tamanho com sinal", "size_t", "underflow", "c++20"],
    since: "C++20",
    link: `${REF}iterator/size`,
    when: "Use em contas e laços que subtraem do tamanho de um contêiner.",
    examples: [
      {
        title: "Pares vizinhos, mesmo com vetor vazio",
        code: c`#include <bits/stdc++.h>
using namespace std;

int crescentes(const vector<int>& v) {
  int n = 0;
  for (int i = 0; i + 1 < ssize(v); i++) n += v[i] < v[i + 1];
  return n;
}

int main() {
  cout << crescentes({}) << ' ' << crescentes({1, 3, 2, 5}) << '\n';
  vector<int> v = {1, 2};
  cout << (ssize(v) - 3) << ' ' << (-1 < ssize(v)) << '\n';
}`,
      },
    ],
    explain:
      "ssize devolve um inteiro com sinal, então a conta 2 - 3 dá -1 e a comparação com -1 funciona. O vetor vazio não entra no laço e conta 0 pares; o outro tem 2 pares crescentes.",
  },
  {
    id: "ctad",
    title: "CTAD (dedução de template de classe)",
    signature: "pair p{1, 2.5};  vector v{1, 2, 3};  priority_queue pq{less<>{}, v};",
    example: c`pair p{1, 2.5};
vector v{10, 20, 30};
priority_queue pq{less<>{}, v};
cout << p.first << ' ' << v.size() << ' ' << pq.top() << '\n';`,
    pitfalls: [
      "vector a{vector{1, 2}} chama o construtor de cópia e deduz vector<int>, não vector<vector<int>>.",
      "Funciona para pair, tuple, vector, array e priority_queue, mas não deduz parcialmente só um argumento de template.",
    ],
    tags: ["ctad", "dedução", "template", "pair", "vector", "c++17"],
    since: "C++17",
    link: `${REF}language/class_template_argument_deduction`,
    when: "Use quando os argumentos do construtor já deixam claro o tipo do template.",
    examples: [
      {
        title: "Contêineres sem repetir os tipos",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector nomes{string("b"), string("a")};
  pair p{nomes[0], 7LL};
  array a{3, 1, 2};
  priority_queue pq{greater<>{}, vector{5, 2, 8}};
  sort(a.begin(), a.end());
  cout << p.first << p.second << ' ' << a[0] << a.size() << ' ' << pq.top() << '\n';
}`,
      },
    ],
    explain:
      "O compilador deduz vector<string>, pair<string, long long> e array<int, 3> a partir dos valores. O comparador greater<> faz a fila entregar o menor, 2.",
  },
  {
    id: "span",
    title: "span",
    signature: "span<const int> a;  a.subspan(pos, len);",
    complexity: "O(1) para criar e para subspan",
    example: c`auto sum = [](span<const int> a) { return accumulate(a.begin(), a.end(), 0); };
vector<int> v = {1, 2, 3, 4, 5};
int arr[] = {10, 20};
cout << sum(span(v).subspan(1, 3)) << ' ' << sum(arr) << '\n';`,
    pitfalls: [
      "Não é dona da memória, então um push_back no vector original que realoque invalida a span.",
      "Aceita vector, array e vetor C na mesma função sem copiar nem criar template.",
    ],
    tags: ["span", "fatia", "subvetor", "sem cópia", "c++20"],
    since: "C++20",
    link: `${REF}container/span`,
    when: "Use em funções que só leem ou alteram um trecho contíguo, venha ele de vector, array ou vetor C.",
    examples: [
      {
        title: "Alterar um trecho sem copiar",
        code: c`#include <bits/stdc++.h>
using namespace std;

void dobra(span<int> s) {
  for (int& x : s) x *= 2;
}

int main() {
  vector<int> v = {1, 2, 3, 4, 5};
  dobra(span(v).first(2));
  dobra(span(v).last(1));
  for (int x : v) cout << x << ' ';
  cout << '\n';
  array<int, 3> a = {7, 8, 9};
  dobra(a);
  cout << a[0] + a[1] + a[2] << '\n';
}`,
      },
    ],
    explain:
      "A span aponta para a memória original, então as mudanças aparecem no vetor: os dois primeiros e o último dobram. O array inteiro se converte sozinho em span e passa a somar 48.",
  },
];
