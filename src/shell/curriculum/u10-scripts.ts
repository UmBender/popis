import { ex, ln, SCRIPT_FILES, SCRIPT_LS, SHEBANG, type ShellUnit } from "./shared";

export const U10_SCRIPTS: ShellUnit = {
  id: "u10-scripts",
  number: 10,
  title: "Scripts",
  lessons: [
    {
      id: "u10-first",
      unitId: "u10-scripts",
      title: "Primeiro script",
      explanation:
        "Um script é um arquivo de texto com comandos do bash, um por linha, que rodam em ordem. A primeira linha, #!/usr/bin/env bash, diz ao sistema qual programa lê o arquivo. Depois de chmod +x ola.sh o arquivo vira executável e roda com ./ola.sh. Sem o chmod, bash ola.sh também funciona.",
      note: "A primeira linha também pode ser #!/bin/bash.",
      helpKeys: ["chmod", "bash"],
      commands: ["#!/usr/bin/env bash", "chmod +x ola.sh", "./ola.sh", "bash ola.sh"],
      example: {
        fixture: "scripts",
        scripts: [
          {
            file: "ola.sh",
            lines: [
              SHEBANG,
              ln("# Meu primeiro script", "Comentário: o bash ignora tudo depois do #."),
              ln('echo "Olá, prova"', "Imprime uma linha na tela."),
              ln("ls in*", "Lista as entradas de teste da pasta."),
            ],
          },
        ],
        steps: [
          { cmd: "chmod +x ola.sh", note: "Dá permissão de execução ao arquivo." },
          { cmd: "./ola.sh", note: "Roda o script; o ./ diz que ele está nesta pasta." },
          { cmd: "bash ola.sh", note: "Também roda, mesmo sem o chmod." },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          ["run.sh", ...SCRIPT_FILES],
          ["$ ls -l run.sh", "-rw-r--r--. 1 contest contest 80 Nov 25 00:00 run.sh"],
          "Dê permissão de execução ao arquivo run.sh.",
          "chmod +x run.sh",
        ),
        ex(
          "~/contest",
          ["run.sh", ...SCRIPT_FILES],
          ["$ chmod +x run.sh"],
          "Rode o script run.sh, que já é executável e está na pasta atual.",
          "./run.sh",
        ),
        ex(
          "~/contest",
          ["teste.sh", ...SCRIPT_FILES],
          ["$ ls", "teste.sh  a  a.cpp  in1  in2"],
          "Rode o script teste.sh com o bash, sem precisar de chmod.",
          "bash teste.sh",
        ),
      ],
      practiceKinds: [],
    },
    {
      id: "u10-vars",
      unitId: "u10-scripts",
      title: "Variáveis e aspas",
      explanation:
        "Crie uma variável com nome=valor, sem espaço antes nem depois do =. Use o valor com $nome, sempre entre aspas duplas. Aspas simples mostram o texto como está, sem trocar $nome pelo valor. Já $(comando) guarda a saída de um comando, como em n=$(wc -l < in1).",
      helpKeys: ["echo"],
      commands: ["nome=valor", '"$nome"', "'texto'", "n=$(comando)"],
      example: {
        fixture: "scripts",
        scripts: [
          {
            file: "vars.sh",
            lines: [
              SHEBANG,
              ln('nome="in1"', "Cria a variável nome; sem espaço em volta do =."),
              ln('echo "arquivo: $nome"', "Aspas duplas trocam $nome pelo valor."),
              ln("echo 'arquivo: $nome'", "Aspas simples mostram $nome como está."),
              ln('linhas=$(wc -l < "$nome")', "$( ) guarda a saída do comando na variável."),
              ln('echo "$nome tem $linhas linha"', "Junta texto e variáveis na mesma linha."),
            ],
          },
        ],
        steps: [{ cmd: "bash vars.sh", note: "Roda o script e mostra as três linhas." }],
      },
      exercises: [
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          [...SCRIPT_LS],
          "Crie a variável n com o valor 5.",
          "n=5",
        ),
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          ["$ arq=in1"],
          "Mostre com echo o valor da variável arq, entre aspas duplas.",
          'echo "$arq"',
          undefined,
          { strictQuotes: true },
        ),
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          [...SCRIPT_LS],
          "Guarde na variável linhas a saída de wc -l < in1.",
          "linhas=$(wc -l < in1)",
        ),
      ],
      practiceKinds: [],
    },
    {
      id: "u10-math",
      unitId: "u10-scripts",
      title: "Contas",
      explanation:
        "O bash faz contas com números inteiros dentro de $(( )), como em soma=$((a + b)). Dentro de (( )) não precisa de $ antes das variáveis, e (( i++ )) soma 1 em i. A divisão é inteira: $((7 / 2)) dá 3.",
      helpKeys: [],
      commands: ["$((a + b))", "(( i++ ))", "i=$((i + 1))", "$((a % b))"],
      example: {
        fixture: "scripts",
        scripts: [
          {
            file: "contas.sh",
            lines: [
              SHEBANG,
              ln("a=7", "Primeiro número das contas."),
              ln("b=2", "Segundo número."),
              ln('echo "soma: $((a + b))"', "$(( )) calcula e põe o resultado no texto."),
              ln('echo "divisão: $((a / b))"', "Divisão inteira: 7 / 2 dá 3."),
              ln('echo "resto: $((a % b))"', "% é o resto da divisão."),
              ln("i=0", "Contador começando em zero."),
              ln("(( i++ ))", "(( )) faz a conta sem imprimir; i passa a valer 1."),
              ln("i=$((i + 1))", "Outra forma de somar 1: i passa a valer 2."),
              ln('echo "i: $i"', "Mostra o contador."),
            ],
          },
        ],
        steps: [{ cmd: "bash contas.sh", note: "Mostra a soma, a divisão, o resto e o i." }],
      },
      exercises: [
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          ["$ a=3", "$ b=4"],
          "Guarde em soma o valor de a + b usando $(( )).",
          "soma=$((a + b))",
        ),
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          ["$ i=0"],
          "Some 1 à variável i usando (( )).",
          "(( i++ ))",
          ["(( i += 1 ))", "(( ++i ))", "i=$((i + 1))"],
        ),
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          ["$ n=7"],
          "Mostre com echo o resto de n dividido por 2.",
          "echo $((n % 2))",
        ),
      ],
      practiceKinds: [],
    },
    {
      id: "u10-args",
      unitId: "u10-scripts",
      title: "Argumentos",
      explanation:
        "Ao rodar ./soma.sh 2 3, o script recebe 2 em $1 e 3 em $2. A quantidade de argumentos fica em $# e todos eles juntos em $@. A forma ${3:-10} usa 10 quando o terceiro argumento não foi passado. O shift descarta o $1 e anda os outros uma casa para a esquerda.",
      helpKeys: [],
      commands: ['"$1"', "$#", '"$@"', "${1:-padrão}", "shift"],
      example: {
        fixture: "scripts",
        scripts: [
          {
            file: "soma.sh",
            lines: [
              SHEBANG,
              ln('echo "recebi $# argumentos"', "$# é a quantidade de argumentos."),
              ln('echo "primeiro: $1, segundo: $2"', "$1 e $2 são os dois primeiros."),
              ln('echo "todos: $@"', "$@ são todos os argumentos."),
              ln("n=${3:-10}", "Usa 10 se o terceiro argumento faltar."),
              ln('echo "n: $n"', "Mostra o n escolhido."),
              ln("shift", "Descarta o $1; o antigo $2 vira $1."),
              ln('echo "depois do shift: $1"', "Agora $1 é o antigo segundo argumento."),
            ],
          },
        ],
        steps: [
          { cmd: "chmod +x soma.sh", note: "Deixa o script executável." },
          { cmd: "./soma.sh 2 3", note: "Dois argumentos: n fica com o padrão 10." },
          { cmd: "./soma.sh 2 3 50", note: "Com o terceiro argumento, n vale 50." },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          ["$ cat mostra.sh", "#!/usr/bin/env bash"],
          "Mostre com echo o primeiro argumento do script, entre aspas.",
          'echo "$1"',
          undefined,
          { strictQuotes: true },
        ),
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          ["$ cat stress.sh", "#!/usr/bin/env bash"],
          "Guarde em n o primeiro argumento, ou 100 se ele não for passado.",
          "n=${1:-100}",
        ),
        ex(
          "~/contest",
          ["stress.sh", "sol", "brute", "gen"],
          ["$ ls", "brute  gen  sol  stress.sh"],
          "Rode o script stress.sh com os argumentos sol, brute e 50.",
          "./stress.sh sol brute 50",
        ),
      ],
      practiceKinds: [],
    },
    {
      id: "u10-exit",
      unitId: "u10-scripts",
      title: "Código de saída",
      explanation:
        "Todo comando termina com um código de saída: 0 quer dizer que deu certo, e qualquer outro número, que falhou. O código do último comando fica em $?, e o próximo comando já o troca. Num script, exit 1 para tudo e avisa que houve falha. Com && o próximo comando só roda se o anterior deu certo, e com || só se ele falhou.",
      helpKeys: ["exit"],
      commands: ["$?", "exit 0", "exit 1", "cmd && ok", "cmd || falha"],
      example: {
        fixture: "scripts",
        scripts: [
          {
            file: "confere.sh",
            lines: [
              SHEBANG,
              ln("cmp -s out1 ans1", "cmp -s termina com 0 se os arquivos são iguais."),
              ln('echo "código do cmp: $?"', "$? mostra o código do último comando."),
              ln('cmp -s out1 out1 && echo "iguais"', "&& roda só se o cmp deu certo."),
              ln('cmp -s out1 ans1 || echo "diferentes"', "|| roda só se o cmp falhou."),
              ln("exit 1", "Termina o script com código 1 (falha)."),
              ln('echo "nunca aparece"', "Não roda: o exit já parou o script."),
            ],
          },
        ],
        steps: [
          {
            cmd: 'bash confere.sh; echo "saída: $?"',
            note: "Depois do script, $? mostra o 1 do exit.",
          },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          ["$ cat confere.sh", "#!/usr/bin/env bash"],
          "Termine o script indicando falha, com código 1.",
          "exit 1",
        ),
        ex(
          "~/contest",
          [...SCRIPT_FILES],
          ["$ cmp -s out1 ans1"],
          "Mostre com echo o código de saída do último comando.",
          "echo $?",
        ),
        ex(
          "~/contest",
          [...SCRIPT_FILES, "ans1"],
          [...SCRIPT_LS],
          "Rode cmp -s out1 ans1 e, se ele falhar, mostre WA com echo.",
          "cmp -s out1 ans1 || echo WA",
        ),
      ],
      practiceKinds: [],
    },
  ],
};
