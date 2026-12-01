import { formatKeys, type Key } from "./keys";
import { commandLevel, type Level } from "./levels";
import { execute, searchMatches, type Command, type SimpleName } from "./motions";
import type { FindKind, Pos, SearchSpec, VimState } from "./state";

export type Solution = {
  /** The keys in Vim notation, such as "f(" or "/ab<CR>". */
  readonly keys: string;
  /** The number of keys; each key is 1. */
  readonly cost: number;
};

/**
 * How much the solver did, the same on any machine. The gates judge it against
 * a budget, in place of the time it takes (ADR-T66-1).
 */
export type SolverWork = {
  /** Commands the solver simulated on the motion engine. */
  commands: number;
  /** Times it needed the whole buffer scanned to tell search patterns apart. */
  scans: number;
};

const noWork = (): SolverWork => ({ commands: 0, scans: 0 });

const DEFAULT_MAX_KEYS = 6;
const MAX_COUNT = 9;
const MAX_PATTERN = 3;
/** Characters that mean something in a Vim pattern, so a search for them is not literal. */
const REGEX_SPECIAL = /[\\/?.*[\]~^$]/;

const SIMPLE_NAMES: readonly SimpleName[] = [
  ...(["h", "j", "k", "l", "w", "b", "e", "W", "B", "E", "ge"] as const),
  ...(["0", "^", "$", ";", ",", "gg", "G", "{", "}", "%", "n", "N", "*", "#"] as const),
];
/** `0` is a movement by itself and `^` ignores its count. */
const NO_COUNT = new Set<string>(["0", "^"]);

/** A command with the keys that type it. */
type Step = { readonly command: Command; readonly keys: readonly Key[] };

const digitKey = (n: number): Key => String(n);

const simpleCache = new Map<Level, readonly Step[]>();

/** The movements that need no argument, with their counts 2 to 9 on level 5 and up. */
function simpleSteps(level: Level): readonly Step[] {
  const cached = simpleCache.get(level);
  if (cached !== undefined) return cached;
  const steps: Step[] = [];
  for (const name of SIMPLE_NAMES) {
    if ((commandLevel(name) as Level) > level) continue;
    const keys = [...name];
    steps.push({ command: { name, count: null }, keys });
    if (level < 5 || NO_COUNT.has(name)) continue;
    for (let count = 2; count <= MAX_COUNT; count++) {
      steps.push({ command: { name, count }, keys: [digitKey(count), ...keys] });
    }
  }
  const sorted = steps.sort((a, b) => a.keys.length - b.keys.length);
  simpleCache.set(level, sorted);
  return sorted;
}

const SAME_LINE_ONLY = new Set<SimpleName>(["h", "l", "0", "^", "$", ";", ","]);

/** Fast exact check: can a final simple step possibly land on `target.line`? */
function canLandOnTargetLine(command: Command, state: VimState, target: Pos): boolean {
  const { name } = command;
  if (SAME_LINE_ONLY.has(name as SimpleName)) return state.cursor.line === target.line;
  const n = command.count ?? 1;
  const last = state.lines.length - 1;
  if (name === "j") return Math.min(last, state.cursor.line + n) === target.line;
  if (name === "k") return Math.max(0, state.cursor.line - n) === target.line;
  if (name === "G") return (command.count === null ? last : Math.min(last, n - 1)) === target.line;
  if (name === "gg") return (command.count === null ? 0 : Math.min(last, n - 1)) === target.line;
  return true;
}

/** A literal pattern that matches the same places as the others, with its keys. */
type PatternStep = { readonly spec: SearchSpec; readonly id: number; readonly length: number };

/** The patterns of a buffer, and the id of each distinct set of matches. */
type PatternSet = {
  readonly patterns: readonly PatternStep[];
  readonly byMatches: ReadonlyMap<string, number>;
  /** The scans of the buffer it took to build. */
  readonly scans: number;
};

const NO_PATTERNS: PatternSet = { patterns: [], byMatches: new Map(), scans: 0 };

