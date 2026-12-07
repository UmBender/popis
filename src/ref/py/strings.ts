import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;

const p = String.raw;
const REF = "https://docs.python.org/3.9/";

/** Editorial metadata for Python strings section. */
export const STRINGS_META: SectionMeta = {
  summary:
    "Manipulação de strings imutáveis: slicing `[l:r]`, `split`/`join`, formatação e prefixos.",
  intro:
    "Strings em Python são imutáveis: toda fatia `s[l:r]` ou concatenação com `+` cria uma nova string em O(k). Por isso, para montar texto em laço use `''.join(partes)`, e em recursões/DP passe índices `(l, r)` em vez de fatiar `s[l:r]` a cada chamada. No Python 3.9, `removeprefix` e `removesuffix` já existem e evitam o erro clássico de usar `strip('abc')` achando que remove um prefixo literal.",
  comparison: {
    caption: "Operações comuns em strings no Python 3.9",
    head: ["Operação", "Custo", "Observação importante"],
    rows: [
      ["s[l:r:passo]", "O(r - l)", "Sempre cria uma cópia nova; r é exclusivo"],
      ['s.split() vs s.split(" ")', "O(n)", "Sem argumento ignora espaços repetidos e \\n"],
      ['"".join(partes)', "O(total)", "Forma linear de concatenar várias strings"],
      [
        "removeprefix / removesuffix",
        "O(n)",
        "Disponível desde Python 3.9 (substitui lstrip/rstrip literais)",
      ],
    ],
  },
};

