import { parseShell, wordDisplay, type ShellNode } from "../parse";
import { diagnoseMismatch, nodesEqual } from "./diagnose";
import { normalizeShell } from "./normalize";
import type { CheckOptions, CheckResult, ShellExpected } from "./shared";

/** Checks a typed bash command against expected canonical/accepted forms (AC-2). */
export function checkShellCommand(typed: string, expected: ShellExpected): CheckResult {
  const parsedTyped = parseShell(typed);
  if (!parsedTyped.ok) {
    return { ok: false, reason: parsedTyped.error };
  }
  const normTyped = normalizeShell(parsedTyped.node, expected.options);

  let firstExpected: ShellNode | null = null;
  for (const cand of expected.accepted) {
    const parsedCand = parseShell(cand);
    if (!parsedCand.ok) continue;
    const normCand = normalizeShell(parsedCand.node, expected.options);
    firstExpected ??= normCand;
    if (nodesEqual(normTyped, normCand)) {
      return { ok: true };
    }
  }

  const reason =
    firstExpected !== null
      ? diagnoseMismatch(normTyped, firstExpected, expected.options)
      : "comando diferente do esperado";
  return { ok: false, reason };
}

/** Generates deterministic equivalent surface variants from a canonical command (AC-2, AC-4). */
export function equivalentForms(canonical: string, options?: CheckOptions): readonly string[] {
  const variants = new Set<string>();
  const add = (candidate: string) => {
    const trimmed = candidate.trim();
    if (trimmed !== canonical.trim()) {
      const check = checkShellCommand(trimmed, { accepted: [canonical], options });
      if (check.ok) variants.add(trimmed);
    }
  };

  // Long/short flag swaps
  const swaps: readonly (readonly [RegExp, string])[] = [
    [/\bdiff -Z\b/, "diff --ignore-trailing-space"],
    [/\bdiff -w\b/, "diff --ignore-all-space"],
    [/\bdiff -u\b/, "diff --unified"],
    [/\bcmp -s\b/, "cmp --silent"],
    [/\bmkdir -p\b/, "mkdir --parents"],
    [/\bls -la\b/, "ls -a -l"],
    [/\bls -lh\b/, "ls --human-readable -l"],
    [/\bcp -r\b/, "cp --recursive"],
    [/\brm -rf\b/, "rm -f -r"],
    [/\brm -f\b/, "rm --force"],
    [/\bwc -l\b/, "wc --lines"],
    [/\bsort -n\b/, "sort --numeric-sort"],
    [/\bsort -nr\b/, "sort -r -n"],
    [/\buniq -c\b/, "uniq --count"],
    [/\bgrep -n\b/, "grep --line-number"],
    [/\bhead -n (\d+)\b/, "head -$1"],
    [/\btail -n (\d+)\b/, "tail --lines=$1"],
    [/\btimeout (\d+) /, "timeout $1s "],
    [/^source /, ". "],
    [/\$\(seq 1 (\d+)\)/, "$(seq $1)"],
    [/\$\(seq 1 (\d+)\)/, "{1..$1}"],
    [/^while true;/, "while :;"],
    // Script forms (T54 AC-2, AC-5).
    [/"\$1"/, '"${1}"'],
    [/for \(\( i = 1; i <= (\d+); i\+\+ \)\)/, "for ((i=1; i<=$1; i++))"],
    [/^if (\[\[ .* \]\]); then /, "if $1\nthen "],
  ];

  for (const [re, rep] of swaps) {
    if (re.test(canonical)) {
      add(canonical.replace(re, rep));
    }
  }

  // g++ flag permutation & `-o bin` placement
  if (canonical.startsWith("g++ ")) {
    const parsed = parseShell(canonical);
    if (parsed.ok && parsed.node.kind === "command") {
      const args = parsed.node.words.slice(1).map(wordDisplay);
      const oIdx = args.indexOf("-o");
      if (oIdx >= 0 && oIdx + 1 < args.length) {
        const outPair = args.slice(oIdx, oIdx + 2);
        const rest = [...args.slice(0, oIdx), ...args.slice(oIdx + 2)].reverse();
        add(`g++ ${[...outPair, ...rest].join(" ")}`);
      }
      const sanIdx = args.findIndex((a) => a === "-fsanitize=address,undefined");
      if (sanIdx >= 0) {
        const swapped = [...args];
        swapped[sanIdx] = "-fsanitize=undefined,address";
        add(`g++ ${swapped.join(" ")}`);
      }
    }
  }

  // Redirection order/spacing swap (`./a < in > out` -> `./a >out <in`)
  const redirPair = /^(\S+)\s+<\s*(\S+)\s+>\s*(\S+)$/.exec(canonical);
  if (redirPair !== null) {
    add(`${redirPair[1]!} >${redirPair[3]!} <${redirPair[2]!}`);
  }
  const singleIn = /^(.+)\s+<\s*(\S+)$/.exec(canonical);
  if (singleIn !== null && !canonical.includes(">") && !canonical.includes("|")) {
    add(`${singleIn[1]!} <${singleIn[2]!}`);
  }
  if (canonical.includes(" > ") && canonical.endsWith(" 2>&1")) {
    add(canonical.replace(/ > (\S+) 2>&1$/, " &> $1"));
  }

  if (options?.allowSemicolon && canonical.includes(" && ")) {
    add(canonical.replaceAll(" && ", "; "));
  }

  return [...variants];
}
