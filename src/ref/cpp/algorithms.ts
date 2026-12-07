import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;
const REF = "https://en.cppreference.com/w/cpp/";

/** Editorial metadata for Section 4 (`algorithms`). */
export const ALGORITHMS_META: SectionMeta = {
  summary: "Ordenação, busca binária em intervalos [begin, end), remoção de duplicatas e prefixos.",
  intro:
    "Quase todos os algoritmos da STL operam sobre intervalos semiabertos [begin, end). Dominar sort, lower_bound/upper_bound, unique + erase, nth_element e partial_sum evita reescrever buscas e ordenações manuais e mantém a complexidade previsível.",
  comparison: {
    caption: "Algoritmos essenciais de <algorithm> e <numeric>",
    head: ["Algoritmo", "Pré-condição", "Complexidade", "Resultado"],
    rows: [
      ["sort", "Iterador de acesso aleatório", "O(n log n)", "Ordena sem garantir estabilidade"],
      [
        "stable_sort",
        "Iterador de acesso aleatório",
        "O(n log n)",
        "Preserva ordem relativa de iguais",
      ],
      [
        "nth_element",
        "Iterador de acesso aleatório",
        "O(n) médio",
        "Coloca o k-ésimo elemento no lugar",
      ],
      [
        "lower_bound / upper_bound",
        "Intervalo já ordenado",
        "O(log n)",
        "Primeiro >= x / primeiro > x",
      ],
      ["unique + erase", "Iguais adjacentes (ordenado)", "O(n)", "Remove duplicatas do vetor"],
    ],
  },
};