/** Section 8: strings, slicing, formatting and character utilities. */
export const STRINGS: readonly EntryDraft[] = [
  {
    id: "slicing",
    title: "Fatias (s[l:r:passo])",
    signature: "s[l:r];  s[::-1]  # cópia invertida",
    complexity: "O(tamanho da fatia)",
    example: p`s = "maratona"
print(s[2:5], s[5:], s[-3:], s[::-1])`,
    pitfalls: [
      "O índice final r é exclusivo, e índices fora do limite são ajustados sem lançar IndexError.",
      "Toda fatia cria uma cópia O(k), então fatiar em recursão ou laço vira O(n²); passe índices (l, r).",
    ],
    tags: ["slice", "substring", "fatiar", "inverter", "palíndromo"],
    pair: "cpp/substr",
    link: `${REF}library/stdtypes.html#common-sequence-operations`,
    when: "Use para extrair trechos, inverter ou pular elementos sem laço.",
    examples: [
      {
        title: "Rotações e leitura em colunas",
        code: c`s = "abcde"
print([s[i:] + s[:i] for i in range(3)])
print(s[::2], s[1::2], s[-1:0:-2])
print(s[10:], repr(s[3:1]))
m = "ABCDEF"
print([m[i::3] for i in range(3)])`,
        explain:
          "Fatias com índices fora da string ou com início maior que o fim nunca lançam `IndexError`: devolvem apenas `''`.",
        annotations: [
          { code: "s[i:] + s[:i]", note: "Gera a rotação à esquerda de i posições em O(n)." },
          {
            code: "s[-1:0:-2]",
            note: "Passo negativo percorre de trás para frente até antes do índice 0.",
          },
        ],
      },
    ],
    explain:
      "Concatenar as duas fatias gira a string. O passo escolhe de quantos em quantos andar, também para trás. Fatias fora do intervalo não dão erro, só ficam vazias.",
    visuals: [
      {
        kind: "diagram",
        title: 'Fatias semiabertas em s = "maratona"',
        caption: "s[l:r] inclui o índice l e exclui r: s[2:5] = 'rat' e s[5:] = 'ona'.",
        diagram: {
          type: "range",
          items: ["m", "a", "r", "a", "t", "o", "n", "a"],
          ranges: [
            {
              from: 2,
              to: 5,
              label: "s[2:5] = 'rat'",
              tone: "correct",
              position: "bottom",
              halfOpen: true,
            },
            {
              from: 5,
              to: 8,
              label: "s[5:] = 'ona'",
              tone: "accent",
              position: "top",
              halfOpen: true,
            },
          ],
          markers: [
            { index: 2, label: "l=2", tone: "correct", position: "top" },
            { index: 5, label: "r=5 / -3", tone: "warning", position: "bottom" },
          ],
        },
      },
    ],
  },
  {
    id: "str_split",
    title: "split sem argumento",
    signature: "s.split()  # quebra em qualquer espaço e descarta vazios",
    complexity: "O(n)",
    example: p`s = "  10   20\t30\n"
print(s.split())
print("a,,b".split(","))`,
    pitfalls: [
      "s.split() sem argumento agrupa espaços repetidos e ignora bordas; s.split(' ') cria strings vazias entre espaços duplos.",
      "Para quebrar linhas ignorando '\\r\\n' use s.splitlines().",
    ],
    tags: ["split", "separar", "tokens", "espaços", "linha"],
    pair: "cpp/stringstream",
    link: `${REF}library/stdtypes.html#str.split`,
    when: "Use para quebrar linhas de entrada em campos.",
    examples: [
      {
        title: "Ler pares chave e valor",
        code: c`linha = "  nome=ana   idade=27\tcidade=recife "
d = dict(p.split("=") for p in linha.split())
print(d["nome"], d["idade"], len(d))
print("a b  c".split(" "))
print("k=v=w".split("=", 1))`,
      },
    ],
    explain:
      'Sem argumento, os espaços repetidos e das pontas somem. Com " " explícito, dois espaços seguidos geram um campo vazio, e o segundo argumento limita o número de cortes.',
  },
  {
    id: "str_join",
    title: "str.join",
    signature: "sep.join(iterável_de_str)",
    complexity: "O(soma dos tamanhos)",
    example: p`words = ["icpc", "wf", "2026"]
print("-".join(words))
print(" ".join(map(str, [1, 2, 3])))`,
    pitfalls: [
      "Todos os itens precisam ser str; com inteiros lança TypeError, então use map(str, xs).",
      "É o jeito linear O(n) de montar strings grandes em vez de concatenar com +=.",
    ],
    tags: ["join", "juntar", "concatenar", "saída", "string"],
    link: `${REF}library/stdtypes.html#str.join`,
    when: "Use para montar uma string ou uma linha de saída a partir de pedaços.",
    examples: [
      {
        title: "Desenhar uma grade",
        code: c`g = [[0, 1, 1], [1, 0, 0]]
print("\n".join("".join("#" if x else "." for x in linha) for linha in g))
print(", ".join(["a"]), repr("".join([])))
print(" ".join(map(str, range(5))))`,
      },
    ],
    explain:
      "O separador entra só entre os itens, então um item só sai puro e uma lista vazia dá string vazia. Os itens precisam ser strings, daí o map(str, ...).",
  },
  {
    id: "ord_chr",
    title: "ord e chr",
    signature: "ord('a') == 97;  chr(97) == 'a'",
    complexity: "O(1)",
    example: p`s = "cab"
idx = [ord(ch) - ord("a") for ch in s]
print(idx, "".join(chr(ord("A") + i) for i in idx))`,
    pitfalls: [
      "Python não tem tipo char separado nem aritmética direta de caractere como 'c' - 'a' do C++.",
      "Em laço quente sobre ASCII, percorrer bytes (b'abc') já entrega inteiros sem chamar ord().",
    ],
    tags: ["ascii", "caractere", "char", "alfabeto", "ord", "chr"],
    pair: "cpp/char_classes",
    link: `${REF}library/functions.html#ord`,
    when: "Use para transformar letras em índices e voltar.",
    examples: [
      {
        title: "Cifra de deslocamento",
        code: c`def cifra(s, k):
    out = []
    for c in s:
        if c.islower():
            c = chr((ord(c) - ord("a") + k) % 26 + ord("a"))
        out.append(c)
    return "".join(out)

x = cifra("ataque as 5h!", 3)
print(x)
print(cifra(x, -3))`,
      },
    ],
    explain:
      "Subtrair o código de a leva a letra para 0 a 25, onde o módulo faz a volta. Como o % do Python não fica negativo, o mesmo código decifra com -3.",
  },
  {
    id: "str_count",
    title: "str.count",
    signature: "s.count(sub, início, fim)",
    complexity: "O(n) em C (sem sobreposição)",
    example: p`print("aaaa".count("aa"))
print("abacaba".count("a", 1, 6))`,
    pitfalls: [
      "Conta ocorrências sem sobreposição, então 'aaaa'.count('aa') devolve 2 e não 3.",
      "Roda em C e é bem mais rápido que um laço Python caractere a caractere.",
    ],
    tags: ["contar", "ocorrências", "frequência", "substring", "count"],
    pair: "cpp/count",
    link: `${REF}library/stdtypes.html#str.count`,
    when: "Use para contar ocorrências sem sobreposição de um trecho ou caractere.",
    examples: [
      {
        title: "Com e sem sobreposição",
        code: c`s = "abababa"
print(s.count("aba"))
print(sum(s.startswith("aba", i) for i in range(len(s))))
dna = "GATTACA"
print({b: dna.count(b) for b in "ACGT"})
print(s.count(""))`,
      },
    ],
    explain:
      "count recomeça depois de cada achado, e acha 2; testando cada posição com startswith aparecem 3. Contar a string vazia devolve o tamanho mais 1.",
  },
  {
    id: "str_find_index",
    title: "find contra index",
    signature: "s.find(sub, início)  # -1 se faltar;  s.index(sub)  # ValueError",
    complexity: "O(n · m) no pior caso (rápido na prática em C)",
    example: p`s = "abcabc"
print(s.find("ca"), s.find("c", 3), s.find("x"), s.rfind("ab"))`,
    pitfalls: [
      "find devolve -1 quando não acha e index lança ValueError; nunca use if s.find(t): porque índice 0 é falso.",
      "Para só testar existência escreva sub in s; para muitas buscas no pior caso use KMP ou Z.",
    ],
    tags: ["buscar", "procurar", "find", "index", "rfind", "substring"],
    pair: "cpp/find",
    link: `${REF}library/stdtypes.html#str.find`,
    when: "Use find quando a ausência é um caso normal e index quando ela seria um erro.",
    examples: [
      {
        title: "Percorrer todas as ocorrências",
        code: c`s = "banana"
i = s.find("an")
while i != -1:
    print(i, end=" ")
    i = s.find("an", i + 1)
print()
try:
    s.index("x")
except ValueError:
    print("x ausente", s.find("x"))`,
      },
    ],
    explain:
      "Recomeçando em i + 1, o laço acha as posições 1 e 3 e para no -1. Para o mesmo caso, index levanta ValueError.",
  },
  {
    id: "str_zfill",
    title: "zfill, rjust e ljust",
    signature: "s.zfill(largura);  s.rjust(largura, pad)",
    complexity: "O(max(len(s), largura))",
    example: p`print("42".zfill(5), "-42".zfill(5))
print("7".rjust(4, "0"), "hi".ljust(5, "."))`,
    pitfalls: [
      "zfill mantém o sinal '+' ou '-' antes dos zeros, enquanto rjust(5, '0') colocaria zeros antes do '-'.",
      "Se a string já for maior que a largura, ela volta inalterada sem truncar.",
    ],
    tags: ["preencher", "zeros", "padding", "alinhar", "zfill"],
    link: `${REF}library/stdtypes.html#str.zfill`,
    when: "Use para alinhar saídas e completar números com zeros.",
    examples: [
      {
        title: "Tabela alinhada e horário",
        code: c`linhas = [("uva", 7), ("abacaxi", 120)]
for nome, q in linhas:
    print(nome.ljust(8, ".") + str(q).rjust(4))
print(":".join(str(x).zfill(2) for x in (9, 5, 0)))
print("-7".zfill(4), "-7".rjust(4, "0"), "abc".zfill(2))`,
      },
    ],
    explain:
      "ljust preenche à direita e rjust à esquerda. zfill põe os zeros depois do sinal, o que rjust não faz, e nenhuma delas corta um texto maior que a largura.",
  },
  {
    id: "fstring_format",
    title: "f-strings com formato",
    signature: p`f"{x:.6f}"  f"{n:08b}"  f"{x=}"`,
    complexity: "O(tamanho do resultado)",
    example: p`x = 3.14159265
n = 13
print(f"{x:.3f}", f"{n:06b}", f"{n=}")`,
    pitfalls: [
      "Use :.6f ou :.10f para fixar casas decimais e evitar notação científica como 1e-05.",
      "f'{x=}' (Python 3.8+) imprime nome e valor para depurar rápido em testes locais.",
    ],
    tags: ["f-string", "formato", "casas decimais", "precisão", "binário", "debug"],
    since: "Python 3.8",
    pair: "cpp/setprecision",
    link: `${REF}library/string.html#format-specification-mini-language`,
    when: "Use para formatar casas decimais, largura e bases dentro da própria string.",
    examples: [
      {
        title: "Relatório com colunas",
        code: c`dados = [("ana", 9.5, 7), ("bruno", 10, 42)]
for nome, nota, n in dados:
    print(f"{nome:<6}|{nota:6.2f}|{n:04d}|")
w = 8
print(f"{'meio':^{w}}|", f"{1234567:,}", f"{0.256:.1%}")`,
      },
    ],
    explain:
      "Depois dos dois-pontos vêm alinhamento, largura, casas e tipo. A largura pode ser uma variável entre chaves, e há formatos prontos para separador de milhar e porcentagem.",
  },
  {
    id: "str_prefix_suffix",
    title: "startswith, endswith e removeprefix",
    signature: "s.startswith(t);  s.removeprefix(p);  s.removesuffix(q)",
    complexity: "O(|t|)",
    example: p`s = "solucao.py"
print(s.startswith(("sol", "test")), s.endswith(".py"))
print(s.removeprefix("sol"), s.removesuffix(".py"))`,
    pitfalls: [
      "removeprefix e removesuffix entraram no Python 3.9 e substituem lstrip/rstrip (que apagam conjuntos de caracteres, não prefixos).",
      "startswith e endswith aceitam uma tupla de opções para testar vários prefixos de uma vez.",
    ],
    tags: ["prefixo", "sufixo", "startswith", "endswith", "removeprefix", "python 3.9"],
    since: "Python 3.9",
    pair: "cpp/starts_with",
    link: `${REF}library/stdtypes.html#str.removeprefix`,
    when: "Use para testar e cortar começos e fins sem calcular tamanhos.",
    examples: [
      {
        title: "Classificar comandos",
        code: c`for cmd in ["add:leite", "del:pão", "ajuda"]:
    if cmd.startswith(("add:", "del:")):
        print(cmd[:3], cmd.removeprefix("add:").removeprefix("del:"))
    else:
        print("?", cmd.removeprefix("add:"))
print("aaa.txt".removesuffix("a"), "xx".removeprefix("x"))`,
      },
    ],
    explain:
      "startswith aceita uma tupla de opções. removeprefix só corta se o começo bater, uma única vez, ao contrário de lstrip, que remove um conjunto de caracteres.",
  },
];
