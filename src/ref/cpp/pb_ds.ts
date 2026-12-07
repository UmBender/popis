import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;
const REF = "https://en.cppreference.com/w/cpp/";

/** Editorial metadata for the C++ pb_ds topic. */
export const PB_DS_META: SectionMeta = {
  summary:
    "Estruturas baseadas em política da libstdc++: árvore de estatísticas de ordem, trie e tabelas hash.",
  intro:
    "As estruturas __gnu_pbds não são C++ padrão: são uma extensão exclusiva do GCC/libstdc++ (não compilam com Clang/libc++ nem MSVC). Estão disponíveis no ambiente GCC da ICPC World Finals (WF) e dos principais juízes, oferecendo ordered_set (k-ésimo e contagem de menores em O(log n)), trie com prefixos e gp_hash_table mais rápida que unordered_map.",
  comparison: {
    caption: "Estruturas do pb_ds vs. equivalentes da STL",
    head: ["Estrutura pb_ds", "Operação extra", "Equivalente STL", "Observação"],
    rows: [
      [
        "tree<..., tree_order_statistics_node_update>",
        "find_by_order(k), order_of_key(x)",
        "std::set / std::map (sem k-ésimo)",
        "Para multiset use pair<T, int>, nunca less_equal",
      ],
      [
        "gp_hash_table<K, V, H>",
        "Endereçamento aberto rápido",
        "std::unordered_map",
        "Não tem count(); use hash splitmix64",
      ],
      [
        "cc_hash_table<K, V, H>",
        "Encadeamento separado",
        "std::unordered_map",
        "Útil se houver muitas remoções",
      ],
      [
        "trie<..., pat_trie_tag, ...>",
        "prefix_range(s)",
        "Trie manual / std::set",
        "Alto consumo de memória em strings longas",
      ],
    ],
  },
};

