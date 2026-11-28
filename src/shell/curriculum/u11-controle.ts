import { ex, ln, SCRIPT_FILES, SCRIPT_LS, SHEBANG, type ShellUnit } from "./shared";

export const U11_CONTROLE: ShellUnit = {
  id: "u11-controle",
  number: 11,
  title: "Controle",
  lessons: [
    {
      id: "u11-if",
      unitId: "u11-controle",
      title: "Testes e if",
      explanation:
        "O teste [[ -f in1 ]] dá certo se o arquivo existe, -d testa uma pasta e -z testa um texto vazio. Para números use -eq, -ne, -lt, -le, -gt e -ge, ou escreva a conta em (( n < 5 )). O if roda o bloco do then quando o teste dá certo, o elif testa outra condição e o else pega o resto. Deixe espaço depois de [[ e antes de ]], senão o bash não reconhece o teste.",
      helpKeys: ["if"],
      commands: ["[[ -f in1 ]]", "[[ $n -lt 5 ]]", "(( n < 5 ))", "if …; then …; fi"],
      example: {
        fixture: "scripts",
        scripts: [
          {
            file: "tipo.sh",
            lines: [
              SHEBANG,
              ln("n=${1:-0}", "Número vindo do primeiro argumento (0 se faltar)."),
              ln("if [[ -f in1 ]]; then", "-f: verdadeiro se in1 existe e é arquivo."),
              ln('  echo "in1 existe"', "Bloco do then: roda quando o teste deu certo."),
              ln("fi", "fi fecha o if (é if de trás para frente)."),
              ln("if (( n > 10 )); then", "(( )) compara números com < e >."),
              ln('  echo "grande"', "Roda quando n passa de 10."),
              ln("elif [[ $n -eq 0 ]]; then", "-eq compara números dentro de [[ ]]."),
              ln('  echo "zero"', "Roda quando n é 0."),
              ln("else", "Nenhum teste deu certo."),
              ln('  echo "pequeno"', "Roda nos outros casos."),
              ln("fi", "Fecha o segundo if."),
            ],
          },
        ],
        steps: [
          { cmd: "bash tipo.sh 42", note: "42 passa de 10: grande." },
          { cmd: "bash tipo.sh", note: "Sem argumento, n vale 0: zero." },
          { cmd: "bash tipo.sh 3", note: "Nenhum dos dois: cai no else." },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          [...SCRIPT_LS],
          "Se o arquivo in1 existir, mostre ok com echo (if numa linha).",
          "if [[ -f in1 ]]; then echo ok; fi",
        ),
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          ["$ n=3"],
          "Se n for menor que 5, mostre menor com echo (use -lt e if numa linha).",
          "if [[ $n -lt 5 ]]; then echo menor; fi",
        ),
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          [...SCRIPT_LS],
          "Se a pasta tests não existir, crie-a com mkdir (if numa linha).",
          "if [[ ! -d tests ]]; then mkdir tests; fi",
          ["[[ -d tests ]] || mkdir tests"],
        ),
      ],
      practiceKinds: ["scripts"],
    },
    {
      id: "u11-loops",
      unitId: "u11-controle",
      title: "Laços",
      explanation:
        "O laço for f in in* repete o bloco uma vez para cada arquivo que começa com in, com o nome em $f. Já for (( i = 1; i <= n; i++ )) conta de 1 até n, como em C. O while read -r linha lê um arquivo linha a linha. O bloco do laço fica entre do e done.",
      helpKeys: [],
      commands: [
        "for f in in*; do …; done",
        "for (( i = 1; i <= n; i++ ))",
        "while read -r linha; do …; done < in1",
      ],
      example: {
        fixture: "scripts",
        scripts: [
          {
            file: "lacos.sh",
            lines: [
              SHEBANG,
              ln("for f in in*; do", "Uma volta para cada arquivo: in1, depois in2."),
              ln('  echo "arquivo $f"', "$f guarda o nome do arquivo da volta."),
              ln("done", "done fecha o laço."),
              ln("for (( i = 1; i <= 3; i++ )); do", "Conta de 1 a 3, como o for do C."),
              ln('  echo "volta $i"', "Mostra o número da volta."),
              ln("done", "Fecha o segundo laço."),
              ln("while read -r linha; do", "Lê uma linha por volta; -r mantém as barras."),
              ln('  echo "lido: $linha"', "Mostra a linha lida."),
              ln("done < in1", "< in1 entrega o arquivo ao read do laço."),
            ],
          },
        ],
        steps: [{ cmd: "bash lacos.sh", note: "Os três laços, um depois do outro." }],
      },
      exercises: [
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          [...SCRIPT_LS],
          "Para cada arquivo in*, rode ./a com ele como entrada (laço numa linha).",
          'for f in in*; do ./a < "$f"; done',
        ),
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          [...SCRIPT_LS],
          "Mostre os números de 1 a 10 com for (( )) e a variável i.",
          "for (( i = 1; i <= 10; i++ )); do echo $i; done",
        ),
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          [...SCRIPT_LS],
          "Leia in1 linha a linha com while read -r linha e mostre cada linha.",
          'while read -r linha; do echo "$linha"; done < in1',
        ),
      ],
      practiceKinds: ["scripts"],
    },
    {
      id: "u11-case",
      unitId: "u11-controle",
      title: "Escolher com case",
      explanation:
        "O case escolhe um bloco pelo valor de uma palavra, quase sempre o primeiro argumento. Cada opção termina com ) e o bloco dela termina com ;;. O padrão * pega qualquer valor que não casou antes, e esac fecha o case.",
      helpKeys: ["case"],
      commands: ['case "$1" in', "run) …;;", "a | b) …;;", "*) …;;", "esac"],
      example: {
        fixture: "scripts",
        scripts: [
          {
            file: "modo.sh",
            lines: [
              SHEBANG,
              ln('case "$1" in', "Escolhe pelo primeiro argumento."),
              ln('  run) echo "rodando os testes" ;;', "Opção para quando $1 é run."),
              ln('  stress | s) echo "stress test" ;;', "| aceita mais de um nome: stress ou s."),
              ln('  *) echo "uso: ./modo.sh run ou stress" ;;', "* pega qualquer outro valor."),
              ln("esac", "esac fecha o case (é case de trás para frente)."),
            ],
          },
        ],
        steps: [
          { cmd: "bash modo.sh run", note: "Casa com a opção run." },
          { cmd: "bash modo.sh s", note: "s casa com stress | s." },
          { cmd: "bash modo.sh", note: "Sem argumento, cai no *." },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          [...SCRIPT_LS],
          'Com case em "$1", rode ./a < in1 quando o valor for run (case numa linha).',
          'case "$1" in run) ./a < in1;; esac',
        ),
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          [...SCRIPT_LS],
          'Com case em "$1", mostre ajuda com echo quando o valor for -h.',
          'case "$1" in -h) echo ajuda;; esac',
        ),
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          [...SCRIPT_LS],
          'Com case em "$1", mostre WA para wa e AC para qualquer outro valor.',
          'case "$1" in wa) echo WA;; *) echo AC;; esac',
        ),
      ],
      practiceKinds: ["scripts"],
    },
    {
      id: "u11-func",
      unitId: "u11-controle",
      title: "Funções",
      explanation:
        'Uma função é um pequeno comando com nome: t() { ./a < "$1"; } cria o comando t. Dentro dela, $1 e $@ são os argumentos da função, não os do script. Já local x=1 cria uma variável que só existe dentro da função. O return 1 sai da função com código 1, como o exit faz com o script.',
      helpKeys: ["local"],
      commands: ["nome() { …; }", "local x=1", "return 1", "nome in1"],
      example: {
        fixture: "scripts",
        scripts: [
          {
            file: "funcoes.sh",
            lines: [
              SHEBANG,
              ln("t() {", "Define a função t."),
              ln('  local entrada="$1"', "local: a variável só existe dentro de t."),
              ln('  echo "== $entrada =="', "Mostra qual teste vai rodar."),
              ln(
                '  ./a < "$entrada" 2> /dev/null',
                "Roda o programa; 2> /dev/null esconde o stderr.",
              ),
              ln("}", "Fecha o corpo da função."),
              ln("existe() {", "Uma função que só testa."),
              ln('  [[ -f "$1" ]] || return 1', "return 1 avisa que o arquivo não existe."),
              ln("}", "Fecha a segunda função."),
              ln("t in1", "Chama t como um comando, com in1 em $1."),
              ln('existe in9 || echo "in9 não existe"', "Usa o código da função com ||."),
            ],
          },
        ],
        steps: [{ cmd: "bash funcoes.sh", note: "Roda t com in1 e testa in9." }],
      },
      exercises: [
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          [...SCRIPT_LS],
          'Defina a função t que roda ./a com a entrada vinda do arquivo "$1".',
          't() { ./a < "$1"; }',
        ),
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          ["$ t() {"],
          "Dentro de uma função, crie a variável local n com valor 0.",
          "local n=0",
        ),
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          ["$ existe() {"],
          "Saia da função com código 1.",
          "return 1",
        ),
      ],
      practiceKinds: ["scripts"],
    },
    {
      id: "u11-strict",
      unitId: "u11-controle",
      title: "Modo estrito",
      explanation:
        "Com set -euo pipefail no começo do script, os erros ficam visíveis. O -e para o script no primeiro comando que falhar, o -u acusa variável não definida (um erro de digitação, por exemplo) e o pipefail faz o pipe falhar se qualquer parte dele falhar. Para um comando que pode falhar de propósito, use || true.",
      helpKeys: ["set"],
      commands: ["set -euo pipefail", "cmd || true"],
      example: {
        fixture: "scripts",
        scripts: [
          {
            file: "estrito.sh",
            lines: [
              SHEBANG,
              ln(
                "set -euo pipefail",
                "-e para no erro, -u acusa variável indefinida, pipefail vê erro no pipe.",
              ),
              ln(
                "cmp -s out1 ans1 || true",
                "|| true: aqui a falha é esperada e não para o script.",
              ),
              ln('echo "passo 1 ok"', "Esta linha roda."),
              ln("cat in9 | wc -l", "in9 não existe: com pipefail o pipe falha e o -e para tudo."),
              ln('echo "nunca aparece"', "Não roda: o script parou na linha anterior."),
            ],
          },
        ],
        steps: [
          {
            cmd: 'bash estrito.sh; echo "saída: $?"',
            note: "O script para no cat e sai com código 1.",
          },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          ["$ cat run.sh", "#!/usr/bin/env bash"],
          "Ligue o modo estrito: parar no erro, variável indefinida e erro no pipe.",
          "set -euo pipefail",
          ["set -e -u -o pipefail", "set -eu -o pipefail"],
        ),
        ex(
          "~/contest",
          [...SCRIPT_FILES, "ans1"],
          ["$ set -e"],
          "Rode cmp -s out1 ans1 sem deixar a falha parar o script.",
          "cmp -s out1 ans1 || true",
        ),
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          ["$ cat run.sh", "#!/usr/bin/env bash"],
          "Ligue só a parada no primeiro comando que falhar.",
          "set -e",
        ),
      ],
      practiceKinds: ["scripts"],
    },
    {
      id: "u11-prova",
      unitId: "u11-controle",
      title: "Scripts de prova",
      explanation:
        "O run.sh compila a solução, roda cada entrada inN e compara a saída com outN, imprimindo OK ou WA. O stress.sh sol brute 100 gera testes com ./gen, compara as duas soluções e para no primeiro teste que difere. Os dois juntam tudo destas duas unidades: argumentos, if, laços e modo estrito.",
      helpKeys: [],
      commands: ["./run.sh", "./stress.sh sol brute 100"],
      example: {
        fixture: "scripts",
        scripts: [
          {
            file: "run.sh",
            lines: [
              SHEBANG,
              ln("set -euo pipefail", "Para no primeiro erro (inclusive de compilação)."),
              ln("g++ -O2 -std=gnu++20 a.cpp -o a", "Compila com as flags do juiz."),
              ln("n=$(ls in* | wc -l)", "Conta quantos arquivos de entrada existem."),
              ln("for (( i = 1; i <= n; i++ )); do", "Testa in1, in2, … um por volta."),
              ln('  ./a < "in$i" > saida 2> /dev/null', "Roda a solução e guarda a saída."),
              ln(
                '  if diff -Z saida "out$i" > /dev/null; then',
                "diff -Z ignora espaço no fim da linha.",
              ),
              ln('    echo "teste $i: OK"', "Saída igual à esperada."),
              ln("  else", "Saída diferente."),
              ln('    echo "teste $i: WA"', "Avisa o teste que errou."),
              ln("  fi", "Fecha o if."),
              ln("done", "Fecha o laço."),
              ln("rm -f saida", "Apaga o arquivo temporário."),
            ],
          },
          {
            file: "stress.sh",
            lines: [
              SHEBANG,
              ln("set -euo pipefail", "Modo estrito, como no run.sh."),
              ln("sol=$1", "Primeiro argumento: a solução a testar."),
              ln("brute=$2", "Segundo: a solução lenta e certa."),
              ln("n=${3:-100}", "Terceiro, opcional: quantos testes (100 se faltar)."),
              ln("for (( i = 1; i <= n; i++ )); do", "Um teste por volta."),
              ln('  ./gen "$i" > entrada', "Gera o teste i; a seed é o próprio i."),
              ln('  "./$sol" < entrada > saida1', "Roda a solução no teste."),
              ln('  "./$brute" < entrada > saida2', "Roda a força bruta no mesmo teste."),
              ln(
                '  cmp -s saida1 saida2 || { echo "WA no teste $i"; cat entrada; exit 1; }',
                "Se diferem: mostra o teste e sai com código 1.",
              ),
              ln("done", "Fecha o laço."),
              ln('echo "$n testes OK"', "Chegou aqui: nenhum teste diferiu."),
            ],
          },
        ],
        steps: [
          { cmd: "chmod +x run.sh stress.sh", note: "Deixa os dois scripts executáveis." },
          { cmd: "./run.sh", note: "in1 passa e in2 dá WA." },
          {
            cmd: './stress.sh sol brute 10; echo "saída: $?"',
            note: "sol erra no teste 7: o stress para ali, com código 1.",
          },
          { cmd: "./stress.sh brute brute 5", note: "A mesma solução nunca difere de si." },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          ["stress.sh", "sol", "brute", "gen"],
          ["$ ls", "brute  gen  sol  stress.sh"],
          "Rode o stress.sh com sol, brute e 200 testes.",
          "./stress.sh sol brute 200",
        ),
        ex(
          "~/contest",
          ["saida1", "saida2", "entrada"],
          ["$ ls", "entrada  saida1  saida2"],
          "Se saida1 e saida2 forem diferentes (cmp -s), mostre WA e saia com código 1.",
          "cmp -s saida1 saida2 || { echo WA; exit 1; }",
        ),
        ex(
          "~/contest",
          ["gen", "sol", "brute"],
          ["$ n=50"],
          'Para i de 1 a n com for (( )), rode ./gen "$i" > entrada.',
          'for (( i = 1; i <= n; i++ )); do ./gen "$i" > entrada; done',
        ),
      ],
      unlocksKind: "scripts",
      practiceKinds: ["scripts"],
    },
  ],
};