/** The shortest literal pattern for each distinct set of matches. */
function searchPatterns(lines: readonly string[], maxLength: number): PatternSet {
  let byLength = patternCache.get(lines);
  if (byLength === undefined) {
    byLength = new Map();
    patternCache.set(lines, byLength);
  }
  const cached = byLength.get(maxLength);
  if (cached !== undefined) return cached;

  const byMatches = new Map<string, PatternStep>();
  const seen = new Set<string>();
  for (let length = 1; length <= maxLength; length++) {
    for (const text of lines) {
      for (let col = 0; col + length <= text.length; col++) {
        const pattern = text.slice(col, col + length);
        if (seen.has(pattern) || REGEX_SPECIAL.test(pattern)) continue;
        seen.add(pattern);
        const spec = { pattern, startWord: false, endWord: false };
        const key = matchesKey(lines, spec);
        if (!byMatches.has(key)) byMatches.set(key, { spec, id: byMatches.size + 1, length });
      }
    }
  }
  const set: PatternSet = {
    patterns: [...byMatches.values()],
    byMatches: new Map([...byMatches].map(([key, p]) => [key, p.id])),
    // One scan for each distinct pattern.
    scans: seen.size,
  };
  byLength.set(maxLength, set);
  return set;
}

/** The patterns of a buffer by maximum length; buffers are never mutated. */
const patternCache = new WeakMap<readonly string[], Map<number, PatternSet>>();

const matchesKey = (lines: readonly string[], spec: SearchSpec): string =>
  searchMatches(lines, spec)
    .map((m) => m.line * 1000 + m.col)
    .join(",");

/** `matchesKey` during a search, counted as a scan even when it is cached. */
function countedMatchesKey(lines: readonly string[], spec: SearchSpec, work: SolverWork): string {
  work.scans++;
  return matchesKey(lines, spec);
}

/** Runs one command on the motion engine, and counts it. */
function simulate(state: VimState, command: Command, work: SolverWork): VimState {
  work.commands++;
  return execute(state, command);
}

/** One node of the search: a state reached at a cost, and how. */
type Node = {
  readonly state: VimState;
  readonly cost: number;
  readonly parent: Node | null;
  readonly keys: readonly Key[];
};

const KIND_INDEX: Readonly<Record<FindKind, number>> = { f: 0, F: 1, t: 2, T: 3 };

/**
 * The fewest keys that take the cursor to `target`, or null when more than
 * `maxKeys`. Adds what it did to `work`.
 */
export function optimalSolution(
  start: VimState,
  target: Pos,
  level: Level,
  maxKeys: number = DEFAULT_MAX_KEYS,
  work: SolverWork = noWork(),
): Solution | null {
  return searchOptimal(start, target, level, maxKeys, true, work);
}

