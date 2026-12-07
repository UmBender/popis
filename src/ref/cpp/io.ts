import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;
const REF = "https://en.cppreference.com/w/cpp/";

/** Editorial metadata for Section 1 (`io`). */
export const IO_META: SectionMeta = {
  summary: "Template de prova, I/O rápido com cin/cout, getline após >> e formatação numérica.",
  intro:
    "Em problemas de maratona, leitura e escrita mal configuradas causam TLE antes mesmo de o algoritmo rodar. Desligar a sincronização com stdio e evitar endl resolve quase todos os casos; para texto com espaços ou precisão decimal fixa, getline e fixed/setprecision evitam armadilhas clássicas de buffer.",
  comparison: {
    caption: "Quando usar cada forma de entrada e saída em C++",
    head: ["Mecanismo", "Velocidade", "Melhor uso", "Cuidado"],
    rows: [
      [
        "cin / cout (com fast I/O)",
        "Alta",
        "Leitura e escrita genérica",
        "Não misturar com scanf/printf",
      ],
      [
        "scanf / printf",
        "Alta",
        "Formatação C ou leitura rígida",
        "Especificador errado (%d vs %lld) é UB",
      ],
      [
        "getline(cin, s)",
        "Média",
        "Linhas inteiras com espaços",
        "Descartar o '\\n' deixado por >>",
      ],
      ["std::print (C++23)", "Alta", "Saída formatada tipada", "Exige compilador/juiz com C++23"],
    ],
  },
};

