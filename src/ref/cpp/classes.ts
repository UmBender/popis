import type { EntryDraft } from "../model";

const c = String.raw;
const REF = "https://en.cppreference.com/w/cpp/";

/** Section `types`: structs, operators, templates and references. */
const TYPES: readonly EntryDraft[] = [
  {
    id: "struct_constructor",
    title: "struct com construtor e lista de inicialização",
    signature: "struct S { int a; S(int a) : a(a) {} };  S s(1);  v.emplace_back(1);",
    complexity: "O(1) por objeto, mais o custo de cada membro",
    example: c`struct P { int x, y; P(int x, int y) : x(x), y(y) {} };
P p(3, 4);
vector<P> v;
v.emplace_back(1, 2);
cout << p.x + p.y << ' ' << v[0].y << '\n';`,
    pitfalls: [
      "Os membros são inicializados na ordem em que foram declarados, não na ordem da lista de inicialização.",
      "Ao declarar qualquer construtor, o construtor padrão some, então vector<S>(n) deixa de compilar sem um S().",
    ],
    tags: ["struct", "construtor", "init", "aresta", "agregado", "membro"],
    pair: "py/dataclass",
    link: `${REF}language/constructor`,
    when: "Quando um dado tem vários campos (aresta, ponto, intervalo, estado) e você quer criá-lo em uma linha, inclusive direto dentro do vector com emplace_back.",
    examples: [
      {
        title: "Aresta, intervalo e emplace_back",
        code: c`#include <bits/stdc++.h>
using namespace std;

struct Edge {
  int to;
  long long w;
  Edge(int to, long long w) : to(to), w(w) {}
};

struct Seg {
  int l, r;
  Seg() : l(0), r(-1) {}  // padrão: intervalo vazio
  Seg(int l, int r) : l(l), r(r) {}
  int len() const { return r - l + 1; }
};

int main() {
  vector<vector<Edge>> g(3);
  g[0].emplace_back(1, 5);
  g[0].push_back(Edge(2, 7));
  Seg empty;
  Seg s{2, 6};
  vector<Seg> segs(2);
  for (const Edge& e : g[0]) cout << e.to << ':' << e.w << ' ';
  cout << empty.len() << ' ' << s.len() << ' ' << segs[1].len() << '\n';
}`,
      },
      {
        title: "Agregado, valor padrão do membro e lista de inicialização",
        code: c`#include <bits/stdc++.h>
using namespace std;

struct Agg { int a, b; };  // sem construtor: inicializa com chaves

struct Cnt {
  int n = 0;  // valor padrão do membro
  vector<int> v;
  Cnt(int k) : n(k), v(k, 7) {}  // constrói v já com k setes
};

int main() {
  Agg a{1, 2};
  Agg z{};  // zera tudo
  Cnt c(3);
  cout << a.a + a.b << ' ' << c.n << ' ' << c.v.size() << ' ' << z.a << '\n';
}`,
      },
    ],
    explain:
      "O construtor roda quando o objeto é criado, e a lista de inicialização (depois dos dois pontos) constrói cada membro direto com o valor, sem criar vazio e atribuir depois. Sem construtor, a struct é um agregado: Agg{1, 2} preenche os campos na ordem e Agg{} zera todos. No primeiro exemplo, 1:5 e 2:7 são as arestas guardadas em g[0]; o Seg vazio tem tamanho 0 porque l=0 e r=-1, e s=[2,6] tem tamanho 5. No segundo, 3 é a soma de a e b, e Cnt(3) guarda n=3 e um vector de tamanho 3.",
  },
  {
    id: "operator_compare",
    title: "operator< e operator== (e <=> do C++20)",
    signature:
      "bool operator<(const S& o) const;  bool operator==(const S& o) const;  auto operator<=>(const S&) const = default;",
    complexity: "O(1) por comparação, mais o custo dos campos",
    example: c`struct P { int x, y; bool operator<(const P& o) const { return tie(x, y) < tie(o.x, o.y); } };
set<P> s{{2, 1}, {1, 5}, {1, 2}};
cout << s.begin()->x << ' ' << s.begin()->y << '\n';`,
    pitfalls: [
      "A ordem tem de ser estrita: com <= no lugar de < o sort e o set podem travar ou estourar a pilha.",
      "Um <=> escrito à mão não gera o operator==, então defina os dois (só o = default gera ambos).",
    ],
    tags: ["operator", "comparação", "ordenar", "tie", "spaceship", "sobrecarga"],
    pair: "py/total_ordering",
    link: `${REF}language/operators#Comparison_operators`,
    when: "Quando sort, set, map, priority_queue ou unique precisam comparar a sua struct sem receber um comparador a cada chamada.",
    examples: [
      {
        title: "operator< e operator== à mão",
        code: c`#include <bits/stdc++.h>
using namespace std;

struct Ev {
  int t, id;
  bool operator<(const Ev& o) const {
    if (t != o.t) return t < o.t;
    return id < o.id;
  }
  bool operator==(const Ev& o) const { return t == o.t && id == o.id; }
};

int main() {
  vector<Ev> v = {{5, 1}, {2, 9}, {2, 3}, {5, 1}};
  sort(v.begin(), v.end());
  for (const Ev& e : v) cout << e.t << ',' << e.id << ' ';
  cout << '\n';
  cout << (v[2] == v[3]) << (v[0] < v[1]) << '\n';
  v.erase(unique(v.begin(), v.end()), v.end());
  cout << v.size() << '\n';
}`,
      },
      {
        title: "<=> do C++20, padrão e à mão",
        code: c`#include <bits/stdc++.h>
using namespace std;

struct P {
  int x, y;
  auto operator<=>(const P&) const = default;  // gera <, <=, >, >=, == e !=
};

struct Q {
  int a;
  double d;
  auto operator<=>(const Q& o) const { return a <=> o.a; }  // só compara a
  bool operator==(const Q& o) const { return a == o.a; }
};

int main() {
  set<P> s = {{2, 1}, {1, 9}, {1, 2}};
  cout << s.begin()->x << ',' << s.begin()->y << '\n';
  cout << (P{1, 2} < P{1, 3}) << (P{1, 2} == P{1, 2}) << (P{3, 0} >= P{2, 9}) << '\n';
  Q q{1, 0.5}, r{1, 9.5};
  cout << (q == r) << (q < r) << (q <= r) << '\n';
}`,
      },
    ],
    explain:
      "sort, set, map e priority_queue só usam o operator<, e unique usa o operator==. A ordem precisa ser estrita e transitiva: se a < b e b < c, então a < c. Com <=> = default (C++20) o compilador compara campo a campo, na ordem em que foram declarados, e gera os seis operadores. No primeiro exemplo, a saída 2,3 2,9 5,1 5,1 é a ordenação por tempo e depois por id, 11 diz que v[2] == v[3] e v[0] < v[1], e unique deixa 3 elementos. No segundo, 1,2 é o menor P, 111 confirma <, == e >=, e 101 mostra que Q ignora o d: q == r e q <= r, mas não q < r.",
  },
  {
    id: "operator_arith",
    title: "operator+, +=, - e * (ponto, vetor, matriz)",
    signature:
      "V operator+(const V& o) const;  V& operator+=(const V& o);  V operator-(const V&) const;  V operator*(T k) const;",
    complexity: "O(1) para ponto e vetor, O(n³) para matriz n×n",
    example: c`struct V { int x, y; V operator+(V o) const { return {x + o.x, y + o.y}; } };
V a{1, 2}, b{3, 4};
V c = a + b;
cout << c.x << ' ' << c.y << '\n';`,
    pitfalls: [
      "O operator+= deve devolver V& (*this) para permitir (a += b) += c sem copiar.",
      "Com int * V e V * int é preciso declarar as duas ordens, e o operator* de um membro só cobre V * algo.",
    ],
    tags: ["operator", "aritmética", "vetor", "ponto", "matriz", "geometria", "sobrecarga"],
    pair: "py/arith_dunders",
    link: `${REF}language/operators#Arithmetic_operators`,
    when: "Quando você manipula pontos, vetores, frações ou matrizes e quer escrever a + b e a * k no lugar de funções, como na geometria e na exponenciação de matriz.",
    examples: [
      {
        title: "Vetor 2D com +, -, *, += e produto escalar",
        code: c`#include <bits/stdc++.h>
using namespace std;

struct V {
  long long x, y;
  V operator+(const V& o) const { return {x + o.x, y + o.y}; }
  V operator-(const V& o) const { return {x - o.x, y - o.y}; }
  V operator*(long long k) const { return {x * k, y * k}; }
  long long operator*(const V& o) const { return x * o.x + y * o.y; }  // escalar
  V& operator+=(const V& o) {
    x += o.x;
    y += o.y;
    return *this;
  }
};

int main() {
  V a{1, 2}, b{4, 6};
  V d = b - a;
  V s = a;
  s += b;
  cout << d.x << ' ' << d.y << '\n';
  cout << (a + b).x << ' ' << (a * 3).y << ' ' << s.y << '\n';
  cout << a * b << '\n';
}`,
      },
      {
        title: "Matriz 2x2 e exponenciação (Fibonacci)",
        code: c`#include <bits/stdc++.h>
using namespace std;

const int MOD = 1'000'000'007;

struct M {
  long long a[2][2];
  M operator*(const M& o) const {
    M r{};
    for (int i = 0; i < 2; i++)
      for (int j = 0; j < 2; j++)
        for (int k = 0; k < 2; k++) r.a[i][j] = (r.a[i][j] + a[i][k] * o.a[k][j]) % MOD;
    return r;
  }
};

int main() {
  M f{{{1, 1}, {1, 0}}}, r{{{1, 0}, {0, 1}}};
  for (int n = 10; n; n >>= 1, f = f * f)
    if (n & 1) r = r * f;
  cout << r.a[0][1] << '\n';
}`,
      },
    ],
    explain:
      "Cada operador é uma função com nome especial: a + b chama a.operator+(b). Os que não alteram o objeto são const e devolvem um valor novo; o += altera this e devolve *this. No primeiro exemplo, b - a dá 3 4, a + b tem x=5, a * 3 tem y=6 e s = a + b tem y=8; o último operator* é o produto escalar 1·4 + 2·6 = 16. No segundo, M{} zera a matriz antes de acumular, r começa na identidade e o laço eleva f a n por quadrados repetidos: [[1,1],[1,0]]^10 tem Fibonacci(10) = 55 na posição [0][1].",
  },
  {
    id: "operator_stream",
    title: "operator<< e >> para ler e imprimir struct",
    signature:
      "ostream& operator<<(ostream& os, const S& s);  istream& operator>>(istream& is, S& s);",
    complexity: "O(1) por struct, mais o custo de ler e imprimir os campos",
    example: c`struct P { int x, y; };
P p; cin >> p.x >> p.y;
auto show = [](ostream& os, const P& q) -> ostream& { return os << q.x << ',' << q.y; };
show(cout, p) << '\n';`,
    input: "3 4\n",
    pitfalls: [
      "Devolva o próprio fluxo (os ou is) para encadear cout << a << b, e passe o struct de leitura por referência não const.",
      "Um operator<< dentro da struct teria a struct à esquerda, então ele é uma função livre ou um friend.",
    ],
    tags: [
      "operator",
      "ostream",
      "istream",
      "cin",
      "cout",
      "friend",
      "imprimir struct",
      "sobrecarga",
    ],
    pair: "py/class_init_repr",
    link: `${REF}language/operators#Stream_extraction_and_insertion`,
    when: "Quando você lê e imprime o mesmo tipo muitas vezes (ponto, fração, intervalo) e quer escrever cin >> p e cout << p, inclusive dentro de laços e de vector<P>.",
    examples: [
      {
        title: "Ler n pontos da entrada e imprimir",
        code: c`#include <bits/stdc++.h>
using namespace std;

struct P {
  int x, y;
};

istream& operator>>(istream& is, P& p) { return is >> p.x >> p.y; }
ostream& operator<<(ostream& os, const P& p) { return os << '(' << p.x << ", " << p.y << ')'; }

int main() {
  int n;
  cin >> n;
  vector<P> v(n);
  for (P& p : v) cin >> p;
  for (const P& p : v) cout << p << ' ';
  cout << '\n';
  cout << v.front() << " -> " << v.back() << '\n';
}`,
        input: "3\n1 2\n3 4\n5 6\n",
      },
      {
        title: "friend e campos privados",
        code: c`#include <bits/stdc++.h>
using namespace std;

class Frac {
  int num, den;

 public:
  Frac(int n, int d) : num(n), den(d) {}
  friend ostream& operator<<(ostream& os, const Frac& f) { return os << f.num << '/' << f.den; }
  friend istream& operator>>(istream& is, Frac& f) {
    char slash;
    return is >> f.num >> slash >> f.den;
  }
};

int main() {
  Frac f(1, 2);
  cin >> f;
  cout << f << ' ' << Frac(5, 6) << '\n';
}`,
        input: "3/4\n",
      },
    ],
    explain:
      "cout << p é a chamada operator<<(cout, p), por isso a função recebe o fluxo à esquerda e devolve esse mesmo fluxo, o que permite encadear. A leitura usa istream& e o P por referência para poder preencher os campos. No primeiro exemplo, a entrada tem n=3 e três pares, e a saída mostra cada ponto como (x, y) e depois o primeiro e o último. No segundo, friend dá acesso aos campos privados: o 3/4 lido sobrescreve 1/2, e Frac(5, 6) é impresso em seguida.",
  },
  {
    id: "templates",
    title: "Templates de função e de classe (requires)",
    signature:
      "template <typename T> T f(T a);  template <typename T> struct S { T v; };  requires C<T>",
    complexity: "O(1) de custo em tempo de execução: o compilador gera uma versão por tipo",
    example: c`auto mx = [](auto a, auto b) { return a > b ? a : b; };
cout << mx(3, 7) << ' ' << mx(2.5, 1.0) << ' ' << mx('a', 'z') << '\n';`,
    pitfalls: [
      "Em mx(1, 2.5) o T é deduzido como int e como double ao mesmo tempo e não compila, então escreva mx<double>(1, 2.5).",
      "O erro de um template só aparece na instanciação e costuma ser enorme, então leia a primeira linha com required from here.",
    ],
    tags: ["template", "typename", "genérico", "requires", "concept", "lambda genérica"],
    link: `${REF}language/templates`,
    when: "Quando a mesma função ou estrutura serve para vários tipos (int, long long, double), como uma árvore de segmentos ou um mx genérico, sem copiar o código.",
    examples: [
      {
        title: "Função e classe template",
        code: c`#include <bits/stdc++.h>
using namespace std;

template <typename T>
T mx(T a, T b) { return a > b ? a : b; }

template <typename T>
struct Seg {
  vector<T> t;
  int n;
  Seg(int n) : t(2 * n, T()), n(n) {}
  void set(int i, T v) {
    i += n;
    t[i] = v;
    for (; i > 1; i >>= 1) t[i >> 1] = mx(t[i], t[i ^ 1]);
  }
  T all() const { return t[1]; }
};

int main() {
  Seg<int> a(4);
  Seg<long long> b(4);
  a.set(1, 5);
  a.set(3, 9);
  b.set(0, 1LL << 40);
  cout << mx(3, 7) << ' ' << mx(2.5, 1.0) << ' ' << a.all() << ' ' << b.all() << '\n';
}`,
      },
      {
        title: "concept e requires (C++20)",
        code: c`#include <bits/stdc++.h>
using namespace std;

template <typename T>
concept Number = is_arithmetic_v<T>;

template <Number T>
T sq(T x) { return x * x; }

template <typename T>
  requires requires(T a) { a.size(); }
size_t len(const T& c) { return c.size(); }

int main() {
  cout << sq(7) << ' ' << sq(1.5) << ' ' << len(string("abc")) << ' ' << len(vector<int>(4)) << '\n';
}`,
      },
    ],
    explain:
      "Um template não é código: é um molde. A cada tipo usado o compilador gera uma versão própria (mx<int>, mx<double>, Seg<int>, Seg<long long>), então não há custo em tempo de execução. No primeiro exemplo, 7 e 2.5 são os maiores, a.all() é 9 e b.all() é 2^40, que só cabe porque Seg<long long> guarda long long. No segundo, requires restringe o T: sq só aceita números e len só aceita quem tem .size(), e um tipo errado dá um erro curto no ponto da chamada. Uma lambda com auto é um template sem nome.",
  },
  {
    id: "const_ref",
    title: "Referências e const& (passar sem copiar)",
    signature: "void f(const vector<int>& v);  void g(vector<int>& v);  void h(vector<int> v);",
    complexity: "O(1) por referência, O(n) por cópia",
    example: c`vector<int> v(5, 2);
auto sum = [](const vector<int>& a) { int s = 0; for (int x : a) s += x; return s; };
auto bump = [](vector<int>& a) { a[0]++; };
bump(v);
cout << sum(v) << '\n';`,
    pitfalls: [
      "Passar vector por valor copia todos os elementos a cada chamada, e dentro de uma recursão isso vira TLE.",
      "Não guarde uma referência a um elemento do vector se depois fizer push_back, porque ele pode realocar e a referência fica inválida.",
    ],
    tags: ["referência", "const", "cópia", "parâmetro", "vector", "ponteiro"],
    link: `${REF}language/reference`,
    when: "Quando uma função recebe um vector, string ou struct grande: use const T& para só ler e T& para alterar o original, e deixe a cópia para quando você a quer.",
    examples: [
      {
        title: "const&, & e cópia",
        code: c`#include <bits/stdc++.h>
using namespace std;

long long total(const vector<int>& v) {  // sem cópia, só leitura
  long long s = 0;
  for (int x : v) s += x;
  return s;
}

void bump(vector<int>& v) { v[0] += 100; }  // altera o original

long long total_copy(vector<int> v) {  // copia o vector inteiro
  v[0] = 0;
  return total(v);
}

int main() {
  vector<int> v(5, 2);
  bump(v);
  cout << total(v) << ' ' << total_copy(v) << ' ' << v[0] << '\n';
  const vector<int>& r = v;
  v.push_back(1);
  cout << r.size() << '\n';
}`,
      },
    ],
    explain:
      "Uma referência é outro nome para o mesmo objeto, sem cópia: passar const vector<int>& custa O(1) e proíbe alterar, e vector<int>& custa O(1) e deixa alterar o original. Por valor, a função recebe uma cópia de todos os elementos. Na saída, 110 é a soma de [102, 2, 2, 2, 2] depois do bump; 8 é a soma feita pela cópia, em que v[0] virou 0; e 102 mostra que o original não foi tocado pela cópia. Por fim, r é só um segundo nome de v, então r.size() enxerga o push_back e vale 6.",
  },
];