/** Section 4: the algorithms of <algorithm> and <numeric> used in contests. */
export const ALGORITHMS: readonly EntryDraft[] = [
  {
    id: "sort",
    title: "sort",
    signature: "sort(v.begin(), v.end());  sort(v.begin(), v.end(), greater<>());",
    complexity: "O(n log n)",
    example: c`vector<int> v = {3, 1, 2};
sort(v.begin(), v.end());
cout << v[0] << v[1] << v[2] << ' ';
sort(v.begin(), v.end(), greater<>());
cout << v[0] << v[1] << v[2] << '\n';`,
    pitfalls: [
      "O comparador tem de ser estrito (<, nunca <=), senão o sort pode travar ou sair da memória.",
      "O sort não é estável, então itens iguais podem trocar de ordem.",
    ],
    tags: ["ordenar", "ordenação", "greater", "decrescente"],
    pair: "py/sort_sorted",
    link: `${REF}algorithm/sort`,
    when: "Use sempre que a ordem dos dados simplifica o problema: busca binária, guloso, juntar iguais.",
    examples: [
      {
        title: "Menor diferença entre dois elementos",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v = {40, 11, 73, 28, 15};
  sort(v.begin(), v.end());
  int melhor = INT_MAX;
  for (int i = 1; i < (int)v.size(); i++) melhor = min(melhor, v[i] - v[i - 1]);
  cout << melhor << '\n';
  sort(v.rbegin(), v.rend());
  cout << v.front() << ' ' << v.back() << '\n';
}`,
        explain:
          "Após ordenar em O(n log n), a menor diferença absoluta está obrigatoriamente entre dois elementos adjacentes.",
        annotations: [
          {
            code: "sort(v.begin(), v.end());",
            note: "Ordena o intervalo semiaberto [begin, end) em ordem crescente.",
          },
          {
            code: "sort(v.rbegin(), v.rend());",
            note: "Iteradores reversos ordenam em ordem decrescente sem comparador.",
          },
        ],
      },
    ],
    visuals: [
      {
        kind: "diagram",
        title: "Intervalo semiaberto [begin, end) no sort",
        caption:
          "end() aponta uma posição além do último elemento; o intervalo inclui begin() e exclui end().",
        diagram: {
          type: "range",
          items: ["11", "15", "28", "40", "73"],
          ranges: [{ from: 0, to: 5, label: "[begin(), end())", halfOpen: true, tone: "accent" }],
          markers: [
            { index: 0, label: "begin()", tone: "correct", position: "bottom" },
            { index: 5, label: "end()", tone: "warning", position: "bottom" },
          ],
        },
      },
    ],
    explain:
      "Depois de ordenar, o par mais próximo é sempre de vizinhos, então um laço basta: 15 - 11 = 4. Ordenar com os iteradores reversos deixa o vetor decrescente, de 73 a 11.",
  },
  {
    id: "sort_lambda",
    title: "sort com lambda",
    signature: "sort(v.begin(), v.end(), [](const T& a, const T& b) { return ...; });",
    complexity: "O(n log n)",
    example: c`vector<pair<int, int>> v = {{1, 5}, {2, 3}, {3, 5}};
sort(v.begin(), v.end(), [](auto& a, auto& b) {
  return a.second != b.second ? a.second > b.second : a.first < b.first;
});
cout << v[0].first << v[1].first << v[2].first << '\n';`,
    pitfalls: [
      "Receba os parâmetros por referência (auto& ou const T&) para não copiar a cada comparação.",
      "Para vários critérios, tie(a.x, a.y) < tie(b.x, b.y) evita erros de desempate.",
    ],
    tags: ["comparador", "lambda", "ordenar", "critério"],
    pair: "py/sort_key",
    link: `${REF}algorithm/sort`,
    when: "Use quando a ordem depende de vários campos ou de dados externos ao elemento.",
    examples: [
      {
        title: "Ranking com desempate por nome",
        code: c`#include <bits/stdc++.h>
using namespace std;

struct J {
  string nome;
  int pontos;
};

int main() {
  vector<J> v = {{"caio", 70}, {"bia", 90}, {"ana", 70}};
  sort(v.begin(), v.end(), [](const J& a, const J& b) {
    if (a.pontos != b.pontos) return a.pontos > b.pontos;
    return a.nome < b.nome;
  });
  for (const J& j : v) cout << j.nome << ' ' << j.pontos << '\n';
}`,
      },
    ],
    explain:
      "A lambda responde se a vem antes de b: primeiro por pontos decrescentes, depois por nome crescente. Para elementos iguais ela devolve falso, como o sort exige.",
  },
  {
    id: "stable_sort",
    title: "stable_sort",
    signature: "stable_sort(v.begin(), v.end(), cmp);",
    complexity: "O(n log n), com memória extra O(n)",
    example: c`vector<pair<int, char>> v = {{2, 'a'}, {1, 'b'}, {2, 'c'}, {1, 'd'}};
stable_sort(v.begin(), v.end(), [](auto& a, auto& b) { return a.first < b.first; });
for (auto& p : v) cout << p.second;
cout << '\n';`,
    pitfalls: [
      "Use quando a ordem original dos empates importa, como ao ordenar por um segundo critério depois.",
    ],
    tags: ["ordenação estável", "estável", "ordenar"],
    pair: "py/timsort_stability",
    link: `${REF}algorithm/stable_sort`,
    when: "Use quando elementos empatados devem manter a ordem em que chegaram.",
    examples: [
      {
        title: "Ordenar por prioridade sem perder a ordem de chegada",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<pair<int, string>> v = {{2, "email"}, {1, "build"}, {2, "docs"}, {1, "teste"}};
  stable_sort(v.begin(), v.end(), [](const auto& a, const auto& b) {
    return a.first < b.first;
  });
  for (const auto& [p, nome] : v) cout << p << ' ' << nome << '\n';
}`,
      },
    ],
    explain:
      "O comparador olha só a prioridade. Como a ordenação é estável, build continua antes de teste e email antes de docs, na ordem original de cada grupo.",
  },
  {
    id: "lower_bound",
    title: "lower_bound",
    signature: "lower_bound(v.begin(), v.end(), x)  // primeiro >= x",
    complexity: "O(log n)",
    example: c`vector<int> v = {1, 3, 3, 5, 8};
auto it = lower_bound(v.begin(), v.end(), 3);
cout << it - v.begin() << '\n';
cout << lower_bound(v.begin(), v.end(), 6) - v.begin() << '\n';
cout << (lower_bound(v.begin(), v.end(), 9) == v.end()) << '\n';`,
    pitfalls: [
      "O vetor tem de estar ordenado pelo mesmo critério da busca.",
      "Quando nenhum elemento é >= x ele devolve end(), e desreferenciar end() é indefinido.",
    ],
    tags: ["busca binária", "lb", "primeiro maior ou igual", "binary search"],
    pair: "py/bisect_left",
    link: `${REF}algorithm/lower_bound`,
    when: "Use num intervalo ordenado para achar a primeira posição em que x poderia entrar.",
    examples: [
      {
        title: "Maior subsequência crescente em O(n log n)",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v = {10, 9, 2, 5, 3, 7, 101, 18};
  vector<int> fim;
  for (int x : v) {
    auto it = lower_bound(fim.begin(), fim.end(), x);
    if (it == fim.end())
      fim.push_back(x);
    else
      *it = x;
  }
  cout << fim.size() << '\n';
  for (int x : fim) cout << x << ' ';
  cout << '\n';
}`,
        explain:
          "fim mantém para cada comprimento i+1 o menor valor final possível de uma subsequência crescente; lower_bound mantém fim ordenado.",
        annotations: [
          {
            code: "auto it = lower_bound(fim.begin(), fim.end(), x);",
            note: "Encontra a primeira posição com elemento >= x.",
          },
          {
            code: "*it = x;",
            note: "Substitui o antigo final por x, melhorando a cauda sem mudar o tamanho.",
          },
        ],
      },
    ],
    visuals: [
      {
        kind: "diagram",
        title: "lower_bound vs upper_bound para x = 3",
        caption:
          "No vetor ordenado [1, 3, 3, 5, 8], lower_bound(3) aponta para o primeiro 3 e upper_bound(3) para o 5.",
        diagram: {
          type: "range",
          items: ["1", "3", "3", "5", "8"],
          ranges: [
            {
              from: 1,
              to: 3,
              label: "iguais a 3 (2 itens)",
              halfOpen: true,
              tone: "accent",
              position: "top",
            },
          ],
          markers: [
            { index: 1, label: "lower_bound(3)", tone: "correct", position: "bottom" },
            { index: 3, label: "upper_bound(3)", tone: "warning", position: "bottom" },
          ],
        },
      },
    ],
    explain:
      "fim[i] é o menor último elemento de uma subsequência crescente de tamanho i + 1. O lower_bound acha quem x melhora; se x é maior que todos, o tamanho cresce. O comprimento é 4, e o vetor final é 2 3 7 18.",
  },
  {
    id: "upper_bound",
    title: "upper_bound",
    signature: "upper_bound(v.begin(), v.end(), x)  // primeiro > x",
    complexity: "O(log n)",
    example: c`vector<int> v = {1, 3, 3, 5, 8};
cout << upper_bound(v.begin(), v.end(), 3) - v.begin() << '\n';
auto n3 = upper_bound(v.begin(), v.end(), 3) - lower_bound(v.begin(), v.end(), 3);
cout << n3 << '\n';`,
    pitfalls: [
      "O último elemento <= x é prev(upper_bound(...)), que só existe se o resultado não for begin().",
      "upper_bound menos lower_bound conta as cópias de x em O(log n).",
    ],
    tags: ["busca binária", "ub", "primeiro maior", "contar ocorrências"],
    pair: "py/bisect_right",
    link: `${REF}algorithm/upper_bound`,
    when: "Use para contar quantos elementos de um vetor ordenado são menores ou iguais a x.",
    examples: [
      {
        title: 'Responder consultas "quantos valem até x"',
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> precos = {5, 10, 10, 20, 35};
  for (int x : {4, 10, 19, 100})
    cout << upper_bound(precos.begin(), precos.end(), x) - precos.begin() << ' ';
  cout << '\n';
  auto it = upper_bound(precos.begin(), precos.end(), 10);
  cout << *it << '\n';
}`,
      },
    ],
    explain:
      "A posição do primeiro elemento maior que x é igual à quantidade de elementos menores ou iguais a x: 0, 3, 3 e 5. O primeiro preço acima de 10 é 20.",
  },
  {
    id: "set_lower_bound",
    title: "set::lower_bound (membro)",
    signature: "s.lower_bound(x);  s.upper_bound(x);",
    complexity: "O(log n)",
    example: c`set<int> s = {1, 4, 9};
auto it = s.lower_bound(5);
cout << *it << ' ' << *prev(it) << '\n';
cout << (s.upper_bound(9) == s.end()) << '\n';`,
    pitfalls: [
      "lower_bound(s.begin(), s.end(), x) num set compila mas custa O(n), então use s.lower_bound(x).",
      "O mesmo vale para map e multiset.",
    ],
    tags: ["busca binária", "set", "map", "membro"],
    link: `${REF}container/set/lower_bound`,
    when: "Use o método do próprio set, nunca a função livre, para buscar numa árvore em O(log n).",
    examples: [
      {
        title: "Alocar o menor assento livre a partir do pedido",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  set<int> livres = {1, 2, 3, 4, 5};
  for (int pedido : {3, 3, 5, 5, 1}) {
    auto it = livres.lower_bound(pedido);
    if (it == livres.end()) {
      cout << "- ";
      continue;
    }
    cout << *it << ' ';
    livres.erase(it);
  }
  cout << '\n';
}`,
      },
    ],
    explain:
      "Cada pedido pega o primeiro assento livre maior ou igual a ele e o remove. O segundo pedido de 3 recebe o 4, e o segundo de 5 não acha nada, então imprime um traço.",
  },
  {
    id: "binary_search",
    title: "binary_search",
    signature: "binary_search(v.begin(), v.end(), x)  // bool",
    complexity: "O(log n)",
    example: c`vector<int> v = {2, 4, 6};
cout << binary_search(v.begin(), v.end(), 4);
cout << binary_search(v.begin(), v.end(), 5) << '\n';`,
    pitfalls: ["Só diz se existe, então para a posição use lower_bound."],
    tags: ["busca binária", "existe", "procurar"],
    link: `${REF}algorithm/binary_search`,
    when: "Use quando só precisa saber se o valor existe num intervalo ordenado, sem a posição.",
    examples: [
      {
        title: "Pares que somam o alvo",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v = {1, 4, 6, 9, 11, 14};
  int alvo = 15;
  for (int i = 0; i < (int)v.size(); i++)
    if (binary_search(v.begin() + i + 1, v.end(), alvo - v[i]))
      cout << v[i] << '+' << alvo - v[i] << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "Para cada elemento, a busca olha só à direita dele, para não repetir o par nem usar o mesmo item duas vezes. Saem 1+14, 4+11 e 6+9.",
  },
  {
    id: "unique_erase",
    title: "unique + erase",
    signature: "v.erase(unique(v.begin(), v.end()), v.end());",
    complexity: "O(n), depois do sort em O(n log n)",
    example: c`vector<int> v = {3, 1, 3, 2, 1};
sort(v.begin(), v.end());
v.erase(unique(v.begin(), v.end()), v.end());
cout << v.size() << ": " << v[0] << v[1] << v[2] << '\n';`,
    pitfalls: [
      "O unique só remove repetidos vizinhos, então ordene antes.",
      "Sem o erase o tamanho não muda, e o fim do vetor fica com lixo.",
    ],
    tags: ["remover duplicatas", "compressão de coordenadas", "distintos"],
    pair: "py/groupby",
    link: `${REF}algorithm/unique`,
    when: "Use para obter os valores distintos de um vetor, como na compressão de coordenadas.",
    examples: [
      {
        title: "Compressão de coordenadas",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v = {900, 5, 100000, 5, 900};
  vector<int> xs = v;
  sort(xs.begin(), xs.end());
  xs.erase(unique(xs.begin(), xs.end()), xs.end());
  cout << xs.size() << '\n';
  for (int x : v) cout << lower_bound(xs.begin(), xs.end(), x) - xs.begin() << ' ';
  cout << '\n';
}`,
        explain:
          "Copiar v para xs, ordenar e remover duplicatas cria um dicionário ordenado de valores distintos indexado por lower_bound.",
        annotations: [
          {
            code: "xs.erase(unique(xs.begin(), xs.end()), xs.end());",
            note: "unique retorna o novo fim lógico; erase encurta o vetor.",
          },
          {
            code: "lower_bound(xs.begin(), xs.end(), x) - xs.begin()",
            note: "Mapeia cada valor original para seu índice comprimido.",
          },
        ],
      },
    ],
    visuals: [
      {
        kind: "steps",
        title: "Passo a passo de sort + unique + erase",
        caption:
          "unique compacta os elementos distintos no início e devolve o iterador onde começa a cauda descartável.",
        columns: ["Etapa", "Vetor", "Observação"],
        rows: [
          {
            cells: ["entrada", { text: "[3, 1, 3, 2, 1]", code: true }, "duplicatas espalhadas"],
          },
          {
            cells: [
              { text: "sort", code: true },
              { text: "[1, 1, 2, 3, 3]", code: true, tone: "accent" },
              "iguais ficam adjacentes",
            ],
          },
          {
            cells: [
              { text: "it = unique", code: true },
              { text: "[1, 2, 3 | 3, 3]", code: true, tone: "warning" },
              "it aponta para índice 3; size ainda é 5",
            ],
          },
          {
            cells: [
              { text: "erase(it, end)", code: true },
              { text: "[1, 2, 3]", code: true, tone: "correct" },
              "remove a cauda e reduz size para 3",
            ],
          },
        ],
      },
    ],
    explain:
      "xs fica com os 3 valores distintos em ordem. A posição de cada original em xs é o seu código, de 0 a 2, e preserva as comparações: 1 0 2 0 1.",
  },
  {
    id: "next_permutation",
    title: "next_permutation",
    signature: "do { ... } while (next_permutation(v.begin(), v.end()));",
    complexity: "O(n) por chamada, n! no total",
    example: c`string s = "aba";
sort(s.begin(), s.end());
do cout << s << ' ';
while (next_permutation(s.begin(), s.end()));
cout << '\n';`,
    pitfalls: [
      "Comece do vetor ordenado, senão as permutações anteriores são puladas.",
      "Com repetidos, cada permutação distinta aparece uma vez só.",
    ],
    tags: ["permutação", "força bruta", "todas as ordens"],
    pair: "py/permutations",
    link: `${REF}algorithm/next_permutation`,
    when: "Use para testar todas as ordens quando n é pequeno, até uns 10.",
    examples: [
      {
        title: "Melhor ordem de visita por força bruta",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> pos = {7, 2, 9, 4};
  vector<int> ordem = {0, 1, 2, 3};
  int melhor = INT_MAX, vistas = 0;
  do {
    int atual = 0, custo = 0;
    for (int i : ordem) {
      custo += abs(pos[i] - atual);
      atual = pos[i];
    }
    melhor = min(melhor, custo);
    vistas++;
  } while (next_permutation(ordem.begin(), ordem.end()));
  cout << vistas << ' ' << melhor << '\n';
}`,
      },
    ],
    explain:
      "Começando ordenado, o do-while passa pelas 24 permutações dos índices. A melhor rota sai da origem e visita as posições em ordem crescente, com custo 9.",
  },
  {
    id: "reverse",
    title: "reverse",
    signature: "reverse(v.begin(), v.end());",
    complexity: "O(n)",
    example: c`string s = "abc";
reverse(s.begin(), s.end());
vector<int> v = {1, 2, 3, 4};
reverse(v.begin() + 1, v.end());
cout << s << ' ' << v[1] << v[2] << v[3] << '\n';`,
    pitfalls: ["Para uma cópia invertida sem mudar a original use string(s.rbegin(), s.rend())."],
    tags: ["inverter", "palíndromo", "rbegin"],
    pair: "py/sort_reverse",
    link: `${REF}algorithm/reverse`,
    when: "Use para inverter um trecho no próprio lugar, como ao reconstruir um caminho de trás para frente.",
    examples: [
      {
        title: "Reconstruir o caminho pelos pais",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> pai = {-1, 0, 0, 1, 3};
  vector<int> caminho;
  for (int v = 4; v != -1; v = pai[v]) caminho.push_back(v);
  reverse(caminho.begin(), caminho.end());
  for (int v : caminho) cout << v << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "Seguir os pais produz o caminho do destino até a raiz (4 3 1 0). Um reverse no fim coloca na ordem natural, da raiz ao vértice 4.",
  },
  {
    id: "accumulate",
    title: "accumulate",
    signature: "accumulate(v.begin(), v.end(), 0LL)",
    complexity: "O(n)",
    example: c`vector<int> v = {1000000000, 1000000000, 1000000000};
cout << accumulate(v.begin(), v.end(), 0LL) << '\n';
vector<int> w = {2, 3, 4};
cout << accumulate(w.begin(), w.end(), 1, multiplies<>()) << '\n';`,
    pitfalls: [
      "O tipo da soma é o do valor inicial, então com 0 em vez de 0LL a soma estoura.",
      "Para double use 0.0, senão a soma é truncada a cada passo.",
    ],
    tags: ["soma", "somatório", "reduce", "0LL"],
    pair: "py/reduce",
    link: `${REF}algorithm/accumulate`,
    when: "Use para reduzir um intervalo a um valor: soma, produto ou concatenação.",
    examples: [
      {
        title: "Soma sem estouro e junção de palavras",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v(3, 2000000000);
  cout << accumulate(v.begin(), v.end(), 0LL) << '\n';
  vector<string> p = {"a", "b", "c"};
  cout << accumulate(next(p.begin()), p.end(), p[0],
                     [](string acc, const string& s) { return acc + "-" + s; })
       << '\n';
  vector<double> d = {1.5, 2.25};
  cout << accumulate(d.begin(), d.end(), 0.0) << '\n';
}`,
      },
    ],
    explain:
      "O tipo do acumulador é o do valor inicial. Com 0LL a soma de 6 bilhões cabe; com 0.0 os decimais não são truncados e dão 3.75. A lambda junta as palavras com hífen.",
  },
  {
    id: "partial_sum",
    title: "partial_sum (prefixos)",
    signature: "partial_sum(v.begin(), v.end(), p.begin());",
    complexity: "O(n)",
    example: c`vector<long long> v = {3, 1, 4, 1, 5}, p(5);
partial_sum(v.begin(), v.end(), p.begin());
int l = 1, r = 3;
cout << p[4] << ' ' << p[r] - (l ? p[l - 1] : 0) << '\n';`,
    pitfalls: [
      "O tipo acumulado é o do vetor de saída, então use long long nele.",
      "Um prefixo com p[0] = 0 e tamanho n + 1 evita o caso especial de l = 0.",
    ],
    tags: ["soma de prefixos", "prefix sum", "acumulado", "intervalo"],
    pair: "py/accumulate",
    link: `${REF}algorithm/partial_sum`,
    when: "Use para responder muitas somas de intervalo num vetor que não muda.",
    examples: [
      {
        title: "Várias consultas de soma em O(1)",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v = {2, 7, 1, 8, 2, 8};
  vector<long long> p(v.size() + 1, 0);
  partial_sum(v.begin(), v.end(), p.begin() + 1, plus<long long>());
  vector<pair<int, int>> consultas = {{0, 5}, {1, 3}, {4, 4}};
  for (auto [l, r] : consultas) cout << p[r + 1] - p[l] << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "Com um zero na frente, a soma de l a r é p[r + 1] - p[l], sem caso especial para l = 0. O plus<long long> faz a conta em 64 bits. As três respostas são 28, 16 e 2.",
  },
  {
    id: "iota",
    title: "iota",
    signature: "iota(v.begin(), v.end(), 0);",
    complexity: "O(n)",
    example: c`vector<int> id(5);
iota(id.begin(), id.end(), 0);
vector<int> a = {30, 10, 20, 50, 40};
sort(id.begin(), id.end(), [&](int i, int j) { return a[i] < a[j]; });
cout << id[0] << id[1] << id[2] << id[3] << id[4] << '\n';`,
    pitfalls: [
      "Ordenar índices por a[i] guarda a posição original de cada valor.",
      "É a forma curta de iniciar o pai de cada nó numa DSU.",
    ],
    tags: ["sequência", "0 1 2", "índices", "dsu"],
    link: `${REF}algorithm/iota`,
    when: "Use para preencher índices ou valores consecutivos, em especial para ordenar sem mover os dados.",
    examples: [
      {
        title: "Posição de cada elemento na ordem",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<string> nomes = {"duda", "ana", "caio"};
  vector<int> id(nomes.size()), posicao(nomes.size());
  iota(id.begin(), id.end(), 0);
  sort(id.begin(), id.end(), [&](int i, int j) { return nomes[i] < nomes[j]; });
  for (int k = 0; k < (int)id.size(); k++) posicao[id[k]] = k;
  for (int x : posicao) cout << x << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "id começa como 0 1 2 e é ordenado pelos nomes, ficando 1 2 0. Inverter essa permutação dá a colocação de cada pessoa na ordem original: duda é a 2, ana a 0 e caio a 1.",
  },
  {
    id: "min_max_element",
    title: "min_element e max_element",
    signature: "*min_element(v.begin(), v.end());  max_element(...) - v.begin();",
    complexity: "O(n)",
    example: c`vector<int> v = {4, 9, 2, 9};
auto it = max_element(v.begin(), v.end());
cout << *it << ' ' << it - v.begin() << ' ';
cout << *min_element(v.begin(), v.end()) << '\n';`,
    pitfalls: [
      "Devolvem iteradores, então use * para o valor e - v.begin() para o índice.",
      "Com empate, o max_element devolve o primeiro máximo.",
    ],
    tags: ["mínimo", "máximo", "argmax", "argmin"],
    pair: "py/any_all_min_max",
    link: `${REF}algorithm/max_element`,
    when: "Use para achar o extremo de um intervalo junto com a posição dele.",
    examples: [
      {
        title: "Ordenação por seleção com min_element",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v = {29, 10, 14, 37, 13};
  int trocas = 0;
  for (auto it = v.begin(); it != v.end(); ++it) {
    auto m = min_element(it, v.end());
    if (m != it) {
      iter_swap(it, m);
      trocas++;
    }
  }
  for (int x : v) cout << x << ' ';
  cout << "| " << trocas << ' ' << max_element(v.begin(), v.end()) - v.begin() << '\n';
}`,
      },
    ],
    explain:
      "A cada passo, min_element devolve o iterador do menor do resto, que é trocado para a frente. São 4 trocas, e no vetor ordenado o máximo está no índice 4.",
  },
  {
    id: "nth_element",
    title: "nth_element",
    signature: "nth_element(v.begin(), v.begin() + k, v.end());",
    complexity: "O(n) em média",
    example: c`vector<int> v = {7, 1, 5, 3, 9};
nth_element(v.begin(), v.begin() + 2, v.end());
cout << v[2] << '\n';`,
    pitfalls: ["Só a posição k fica certa, e o resto fica apenas dividido em menores e maiores."],
    tags: ["mediana", "k-ésimo", "seleção", "quickselect"],
    link: `${REF}algorithm/nth_element`,
    when: "Use quando só precisa do k-ésimo menor, como a mediana, sem ordenar tudo.",
    examples: [
      {
        title: "Mediana e a soma dos três menores",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v = {15, 3, 11, 8, 20, 1, 9};
  int k = v.size() / 2;
  nth_element(v.begin(), v.begin() + k, v.end());
  cout << v[k] << '\n';
  nth_element(v.begin(), v.begin() + 3, v.end());
  cout << accumulate(v.begin(), v.begin() + 3, 0) << '\n';
}`,
      },
    ],
    explain:
      "Depois da chamada, a posição k tem o valor que teria no vetor ordenado, com os menores à esquerda e os maiores à direita, em ordem qualquer. A mediana é 9 e os três menores somam 12.",
  },
  {
    id: "count",
    title: "count e count_if",
    signature: "count(v.begin(), v.end(), x);  count_if(v.begin(), v.end(), pred);",
    complexity: "O(n)",
    example: c`vector<int> v = {1, 2, 2, 3, 2};
cout << count(v.begin(), v.end(), 2) << ' ';
cout << count_if(v.begin(), v.end(), [](int x) { return x % 2; }) << '\n';`,
    pitfalls: ["Custa O(n) a cada chamada, então dentro de um laço vira O(n²)."],
    tags: ["contar", "ocorrências", "frequência"],
    pair: "py/str_count",
    link: `${REF}algorithm/count`,
    when: "Use para contar ocorrências ou elementos que satisfazem uma condição.",
    examples: [
      {
        title: "Contar letras e pares de uma lista",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string s = "arara azul";
  cout << count(s.begin(), s.end(), 'a') << ' ';
  cout << count_if(s.begin(), s.end(), [](char c) { return string("aeiou").find(c) != string::npos; })
       << '\n';
  vector<int> v = {12, 7, 30, 5, 8};
  int limite = 8;
  cout << count_if(v.begin(), v.end(), [limite](int x) { return x >= limite; }) << '\n';
}`,
      },
    ],
    explain:
      "count compara com um valor, e count_if chama o predicado em cada elemento. Há 4 letras a, 5 vogais no total (o u conta) e 3 números maiores ou iguais a 8.",
  },
  {
    id: "fill",
    title: "fill",
    signature: "fill(v.begin(), v.end(), x);",
    complexity: "O(n)",
    example: c`vector<long long> d(4);
fill(d.begin(), d.end(), LLONG_MAX);
int a[3][3];
for (auto& row : a) fill(begin(row), end(row), -5);
cout << (d[3] == LLONG_MAX) << ' ' << a[2][2] << '\n';`,
    pitfalls: ["Para preencher com qualquer valor use fill, porque o memset só serve para 0 e -1."],
    tags: ["preencher", "inicializar", "infinito"],
    pair: "py/preallocate_list",
    link: `${REF}algorithm/fill`,
    when: "Use para reiniciar um vetor, um trecho ou uma matriz entre casos de teste.",
    examples: [
      {
        title: "Reiniciar as visitas a cada busca",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<vector<int>> adj = {{1}, {0}, {3}, {2}, {}};
  vector<char> visto(adj.size());
  for (int inicio : {0, 2, 4}) {
    fill(visto.begin(), visto.end(), 0);
    vector<int> pilha = {inicio};
    visto[inicio] = 1;
    while (!pilha.empty()) {
      int u = pilha.back();
      pilha.pop_back();
      for (int v : adj[u])
        if (!visto[v]) visto[v] = 1, pilha.push_back(v);
    }
    cout << count(visto.begin(), visto.end(), 1) << ' ';
  }
  cout << '\n';
}`,
      },
    ],
    explain:
      "O fill zera o vetor sem realocar antes de cada busca. Os componentes de 0 e de 2 têm 2 vértices cada, e o vértice 4 está sozinho.",
  },
  {
    id: "memset",
    title: "memset (só 0 e -1)",
    signature: "memset(a, 0, sizeof a);  memset(a, -1, sizeof a);",
    complexity: "O(bytes)",
    example: c`int a[4], b[4];
memset(a, -1, sizeof a);
memset(b, 0x3f, sizeof b);
cout << a[0] << ' ' << b[0] << '\n';`,
    pitfalls: [
      "O memset escreve byte a byte, então memset(a, 1, sizeof a) dá 16843009 e não 1.",
      "O 0x3f dá cerca de 10^9 e é um infinito comum, porque 2 · 0x3f3f3f3f ainda cabe em int.",
    ],
    tags: ["zerar", "preencher", "bytes", "0x3f"],
    link: `${REF}string/byte/memset`,
    when: "Use para zerar ou pôr -1 em arrays grandes de tipos inteiros, como uma tabela de memoização.",
    examples: [
      {
        title: 'Memo com -1 como "não calculado"',
        code: c`#include <bits/stdc++.h>
using namespace std;

long long memo[100];

long long fib(int n) {
  if (n < 2) return n;
  long long& r = memo[n];
  if (r != -1) return r;
  return r = fib(n - 1) + fib(n - 2);
}

int main() {
  memset(memo, -1, sizeof memo);
  cout << fib(80) << '\n';
  int d[3];
  memset(d, 1, sizeof d);
  cout << d[0] << '\n';
}`,
      },
    ],
    explain:
      "Todos os bytes 0xFF formam -1 em qualquer inteiro, por isso a marca funciona. Já memset com 1 preenche byte a byte: cada int vira 0x01010101, que é 16843009, e não 1.",
  },
  {
    id: "ranges_sort",
    title: "ranges::sort",
    signature: "ranges::sort(v);  ranges::max(v);",
    complexity: "O(n log n)",
    example: c`vector<int> v = {3, 1, 2};
ranges::sort(v);
cout << v[0] << v[1] << v[2] << ' ' << ranges::max(v) << '\n';`,
    pitfalls: ["Existe na WF (C++20) e evita repetir v.begin(), v.end() a cada chamada."],
    tags: ["ranges", "ordenar", "c++20"],
    since: "C++20",
    link: `${REF}algorithm/ranges/sort`,
    when: "Use em C++20 para ordenar o contêiner inteiro sem escrever begin e end.",
    examples: [
      {
        title: "Ordenar e buscar com ranges",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v = {5, 2, 8, 2, 9};
  ranges::sort(v, greater<>());
  for (int x : v) cout << x << ' ';
  cout << '\n' << ranges::min(v) << ' ' << ranges::count(v, 2) << '\n';
  ranges::sort(v.begin(), v.begin() + 3);
  cout << v[0] << v[1] << v[2] << '\n';
}`,
      },
    ],
    explain:
      "As versões de ranges aceitam o contêiner e um comparador, ou um par de iteradores. O vetor fica 9 8 5 2 2, o menor é 2 e aparece duas vezes; ordenar só os três primeiros dá 589.",
  },
  {
    id: "fold_left",
    title: "ranges::fold_left",
    signature: "ranges::fold_left(v, 0LL, plus<>())",
    complexity: "O(n)",
    example: c`vector<int> v = {1, 2, 3};
cout << ranges::fold_left(v, 0LL, plus<>()) << '\n';`,
    pitfalls: ["Não existe na WF (C++20), então use accumulate."],
    tags: ["soma", "reduce", "c++23", "ranges"],
    since: "C++23",
    judge: true,
    link: `${REF}algorithm/ranges/fold_left`,
    when: "Use em juiz com C++23 como um accumulate que recebe o contêiner inteiro.",
    examples: [
      {
        title: "Compor um número e juntar texto",
        code: c`#include <algorithm>
#include <functional>
#include <iostream>
#include <string>
#include <vector>

int main() {
  std::vector<int> d = {4, 0, 7};
  long long n = std::ranges::fold_left(d, 0LL, [](long long a, int x) { return a * 10 + x; });
  std::cout << n << '\n';
  std::vector<std::string> p = {"x", "y"};
  std::cout << std::ranges::fold_left(p, std::string(">"), std::plus<>()) << '\n';
}`,
      },
    ],
    explain:
      'O acumulador começa no valor inicial e recebe um elemento por vez, da esquerda para a direita. Os dígitos 4, 0, 7 viram 407, e as strings são concatenadas depois do ">".',
  },
  {
    id: "partition_point",
    title: "partition_point",
    signature: "partition_point(v.begin(), v.end(), pred)  // primeiro onde pred é falso",
    complexity: "O(log n)",
    example: c`vector<int> v = {2, 4, 6, 9, 11};
auto it = partition_point(v.begin(), v.end(), [](int x) { return x % 2 == 0; });
cout << (it - v.begin()) << ' ' << *it << '\n';`,
    pitfalls: [
      "O intervalo precisa ter todos os true antes de todos os false, senão o resultado não faz sentido.",
      "Com iteradores não aleatórios (como set) custa O(n) avanços mesmo fazendo O(log n) chamadas ao predicado.",
    ],
    tags: ["partition_point", "busca binária", "predicado", "monótono", "c++11"],
    since: "C++11",
    link: `${REF}algorithm/partition_point`,
    when: "Use para busca binária sobre uma condição que é verdadeira num prefixo e falsa no resto.",
    examples: [
      {
        title: "Maior raiz inteira por busca binária",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  long long n = 1000000;
  auto r = ranges::iota_view(1LL, 2000000LL);
  auto it = ranges::partition_point(r, [&](long long x) { return x * x <= n; });
  cout << *it - 1 << '\n';
  vector<string> v = {"a", "bb", "ccc", "dddd"};
  auto jt = partition_point(v.begin(), v.end(), [](const string& s) { return s.size() < 3; });
  cout << *jt << '\n';
}`,
      },
    ],
    explain:
      "A busca acha o primeiro elemento em que a condição vira falsa, sem criar o vetor de candidatos graças ao iota_view. O antecessor é a raiz de 10^6, e a primeira palavra com 3 ou mais letras é ccc.",
  },
  {
    id: "equal_range",
    title: "equal_range",
    signature: "auto [l, r] = equal_range(v.begin(), v.end(), x);",
    complexity: "O(log n)",
    example: c`vector<int> v = {1, 3, 3, 3, 5};
auto [l, r] = equal_range(v.begin(), v.end(), 3);
cout << (l - v.begin()) << ' ' << (r - v.begin()) << ' ' << (r - l) << '\n';`,
    pitfalls: [
      "Devolve o par {lower_bound, upper_bound}, e r - l é o número de ocorrências de x num vetor ordenado.",
      "Em set e multiset, use o membro s.equal_range(x) para manter O(log n).",
    ],
    tags: ["equal_range", "busca binária", "faixa", "contar ocorrências"],
    link: `${REF}algorithm/equal_range`,
    when: "Use num intervalo ordenado para obter de uma vez o começo e o fim das cópias de um valor.",
    examples: [
      {
        title: "Frequência de cada consulta",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v = {7, 2, 7, 9, 2, 7};
  sort(v.begin(), v.end());
  for (int x : {2, 7, 8}) {
    auto [l, r] = equal_range(v.begin(), v.end(), x);
    cout << x << ": " << r - l << " a partir de " << l - v.begin() << '\n';
  }
}`,
      },
    ],
    explain:
      "O par devolvido equivale a lower_bound e upper_bound. A diferença é a frequência: 2 cópias do 2 e 3 do 7. Para o 8, ausente, o intervalo é vazio e aponta onde ele entraria.",
  },
  {
    id: "includes",
    title: "includes",
    signature: "includes(a.begin(), a.end(), b.begin(), b.end())",
    complexity: "O(|a| + |b|)",
    example: c`vector<int> a = {1, 2, 3, 4, 5}, b = {2, 4}, c = {2, 6};
cout << includes(a.begin(), a.end(), b.begin(), b.end()) << ' ';
cout << includes(a.begin(), a.end(), c.begin(), c.end()) << '\n';`,
    pitfalls: [
      "Os dois intervalos precisam estar ordenados pelo mesmo comparador.",
      "Considera multiplicidade, então {2, 2} só está contido se a também tiver pelo menos dois 2.",
    ],
    tags: ["includes", "subconjunto", "subsequência ordenada", "ordenado"],
    link: `${REF}algorithm/includes`,
    when: "Use para testar se um conjunto ordenado, com repetições, está contido em outro.",
    examples: [
      {
        title: "As letras dão para formar a palavra?",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string estoque = "bananeira";
  sort(estoque.begin(), estoque.end());
  for (string p : {"banana", "nene", "beira"}) {
    string q = p;
    sort(q.begin(), q.end());
    cout << p << ' ' << includes(estoque.begin(), estoque.end(), q.begin(), q.end()) << '\n';
  }
}`,
      },
    ],
    explain:
      "includes respeita a multiplicidade: cada letra pedida consome uma do estoque. banana e beira cabem; nene pede dois e, mas só há um.",
  },
  {
    id: "rotate",
    title: "rotate",
    signature: "rotate(first, middle, last);  // middle vira o novo primeiro",
    complexity: "O(n) in-place",
    example: c`vector<int> v = {1, 2, 3, 4, 5};
rotate(v.begin(), v.begin() + 2, v.end());
for (int x : v) cout << x;
cout << '\n';`,
    pitfalls: [
      "Desloca à esquerda por k com rotate(v.begin(), v.begin() + k, v.end()) e à direita com v.end() - k.",
      "Também move um elemento de posição sem vetor auxiliar rodando apenas o subintervalo entre origem e destino.",
    ],
    tags: ["rotate", "rotação cíclica", "shift", "deslocar vetor"],
    link: `${REF}algorithm/rotate`,
    when: "Use para girar um vetor ou mover um bloco de posição sem memória extra.",
    examples: [
      {
        title: "Girar à direita e mover um bloco",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string s = "abcdefg";
  int k = 2;
  rotate(s.begin(), s.end() - k, s.end());
  cout << s << '\n';
  auto novo = rotate(s.begin() + 1, s.begin() + 3, s.begin() + 6);
  cout << s << ' ' << novo - s.begin() << '\n';
}`,
      },
    ],
    explain:
      "Com o meio em end - k, os k últimos vão para a frente: fgabcde. A segunda chamada troca de lugar dois blocos dentro do intervalo, e o retorno é a nova posição do antigo primeiro elemento do intervalo.",
  },
  {
    id: "merge",
    title: "merge",
    signature: "merge(a.begin(), a.end(), b.begin(), b.end(), out.begin());",
    complexity: "O(|a| + |b|)",
    example: c`vector<int> a = {1, 4, 7}, b = {2, 4, 6}, out(6);
merge(a.begin(), a.end(), b.begin(), b.end(), out.begin());
for (int x : out) cout << x << ' ';
cout << '\n';`,
    pitfalls: [
      "O destino não pode sobrepor os vetores de entrada e precisa já ter espaço (ou use back_inserter).",
      "É estável: em empates, elementos do primeiro intervalo saem antes dos do segundo.",
    ],
    tags: ["merge", "intercalar", "merge sort tree", "ordenado"],
    link: `${REF}algorithm/merge`,
    when: "Use para unir duas sequências já ordenadas numa terceira em tempo linear.",
    examples: [
      {
        title: "Juntar duas filas ordenadas por horário",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<pair<int, char>> a = {{1, 'a'}, {5, 'a'}}, b = {{1, 'b'}, {3, 'b'}, {8, 'b'}};
  vector<pair<int, char>> r;
  merge(a.begin(), a.end(), b.begin(), b.end(), back_inserter(r),
        [](const auto& x, const auto& y) { return x.first < y.first; });
  for (auto [t, origem] : r) cout << t << origem << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "O merge compara as frentes das duas sequências e copia a menor. No empate no horário 1, o elemento da primeira vem antes, porque a operação é estável.",
  },
  {
    id: "inplace_merge",
    title: "inplace_merge",
    signature: "inplace_merge(first, middle, last);",
    complexity: "O(n) com buffer extra, ou O(n log n) sem memória",
    example: c`vector<int> v = {1, 5, 8, 2, 3, 7};
inplace_merge(v.begin(), v.begin() + 3, v.end());
for (int x : v) cout << x << ' ';
cout << '\n';`,
    pitfalls: [
      "Exige que [first, middle) e [middle, last) já estejam ambos ordenados.",
      "Encurta bastante implementações de dividir e conquistar como CDQ e contagem de inversões.",
    ],
    tags: ["inplace_merge", "intercalar", "cdq", "dividir e conquistar"],
    link: `${REF}algorithm/inplace_merge`,
    when: "Use quando duas metades vizinhas do mesmo vetor já estão ordenadas, como no merge sort.",
    examples: [
      {
        title: "Contar inversões com merge sort",
        code: c`#include <bits/stdc++.h>
using namespace std;

long long inv(vector<int>& v, int l, int r) {
  if (r - l < 2) return 0;
  int m = (l + r) / 2;
  long long n = inv(v, l, m) + inv(v, m, r);
  for (int i = l; i < m; i++)
    n += lower_bound(v.begin() + m, v.begin() + r, v[i]) - (v.begin() + m);
  inplace_merge(v.begin() + l, v.begin() + m, v.begin() + r);
  return n;
}

int main() {
  vector<int> v = {5, 3, 8, 1, 2};
  cout << inv(v, 0, v.size()) << '\n';
  for (int x : v) cout << x;
  cout << '\n';
}`,
      },
    ],
    explain:
      "Cada metade volta ordenada; para cada elemento da esquerda conta-se quantos da direita são menores, e inplace_merge une as duas. O vetor tem 7 inversões e termina ordenado.",
  },
  {
    id: "set_operations",
    title: "set_union, set_intersection e set_difference",
    signature: "set_intersection(a.begin(), a.end(), b.begin(), b.end(), back_inserter(out));",
    complexity: "O(|a| + |b|)",
    example: c`vector<int> a = {1, 2, 3, 4}, b = {3, 4, 5}, u, inter, diff;
set_union(a.begin(), a.end(), b.begin(), b.end(), back_inserter(u));
set_intersection(a.begin(), a.end(), b.begin(), b.end(), back_inserter(inter));
set_difference(a.begin(), a.end(), b.begin(), b.end(), back_inserter(diff));
cout << u.size() << ' ' << inter.size() << ' ' << diff.size() << '\n';`,
    pitfalls: [
      "Os intervalos de entrada precisam estar ordenados, e o destino não pode coincidir com nenhum deles.",
      "Também existe set_symmetric_difference para os elementos que aparecem em apenas um dos intervalos.",
    ],
    tags: ["set_union", "set_intersection", "set_difference", "união", "interseção", "diferença"],
    link: `${REF}algorithm/set_intersection`,
    when: "Use para unir, intersectar ou subtrair duas sequências ordenadas.",
    examples: [
      {
        title: "Alunos em comum entre duas turmas",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  set<string> a = {"ana", "bia", "caio"}, b = {"bia", "duda", "caio"};
  auto mostra = [](const vector<string>& v) {
    for (const auto& s : v) cout << s << ' ';
    cout << '\n';
  };
  vector<string> ambos, soA, xorAB;
  set_intersection(a.begin(), a.end(), b.begin(), b.end(), back_inserter(ambos));
  set_difference(a.begin(), a.end(), b.begin(), b.end(), back_inserter(soA));
  set_symmetric_difference(a.begin(), a.end(), b.begin(), b.end(), back_inserter(xorAB));
  mostra(ambos);
  mostra(soA);
  mostra(xorAB);
}`,
      },
    ],
    explain:
      "Um set já percorre em ordem, então serve de entrada direto. A interseção é bia e caio, só na primeira está ana, e a diferença simétrica traz quem está em exatamente uma turma: ana e duda.",
  },
  {
    id: "adjacent_difference",
    title: "adjacent_difference",
    signature: "adjacent_difference(v.begin(), v.end(), d.begin());",
    complexity: "O(n)",
    example: c`vector<int> v = {3, 5, 9, 10}, d(4);
adjacent_difference(v.begin(), v.end(), d.begin());
for (int x : d) cout << x << ' ';
cout << '\n';`,
    pitfalls: [
      "d[0] recebe v[0] sem alteração, e os demais recebem v[i] - v[i - 1], sendo a inversa exata de partial_sum.",
      "Funciona in-place com d.begin() == v.begin().",
    ],
    tags: ["adjacent_difference", "diferenças", "vetor de diferenças", "numeric"],
    link: `${REF}algorithm/adjacent_difference`,
    when: "Use para obter as variações entre vizinhos ou para desfazer uma soma de prefixos.",
    examples: [
      {
        title: "Vetor de diferenças para somar em intervalos",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v = {5, 5, 5, 5, 5}, d(5);
  adjacent_difference(v.begin(), v.end(), d.begin());
  d[1] += 3;
  d[4] -= 3;
  partial_sum(d.begin(), d.end(), v.begin());
  for (int x : v) cout << x << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "O primeiro elemento é copiado e os demais viram v[i] - v[i - 1]. Somar 3 em d[1] e tirar de d[4] equivale a somar 3 nas posições 1 a 3, e partial_sum reconstrói o vetor.",
  },
  {
    id: "inclusive_exclusive_scan",
    title: "inclusive_scan e exclusive_scan",
    signature: "inclusive_scan(v.begin(), v.end(), out.begin());  exclusive_scan(..., init);",
    complexity: "O(n)",
    example: c`vector<int> v = {2, 3, 5}, inc(3), exc(3);
inclusive_scan(v.begin(), v.end(), inc.begin());
exclusive_scan(v.begin(), v.end(), exc.begin(), 0);
cout << inc[0] << ' ' << inc[1] << ' ' << inc[2] << '\n';
cout << exc[0] << ' ' << exc[1] << ' ' << exc[2] << '\n';`,
    pitfalls: [
      "Em exclusive_scan o elemento i soma tudo antes de i (com exc[0] = init), e o tipo da soma segue o de init (use 0LL para evitar overflow).",
      "Em inclusive_scan com operação binária, o valor inicial é o quinto argumento, depois do operador.",
    ],
    tags: ["inclusive_scan", "exclusive_scan", "soma de prefixos", "numeric", "c++17"],
    since: "C++17",
    link: `${REF}algorithm/exclusive_scan`,
    when: "Use para somas de prefixo com ou sem o próprio elemento, inclusive com outra operação.",
    examples: [
      {
        title: "Onde começa cada bloco num vetor único",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> tam = {3, 1, 4, 2}, inicio(4), fim(4);
  exclusive_scan(tam.begin(), tam.end(), inicio.begin(), 0);
  inclusive_scan(tam.begin(), tam.end(), fim.begin());
  for (int i = 0; i < 4; i++) cout << '[' << inicio[i] << ',' << fim[i] << ") ";
  cout << '\n';
  inclusive_scan(tam.begin(), tam.end(), fim.begin(), [](int a, int b) { return max(a, b); });
  cout << fim[1] << ' ' << fim[3] << '\n';
}`,
      },
    ],
    explain:
      "A versão exclusiva soma só os anteriores e dá o início de cada bloco; a inclusiva soma até o atual e dá o fim. Com max como operação, o resultado é o máximo de cada prefixo.",
  },
  {
    id: "is_sorted",
    title: "is_sorted e is_sorted_until",
    signature: "is_sorted(v.begin(), v.end());  is_sorted_until(v.begin(), v.end());",
    complexity: "O(n)",
    example: c`vector<int> v = {1, 3, 3, 2, 5};
auto it = is_sorted_until(v.begin(), v.end());
cout << is_sorted(v.begin(), v.end()) << ' ' << (it - v.begin()) << '\n';`,
    pitfalls: [
      "Empates contam como ordenados; para estritamente crescente passe less_equal<>() ou compare com adjacent_find.",
      "is_sorted_until devolve o primeiro iterador que quebra a ordem crescente (ou end() se tudo estiver ordenado).",
    ],
    tags: ["is_sorted", "is_sorted_until", "ordenado", "verificar ordem", "c++11"],
    since: "C++11",
    link: `${REF}algorithm/is_sorted`,
    when: "Use para checar uma pré-condição ou achar onde a ordem quebra.",
    examples: [
      {
        title: "Quantos blocos crescentes há",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v = {1, 4, 6, 2, 3, 9, 5};
  int blocos = 0;
  for (auto it = v.begin(); it != v.end(); blocos++) {
    auto fim = is_sorted_until(it, v.end());
    cout << fim - it << ' ';
    it = fim;
  }
  cout << "| " << blocos << ' ' << is_sorted(v.begin(), v.begin() + 3) << '\n';
}`,
      },
    ],
    explain:
      "is_sorted_until devolve o primeiro elemento que é menor que o anterior. Repetindo a partir dele, o vetor se parte em blocos de tamanho 3, 3 e 1, e o primeiro trecho está ordenado.",
  },
  {
    id: "minmax_element",
    title: "minmax_element",
    signature: "auto [mn, mx] = minmax_element(v.begin(), v.end());",
    complexity: "O(n), no máximo 3n/2 comparações",
    example: c`vector<int> v = {4, 1, 9, 1, 9};
auto [mn, mx] = minmax_element(v.begin(), v.end());
cout << *mn << '@' << (mn - v.begin()) << ' ' << *mx << '@' << (mx - v.begin()) << '\n';`,
    pitfalls: [
      "Em empates, devolve o primeiro mínimo e o último máximo, diferente de max_element que devolve o primeiro máximo.",
      "Se o intervalo estiver vazio, ambos os iteradores valem end().",
    ],
    tags: ["minmax_element", "mínimo e máximo", "extremos", "c++11"],
    since: "C++11",
    link: `${REF}algorithm/minmax_element`,
    when: "Use quando precisa do mínimo e do máximo numa única passada.",
    examples: [
      {
        title: "Normalizar valores para o intervalo 0 a 100",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v = {50, 200, 125, 80};
  auto [mn, mx] = minmax_element(v.begin(), v.end());
  int lo = *mn, hi = *mx;
  for (int x : v) cout << (x - lo) * 100 / (hi - lo) << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "A função devolve dois iteradores. Os valores são copiados para lo e hi antes do uso, e cada número é levado proporcionalmente: o menor vira 0 e o maior 100.",
  },
  {
    id: "prev_permutation",
    title: "prev_permutation",
    signature: "do { ... } while (prev_permutation(v.begin(), v.end()));",
    complexity: "O(n) por chamada, n! no total",
    example: c`string s = "cab";
sort(s.rbegin(), s.rend());
do cout << s << ' ';
while (prev_permutation(s.begin(), s.end()));
cout << '\n';`,
    pitfalls: [
      "Para percorrer todas as permutações, comece com o vetor em ordem decrescente (sort com rbegin/rend).",
      "Quando já está na menor permutação lexicográfica, devolve false e reverte o vetor para a maior.",
    ],
    tags: ["prev_permutation", "permutação", "anterior", "decrescente"],
    link: `${REF}algorithm/prev_permutation`,
    when: "Use para percorrer as permutações em ordem decrescente, por exemplo para escolher k itens com uma máscara.",
    examples: [
      {
        title: "Todas as escolhas de 2 entre 4",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string itens = "ABCD", usa = "1100";
  do {
    for (int i = 0; i < 4; i++)
      if (usa[i] == '1') cout << itens[i];
    cout << ' ';
  } while (prev_permutation(usa.begin(), usa.end()));
  cout << '\n';
}`,
      },
    ],
    explain:
      "A máscara começa na maior ordem (1100), e cada permutação anterior é outra escolha de duas posições. Saem as 6 combinações em ordem alfabética, de AB a CD.",
  },
  {
    id: "stable_partition",
    title: "stable_partition",
    signature: "auto mid = stable_partition(v.begin(), v.end(), pred);",
    complexity: "O(n) com memória extra, ou O(n log n) sem memória",
    example: c`vector<int> v = {3, 2, 5, 4, 1, 6};
auto mid = stable_partition(v.begin(), v.end(), [](int x) { return x % 2 == 0; });
for (int x : v) cout << x;
cout << ' ' << (mid - v.begin()) << '\n';`,
    pitfalls: [
      "Coloca quem satisfaz pred na frente mantendo a ordem relativa dentro dos dois grupos, e devolve o início do segundo grupo.",
      "Se a ordem relativa não importar, partition é mais rápida e sempre O(n) sem alocar.",
    ],
    tags: ["stable_partition", "partition", "separar", "filtrar", "estável"],
    link: `${REF}algorithm/stable_partition`,
    when: "Use para levar à frente os elementos que satisfazem uma condição sem embaralhar a ordem interna.",
    examples: [
      {
        title: "Trazer os urgentes para o começo da fila",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<string> fila = {"log", "!disco", "email", "!rede", "backup"};
  auto meio = stable_partition(fila.begin(), fila.end(),
                               [](const string& s) { return s[0] == '!'; });
  for (auto it = fila.begin(); it != meio; ++it) cout << *it << ' ';
  cout << "| ";
  for (auto it = meio; it != fila.end(); ++it) cout << *it << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "O iterador devolvido separa os dois grupos. Dentro de cada lado, a ordem original é mantida: disco antes de rede, e log, email e backup na sequência.",
  },
  {
    id: "all_any_none_of",
    title: "all_of, any_of e none_of",
    signature: "all_of(v.begin(), v.end(), pred);  any_of(...);  none_of(...);",
    complexity: "O(n) com curto-circuito",
    example: c`vector<int> v = {2, 4, 6};
auto even = [](int x) { return x % 2 == 0; };
cout << all_of(v.begin(), v.end(), even) << ' ';
cout << any_of(v.begin(), v.end(), [](int x) { return x > 5; }) << ' ';
cout << none_of(v.begin(), v.end(), [](int x) { return x < 0; }) << '\n';`,
    pitfalls: [
      "Em intervalo vazio, all_of e none_of devolvem true, enquanto any_of devolve false.",
      "Param assim que o resultado fica decidido, sem avaliar o restante do vetor.",
    ],
    tags: ["all_of", "any_of", "none_of", "todos", "algum", "nenhum", "c++11"],
    since: "C++11",
    link: `${REF}algorithm/all_any_none_of`,
    when: "Use para escrever uma verificação sobre o intervalo sem um laço com flag.",
    examples: [
      {
        title: "Validar uma senha",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  for (string s : {"abc123", "abcdef", "ab c1"}) {
    bool temDigito = any_of(s.begin(), s.end(), [](char c) { return isdigit(c); });
    bool semEspaco = none_of(s.begin(), s.end(), [](char c) { return c == ' '; });
    bool minusculas = all_of(s.begin(), s.end(), [](char c) { return !isupper(c); });
    cout << s << ": " << temDigito << semEspaco << minusculas << '\n';
  }
  vector<int> vazio;
  cout << all_of(vazio.begin(), vazio.end(), [](int) { return false; }) << '\n';
}`,
      },
    ],
    explain:
      "Cada função para assim que a resposta está decidida. A primeira senha passa nos três testes, a segunda não tem dígito e a terceira tem espaço. Num intervalo vazio, all_of é verdadeiro.",
  },
  {
    id: "transform",
    title: "transform",
    signature: "transform(a.begin(), a.end(), out.begin(), f);  // ou versão binária",
    complexity: "O(n)",
    example: c`vector<int> a = {1, 2, 3}, b = {10, 20, 30}, c(3);
transform(a.begin(), a.end(), b.begin(), c.begin(), plus<>());
for (int x : c) cout << x << ' ';
cout << '\n';`,
    pitfalls: [
      "O vetor de saída já precisa ter tamanho suficiente (ou use back_inserter), mas pode coincidir com o de entrada para alterar in-place.",
      "Não garante ordem da esquerda para a direita, então não use funções com efeito colateral dependente da ordem.",
    ],
    tags: ["transform", "map", "aplicar função", "elemento a elemento"],
    link: `${REF}algorithm/transform`,
    when: "Use para aplicar uma função a cada elemento, no próprio contêiner ou em outro.",
    examples: [
      {
        title: "Maiúsculas e soma ponderada",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string s = "icpc 2026";
  transform(s.begin(), s.end(), s.begin(), [](unsigned char c) { return toupper(c); });
  cout << s << '\n';
  vector<int> nota = {8, 6, 9}, peso = {2, 3, 5}, prod;
  transform(nota.begin(), nota.end(), peso.begin(), back_inserter(prod), multiplies<>());
  cout << accumulate(prod.begin(), prod.end(), 0) << '\n';
}`,
      },
    ],
    explain:
      "Na forma unária, a saída pode ser a própria entrada, e só as letras mudam. Na binária, os elementos são combinados aos pares (16, 18, 45) e somam 79.",
  },
  {
    id: "ranges_projection",
    title: "ranges:: com projeção",
    signature: "ranges::sort(v, {}, &P::x);  ranges::lower_bound(v, key, {}, &P::x);",
    complexity: "mesma do algoritmo base (O(n log n) para sort, O(log n) para lower_bound)",
    example: c`struct P { int x, y; };
vector<P> v = {{3, 1}, {1, 9}, {2, 5}};
ranges::sort(v, {}, &P::x);
auto it = ranges::lower_bound(v, 2, {}, &P::x);
cout << v[0].x << v[1].x << v[2].x << ' ' << it->y << '\n';`,
    pitfalls: [
      "O {} no comparador mantém ranges::less, e o ponteiro para membro &P::x (ou uma lambda) escolhe a chave sem escrever comparador manual.",
      "Funciona em praticamente todo algoritmo de std::ranges (sort, min_element, lower_bound, unique).",
    ],
    tags: ["ranges", "projeção", "projection", "sort", "lower_bound", "c++20"],
    since: "C++20",
    link: `${REF}algorithm/ranges/sort`,
    when: "Use quando a ordenação ou a busca é por um campo do elemento.",
    examples: [
      {
        title: "Ordenar produtos e achar pelo preço",
        code: c`#include <bits/stdc++.h>
using namespace std;

struct P {
  string nome;
  int preco;
};

int main() {
  vector<P> v = {{"mouse", 80}, {"cabo", 20}, {"monitor", 900}};
  ranges::sort(v, {}, &P::preco);
  for (const P& p : v) cout << p.nome << ' ';
  cout << '\n';
  auto it = ranges::lower_bound(v, 50, {}, &P::preco);
  cout << it->nome << ' ' << ranges::max(v, {}, &P::nome).nome << '\n';
}`,
      },
    ],
    explain:
      "A projeção diz qual campo comparar, e o {} no lugar do comparador usa a ordem crescente. O primeiro preço a partir de 50 é o do mouse, e o maior nome em ordem alfabética é mouse.",
  },
];