function searchOptimal(
  start: VimState,
  target: Pos,
  level: Level,
  maxKeys: number,
  withSearchPatterns: boolean,
  work: SolverWork,
): Solution | null {
  const { lines } = start;
  const isTarget = (s: VimState) => s.cursor.line === target.line && s.cursor.col === target.col;
  if (isTarget(start)) return { keys: "", cost: 0 };

  const simple = simpleSteps(level);
  const patternLength = Math.min(MAX_PATTERN, maxKeys - 2);
  const { patterns, byMatches, scans } =
    withSearchPatterns && level >= 7 && patternLength >= 1
      ? searchPatterns(lines, patternLength)
      : NO_PATTERNS;
  work.scans += scans;
  // Searches of `*` and `#` can match where no pattern of the list does.
  const extraIds = new Map<string, number>();
  const specIds = new WeakMap<SearchSpec, number>();
  const searchId = (spec: SearchSpec): number => {
    let id = specIds.get(spec);
    if (id === undefined) {
      const key = countedMatchesKey(lines, spec, work);
      id = byMatches.get(key) ?? extraIds.get(key);
      if (id === undefined) {
        id = patterns.length + extraIds.size + 1;
        extraIds.set(key, id);
      }
      specIds.set(spec, id);
    }
    return id;
  };
  // A search that ends the path must land on the target, so it must match
  // there: its pattern is the text that starts at the target.
  const matchesTarget = new Set<number>();
  const targetText = lines[target.line] as string;
  for (let length = 1; withSearchPatterns && level >= 7 && length <= patternLength; length++) {
    const pattern = targetText.slice(target.col, target.col + length);
    const spec = { pattern, startWord: false, endWord: false };
    const id = byMatches.get(countedMatchesKey(lines, spec, work));
    if (id !== undefined) matchesTarget.add(id);
  }

  /** A number that tells states apart by everything a later key can depend on. */
  const nodeKey = (s: VimState): number => {
    const want = s.curswant === Infinity ? 255 : Math.min(s.curswant, 254);
    const find =
      s.lastFind === null
        ? 0
        : 1 + KIND_INDEX[s.lastFind.kind] * 256 + s.lastFind.char.charCodeAt(0);
    const search =
      s.lastSearch === null
        ? 0
        : searchId(s.lastSearch.spec) * 2 + (s.lastSearch.dir === 1 ? 1 : 2);
    return (((s.cursor.line * 256 + s.cursor.col) * 256 + want) * 1100 + find) * 8192 + search;
  };

  const settled = new Map<number, number>();
  const buckets: Node[][] = Array.from({ length: maxKeys + 1 }, () => []);
  const root: Node = { state: start, cost: 0, parent: null, keys: [] };
  (buckets[0] as Node[]).push(root);
  settled.set(nodeKey(start), 0);
  let best: Node | null = null;

  const reach = (from: Node, command: Command, keys: readonly Key[]): void => {
    const cost = from.cost + keys.length;
    if (cost > maxKeys || (best !== null && cost >= best.cost)) return;
    const state = simulate(from.state, command, work);
    const node: Node = { state, cost, parent: from, keys };
    if (isTarget(state)) {
      best = node;
      return;
    }
    // A node at the limit cannot be extended, so only the target matters.
    if (cost === maxKeys) return;
    const key = nodeKey(state);
    const known = settled.get(key);
    if (known !== undefined && known <= cost) return;
    settled.set(key, cost);
    (buckets[cost] as Node[]).push(node);
  };

  for (let cost = 0; cost < maxKeys; cost++) {
    for (const node of buckets[cost] as Node[]) {
      if (settled.get(nodeKey(node.state)) !== cost) continue;
      const limit = best !== null ? Math.min(maxKeys, (best as Node).cost - 1) : maxKeys;
      const budget = limit - cost;
      if (budget <= 0) continue;
      for (const step of simple) {
        if (step.keys.length > budget) break;
        if (step.keys.length === budget && !canLandOnTargetLine(step.command, node.state, target)) {
          continue;
        }
        reach(node, step.command, step.keys);
      }
      if (level >= 4 && budget >= 2) expandFinds(node, budget, level, target, reach);
      if (level >= 7) {
        const searchLimit = best !== null ? Math.min(maxKeys, (best as Node).cost - 1) : maxKeys;
        const searchBudget = searchLimit - cost;
        for (const p of patterns) {
          const length = p.length + 2;
          if (length > searchBudget || (length === searchBudget && !matchesTarget.has(p.id)))
            continue;
          const keys = [..."/"].concat([...p.spec.pattern], ["<CR>"]);
          reach(node, { name: "/", pattern: p.spec.pattern, count: null }, keys);
          reach(node, { name: "?", pattern: p.spec.pattern, count: null }, ["?", ...keys.slice(1)]);
        }
      }
    }
    // Nothing found later can cost less than what is already found.
    if (best !== null && (best as Node).cost <= cost + 1) break;
  }

  const found = best as Node | null;
  if (found === null) return null;
  const keys: Key[] = [];
  for (let n: Node | null = found; n !== null; n = n.parent) keys.unshift(...n.keys);
  return { keys: formatKeys(keys), cost: found.cost };
}

/** Shortest literal `/` or `?` search that lands directly on `target` in one command, or null. */
function directSearch(
  start: VimState,
  target: Pos,
  maxKeys: number,
  work: SolverWork,
): Solution | null {
  const text = start.lines[target.line] as string;
  const maxLen = Math.min(MAX_PATTERN, maxKeys - 2);
  for (let len = 1; len <= maxLen && target.col + len <= text.length; len++) {
    const pattern = text.slice(target.col, target.col + len);
    if (REGEX_SPECIAL.test(pattern)) continue;
    for (const dir of ["/", "?"] as const) {
      const next = simulate(start, { name: dir, pattern, count: null }, work);
      if (next.cursor.line === target.line && next.cursor.col === target.col) {
        const keys = [dir, ...pattern, "<CR>"];
        return { keys: formatKeys(keys), cost: keys.length };
      }
    }
  }
  return null;
}

