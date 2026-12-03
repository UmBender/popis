export type ShellCommandRef = {
  readonly key: string;
  readonly text: string;
};

/** Reference table of contest bash commands (AC-2, AC-5, AC-6). */
export const SHELL_COMMAND_TABLE: readonly ShellCommandRef[] = [
  { key: "ls", text: "lista arquivos da pasta (-la, -lh)" },
  { key: "cd", text: "muda de pasta (cd - volta para a anterior)" },
  { key: "mkdir", text: "cria pastas (-p cria intermediárias)" },
  { key: "cp", text: "copia arquivos ou pastas (-r recursivo)" },
  { key: "mv", text: "move ou renomeia arquivos" },
  { key: "cat", text: "imprime o conteúdo de um arquivo" },
  { key: "rm", text: "remove arquivos ou pastas (-f força, -r recursivo)" },
  { key: "g++", text: "compila C++ (-O2 -std=gnu++20, avisos, sanitizers)" },
  { key: "tee", text: "mostra na tela e grava no arquivo ao mesmo tempo" },
  { key: "time", text: "mede o tempo real, de usuário e de sistema" },
  { key: "timeout", text: "mata o comando se passar do limite de segundos" },
  { key: "diff", text: "compara saídas linha a linha (-Z fim de linha, -w espaços)" },
  { key: "cmp", text: "compara dois arquivos byte a byte (-s silencioso)" },
  { key: "seq", text: "gera a sequência de inteiros de 1 até N" },
  { key: "for", text: "repete comandos sobre uma lista (stress test)" },
  { key: "while", text: "repete enquanto a condição retornar zero" },
  { key: "ulimit", text: "mostra ou ajusta limites de pilha (-s) e memória (-v)" },
  { key: "head", text: "mostra as primeiras N linhas (-n N)" },
  { key: "tail", text: "mostra as últimas N linhas (-n N)" },
  { key: "wc", text: "conta linhas (-l), palavras (-w) e bytes (-c)" },
  { key: "sort", text: "ordena linhas (-n numérico, -r reverso, -u único)" },
  { key: "uniq", text: "remove duplicatas adjacentes (-c conta ocorrências)" },
  { key: "grep", text: "filtra linhas por padrão (-n número, -i sem maiúsculas)" },
  { key: "alias", text: "cria atalho curto para um comando frequente" },
  { key: "source", text: "carrega o ~/.bashrc no terminal atual (atalho .)" },
  { key: "chmod", text: "muda permissões; chmod +x deixa o script executável" },
  { key: "bash", text: "roda um script com o bash, mesmo sem chmod +x" },
  { key: "echo", text: "imprime texto e variáveis (use aspas duplas)" },
  { key: "exit", text: "termina o script com um código: 0 deu certo, 1 falhou" },
  { key: "if", text: "roda um bloco só quando o teste dá certo" },
  { key: "case", text: "escolhe um bloco pelo valor de uma palavra" },
  { key: "local", text: "cria uma variável que só existe dentro da função" },
  { key: "set", text: "liga opções do bash, como set -euo pipefail" },
];

export type CheckOptions = {
  /** When true, `;` and `&&` are treated as equivalent list separators (AC-2). */
  readonly allowSemicolon?: boolean;
  /** Optional fallback hint when a command does not match. */
  readonly hint?: string;
  /** When true, double quotes around an expansion are required (`"$1"` is not `$1`, T54 AC-2). */
  readonly strictQuotes?: boolean;
  /** When true, `for f in ./in*` differs from `for f in in*` (the objective shows the name). */
  readonly exactPaths?: boolean;
};

export type ShellExpected = {
  readonly accepted: readonly string[];
  readonly options?: CheckOptions;
};

export type CheckResult = { readonly ok: true } | { readonly ok: false; readonly reason: string };

export type FlagSpec = {
  readonly longMap: Readonly<Record<string, string>>;
  readonly shortAlias?: Readonly<Record<string, string>>;
  readonly valueFlags?: ReadonlySet<string>;
  readonly numericDashFlag?: string;
};

export const FLAG_SPECS: Readonly<Record<string, FlagSpec>> = {
  ls: {
    longMap: { "--all": "-a", "--human-readable": "-h" },
  },
  mkdir: {
    longMap: { "--parents": "-p" },
  },
  cp: {
    longMap: { "--recursive": "-r", "--force": "-f", "--interactive": "-i" },
    shortAlias: { "-R": "-r" },
  },
  mv: {
    longMap: { "--force": "-f", "--interactive": "-i" },
  },
  rm: {
    longMap: { "--force": "-f", "--recursive": "-r" },
    shortAlias: { "-R": "-r" },
  },
  cat: {
    longMap: { "--number": "-n" },
  },
  tee: {
    longMap: { "--append": "-a" },
  },
  diff: {
    longMap: {
      "--ignore-trailing-space": "-Z",
      "--ignore-all-space": "-w",
      "--ignore-space-change": "-b",
      "--brief": "-q",
      "--unified": "-u",
      "--side-by-side": "-y",
    },
  },
  cmp: {
    longMap: { "--silent": "-s", "--quiet": "-s" },
  },
  head: {
    longMap: { "--lines": "-n" },
    valueFlags: new Set(["-n"]),
    numericDashFlag: "-n",
  },
  tail: {
    longMap: { "--lines": "-n" },
    valueFlags: new Set(["-n"]),
    numericDashFlag: "-n",
  },
  wc: {
    longMap: { "--lines": "-l", "--words": "-w", "--bytes": "-c" },
  },
  sort: {
    longMap: { "--numeric-sort": "-n", "--reverse": "-r", "--unique": "-u" },
  },
  uniq: {
    longMap: { "--count": "-c", "--repeated": "-d", "--unique": "-u" },
  },
  grep: {
    longMap: {
      "--line-number": "-n",
      "--ignore-case": "-i",
      "--count": "-c",
      "--invert-match": "-v",
      "--extended-regexp": "-E",
      "--fixed-strings": "-F",
    },
  },
  ulimit: {
    longMap: {},
    valueFlags: new Set(["-s", "-v", "-t", "-n"]),
  },
};