/** Section 1: the contest template and input/output. */
export const IO: readonly EntryDraft[] = [
  {
    id: "bits_stdcpp",
    title: "#include <bits/stdc++.h>",
    signature: "#include <bits/stdc++.h>\nusing namespace std;",
    example: c`#include <bits/stdc++.h>
vector<int> v = {1, 2, 3};
cout << accumulate(v.begin(), v.end(), 0) << '\n';`,
    pitfalls: [
      "Só existe no GCC, então no Clang do macOS ou no MSVC o include falha.",
      "Compila mais devagar porque inclui a biblioteca toda, mas isso não conta no tempo do juiz.",
    ],
    tags: ["template", "include", "cabeçalho", "stdc++"],
    link: `${REF}header`,
    when: "Use no topo de todo código de prova, para não perder tempo lembrando qual cabeçalho traz cada função.",
    examples: [
      {
        title: "Um include para vetor, algoritmo, mapa e string",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<string> v = {"banana", "abacate", "banana"};
  sort(v.begin(), v.end());
  map<string, int> freq;
  for (const string& s : v) freq[s]++;
  for (const auto& [nome, n] : freq) cout << nome << ' ' << n << '\n';
  cout << __gcd(12, 18) << '\n';
}`,
      },
    ],
    explain:
      "O cabeçalho inclui a biblioteca padrão inteira do GCC, então vector, sort, map, string e __gcd funcionam sem mais nenhum include. O mapa imprime as chaves em ordem: abacate 1, banana 2 e depois o mdc 6.",
  },
  {
    id: "sync_with_stdio",
    title: "ios::sync_with_stdio(false)",
    signature: "ios::sync_with_stdio(false);",
    example: c`ios::sync_with_stdio(false);
cin.tie(nullptr);
int a, b;
cin >> a >> b;
cout << a + b << '\n';`,
    input: "2 3\n",
    pitfalls: [
      "Depois dela, não misture cin/cout com scanf/printf no mesmo programa.",
      "Chame antes da primeira leitura ou escrita.",
    ],
    tags: ["io rápido", "fast io", "sync", "template"],
    pair: "py/stdin_readline",
    link: `${REF}io/ios_base/sync_with_stdio`,
    when: "Use quando a entrada ou a saída passa de uns 10^5 números e o cin padrão começa a pesar no tempo.",
    examples: [
      {
        title: "Somar n números com I/O rápido",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  long long soma = 0;
  for (int i = 0; i < n; i++) {
    int x;
    cin >> x;
    soma += x;
  }
  cout << soma << '\n';
}`,
        input: "4\n1000000000 1000000000 1000000000 5\n",
        explain:
          "As duas chamadas no topo de main() desligam o vínculo com stdio e evitam flush automático antes de cada cin >> x.",
        annotations: [
          {
            code: "ios::sync_with_stdio(false);",
            note: "Usa buffer próprio de C++, sem sincronizar com stdin/stdout.",
          },
          { code: "cin.tie(nullptr);", note: "Impede que cin dê flush em cout a cada leitura." },
        ],
      },
    ],
    visuals: [
      {
        kind: "annotated",
        title: "Anatomia do fast I/O em C++",
        caption: "As três escolhas que mantêm leitura e escrita rápidas em loops grandes.",
        lang: "cpp",
        rows: [
          {
            code: "ios::sync_with_stdio(false);",
            note: "Separa os buffers do C++ dos buffers de scanf/printf.",
          },
          {
            code: "cin.tie(nullptr);",
            note: "Desacopla cin de cout para não esvaziar a saída a cada leitura.",
          },
          {
            code: "cout << soma << '\\n';",
            note: "Quebra de linha sem flush imediato (ao contrário de endl).",
          },
        ],
      },
    ],
    explain:
      "Desligar a sincronização deixa o cin e o cout usarem buffer próprio, sem acompanhar o stdio do C. A leitura não muda: a soma 3000000005 sai igual, só que bem mais rápido em entradas grandes.",
  },
  {
    id: "cin_tie",
    title: "cin.tie(nullptr)",
    signature: "cin.tie(nullptr);",
    example: c`cin.tie(nullptr);
int n;
cin >> n;
cout << n * 2 << '\n';`,
    input: "21\n",
    pitfalls: [
      "Sem o tie, o cout é esvaziado antes de cada leitura, o que deixa a entrada grande lenta.",
      "Num problema interativo, dê flush (endl ou cout.flush()) antes de ler a resposta.",
    ],
    tags: ["io rápido", "flush", "interativo", "tie"],
    pair: "py/interactive_flush",
    link: `${REF}io/basic_ios/tie`,
    when: "Use junto do sync_with_stdio em problemas que alternam muitas leituras e escritas.",
    examples: [
      {
        title: "Várias consultas, uma resposta por linha",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int q;
  cin >> q;
  while (q--) {
    int x;
    cin >> x;
    cout << x * x << '\n';
  }
}`,
        input: "3\n2 5 9\n",
      },
    ],
    explain:
      "Com cin.tie(nullptr) o cout não é esvaziado a cada leitura: as respostas 4, 25 e 81 ficam no buffer e saem juntas no fim. A saída é a mesma, com menos chamadas ao sistema.",
  },
  {
    id: "endl",
    title: c`'\n' contra endl`,
    signature: c`cout << x << '\n';  // endl = '\n' + flush`,
    example: c`for (int i = 1; i <= 3; i++) cout << i << '\n';
cout << "fim" << endl;`,
    pitfalls: [
      "O endl dá flush a cada linha e pode estourar o tempo com 10^6 linhas.",
      "Em problema interativo, o flush do endl é justamente o que você quer.",
    ],
    tags: ["newline", "flush", "quebra de linha"],
    pair: "py/print_sep_end",
    link: `${REF}io/manip/endl`,
    when: "Use '\\n' em qualquer saída grande e guarde o endl para quando o juiz precisa receber a linha na hora.",
    examples: [
      {
        title: "Muitas linhas com '\\n' e um flush só no fim",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  for (int i = 1; i <= 4; i++) cout << i * 10 << '\n';
  cout << "pronto" << endl;
  cout << "fim\n" << flush;
}`,
      },
    ],
    explain:
      "As linhas com '\\n' só vão para o buffer. O endl escreve a quebra e força o envio, e o manipulador flush faz o mesmo sem escrever nada; o texto impresso é idêntico, muda só o momento em que ele sai.",
  },
  {
    id: "read_until_eof",
    title: "Ler até EOF",
    signature: "while (cin >> x) { ... }",
    example: c`long long x, s = 0;
while (cin >> x) s += x;
cout << s << '\n';`,
    input: "1 2 3\n4\n",
    pitfalls: [
      "Testando no terminal, o EOF é Ctrl+D no Linux e Ctrl+Z no Windows.",
      "Se a leitura falhar no meio (um tipo errado), o laço também para.",
    ],
    tags: ["eof", "fim da entrada", "while cin", "quantidade desconhecida"],
    pair: "py/stdin_buffer_split",
    link: `${REF}io/basic_istream/operator_gtgt`,
    when: "Use quando o enunciado não diz quantos valores ou casos vêm na entrada.",
    examples: [
      {
        title: "Média de uma quantidade desconhecida de notas",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  double x, soma = 0;
  int n = 0;
  while (cin >> x) {
    soma += x;
    n++;
  }
  cout << n << ' ' << fixed << setprecision(2) << soma / n << '\n';
}`,
        input: "7 8.5\n10\n\n6.5\n",
      },
    ],
    explain:
      "A expressão cin >> x vale falso quando a leitura falha, o que acontece no fim da entrada. Quebras de linha e linhas em branco são só espaço, então os 4 valores são lidos e a média é 8.00.",
  },
  {
    id: "getline_after_extract",
    title: "getline depois de >>",
    signature: "getline(cin >> ws, s);",
    example: c`int n;
string s;
cin >> n;
getline(cin >> ws, s);
cout << n << ": " << s << '\n';`,
    input: "3\nola mundo\n",
    pitfalls: [
      "Sem o ws, o getline lê só o resto da linha do número, que é vazio.",
      "O ws também pula linhas em branco, então não use quando a linha vazia importa.",
    ],
    tags: ["getline", "linha inteira", "ws", "ignore"],
    link: `${REF}string/basic_string/getline`,
    when: "Use quando um número vem numa linha e o texto com espaços vem nas linhas seguintes.",
    examples: [
      {
        title: "Ler n nomes completos",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  int n;
  cin >> n;
  cin.ignore();
  for (int i = 0; i < n; i++) {
    string nome;
    getline(cin, nome);
    cout << '[' << nome << "] " << nome.size() << '\n';
  }
}`,
        input: "2\nAda Lovelace\nAlan Turing\n",
        explain:
          "Após cin >> n, o caractere '\\n' continua no buffer de entrada; cin.ignore() consome esse caractere para que o primeiro getline leia 'Ada Lovelace'.",
        annotations: [
          { code: "cin >> n;", note: "Lê 2 e para exatamente antes do '\\n'." },
          { code: "cin.ignore();", note: "Descarta o '\\n' residual no buffer." },
          { code: "getline(cin, nome);", note: "Lê a linha inteira, preservando espaços." },
        ],
      },
    ],
    visuals: [
      {
        kind: "steps",
        title: "Estado do buffer de entrada em getline após >>",
        caption: "Por que cin.ignore() (ou cin >> ws) é necessário entre cin >> n e getline.",
        columns: ["Chamada", "Buffer restante", "Valor lido"],
        rows: [
          {
            cells: [
              { text: "cin >> n;", code: true },
              { text: '"\\nAda Lovelace\\nAlan Turing\\n"', code: true, tone: "warning" },
              { text: "n = 2", code: true, tone: "accent" },
            ],
          },
          {
            cells: [
              { text: "cin.ignore();", code: true },
              { text: '"Ada Lovelace\\nAlan Turing\\n"', code: true, tone: "correct" },
              { text: "descarta '\\n'", tone: "muted" },
            ],
          },
          {
            cells: [
              { text: "getline(cin, nome);", code: true },
              { text: '"Alan Turing\\n"', code: true },
              { text: '"Ada Lovelace"', code: true, tone: "correct" },
            ],
          },
        ],
      },
    ],
    explain:
      "O >> para antes da quebra de linha, e o cin.ignore() a descarta. Cada getline então lê a linha inteira, com o espaço do meio, e os tamanhos são 12 e 11.",
  },
  {
    id: "setprecision",
    title: "setprecision e fixed",
    signature: "cout << fixed << setprecision(k) << x;",
    example: c`double x = 3.14159265;
cout << setprecision(3) << x << '\n';
cout << fixed << setprecision(3) << x << '\n';
cout << 2.0 << '\n';`,
    pitfalls: [
      "Sem fixed, setprecision conta algarismos significativos, não casas decimais.",
      "O fixed e o setprecision valem para todas as saídas seguintes.",
    ],
    tags: ["casas decimais", "precisão", "double", "float"],
    pair: "py/fstring_format",
    link: `${REF}io/manip/setprecision`,
    when: "Use quando o enunciado pede um número fixo de casas decimais ou uma tolerância como 10^-9.",
    examples: [
      {
        title: "Área do círculo com casas fixas",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  double r = 10;
  double area = acos(-1.0) * r * r;
  cout << area << '\n';
  cout << fixed << setprecision(2) << area << '\n';
  cout << setprecision(9) << area << '\n';
  cout << setw(12) << setprecision(1) << area << "|\n";
}`,
      },
    ],
    explain:
      "Sem manipuladores o cout mostra 6 algarismos significativos (314.159). Depois de fixed, setprecision passa a contar casas decimais: 2, 9 e 1. O setw(12) alinha à direita e vale só para o próximo valor.",
  },
  {
    id: "printf_lld",
    title: "printf e scanf com %lld",
    signature: c`printf("%lld\n", x);  scanf("%lld", &x);`,
    example: c`long long x = 1LL << 40;
printf("%lld\n", x);
printf("%.2f\n", 2.0 / 3);
printf("%5d|\n", 42);`,
    pitfalls: [
      "Usar %d com long long é comportamento indefinido e imprime lixo.",
      "Para double o scanf usa %lf, e para long double o formato é %Lf.",
    ],
    tags: ["printf", "scanf", "formato", "lld", "c"],
    link: `${REF}io/c/fprintf`,
    when: "Use quando é mais curto montar a linha com um formato do que encadear manipuladores do cout.",
    examples: [
      {
        title: "Ler com scanf e imprimir uma tabela alinhada",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  int n;
  scanf("%d", &n);
  for (int i = 0; i < n; i++) {
    long long x;
    scanf("%lld", &x);
    printf("%d|%12lld|%08.3f\n", i, x * x, x / 7.0);
  }
}`,
        input: "2\n100000 3\n",
      },
    ],
    explain:
      "O %lld lê e imprime long long, então 100000 ao quadrado (10^10) sai inteiro. O %12lld alinha à direita em 12 colunas, e o %08.3f completa com zeros até 8 caracteres, com 3 casas.",
  },
  {
    id: "print",
    title: "std::print",
    signature: c`print("{} {}\n", a, b);`,
    example: c`#include <print>
int a = 2, b = 3;
print("{} + {} = {}\n", a, b, a + b);`,
    pitfalls: [
      "Não existe na WF (C++20), então use cout ou printf.",
      "O formato usa {} como no Python, e {:.3f} fixa três casas.",
    ],
    tags: ["imprimir", "format", "c++23", "saída"],
    since: "C++23",
    judge: true,
    link: `${REF}io/print`,
    when: "Use só em juiz com C++23, quando quiser formatar a saída como no Python.",
    examples: [
      {
        title: "Largura, casas e alinhamento",
        code: c`#include <print>
#include <string>

int main() {
  std::string nome = "ana";
  double nota = 9.5;
  std::println("[{:>6}] [{:<6}]", nome, nome);
  std::println("{:.3f}", nota);
  std::println("{:08b}", 42);
}`,
      },
    ],
    explain:
      "Dentro das chaves, > e < alinham em 6 colunas, .3f fixa três casas e 08b escreve 42 em binário com zeros à esquerda (00101010). O println acrescenta a quebra de linha.",
  },
];