/** Direct level-valid fallback path when `target` is farther than the BFS bound. */
function directPath(start: VimState, target: Pos, level: Level, work: SolverWork): Solution {
  const keys: Key[] = [];
  let cur = start;

  const dy = target.line - cur.cursor.line;
  if (dy !== 0) {
    const absY = Math.abs(dy);
    const dir: SimpleName = dy > 0 ? "j" : "k";
    if (level >= 6 && absY > 2) {
      if (target.line === 0) {
        keys.push("g", "g");
        cur = simulate(cur, { name: "gg", count: null }, work);
      } else if (target.line === cur.lines.length - 1) {
        keys.push("G");
        cur = simulate(cur, { name: "G", count: null }, work);
      } else {
        const lineNum = target.line + 1;
        keys.push(...String(lineNum), "G");
        cur = simulate(cur, { name: "G", count: lineNum }, work);
      }
    } else if (level >= 5 && absY > 1) {
      keys.push(...String(absY), dir);
      cur = simulate(cur, { name: dir, count: absY }, work);
    } else {
      for (let i = 0; i < absY; i++) {
        keys.push(dir);
        cur = simulate(cur, { name: dir, count: null }, work);
      }
    }
  }

  const dx = target.col - cur.cursor.col;
  if (dx !== 0) {
    const absX = Math.abs(dx);
    const dir: SimpleName = dx > 0 ? "l" : "h";
    if (level >= 3 && target.col === 0) {
      keys.push("0");
    } else if (level >= 5 && absX > 1) {
      keys.push(...String(absX), dir);
    } else {
      for (let i = 0; i < absX; i++) keys.push(dir);
    }
  }

  return { keys: formatKeys(keys), cost: keys.length };
}

/**
 * Recalculates an optimal (or bounded fallback) path from any state to `target`
 * (T21 AC-2, AC-3). Adds what it did to `work`.
 */
export function recalculateOptimal(
  state: VimState,
  target: Pos,
  level: Level,
  maxKeys: number = DEFAULT_MAX_KEYS,
  work: SolverWork = noWork(),
): Solution {
  const clean = state.pending.length === 0 ? state : { ...state, pending: [] };
  if (clean.cursor.line === target.line && clean.cursor.col === target.col) {
    return { keys: "", cost: 0 };
  }
  const search = level >= 7 ? directSearch(clean, target, maxKeys, work) : null;
  // Cap interactive BFS so every keystroke stays well under 16 ms even on level 7:
  // full level (with counts) up to 2 keys, then uncounted level<=4 up to 3 keys.
  const fullLimit = Math.min(maxKeys, level >= 5 ? 2 : 4);
  const limit = search !== null ? Math.min(fullLimit, search.cost - 1) : fullLimit;
  const found = searchOptimal(clean, target, level, limit, false, work);
  if (found !== null) return found;
  if (level >= 5 && maxKeys >= 3 && (search === null || search.cost > 3)) {
    const uncounted = searchOptimal(clean, target, 4, 3, false, work);
    if (uncounted !== null) return uncounted;
  }
  if (search !== null) return search;
  return directPath(clean, target, level, work);
}

/** `f F t T` with each character that the cursor's line holds in that direction. */
function expandFinds(
  node: Node,
  budget: number,
  level: Level,
  target: Pos,
  reach: (from: Node, command: Command, keys: readonly Key[]) => void,
): void {
  const { cursor, lines } = node.state;
  const text = lines[cursor.line] as string;
  // A find that ends the path must land on the target: the character it
  // looks for is the one on the target (f, F), after it (t) or before it (T).
  const onLine = target.line === cursor.line;
  const wanted = {
    f: text.charAt(target.col),
    F: text.charAt(target.col),
    t: text.charAt(target.col + 1),
    T: text.charAt(target.col - 1),
  };
  for (const kind of ["f", "F", "t", "T"] as const) {
    const forward = kind === "f" || kind === "t";
    const seen = new Map<string, number>();
    for (
      let col = forward ? cursor.col + 1 : cursor.col - 1;
      col >= 0 && col < text.length;
      col += forward ? 1 : -1
    ) {
      const char = text.charAt(col);
      seen.set(char, (seen.get(char) ?? 0) + 1);
    }
    for (const [char, occurrences] of seen) {
      const last = onLine && char === wanted[kind];
      if (budget > 2 || last) reach(node, { name: kind, char, count: null }, [kind, char]);
      if (level < 5 || budget < 3 || (budget === 3 && !last)) continue;
      for (let count = 2; count <= Math.min(MAX_COUNT, occurrences); count++) {
        reach(node, { name: kind, char, count }, [digitKey(count), kind, char]);
      }
    }
  }
}