/** Section 9: GNU policy-based data structures (pb_ds). */
export const PB_DS: readonly EntryDraft[] = [
  {
    id: "ordered_set",
    title: "ordered_set (pb_ds)",
    signature: "tree<T, null_type, less<T>, rb_tree_tag, tree_order_statistics_node_update>",
    complexity: [
      ["insert / erase / find", "O(log n)"],
      ["find_by_order(k)", "O(log n)"],
      ["order_of_key(x)", "O(log n)"],
    ],
    example: c`#include <ext/pb_ds/assoc_container.hpp>
using namespace __gnu_pbds;
tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> s;
for (int x : {5, 1, 9}) s.insert(x);
cout << *s.find_by_order(1) << ' ' << s.order_of_key(9) << '\n';`,
    pitfalls: [
      "Com less<T> ele não guarda repetidos, então para um multiconjunto use pares (valor, índice).",
      "Só existe no GCC, que é o compilador da maratona.",
    ],
    tags: ["ordered set", "pb_ds", "k-ésimo", "order statistics"],
    link: `${REF}container/set`,
    when: "Use quando precisa do k-ésimo menor ou de quantos são menores que x num conjunto que muda.",
    examples: [
      {
        title: "Contar quantos anteriores são menores",
        code: c`#include <bits/stdc++.h>
#include <ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
using oset = tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update>;

int main() {
  oset s;
  for (int x : {50, 20, 80, 30, 60}) {
    cout << s.order_of_key(x) << ' ';
    s.insert(x);
  }
  cout << '\n';
  cout << *s.find_by_order(0) << ' ' << *s.find_by_order(s.size() / 2) << '\n';
  cout << (s.find_by_order(99) == s.end()) << '\n';
}`,
      },
    ],
    explain:
      "order_of_key diz quantos elementos são estritamente menores, mesmo que x ainda não esteja no conjunto. find_by_order conta a partir de 0: o menor é 20, a mediana 50, e um índice fora devolve end().",
    visuals: [
      {
        kind: "diagram",
        title: "Árvore rubro-negra com tamanho de subárvore (ordered_set)",
        caption:
          "Cada nó guarda quantos elementos há em sua subárvore, permitindo find_by_order(k) e order_of_key(x) em O(log n).",
        diagram: {
          type: "tree",
          nodes: [
            { id: "n50", label: "50", note: "sz=5", tone: "accent" },
            { id: "n20", label: "20", parent: "n50", side: "left", note: "sz=2", tone: "correct" },
            { id: "n80", label: "80", parent: "n50", side: "right", note: "sz=2" },
            { id: "n30", label: "30", parent: "n20", side: "right", note: "sz=1" },
            { id: "n60", label: "60", parent: "n80", side: "left", note: "sz=1" },
          ],
        },
      },
    ],
  },
  {
    id: "ordered_map",
    title: "ordered_map (tree do pb_ds)",
    signature: "tree<K, V, less<K>, rb_tree_tag, tree_order_statistics_node_update>",
    complexity: [
      ["m[k] / insert / erase / find", "O(log n)"],
      ["find_by_order(k)", "O(log n)"],
      ["order_of_key(k)", "O(log n)"],
    ],
    example: c`#include <ext/pb_ds/assoc_container.hpp>
using namespace __gnu_pbds;
tree<int, int, less<int>, rb_tree_tag, tree_order_statistics_node_update> m;
m[10] = 1; m[30] = 3; m[20] = 2;
auto it = m.find_by_order(1);
cout << it->first << ':' << it->second << ' ' << m.order_of_key(25) << '\n';`,
    pitfalls: [
      "Trocar null_type pelo tipo do valor transforma a tree num mapa com m[k], find_by_order e order_of_key.",
      "find_by_order(k) devolve end() quando k >= size(), então verifique antes de desreferenciar.",
    ],
    tags: ["ordered map", "pb_ds", "tree", "mapa ordenado", "k-ésimo"],
    link: `${REF}container/map`,
    when: "Use quando precisa de um map que também responda posições na ordem das chaves.",
    examples: [
      {
        title: "Ranking que muda",
        code: c`#include <bits/stdc++.h>
#include <ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
using Rank = tree<int, string, greater<int>, rb_tree_tag, tree_order_statistics_node_update>;

int main() {
  Rank r;
  r[900] = "ana";
  r[750] = "bia";
  r[820] = "caio";
  cout << r.order_of_key(750) + 1 << ' ' << r.find_by_order(0)->second << '\n';
  r.erase(900);
  r[950] = "bia2";
  for (const auto& [pontos, nome] : r) cout << nome << ':' << pontos << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "Com greater<int> a posição 0 é a maior pontuação, então order_of_key mais 1 é a colocação: 750 está em 3º. Depois das mudanças, o percurso segue em ordem decrescente.",
  },
  {
    id: "ordered_multiset",
    title: "ordered_multiset (par com índice)",
    signature:
      "tree<pair<T, int>, null_type, less<pair<T, int>>, rb_tree_tag, tree_order_statistics_node_update>",
    complexity: [
      ["insert / erase / lower_bound", "O(log n)"],
      ["find_by_order(k) / order_of_key({x, 0})", "O(log n)"],
    ],
    example: c`#include <ext/pb_ds/assoc_container.hpp>
using namespace __gnu_pbds;
using oms = tree<pair<int, int>, null_type, less<pair<int, int>>, rb_tree_tag, tree_order_statistics_node_update>;
oms s; int id = 0; for (int x : {5, 2, 5, 8}) s.insert({x, id++});
s.erase(s.lower_bound({5, 0}));
cout << s.find_by_order(1)->first << ' ' << s.order_of_key({5, 0}) << '\n';`,
    pitfalls: [
      "Usar less_equal<T> quebra find e erase e inverte lower_bound com upper_bound, então use pares (valor, id).",
      "Antes de apagar com s.erase(it), confira se it != s.end() e it->first == x.",
    ],
    tags: ["ordered multiset", "multiconjunto ordenado", "pb_ds", "less_equal", "repetidos"],
    link: `${REF}container/multiset`,
    when: "Use quando o conjunto ordenado por posição precisa aceitar valores repetidos.",
    examples: [
      {
        title: "Mediana de uma janela deslizante",
        code: c`#include <bits/stdc++.h>
#include <ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
using P = pair<int, int>;
using oms = tree<P, null_type, less<P>, rb_tree_tag, tree_order_statistics_node_update>;

int main() {
  vector<int> v = {5, 5, 1, 9, 5, 2, 2};
  int k = 3;
  oms s;
  for (int i = 0; i < (int)v.size(); i++) {
    s.insert({v[i], i});
    if (i >= k) s.erase({v[i - k], i - k});
    if (i >= k - 1) cout << s.find_by_order(k / 2)->first << ' ';
  }
  cout << '\n';
}`,
      },
    ],
    explain:
      "O índice no segundo campo torna cada elemento único, o que permite apagar exatamente o que saiu da janela. A mediana de cada trio é o elemento de posição 1: 5 5 5 5 2.",
    visuals: [
      {
        kind: "steps",
        title: "Janela deslizante de tamanho k = 3 com pares (valor, id)",
        caption:
          "O par {v[i], i} distingue valores iguais (ex.: dois 5) e permite erase exato ao sair da janela.",
        columns: ["i", "Insere", "Remove", "Conjunto ordenado", "Mediana (pos 1)"],
        rows: [
          { cells: ["0", "{5, 0}", "—", "{5,0}", "—"] },
          { cells: ["1", "{5, 1}", "—", "{5,0}, {5,1}", "—"] },
          {
            cells: [
              "2",
              "{1, 2}",
              "—",
              "{1,2}, {5,0}, {5,1}",
              { text: "5", code: true, tone: "correct" },
            ],
          },
          {
            cells: [
              "3",
              "{9, 3}",
              "{5, 0}",
              "{1,2}, {5,1}, {9,3}",
              { text: "5", code: true, tone: "correct" },
            ],
          },
          {
            cells: [
              "4",
              "{5, 4}",
              "{5, 1}",
              "{1,2}, {5,4}, {9,3}",
              { text: "5", code: true, tone: "correct" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "pbds_split_join",
    title: "tree::split e join (pb_ds)",
    signature: "a.split(chave, b);  a.join(b);",
    complexity: "O(log n) para split e join",
    example: c`#include <ext/pb_ds/assoc_container.hpp>
using namespace __gnu_pbds;
using oset = tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update>;
oset a, b; for (int x : {1, 3, 5, 7}) a.insert(x);
a.split(3, b); cout << a.size() << ' ' << b.size() << ' ';
a.join(b); cout << a.size() << ' ' << b.size() << '\n';`,
    pitfalls: [
      "a.split(k, b) apaga o conteúdo anterior de b e move para b todas as chaves estritamente maiores que k.",
      "a.join(b) exige que todas as chaves de uma árvore sejam menores que todas as da outra e esvazia b.",
    ],
    tags: ["split", "join", "pb_ds", "tree", "fundir árvores"],
    link: `${REF}container/set/merge`,
    when: "Use para cortar um conjunto ordenado por uma chave e depois juntar as partes.",
    examples: [
      {
        title: "Separar os menores e devolver",
        code: c`#include <bits/stdc++.h>
#include <ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
using oset = tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update>;

int main() {
  oset s, altos;
  for (int x = 1; x <= 8; x++) s.insert(x * 10);
  s.split(45, altos);
  for (int x : s) cout << x << ' ';
  cout << "| ";
  for (int x : altos) cout << x << ' ';
  cout << '\n';
  s.join(altos);
  cout << s.size() << ' ' << altos.size() << ' ' << *s.find_by_order(6) << '\n';
}`,
      },
    ],
    explain:
      "split deixa em s as chaves até 45 e leva as maiores para a outra árvore. O join só vale quando os intervalos de chaves não se cruzam; depois dele s volta a ter 8 elementos e a outra fica vazia.",
    visuals: [
      {
        kind: "steps",
        title: "Corte e junção de árvores com split(45, altos) e join(altos)",
        columns: ["Operação", "Árvore s", "Árvore altos", "Observação"],
        rows: [
          { cells: ["Inicial", "{10, 20, 30, 40, 50, 60, 70, 80}", "∅", "8 elementos em s"] },
          {
            cells: [
              "s.split(45, altos)",
              "{10, 20, 30, 40}",
              "{50, 60, 70, 80}",
              "Chaves > 45 vão para altos (O(log n))",
            ],
          },
          {
            cells: [
              "s.join(altos)",
              "{10, 20, 30, 40, 50, 60, 70, 80}",
              "∅",
              "Exige max(s) < min(altos)",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "pbds_trie",
    title: "trie com prefix_range (pb_ds)",
    signature:
      "trie<string, null_type, trie_string_access_traits<>, pat_trie_tag, trie_prefix_search_node_update>",
    complexity: [
      ["insert / erase / find", "O(|s|)"],
      ["prefix_range(p)", "O(|p|) para os iteradores"],
    ],
    example: c`#include <ext/pb_ds/assoc_container.hpp>
#include <ext/pb_ds/trie_policy.hpp>
using namespace __gnu_pbds;
trie<string, null_type, trie_string_access_traits<>, pat_trie_tag, trie_prefix_search_node_update> tr;
for (string w : {"ab", "abc", "abd", "b"}) tr.insert(w);
auto [l, r] = tr.prefix_range("ab"); cout << distance(l, r) << ' ' << *l << '\n';`,
    pitfalls: [
      "Inclua também <ext/pb_ds/trie_policy.hpp>, senão trie_prefix_search_node_update não existe.",
      "distance(l, r) percorre todos os resultados do prefixo, então custa O(saída) e não O(1).",
    ],
    tags: ["trie", "prefix_range", "prefixo", "pb_ds", "patricia"],
    link: `${REF}container/set`,
    when: "Use para listar ou contar as palavras que começam com um prefixo.",
    examples: [
      {
        title: "Autocompletar",
        code: c`#include <bits/stdc++.h>
#include <ext/pb_ds/assoc_container.hpp>
#include <ext/pb_ds/trie_policy.hpp>
using namespace std;
using namespace __gnu_pbds;
using Trie = trie<string, null_type, trie_string_access_traits<>, pat_trie_tag,
                  trie_prefix_search_node_update>;

int main() {
  Trie t;
  for (string w : {"mar", "maratona", "marco", "mel", "sol"}) t.insert(w);
  for (string p : {"mar", "me", "x"}) {
    auto [ini, fim] = t.prefix_range(p);
    cout << p << ':';
    for (auto it = ini; it != fim; ++it) cout << ' ' << *it;
    cout << '\n';
  }
}`,
      },
    ],
    explain:
      "prefix_range devolve o par de iteradores com todas as chaves que começam com o prefixo, em ordem. mar tem três palavras, me uma, e para x o intervalo é vazio.",
  },
  {
    id: "pbds_priority_queue",
    title: "priority_queue com join e modify (pb_ds)",
    signature: "__gnu_pbds::priority_queue<T, less<T>, pairing_heap_tag> pq;",
    complexity: [
      ["push / top / join", "O(1)"],
      ["pop / modify / erase", "O(log n) amortizado"],
    ],
    example: c`#include <ext/pb_ds/priority_queue.hpp>
__gnu_pbds::priority_queue<int> a, b;
auto it = a.push(3);
a.modify(it, 10);
b.push(7); a.join(b);
cout << a.top() << ' ' << a.size() << ' ' << b.size() << '\n';`,
    pitfalls: [
      "Qualifique como __gnu_pbds::priority_queue porque priority_queue colide com o std::priority_queue.",
      "O point_iterator devolvido por push permanece válido após join e permite decrease-key com modify.",
    ],
    tags: [
      "pb_ds",
      "priority_queue",
      "pairing heap",
      "modify",
      "join",
      "point_iterator",
      "decrease key",
    ],
    link: `${REF}container/priority_queue`,
    when: "Use quando precisa alterar a prioridade de um item já inserido ou juntar duas filas.",
    examples: [
      {
        title: "Dijkstra que atualiza em vez de reinserir",
        code: c`#include <bits/stdc++.h>
#include <ext/pb_ds/priority_queue.hpp>
using namespace std;
using P = pair<int, int>;
using Heap = __gnu_pbds::priority_queue<P, greater<P>, __gnu_pbds::pairing_heap_tag>;

int main() {
  vector<vector<P>> adj = {{{1, 9}, {2, 2}}, {{3, 1}}, {{1, 3}}, {}};
  vector<int> d(4, 1000);
  Heap q;
  vector<Heap::point_iterator> onde(4);
  d[0] = 0;
  for (int v = 0; v < 4; v++) onde[v] = q.push({d[v], v});
  while (!q.empty()) {
    int u = q.top().second;
    q.pop();
    for (auto [v, w] : adj[u])
      if (d[u] + w < d[v]) q.modify(onde[v], {d[v] = d[u] + w, v});
  }
  for (int x : d) cout << x << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "Cada vértice tem um único item na fila, e modify muda a distância dele pelo iterador guardado. O vértice 1 é primeiro alcançado com 9 e depois melhorado para 5, pelo caminho que passa pelo 2.",
  },
  {
    id: "cc_hash_table",
    title: "cc_hash_table (pb_ds)",
    signature: "cc_hash_table<K, V, Hash> m;",
    complexity: [
      ["m[k] / find / erase", "O(1) médio"],
      ["pior caso sem hash próprio", "O(n)"],
    ],
    example: c`#include <ext/pb_ds/assoc_container.hpp>
using namespace __gnu_pbds;
cc_hash_table<int, int> m;
m[10] = 42;
m[20] = 99;
cout << m[10] << ' ' << (m.find(30) == m.end()) << '\n';`,
    pitfalls: [
      "Usa encadeamento separado (chaining), então costuma perder do gp_hash_table em consultas mas aguenta melhor remoções frequentes.",
      "Não tem count(), então verifique existência com m.find(k) != m.end().",
    ],
    tags: ["cc_hash_table", "hash", "tabela hash", "pb_ds", "chaining"],
    link: `${REF}container/unordered_map`,
    when: "Use como uma tabela hash com encadeamento, geralmente mais rápida que a unordered_map.",
    examples: [
      {
        title: "Contagem de frequências",
        code: c`#include <bits/stdc++.h>
#include <ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;

int main() {
  cc_hash_table<int, int> freq;
  for (int x : {7, 3, 7, 7, 3, 1}) freq[x]++;
  int melhor = 0, valor = 0;
  for (auto [k, n] : freq)
    if (n > melhor) melhor = n, valor = k;
  cout << valor << ' ' << melhor << ' ' << freq.size() << '\n';
  freq.erase(7);
  cout << (freq.find(7) == freq.end()) << '\n';
}`,
      },
    ],
    explain:
      "A interface é a de um mapa: o operador [] cria a chave com 0. A ordem do percurso não é definida, por isso o laço procura o máximo: o 7 aparece 3 vezes entre 3 chaves distintas.",
  },
  {
    id: "gp_hash_table",
    title: "gp_hash_table (pb_ds)",
    signature: "gp_hash_table<K, V> m;",
    complexity: [
      ["m[k] / find / erase", "O(1) médio (probing, em geral mais rápido que unordered_map)"],
      ["pior caso sem hash próprio", "O(n)"],
    ],
    example: c`#include <ext/pb_ds/assoc_container.hpp>
using namespace __gnu_pbds;
gp_hash_table<int, int> m;
m[3] = 7;
cout << m[3] << ' ' << (m.find(4) == m.end()) << '\n';`,
    pitfalls: [
      "Também sofre com testes contra o hash padrão, então passe um hash próprio como o splitmix64.",
      "Não tem count(), então teste existência com m.find(k) != m.end().",
    ],
    tags: ["hash", "tabela hash", "pb_ds", "dicionário", "gp_hash_table"],
    link: `${REF}container/unordered_map`,
    when: "Use como tabela hash de endereçamento aberto quando há muitas inserções e buscas de chaves simples.",
    examples: [
      {
        title: "Soma de subarrays igual a k",
        code: c`#include <bits/stdc++.h>
#include <ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;

int main() {
  vector<int> v = {3, 4, -7, 1, 3, 3, 1, -4};
  int k = 7, s = 0;
  long long total = 0;
  gp_hash_table<int, int> visto;
  visto[0] = 1;
  for (int x : v) {
    s += x;
    auto it = visto.find(s - k);
    if (it != visto.end()) total += it->second;
    visto[s]++;
  }
  cout << total << '\n';
}`,
      },
    ],
    explain:
      "Um trecho soma k quando um prefixo anterior vale a soma atual menos k, e a tabela guarda quantas vezes cada prefixo apareceu. Para este vetor há 4 trechos com soma 7.",
    visuals: [
      {
        kind: "diagram",
        title: "Endereçamento aberto (probing linear) em gp_hash_table",
        caption:
          "Sem listas encadeadas: colisões avançam para o próximo slot livre na memória contígua, favorecendo cache.",
        diagram: {
          type: "memory",
          cells: [
            { label: "0", value: "s=0:1", state: "used" },
            { label: "1", value: "s=7:1", state: "used" },
            { label: "2", value: "—", state: "free" },
            { label: "3", value: "s=3:2", state: "active" },
            { label: "4", value: "s=1:1", state: "warning" },
            { label: "5", value: "—", state: "free" },
          ],
          markers: [{ index: 4, label: "probe", tone: "warning", position: "top" }],
        },
      },
    ],
  },
  {
    id: "gp_hash_table_hash",
    title: "gp_hash_table com splitmix64",
    signature: "gp_hash_table<long long, int, SplitMix64> m;",
    complexity: "O(1) esperado mesmo contra testes adversariais",
    example: c`#include <ext/pb_ds/assoc_container.hpp>
struct H { size_t operator()(uint64_t x) const {
  x += 0x9e3779b97f4a7c15; x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9;
  x = (x ^ (x >> 27)) * 0x94d049bb133111eb; return x ^ (x >> 31); } };
__gnu_pbds::gp_hash_table<long long, int, H> m;
m[1000000007LL] = 9; cout << m[1000000007LL] << '\n';`,
    pitfalls: [
      "Em provas hackeáveis, some uma constante vinda de chrono::steady_clock antes do splitmix64 para impedir colisões planejadas.",
      "Como o gp_hash_table usa tabela de tamanho potência de 2, um hash fraco como identidade colide ainda mais fácil que no unordered_map.",
    ],
    tags: ["gp_hash_table", "splitmix64", "anti-hash", "hash próprio", "pb_ds"],
    link: `${REF}container/unordered_map`,
    when: "Use quando as chaves vêm da entrada e um teste pode ser montado para colidir o hash padrão.",
    examples: [
      {
        title: "Chaves múltiplas de uma potência de 2",
        code: c`#include <bits/stdc++.h>
#include <ext/pb_ds/assoc_container.hpp>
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
  __gnu_pbds::gp_hash_table<long long, int, H> m;
  for (long long i = 0; i < 100000; i++) m[i << 20]++;
  cout << m.size() << ' ' << m[5LL << 20] << ' ' << (m.find(1) == m.end()) << '\n';
}`,
      },
    ],
    explain:
      "O hash padrão devolve a própria chave, e múltiplos de 2^20 cairiam quase todos no mesmo lugar. O splitmix64 espalha os bits, e as 100000 inserções terminam rápido.",
    visuals: [
      {
        kind: "annotated",
        title: "Por que splitmix64 com semente aleatória impede colisões",
        lang: "cpp",
        rows: [
          {
            code: "static const uint64_t s = chrono::steady_clock::now().time_since_epoch().count();",
            note: "Semente por execução impede que um caso de teste conheça os baldes antecipadamente.",
          },
          {
            code: "x += s + 0x9e3779b97f4a7c15;",
            note: "Soma constante áurea de 64 bits para quebrar padrões como múltiplos de 2^20.",
          },
          {
            code: "x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9;",
            note: "Mistura bits altos nos baixos (avalanche), essencial porque gp_hash_table usa máscara de potência de 2.",
          },
        ],
      },
    ],
  },
];
