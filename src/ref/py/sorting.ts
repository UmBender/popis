import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;

const p = String.raw;
const REF = "https://docs.python.org/3.9/";

/** Editorial metadata for Python sorting section. */
export const SORTING_META: SectionMeta = {
  summary: "Ordenação estável com Timsort, funções `key=`, múltiplos critérios e `cmp_to_key`.",
  intro:
    "Tanto `list.sort()` quanto `sorted()` usam Timsort: O(n log n) no pior caso, O(n) em entradas quase ordenadas e sempre estável. Em Python 3, `key=` é calculado uma única vez por elemento (padrão decorate-sort-undecorate), sendo muito mais rápido que `functools.cmp_to_key`; além disso, a estabilidade permite ordenar por múltiplos critérios em duas passadas mesmo quando um deles é string decrescente.",
  comparison: {
    caption: "Formas de ordenar e especificar critérios em Python 3.9",
    head: ["Forma", "Altera no lugar?", "Velocidade", "Quando usar"],
    rows: [
      [
        "a.sort()",
        "Sim (devolve None)",
        "Mais rápida (sem cópia)",
        "Quando a lista original pode ser modificada",
      ],
      [
        "sorted(it)",
        "Não (nova list)",
        "O(n) extra de memória",
        "Para preservar a entrada ou ordenar tuplas/sets",
      ],
      [
        "key=lambda x: ...",
        "Depende do método",
        "1 chamada por elemento",
        "Critério derivado ou tupla de chaves",
      ],
      [
        "key=cmp_to_key(cmp)",
        "Depende do método",
        "Mais lenta (O(n log n) chamadas)",
        "Apenas quando não há chave direta (ex.: frações/ângulos)",
      ],
    ],
  },
};