/** Section `containers`: comparators, hashes, iterators and emplace. */
const CONTAINERS: readonly EntryDraft[] = [
  {
    id: "functor",
    title: "operator() (functor) como comparador",
    signature: "struct F { bool operator()(const T& a, const T& b) const; };  sort(b, e, F{});",
    complexity: "O(1) por chamada, e o compilador costuma inlinar",
    example: c`struct Mul { int k; int operator()(int x) const { return x * k; } };
Mul triple{3};
vector<int> v = {1, 2, 3};
transform(v.begin(), v.end(), v.begin(), triple);
cout << v[0] << v[1] << v[2] << ' ' << triple(5) << '\n';`,
    pitfalls: [
      "O algoritmo recebe o functor por cópia, então um contador dentro dele não muda a menos que você passe ref(f).",
      "O operator() de um comparador deve ser const, senão set e priority_queue podem não compilar.",
    ],
    tags: ["functor", "objeto função", "operator()", "comparador", "estado"],
    link: `${REF}named_req/FunctionObject`,
    when: "Quando a função precisa guardar estado (um centro, um limite, um contador) ou ser passada como tipo para set, map e priority_queue.",
    examples: [
      {
        title: "Comparador com estado e contador com ref",
        code: c`#include <bits/stdc++.h>
using namespace std;

struct ByDist {
  int cx, cy;
  bool operator()(const pair<int, int>& a, const pair<int, int>& b) const {
    int da = abs(a.first - cx) + abs(a.second - cy);
    int db = abs(b.first - cx) + abs(b.second - cy);
    return da < db;
  }
};

struct Counter {
  int calls = 0;
  int operator()(int x) {
    calls++;
    return x * x;
  }
};

int main() {
  vector<pair<int, int>> p = {{5, 5}, {1, 1}, {3, 2}, {0, 0}};
  sort(p.begin(), p.end(), ByDist{2, 2});
  for (auto& [x, y] : p) cout << x << ',' << y << ' ';
  cout << '\n';
  Counter c;
  vector<int> v = {1, 2, 3};
  transform(v.begin(), v.end(), v.begin(), ref(c));
  cout << v[2] << ' ' << c.calls << '\n';
}`,
      },
    ],
    explain:
      "Um functor é um objeto cuja classe define operator(), então f(x) chama f.operator()(x). Como é um tipo, ele pode ser argumento de template (set<int, F>) e o compilador inlina a chamada; como é um objeto, guarda estado, aqui o ponto (cx, cy). Na saída do exemplo, os pontos saem por distância de Manhattan até (2, 2): 1, 2, 4 e 6. O Counter conta 3 chamadas porque ref(c) passa uma referência; sem ref, o transform trabalharia numa cópia e c.calls ficaria 0.",
  },
  {
    id: "set_map_comparator",
    title: "Comparador para set e map",
    signature: "set<T, Cmp> s;  map<K, V, Cmp> m;  set<T, decltype(cmp)> s(cmp);",
    complexity: "O(log n) por operação, como o set e o map comuns",
    example: c`auto cmp = [](int a, int b) { return a > b; };
set<int, decltype(cmp)> s(cmp);
s.insert({3, 1, 2});
map<int, int, greater<int>> m{{1, 10}, {2, 20}};
cout << *s.begin() << ' ' << m.begin()->first << '\n';`,
    pitfalls: [
      "Dois elementos que o comparador considera equivalentes (nenhum menor que o outro) são o mesmo no set, e o segundo é descartado.",
      "Antes do C++20 a lambda não é construtível por padrão, então passe cmp ao construtor do set.",
    ],
    tags: ["comparador", "set", "map", "lambda", "ordem customizada", "decltype"],
    link: `${REF}container/set`,
    when: "Quando o set ou o map deve ordenar por outro critério (decrescente, por tamanho, por segundo campo) sem mudar o tipo guardado.",
    examples: [
      {
        title: "struct, lambda e a armadilha da equivalência",
        code: c`#include <bits/stdc++.h>
using namespace std;

struct ByLen {
  bool operator()(const string& a, const string& b) const {
    if (a.size() != b.size()) return a.size() < b.size();
    return a < b;  // desempata, senão "ab" e "cd" seriam o mesmo elemento
  }
};

int main() {
  set<string, ByLen> s = {"pear", "fig", "apple", "kiwi", "fig"};
  for (const string& x : s) cout << x << ' ';
  cout << '\n';
  map<string, int, ByLen> m;
  m["bb"] = 1;
  m["a"] = 2;
  m["cc"] = 3;
  cout << m.begin()->first << ' ' << m.rbegin()->first << '\n';
  auto cmp = [](const pair<int, int>& a, const pair<int, int>& b) { return a.second < b.second; };
  set<pair<int, int>, decltype(cmp)> t(cmp);
  t.insert({1, 9});
  t.insert({2, 5});
  t.insert({3, 9});
  cout << t.size() << ' ' << t.begin()->first << '\n';
}`,
      },
    ],
    explain:
      "O set e o map decidem tudo pelo comparador: a e b são o mesmo elemento quando nem cmp(a, b) nem cmp(b, a) é verdadeiro. Na saída, o primeiro set sai por tamanho e depois em ordem alfabética (fig kiwi pear apple), e o segundo fig repetido some. O map imprime a como primeiro e cc como último. No terceiro, o comparador só olha o segundo campo, então {3, 9} é equivalente a {1, 9} e não entra: o set fica com 2 elementos e o primeiro é o de segundo campo 5, o {2, 5}.",
  },
  {
    id: "pq_comparator",
    title: "Comparador para priority_queue",
    signature:
      "priority_queue<T, vector<T>, greater<T>> pq;  priority_queue<T, vector<T>, Cmp> pq;",
    complexity: "O(log n) por push e pop, O(1) para top",
    example: c`priority_queue<int, vector<int>, greater<int>> pq;
for (int x : {5, 1, 4}) pq.push(x);
auto cmp = [](pair<int, int> a, pair<int, int> b) { return a.second > b.second; };
priority_queue<pair<int, int>, vector<pair<int, int>>, decltype(cmp)> q(cmp);
q.push({1, 9}); q.push({2, 3});
cout << pq.top() << ' ' << q.top().first << '\n';`,
    pitfalls: [
      "O comparador diz quem tem menos prioridade, então a < b deixa o maior no topo e a > b deixa o menor.",
      "A priority_queue não tem iteração nem alteração de prioridade: para mudar um valor, empurre o novo e ignore o velho ao sair.",
    ],
    tags: ["comparador", "fila de prioridade", "greater", "dijkstra", "min", "lambda"],
    link: `${REF}container/priority_queue`,
    when: "Quando a fila deve entregar o menor elemento primeiro (Dijkstra), ou ordenar por um campo ou por mais de um critério.",
    examples: [
      {
        title: "struct comparadora e greater",
        code: c`#include <bits/stdc++.h>
using namespace std;

struct State {
  long long d;
  int v;
};
struct Worse {
  bool operator()(const State& a, const State& b) const { return a.d > b.d; }  // menor d no topo
};

int main() {
  priority_queue<State, vector<State>, Worse> pq;
  pq.push({7, 1});
  pq.push({3, 2});
  pq.push({5, 3});
  while (!pq.empty()) {
    auto [d, v] = pq.top();
    pq.pop();
    cout << v << ':' << d << ' ';
  }
  cout << '\n';
  priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> g;
  g.push({2, 9});
  g.push({2, 1});
  g.push({1, 5});
  cout << g.top().first << ',' << g.top().second << '\n';
}`,
      },
      {
        title: "lambda com desempate",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  auto cmp = [](const array<int, 2>& a, const array<int, 2>& b) {
    if (a[0] != b[0]) return a[0] < b[0];  // maior a[0] primeiro
    return a[1] > b[1];                    // empate: menor a[1] primeiro
  };
  priority_queue<array<int, 2>, vector<array<int, 2>>, decltype(cmp)> pq(cmp);
  pq.push({4, 8});
  pq.push({9, 2});
  pq.push({4, 3});
  while (!pq.empty()) {
    cout << pq.top()[0] << '/' << pq.top()[1] << ' ';
    pq.pop();
  }
  cout << '\n';
}`,
      },
    ],
    explain:
      "A priority_queue é uma pilha binária em que cmp(a, b) verdadeiro significa que a vem depois de b, então o padrão less deixa o maior no topo e greater deixa o menor. No primeiro exemplo, Worse compara d com >, e os estados saem do menor d para o maior: 2:3 3:5 1:7. Com greater<> sobre pares, (1, 5) sai antes de (2, 1) porque compara o primeiro campo e só então o segundo. No segundo exemplo, a lambda pede o maior a[0] primeiro e, empatado, o menor a[1]: 9/2, depois 4/3 e 4/8.",
  },
  {
    id: "custom_hash",
    title: "Hash personalizado para unordered_map e unordered_set",
    signature:
      "unordered_map<K, V, Hash> m;  struct Hash { size_t operator()(const K& k) const; };  hash<P>",
    complexity: "O(1) médio por operação, O(n) no pior caso com muitas colisões",
    example: c`struct H { size_t operator()(int x) const { return x * 2654435761u; } };
unordered_set<int, H> s;
s.insert(5); s.insert(5); s.insert(9);
cout << s.size() << ' ' << s.count(9) << '\n';`,
    pitfalls: [
      "unordered_map<pair<int, int>, V> não compila sem um hash próprio, porque a biblioteca não define hash para pair.",
      "Um hash fixo como x * 31 pode ser quebrado por testes feitos para gerar colisões, então misture com splitmix64 e um valor sorteado a cada execução.",
    ],
    tags: [
      "hash",
      "unordered_map",
      "unordered_set",
      "splitmix",
      "colisão",
      "pair como chave",
      "struct como chave",
    ],
    pair: "py/hash_dunder",
    link: `${REF}utility/hash`,
    when: "Quando a chave do unordered_map ou do unordered_set é um pair ou uma struct, ou quando o hash padrão pode ser atacado por testes que geram colisões.",
    examples: [
      {
        title: "splitmix64 com semente e chave pair",
        code: c`#include <bits/stdc++.h>
using namespace std;

struct Hash {
  static uint64_t splitmix64(uint64_t x) {
    x += 0x9e3779b97f4a7c15;
    x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9;
    x = (x ^ (x >> 27)) * 0x94d049bb133111eb;
    return x ^ (x >> 31);
  }
  size_t operator()(uint64_t x) const {
    static const uint64_t R = chrono::steady_clock::now().time_since_epoch().count();
    return splitmix64(x + R);
  }
  size_t operator()(const pair<int, int>& p) const {
    return (*this)(((uint64_t)p.first << 32) | (uint32_t)p.second);
  }
};

int main() {
  unordered_map<long long, int, Hash> cnt;
  unordered_set<pair<int, int>, Hash> seen;
  for (long long x : {5, 7, 5, 5}) cnt[x]++;
  seen.insert({1, 2});
  seen.insert({2, 1});
  seen.insert({1, 2});
  cout << cnt[5] << ' ' << cnt[7] << ' ' << seen.size() << '\n';
}`,
      },
      {
        title: "Especializar std::hash para uma struct",
        code: c`#include <bits/stdc++.h>
using namespace std;

struct P {
  int x, y;
  bool operator==(const P& o) const { return x == o.x && y == o.y; }
};

namespace std {
template <>
struct hash<P> {
  size_t operator()(const P& p) const { return hash<long long>()((long long)p.x * 1000003 + p.y); }
};
}  // namespace std

int main() {
  unordered_map<P, string> m;
  m[{1, 2}] = "a";
  m[{3, 4}] = "b";
  m[{1, 2}] += "c";
  cout << m.size() << ' ' << m[{1, 2}] << ' ' << m.count({9, 9}) << '\n';
}`,
      },
    ],
    explain:
      "O unordered_map precisa de duas coisas da chave: um hash (o functor do terceiro parâmetro, ou std::hash<K>) e o operator==. O splitmix64 espalha bem os bits e somar a semente sorteada R torna os testes de colisão inúteis; para o pair, os dois ints viram um uint64_t. No primeiro exemplo, 5 aparece 3 vezes, 7 aparece 1 e o set tem 2 pares porque (1, 2) e (2, 1) são diferentes e o repetido é ignorado. No segundo, std::hash<P> faz m[{1, 2}] achar a mesma chave: o tamanho é 2, o valor vira ac e count({9, 9}) é 0.",
  },
  {
    id: "iterator_invalidation",
    title: "Invalidação de iteradores (push_back, erase em laço)",
    signature: "it = v.erase(it);  m.erase(it++);  v.push_back(x)  // invalida it",
    complexity: "O(n) por erase no meio de um vector, O(1) em list e map",
    example: c`vector<int> v = {1, 2, 3, 4, 5, 6};
for (auto it = v.begin(); it != v.end();)
  if (*it % 2 == 0) it = v.erase(it);
  else ++it;
for (int x : v) cout << x << ' ';
cout << '\n';`,
    pitfalls: [
      "Depois de v.erase(it) o iterador it não vale mais, então use o valor devolvido (it = v.erase(it)) e só avance no else.",
      "Um push_back que passa da capacidade realoca o vector e invalida todos os iteradores, ponteiros e referências para os elementos.",
    ],
    tags: [
      "iterador",
      "invalidação",
      "erase",
      "push_back",
      "realocação",
      "laço",
      "undefined behavior",
    ],
    link: `${REF}container#Iterator_invalidation`,
    when: "Quando você apaga ou insere enquanto percorre um contêiner, ou guarda um iterador, ponteiro ou referência para um elemento e depois muda o contêiner.",
    examples: [
      {
        title: "Realocação, índice e erase em laço",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v = {1, 2, 3};
  size_t cap = v.capacity();
  v.push_back(4);  // passou da capacidade: realoca
  cout << (v.capacity() != cap ? "realocou" : "no lugar") << '\n';
  for (size_t i = 0; i < v.size(); i++)  // o índice continua valendo
    if (v[i] == 2) v.push_back(99);
  cout << v.size() << '\n';
  list<int> l = {1, 2, 3, 4};
  for (auto it = l.begin(); it != l.end();) {
    if (*it % 2 == 0) it = l.erase(it);
    else ++it;
  }
  cout << l.size() << '\n';
}`,
      },
    ],
    explain:
      "O vector guarda os elementos num bloco contíguo: quando o push_back passa da capacidade, ele aloca um bloco maior e copia ou move tudo, e então todo iterador, ponteiro e referência antigo aponta para memória liberada. Um índice não tem esse problema. O erase também desloca os elementos e invalida os iteradores a partir do ponto apagado, e por isso devolve o próximo iterador válido. Na saída, realocou mostra a capacidade mudando de 3 para 6, 5 é o tamanho final depois de um push_back no laço por índice, e 2 são os ímpares que sobram na list.",
  },
  {
    id: "emplace_back",
    title: "emplace_back contra push_back",
    signature: "v.emplace_back(args...);  v.push_back(x);  v.push_back({a, b});",
    complexity: "O(1) amortizado, igual ao push_back",
    example: c`vector<pair<int, string>> v;
v.push_back({1, "a"});
v.emplace_back(2, "b");
v.push_back(make_pair(3, "c"));
cout << v.size() << ' ' << v[1].second << '\n';`,
    pitfalls: [
      "Para int, long long e outros tipos simples emplace_back e push_back são equivalentes, então use o que ficar mais legível.",
      "O emplace_back repassa os argumentos ao construtor, então precisa de um construtor que os aceite (um aggregate sem construtor só passa a funcionar no C++20).",
    ],
    tags: ["emplace_back", "push_back", "construir no lugar", "move", "cópia", "vector"],
    link: `${REF}container/vector/emplace_back`,
    when: "Quando o elemento é uma struct ou um pair e você quer construí-lo direto dentro do vector, sem criar um temporário e depois mover ou copiar.",
    examples: [
      {
        title: "Quem constrói, move e copia",
        code: c`#include <bits/stdc++.h>
using namespace std;

struct T {
  int id;
  T(int id) : id(id) { cout << "ctor" << id << ' '; }
  T(const T& o) : id(o.id) { cout << "copy" << id << ' '; }
  T(T&& o) noexcept : id(o.id) { cout << "move" << id << ' '; }
};

int main() {
  vector<T> v;
  v.reserve(4);
  v.push_back(T(1));  // cria o temporário e move
  v.emplace_back(2);  // constrói direto no vector
  T t(3);
  v.push_back(t);  // copia
  cout << '\n';
  vector<pair<int, int>> p;
  p.emplace_back(1, 2);
  p.push_back({3, 4});
  cout << p.size() << '\n';
}`,
      },
    ],
    explain:
      "O push_back recebe um objeto já pronto e o copia ou move para dentro do vector; o emplace_back recebe os argumentos do construtor e constrói o elemento direto na memória do vector. Na saída, push_back(T(1)) mostra ctor1 move1 (cria o temporário e depois move), emplace_back(2) mostra só ctor2, T t(3) é um ctor3 à parte e push_back(t) copia o t, copy3. O reserve(4) evita realocações que escreveriam moves a mais. No fim, o vector de pares tem 2 elementos pelos dois caminhos.",
  },
];

/** Section `extras`: auto&, captures and std::function. */
const EXTRAS: readonly EntryDraft[] = [
  {
    id: "auto_ref_capture",
    title: "auto&, for com referência e captura de lambda",
    signature: "for (auto& x : v)  for (const auto& x : v)  [&] { }  [=] { }  [n = 0] mutable { }",
    complexity: "O(1) por captura, sem cópia com & e uma cópia com =",
    example: c`vector<int> v = {1, 2, 3};
for (auto& x : v) x *= 2;
int sum = 0; for (auto x : v) sum += x;
auto f = [&] { sum++; };
f();
cout << sum << ' ' << v[0] << '\n';`,
    pitfalls: [
      "for (auto x : v) copia cada elemento, então alterar x não muda v, e com strings ou vectors isso ainda custa caro.",
      "Uma lambda com [&] que sobrevive à função (devolvida ou guardada) usa variáveis que já morreram.",
    ],
    tags: ["auto", "referência", "for", "captura", "lambda", "structured binding", "mutable"],
    link: `${REF}language/range-for`,
    when: "Quando você percorre um contêiner e precisa alterar os elementos (auto&) ou só ler sem copiar (const auto&), e quando uma lambda usa variáveis da função ao redor.",
    examples: [
      {
        title: "Cópia contra referência, [=] contra [&]",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<string> names = {"ana", "bo"};
  for (auto s : names) s += "!";   // s é uma cópia: names não muda
  for (auto& s : names) s += "?";  // s é referência: altera de verdade
  for (const auto& s : names) cout << s << ' ';
  cout << '\n';
  int k = 10;
  auto by_val = [=]() { return k; };  // copia k agora
  auto by_ref = [&]() { return k; };  // lê o k vivo
  k = 20;
  cout << by_val() << ' ' << by_ref() << '\n';
  auto counter = [n = 0]() mutable { return ++n; };
  cout << counter() << counter() << '\n';
  map<int, int> m = {{1, 5}, {2, 6}};
  for (auto& [key, val] : m) val += key;
  cout << m[1] << ' ' << m[2] << '\n';
}`,
      },
    ],
    explain:
      "auto sozinho copia o elemento, auto& é um nome para o elemento real e const auto& lê sem copiar nem alterar. Na lambda, [=] copia as variáveis no instante em que a lambda é criada e [&] guarda referências para as variáveis vivas. Na saída, ana? bo? mostra que só o laço com auto& alterou names; 10 20 mostra que by_val ficou com o k antigo e by_ref viu o novo; 12 vem de um contador próprio da lambda (o mutable permite alterá-lo); e 6 8 é cada valor do map somado à sua chave.",
  },
  {
    id: "std_function",
    title: "std::function e recursão com lambda",
    signature: "function<int(int)> f = [&](int n) { ... f(n - 1) ... };",
    complexity: "O(1) por chamada, com um custo maior que o de uma lambda direta",
    example: c`function<int(int)> fib = [&](int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); };
function<int(int, int)> add = [](int a, int b) { return a + b; };
cout << fib(10) << ' ' << add(2, 3) << '\n';`,
    pitfalls: [
      "A lambda recursiva com function precisa capturar por referência ([&]), senão a cópia de fib é feita antes de ela ser inicializada.",
      "Cada chamada de function passa por uma indireção, então em laços muito quentes prefira a lambda recursiva com auto self.",
    ],
    tags: ["function", "std::function", "lambda", "recursão", "callback", "tabela de funções"],
    link: `${REF}utility/functional/function`,
    when: "Quando você precisa guardar um chamável de tipo fixo (callback, tabela de operações) ou escrever uma recursão dentro de main com uma lambda que se chama.",
    examples: [
      {
        title: "Parâmetro, tabela de operações e recursão",
        code: c`#include <bits/stdc++.h>
using namespace std;

int twice_call(function<int(int)> f, int x) { return f(f(x)); }
int twice(int x) { return x * 2; }

int main() {
  cout << twice_call(twice, 3) << ' ' << twice_call([](int x) { return x + 1; }, 3) << '\n';
  map<string, function<int(int, int)>> ops = {
      {"add", [](int a, int b) { return a + b; }},
      {"mul", [](int a, int b) { return a * b; }},
  };
  cout << ops["add"](3, 4) << ' ' << ops["mul"](3, 4) << '\n';
  function<long long(int)> fact = [&](int k) -> long long { return k <= 1 ? 1 : k * fact(k - 1); };
  cout << fact(5) << '\n';
}`,
      },
    ],
    explain:
      "function<R(Args...)> guarda qualquer chamável com essa assinatura (função, lambda, functor), por isso uma lambda não consegue ter o seu próprio tipo como parâmetro, mas consegue ser guardada num function e se chamar por ele. Na saída, twice_call(twice, 3) aplica a função duas vezes (3 vira 6 e depois 12) e a lambda x + 1 dá 5; a tabela chama add e mul e imprime 7 e 12; fact(5) é 120. Para uma recursão sem esse custo, veja o verbete Lambda recursiva, que usa auto self.",
  },
];

/** The new C++ entries of T62, by section (ADR-T62-1). */
export const CLASSES: {
  readonly types: readonly EntryDraft[];
  readonly containers: readonly EntryDraft[];
  readonly extras: readonly EntryDraft[];
} = { types: TYPES, containers: CONTAINERS, extras: EXTRAS };