/** Section 5: sorting with Timsort, key functions and multiple criteria. */
export const SORTING: readonly EntryDraft[] = [
  {
    id: "sort_sorted",
    title: "list.sort e sorted",
    signature: "a.sort();  b = sorted(iterável)",
    complexity: "O(n log n) no pior caso (Timsort)",
    example: p`a = [3, 1, 2]
b = sorted(a)
a.sort()
print(a, b)`,
    pitfalls: [
      "a.sort() ordena no lugar e devolve None, então escrever a = a.sort() apaga a lista.",
      "sorted() aceita qualquer iterável e sempre devolve uma nova list.",
    ],
    tags: ["ordenar", "ordenação", "sort", "sorted", "timsort"],
    pair: "cpp/sort",
    link: `${REF}howto/sorting.html`,
    when: "Use sort para ordenar a própria lista e sorted quando precisa manter o original ou ordenar outro iterável.",
    examples: [
      {
        title: "Comparar duas palavras como anagramas",
        code: c`a, b = "amor", "roma"
print(sorted(a), sorted(a) == sorted(b))
notas = [7, 3, 9]
copia = sorted(notas)
print(notas, copia)
print(notas.sort(), notas)`,
      },
    ],
    explain:
      "sorted aceita qualquer iterável e devolve uma lista nova, deixando o original como estava. O método sort altera a lista e devolve None, por isso o último print mostra None.",
  },
  {
    id: "sort_key",
    title: "sort com key",
    signature: "a.sort(key=lambda x: ...)",
    complexity: "O(n log n), avaliando key uma vez por item",
    example: p`words = ["sol", "maratona", "cp", "algoritmo"]
words.sort(key=len)
print(words)`,
    pitfalls: [
      "A função key é chamada só n vezes (padrão decorate-sort-undecorate), bem mais rápida que comparador.",
      "No PyPy, empacotar a chave num inteiro ou ordenar índices pode evitar alocar tuplas.",
    ],
    tags: ["ordenar", "key", "lambda", "critério", "sort"],
    pair: "cpp/sort_lambda",
    link: `${REF}howto/sorting.html#key-functions`,
    when: "Use quando a ordem depende de algo calculado a partir de cada item.",
    examples: [
      {
        title: "Ordenar por soma dos dígitos",
        code: c`nums = [99, 100, 23, 5, 41]
nums.sort(key=lambda x: sum(map(int, str(x))))
print(nums)
nomes = ["bia", "Ana", "caio"]
print(sorted(nomes), sorted(nomes, key=str.lower))`,
      },
    ],
    explain:
      "A chave é calculada uma vez por item e a ordenação compara só as chaves; 23 e 41 somam 5, como o próprio 5, e mantêm a ordem de entrada. Sem key, as maiúsculas vêm antes das minúsculas.",
  },
  {
    id: "sort_reverse",
    title: "reverse=True e reversed",
    signature: "a.sort(reverse=True);  a.reverse();  reversed(a)",
    complexity: "O(n log n) com sort; O(n) para inverter",
    example: p`a = [3, 1, 4, 2]
print(sorted(a, reverse=True))
a.reverse()
print(a, list(reversed("abc")))`,
    pitfalls: [
      "a.reverse() inverte no lugar e devolve None; reversed(a) devolve um iterador sem copiar.",
      "Em Python, sort(reverse=True) mantém a estabilidade da ordem original nos empates.",
    ],
    tags: ["inverter", "decrescente", "reverse", "reversed"],
    pair: "cpp/reverse",
    link: `${REF}library/functions.html#reversed`,
    when: "Use para ordem decrescente ou para percorrer uma sequência de trás para frente.",
    examples: [
      {
        title: "Pódio sem desfazer empates",
        code: c`tempos = [("ana", 3), ("bia", 5), ("caio", 5), ("duda", 1)]
pod = sorted(tempos, key=lambda t: t[1], reverse=True)
print([n for n, _ in pod])
print([n for n, _ in reversed(sorted(tempos, key=lambda t: t[1]))])`,
      },
    ],
    explain:
      "Com reverse=True a ordenação continua estável: bia fica antes de caio, como na entrada. Já inverter o resultado crescente troca a ordem dos empatados.",
  },
  {
    id: "cmp_to_key",
    title: "functools.cmp_to_key",
    signature: "from functools import cmp_to_key;  a.sort(key=cmp_to_key(cmp))",
    complexity: "O(n log n) chamadas a cmp (constante alta)",
    example: p`from functools import cmp_to_key
nums = ["3", "30", "34", "9"]
nums.sort(key=cmp_to_key(lambda a, b: -1 if a + b > b + a else 1))
print("".join(nums))`,
    pitfalls: [
      "cmp(a, b) deve devolver negativo se a < b, zero se iguais e positivo se a > b, nunca bool.",
      "É bem mais lento que key=, então use só quando a ordem depende do par (ex.: a + b contra b + a ou ângulo).",
    ],
    tags: ["comparador", "cmp_to_key", "functools", "ordenar", "custom"],
    link: `${REF}library/functools.html#functools.cmp_to_key`,
    when: "Use quando a ordem só pode ser definida comparando dois itens entre si.",
    examples: [
      {
        title: "Maior número formado por concatenação",
        code: c`from functools import cmp_to_key

def cmp(a, b):
    if a + b == b + a:
        return 0
    return -1 if a + b > b + a else 1

nums = ["54", "546", "548", "60"]
nums.sort(key=cmp_to_key(cmp))
print("".join(nums))`,
      },
    ],
    explain:
      "A função devolve negativo quando a deve vir antes de b, aqui quando a + b forma um número maior que b + a. O resultado é 6054854654.",
  },
  {
    id: "timsort_stability",
    title: "Estabilidade do Timsort",
    signature: "a.sort(key=...)  # sempre estável",
    complexity: "O(n log n), até O(n) se quase ordenado",
    example: p`items = [(2, "a"), (1, "b"), (2, "c"), (1, "d")]
items.sort(key=lambda t: t[0])
print("".join(ch for _, ch in items))`,
    pitfalls: [
      "Tanto list.sort quanto sorted são garantidamente estáveis na especificação da linguagem.",
      "Você pode ordenar primeiro pelo critério secundário e depois pelo primário sem perder o desempate.",
    ],
    tags: ["estável", "stable_sort", "timsort", "empate", "ordenação"],
    pair: "cpp/stable_sort",
    link: `${REF}howto/sorting.html#sort-stability-and-complex-sorts`,
    when: "Use a estabilidade para ordenar em etapas ou para preservar a ordem de chegada nos empates.",
    examples: [
      {
        title: "Agrupar um log por nível",
        code: c`log = [("info", 1), ("erro", 2), ("info", 3), ("erro", 4), ("info", 5)]
log.sort(key=lambda e: e[0])
for nivel, t in log:
    print(nivel, t, end="; ")
print()`,
      },
    ],
    explain:
      "Só o nível é comparado. Dentro de cada grupo os tempos continuam crescentes, porque o Timsort nunca troca a ordem de itens com chaves iguais.",
    visuals: [
      {
        kind: "steps",
        title: "Estabilidade do Timsort em items = [(2, 'a'), (1, 'b'), (2, 'c'), (1, 'd')]",
        caption:
          "Ordenar só pela chave numérica t[0] preserva a ordem relativa original ('b' antes de 'd', 'a' antes de 'c').",
        columns: ["Etapa", "Chave", "Estado da lista"],
        rows: [
          { cells: ["Entrada", "—", "[(2, 'a'), (1, 'b'), (2, 'c'), (1, 'd')]"] },
          { cells: ["Grupo 1", "t[0] = 1", { text: "[(1, 'b'), (1, 'd')]", tone: "correct" }] },
          { cells: ["Grupo 2", "t[0] = 2", { text: "[(2, 'a'), (2, 'c')]", tone: "accent" }] },
          { cells: ["Resultado", "t[0]", "[(1, 'b'), (1, 'd'), (2, 'a'), (2, 'c')]"] },
        ],
      },
    ],
  },
  {
    id: "sort_multi_key",
    title: "Ordenar por vários critérios",
    signature: "a.sort(key=lambda x: (x[0], -x[1]))",
    complexity: "O(n log n)",
    example: p`a = [("ana", 5), ("bia", 8), ("caio", 5)]
a.sort(key=lambda t: t[0])
a.sort(key=lambda t: t[1], reverse=True)
print(a)`,
    pitfalls: [
      "Para desempate numérico inverso use -x[1] na tupla; para string decrescente, faça duas passadas estáveis.",
      "Duas passadas (critério secundário primeiro, primário depois) funcionam para qualquer tipo comparável.",
    ],
    tags: ["critérios", "desempate", "tupla", "ordenar", "multi-chave"],
    link: `${REF}howto/sorting.html#sort-stability-and-complex-sorts`,
    when: "Use quando há mais de um critério, cada um com sua direção.",
    examples: [
      {
        title: "Duas formas de ordenar por pontos e nome",
        code: c`v = [("caio", 70), ("bia", 90), ("ana", 70)]
print(sorted(v, key=lambda t: (-t[1], t[0])))
v.sort(key=lambda t: t[0])
v.sort(key=lambda t: t[1], reverse=True)
print(v)`,
        explain:
          "Ordenar primeiro por nome crescente e depois por pontuação decrescente produz a mesma ordem que a tupla `(-t[1], t[0])`.",
        annotations: [
          {
            code: "key=lambda t: (-t[1], t[0])",
            note: "Inverte a pontuação com sinal negativo e desempata por nome.",
          },
          {
            code: "v.sort(key=lambda t: t[0]); v.sort(key=lambda t: t[1], reverse=True)",
            note: "Duas passadas estáveis evitam precisar negar strings.",
          },
        ],
      },
    ],
    explain:
      "Negar o número inverte só esse critério dentro da tupla. A outra forma ordena primeiro pelo critério menos importante e depois pelo principal, contando com a estabilidade, e dá o mesmo resultado.",
  },
];
