import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Clock } from "../core/clock";
import type { JsonValue } from "../core/problem";
import { MODES, type Mode } from "../modes";
import {
  startSession,
  type Attempt,
  type FinishedSession,
  type RunningSession,
  type SessionConfig,
} from "../session/engine";
import { sessionEvents } from "../stats/derive";
import {
  arithmeticForLevel,
  chooseNextLevel,
  defaultLevelRatings,
  drillLevelCount,
  estimationForLevel,
  INITIAL_ELO,
  levelOfArithmetic,
  levelOfEstimation,
  levelOfSums,
  replayElo,
  sumsForLevel,
  type AutoLevelDrill,
} from "../stats/elo";
import { kcStats } from "../stats/kc";
import { detectPlateau, type RoundPoint } from "../stats/learning";
import { recommendForDrill } from "../stats/recommend";
import {
  loadAdaptiveSettings,
  saveAdaptiveSettings,
  type AdaptiveSettings,
} from "../storage/adaptive";
import { loadAllEvents } from "../storage/events";
import {
  appendSession,
  effectiveModeParams,
  loadHistory,
  loadSettings,
  saveSettings,
  type KeyValueStore,
  type SessionRecord,
  type StoredSettings,
} from "../storage/history";
import { migrate } from "../storage/migrate";
import {
  dueReviewCards,
  recordSessionReview,
  reviewVimCardAttempt,
  syncReviewDeck,
  type CalcReviewCard,
  type GdbReviewCard,
  type VimReviewCard,
} from "../storage/review";
import { isGdbCmdLevel } from "../gdb/cmd-levels";
import { gdbLessonById } from "../gdb/curriculum";
import { isGdbOutDrillLevel } from "../gdb/out-levels";
import { isShellLevel } from "../shell/levels";
import { isRegexLevel } from "../regex/levels";
import {
  loadGdbOutSettings,
  loadGdbSettings,
  saveGdbOutSettings,
  saveGdbSettings,
} from "../storage/gdb";
import { loadRegexSettings, saveRegexSettings } from "../storage/regex";
import { loadShellSettings, saveShellSettings } from "../storage/shell";
import {
  loadVimEditSettings,
  loadVimSettings,
  saveVimEditSettings,
  saveVimSettings,
  type VimDrill,
} from "../storage/vim";
import { isEditLevel } from "../vim/edit-levels";
import { isMotionLevel } from "../vim/levels";
import { skillLabel } from "./format";
import { Brand } from "./Brand";
import { ROUND_EXIT_HINT, VIM_EXIT_HINT, type Hint } from "./keys";
import { Notice } from "./common/Notice";
import { ConfigScreen, configErrors } from "./ConfigScreen";
import { DailyScreen } from "./DailyScreen";
import { DataPanel } from "./DataPanel";
import { GameScreen } from "./GameScreen";
import { ProgressScreen } from "./progress/ProgressScreen";
import { ResultsScreen } from "./ResultsScreen";
import { PanelTitle, ReferencesContext, type References } from "./shell/panel";
import { loadPrefs, savePrefs, type ShellPrefs } from "./shell/prefs";
import { itemById, modeOf, type ItemId } from "./shell/sections";
import { isControl, Shell, type TreeState } from "./shell/Shell";
import { NotebookTypingScreen } from "./NotebookTypingScreen";
import { TextTypingScreen } from "./TextTypingScreen";
import { TypingScreen, type TypingTabId } from "./TypingScreen";
import type { EditPracticeFocus } from "./vim/EditDrill";
import { chooseVimDrill, VimScreen } from "./VimScreen";
import { TypingLearnScreen } from "./TypingLearnScreen";
import { WeakTypingScreen } from "./WeakTypingScreen";
import { GdbScreen, type GdbDrill } from "./GdbScreen";
import type { GdbCmdPracticeFocus } from "./gdb/CommandDrill";
import type { GdbOutPracticeFocus } from "./gdb/OutputDrill";
import { ShellScreen, type ShellDrill } from "./ShellScreen";
import type { ShellPracticeFocus } from "./shell-drill/CommandDrill";
import { CompileScreen } from "./CompileScreen";
import { WaScreen } from "./WaScreen";
import { StlScreen } from "./StlScreen";
import { GuideScreen } from "./GuideScreen";
import { IcpcScreen } from "./IcpcScreen";
import { RegexScreen, type RegexDrill } from "./RegexScreen";
import type { RegexPracticeFocus } from "./regex/PracticeDrill";
import type { GuideLearnItem, GuideLink } from "../guide/content";
import { redirectKactlHash } from "../lib/kactlRedirect";
import { parseRefView } from "../ref/link";
import type { Lang } from "../ref/model";
import { ContestsScreen } from "./ContestsScreen";
import { HomeScreen } from "./home/HomeScreen";
import type { NextTraining } from "./home/next";
import { LibraryScreen } from "./LibraryScreen";
import { parseLibraryHash } from "./ref/libraryLink";
import type { RefTabId } from "./ref/RefParts";
import { RefScreen } from "./RefScreen";
import { checksumMatches } from "../challenge/checksum";
import { decodeChallenge, encodeChallenge } from "../challenge/codec";
import {
  calcMode,
  challengeConfigLabel,
  challengeDurationMs,
  isChallengeDrill,
  type RoundScore,
} from "../challenge/drills";
import type { Challenge } from "../challenge/types";
import { ChallengeEntry } from "./challenge/ChallengeEntry";
import { ChallengeLobby } from "./challenge/ChallengeLobby";
import { ChallengeResult } from "./challenge/ChallengeResult";
import { challengeStore, currentChallengeConfig } from "./challenge/session";

export type AppProps = {
  readonly clock: Clock;
  readonly store: KeyValueStore;
  /** Seed of each new session. */
  readonly newSeed: () => number;
  /** Below 48rem the tree is a drawer; measured with matchMedia when absent. */
  readonly narrow?: boolean;
  /** Loads the contests data; `fetch` when absent. */
  readonly fetchData?: typeof fetch;
};

type Screen =
  | { readonly name: "menu" }
  | {
      readonly name: "game";
      readonly mode: Mode;
      readonly session: RunningSession<JsonValue>;
      readonly run: number;
    }
  | {
      readonly name: "results";
      readonly mode: Mode;
      readonly log: readonly Attempt[];
      readonly seed: number;
      readonly durationMs: number;
      readonly best: number;
    };

const VIM_DRILLS: Partial<Readonly<Record<ItemId, VimDrill>>> = {
  "vim-learn": "learn",
  "vim-motion": "motion",
  "vim-edit": "edit",
};

const GDB_DRILLS: Partial<Readonly<Record<ItemId, GdbDrill>>> = {
  "gdb-learn": "learn",
  "gdb-commands": "commands",
  "gdb-output": "output",
  "gdb-session": "session",
};

/** The tree item of a GDB tab. */
function gdbItem(tab: GdbDrill): ItemId {
  return (Object.keys(GDB_DRILLS) as ItemId[]).find((id) => GDB_DRILLS[id] === tab)!;
}

const SHELL_DRILLS: Partial<Readonly<Record<ItemId, ShellDrill>>> = {
  "shell-learn": "learn",
  "shell-commands": "commands",
};

const REGEX_DRILLS: Partial<Readonly<Record<ItemId, RegexDrill>>> = {
  "regex-learn": "learn",
  "regex-practice": "practice",
};

/** The tree item of each language of the reference (T46, T47, ADR-T46-1, ADR-T47-1). */
const REF_ITEMS: Readonly<Record<Lang, ItemId>> = { cpp: "ref-cpp", py: "ref-py" };

/** The address each tab of the reference opens. */
const REF_HASHES: Readonly<Record<RefTabId, string>> = {
  "ref-cpp": "#cpp",
  "ref-py": "#py",
  "ref-lib": "#lib",
};

/** The reference item a `#<lang>`, `#<lang>/<topic>`, `#<lang>/<id>`, `#kactl...` or `#lib...` hash opens. */
function hashItem(): ItemId | null {
  if (redirectKactlHash(window.location.hash) !== null) return "ref-lib";
  if (parseLibraryHash(window.location.hash) !== null) return "ref-lib";
  const view = parseRefView(window.location.hash);
  return view === null ? null : REF_ITEMS[view.lang];
}

function sessionConfig<M extends Mode>(
  mode: M,
  params: JsonValue,
  settings: StoredSettings,
  seed: number,
): SessionConfig<JsonValue> {
  return {
    generator: MODES[mode].generator,
    params,
    durationMs: settings.durationS * 1000,
    seed,
  };
}

/** Deep equality of JSON values, whatever the key order. */
function sameJson(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  return (
    ka.length === kb.length &&
    ka.every((k) => sameJson((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
  );
}

/** Matching sessions in this configuration, oldest first. */
function matchingSessions(
  history: readonly SessionRecord[],
  mode: Mode,
  params: JsonValue,
  durationMs: number,
): SessionRecord[] {
  return history.filter(
    (r) =>
      r.mode === mode &&
      // Review items change every round, so only the mode counts.
      (mode === "review" || (r.durationMs === durationMs && sameJson(r.params, params))),
  );
}

/** Scores of the rounds played in this configuration, oldest first. */
function scoresOf(
  history: readonly SessionRecord[],
  mode: Mode,
  params: JsonValue,
  durationMs: number,
): number[] {
  return matchingSessions(history, mode, params, durationMs).map(
    (r) => r.log.filter((a) => a.outcome === "correct").length,
  );
}

/** Whether a media query matches, followed as the window changes. */
function useMedia(query: string, override?: boolean): boolean {
  const supported = typeof window.matchMedia === "function";
  const [matches, setMatches] = useState(() => supported && window.matchMedia(query).matches);
  useEffect(() => {
    if (override !== undefined || !supported) return;
    const list = window.matchMedia(query);
    const update = () => {
      setMatches(list.matches);
    };
    list.addEventListener("change", update);
    return () => {
      list.removeEventListener("change", update);
    };
  }, [query, override, supported]);
  return override ?? matches;
}

function firstItem(prefs: ShellPrefs, mode: Mode): ItemId {
  // A mode item defers to the stored settings, which say which mode was last.
  return prefs.item !== null && modeOf(prefs.item) === null ? prefs.item : mode;
}

/** A challenge link opened in this page (T93): the lobby, then the round. */
type ChallengeState =
  | { readonly phase: "lobby"; readonly challenge: Challenge; readonly checksumOk: boolean }
  | {
      readonly phase: "play";
      readonly challenge: Challenge;
      readonly delayS: number;
      /** Score of the round, once it is over. */
      readonly score: RoundScore | null;
    };

/** The challenge of the page's `#challenge=` hash, or why the link is unusable. */
function readChallengeHash(): { state: ChallengeState | null; invalid: boolean } {
  const decoded = decodeChallenge(window.location.hash);
  if (decoded === null) return { state: null, invalid: false };
  if (!decoded.ok) return { state: null, invalid: true };
  const { challenge } = decoded;
  return {
    state: { phase: "lobby", challenge, checksumOk: checksumMatches(challenge) },
    invalid: false,
  };
}

/** Presses the start button of the drill's configuration on screen. */
function clickStart(): void {
  document.querySelector<HTMLButtonElement>('.screen.config button.start[type="submit"]')?.click();
}

/** Drills whose tree label alone is ambiguous outside the tree (T115). */
const CHALLENGE_LABELS: Partial<Record<Challenge["drill"], string>> = {
  "vim-motion": "Vim Movimento",
  "vim-edit": "Vim Edição",
  "gdb-commands": "GDB Comandos",
  "gdb-output": "GDB Saída",
  "regex-practice": "Regex Prática",
  typing: "Digitação Código",
  text: "Digitação Texto",
  icpc: "ICPC Placar",
};

/** Name of a challenge drill in the lobby and in the copied result. */
export function challengeLabel(drill: Challenge["drill"]): string {
  const mode = calcMode(drill);
  if (mode !== null) return MODES[mode].label;
  const label = CHALLENGE_LABELS[drill];
  if (label !== undefined) return label;
  const entry = itemById(drill);
  return entry.ariaLabel ?? entry.label;
}

function copyText(text: string): void {
  try {
    void navigator.clipboard.writeText(text).catch(() => undefined);
  } catch {
    // No clipboard here: nothing to copy to.
  }
}

/** The absolute link of a `#challenge=` hash on this page. */
function linkOf(hash: string): string {
  return window.location.origin + window.location.pathname + hash;
}

export function App({ clock, store, newSeed, narrow, fetchData }: AppProps): ReactNode {
  const [opened] = useState(readChallengeHash);
  const [challenge, setChallenge] = useState<ChallengeState | null>(opened.state);
  const [invalidLink, setInvalidLink] = useState(opened.invalid);
  // The hash is read once and then cleared from the address bar, as in T58.
  // Retired #kactl addresses are normalized to #lib... on initial load (T153 AC-1).
  useEffect(() => {
    if (window.location.hash.startsWith("#challenge=")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      return;
    }
    const redirected = redirectKactlHash(window.location.hash);
    if (redirected !== null) window.history.replaceState(null, "", redirected);
  }, []);
  // Read by callbacks that must not be recreated when the challenge changes.
  const challengeRef = useRef<ChallengeState | null>(challenge);
  useEffect(() => {
    challengeRef.current = challenge;
  });
  // Bumped when a challenge round is left, so the drill's screen starts afresh.
  const [mountKey, setMountKey] = useState(0);
  const [settings, setSettings] = useState<StoredSettings>(() => loadSettings(store));
  const [adaptive, setAdaptive] = useState<AdaptiveSettings>(() => loadAdaptiveSettings(store));
  const [deckRev, setDeckRev] = useState(0);
  const [prefs, setPrefs] = useState<ShellPrefs>(() => loadPrefs(store));
  const [item, setItem] = useState<ItemId>(
    () => hashItem() ?? firstItem(loadPrefs(store), settings.mode),
  );
  // The home screen shows in the panel, with no item marked, until one is chosen.
  const [home, setHome] = useState(() => hashItem() === null);
  // The home screen's Enter starts block 1 of the daily plan.
  const [autoStart, setAutoStart] = useState(false);
  const [screen, setScreen] = useState<Screen>({ name: "menu" });
  // A typing or Vim round is being played: the tree hides.
  const [running, setRunning] = useState(false);
  // Keep focus on the active Digitação tab after keyboard/click tab switching (T87 AC-6).
  const [focusTypingTab, setFocusTypingTab] = useState(false);
  // Lesson to open when jumping to Aprender from a "Comandos" panel (T20 AC-5, T25 AC-6).
  const [learnLesson, setLearnLesson] = useState<string | null>(null);
  const [gdbLesson, setGdbLesson] = useState<string | null>(null);
  const [shellLesson, setShellLesson] = useState<string | null>(null);
  const [regexLesson, setRegexLesson] = useState<string | null>(null);
  // Section to focus when jumping to Evolução from an item's history (T23 AC-5).
  const [progressFocus, setProgressFocus] = useState<string | null>(null);
  // Ephemeral lesson focus when opening Edição via Aprender -> Treinar (T92 AC-5).
  const [editPractice, setEditPractice] = useState<EditPracticeFocus | null>(null);
  const [gdbCmdPractice, setGdbCmdPractice] = useState<GdbCmdPracticeFocus | null>(null);
  const [gdbOutPractice, setGdbOutPractice] = useState<GdbOutPracticeFocus | null>(null);
  const [shellCmdPractice, setShellCmdPractice] = useState<ShellPracticeFocus | null>(null);
  const [regexPractice, setRegexPractice] = useState<RegexPracticeFocus | null>(null);
  // Library entry id to start typing directly when opened via "Treinar digitação" (T152 AC-2).
  const [notebookTemplateId, setNotebookTemplateId] = useState<string | null>(null);
  const isNarrow = useMedia("(max-width: 48rem)", narrow);
  const touch = useMedia("(hover: none) and (pointer: coarse)");

  // The old per-round results become events, once (T22).
  useEffect(() => {
    migrate(store, clock.wallTime());
  }, [store, clock]);

  const updatePrefs = useCallback(
    (patch: Partial<ShellPrefs>) => {
      setPrefs((prev) => {
        const next = { ...prev, ...patch };
        savePrefs(store, next);
        return next;
      });
    },
    [store],
  );

  const updateAdaptive = useCallback(
    (patch: Partial<AdaptiveSettings>) => {
      setAdaptive((prev) => {
        const next = { ...prev, ...patch };
        saveAdaptiveSettings(store, next);
        return next;
      });
    },
    [store],
  );

  const updateSettings = useCallback(
    (updater: StoredSettings | ((prev: StoredSettings) => StoredSettings)) => {
      setSettings((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        saveSettings(store, next);
        return next;
      });
    },
    [store],
  );

  const nowWall = clock.wallTime();
  // Read again each time the menu shows or the deck changes, so the last session counts.
  const history = useMemo(
    () => (screen.name === "menu" && deckRev >= 0 ? loadHistory(store) : []),
    [screen.name, store, deckRev],
  );
  const reviewDeck = useMemo(
    () => syncReviewDeck(store, history, nowWall),
    [store, history, nowWall],
  );
  const dueCards = useMemo(() => dueReviewCards(reviewDeck, nowWall), [reviewDeck, nowWall]);
  const dueCalcCards = useMemo(
    () => dueCards.filter((c): c is CalcReviewCard => c.kind === "calc"),
    [dueCards],
  );
  const dueVimCards = useMemo(
    () => dueCards.filter((c): c is VimReviewCard => c.kind === "vim-motion"),
    [dueCards],
  );
  const dueGdbCards = useMemo(
    () =>
      dueCards.filter(
        (c): c is GdbReviewCard =>
          c.kind === "gdb-cmd" || c.kind === "gdb-out" || c.kind === "gdb-session",
      ),
    [dueCards],
  );
  const reviewCount = dueCards.length;
  const matched = matchingSessions(
    history,
    settings.mode,
    effectiveModeParams(settings, settings.mode),
    settings.durationS * 1000,
  );
  const rounds: RoundPoint[] = matched.map((r) => ({
    at: r.finishedAt,
    score: r.log.filter((a) => a.outcome === "correct").length,
  }));
  const modePoints: RoundPoint[] = matched.map((r) => {
    const correct = r.log.filter((a) => a.outcome === "correct").length;
    const minutes = r.durationMs / 60_000;
    return { at: r.finishedAt, score: minutes > 0 ? correct / minutes : correct };
  });
  const modePlateau = detectPlateau(modePoints);
  const modeEvents = useMemo(
    () => history.filter((s) => s.mode === settings.mode).flatMap(sessionEvents),
    [history, settings.mode],
  );
  const modeRecommendations = useMemo(
    () =>
      recommendForDrill({
        drillId: settings.mode,
        plateau: modePlateau,
        events: modeEvents,
        kcs: kcStats(modeEvents),
        now: nowWall,
        labelOfKc: skillLabel,
      }),
    [settings.mode, modePlateau, modeEvents, nowWall],
  );

  const references = useMemo<References>(
    () => ({
      isOpen: (id) => prefs.open.includes(id),
      setOpen: (id, open) => {
        updatePrefs({ open: open ? [...prefs.open, id] : prefs.open.filter((x) => x !== id) });
      },
    }),
    [prefs.open, updatePrefs],
  );

  // Whether the drill's own screen is on a round or on its result (T111).
  const onRound = useRef(false);

  const leaveChallenge = useCallback(() => {
    if (challengeRef.current !== null) setMountKey((n) => n + 1);
    onRound.current = false;
    setChallenge(null);
    setInvalidLink(false);
  }, []);

  /** A drill going from its round back to the configuration ends the challenge (T111). */
  const handleDrillRunning = useCallback(
    (isRunning: boolean) => {
      const left = onRound.current && !isRunning;
      onRound.current = isRunning;
      setRunning(isRunning);
      if (left && challengeRef.current?.phase === "play") leaveChallenge();
    },
    [leaveChallenge],
  );

  const handleRunning = useCallback(
    (isRunning: boolean) => {
      if (isRunning) setFocusTypingTab(false);
      handleDrillRunning(isRunning);
    },
    [handleDrillRunning],
  );

  const choose = (id: ItemId) => {
    leaveChallenge();
    const mode = modeOf(id);
    if (mode !== null) setSettings((s) => ({ ...s, mode }));
    const drill = VIM_DRILLS[id];
    if (drill !== undefined) chooseVimDrill(store, drill);
    if (id !== "vim-learn") setLearnLesson(null);
    if (id !== "gdb-learn") setGdbLesson(null);
    if (id !== "shell-learn") setShellLesson(null);
    if (id !== "regex-learn") setRegexLesson(null);
    if (id !== "progress") setProgressFocus(null);
    if (id !== "notebook") setNotebookTemplateId(null);
    setEditPractice(null);
    setGdbCmdPractice(null);
    setGdbOutPractice(null);
    setShellCmdPractice(null);
    setRegexPractice(null);
    setFocusTypingTab(false);
    setItem(id);
    setHome(false);
    setAutoStart(false);
    updatePrefs({ item: id });
    setRunning(false);
    setScreen({ name: "menu" });
  };

  const selectGroupTab = (id: ItemId) => {
    choose(id);
    setFocusTypingTab(true);
  };

  const selectTypingTab = (tab: TypingTabId) => {
    selectGroupTab(tab);
  };

  const selectRefTab = (tab: RefTabId) => {
    const target = REF_HASHES[tab];
    if (window.location.hash !== target) window.history.pushState(null, "", target);
    selectGroupTab(tab);
  };

  const trainLibraryTemplate = (id: string) => {
    choose("notebook");
    setNotebookTemplateId(id);
  };

  // A `#<lang>...`, `#kactl...` or `#lib...` link opens the reference on that view (T46 AC-6, T101 AC-3).
  const latestChoose = useRef(choose);
  useEffect(() => {
    latestChoose.current = choose;
  });
  useEffect(() => {
    const onHash = () => {
      const redirected = redirectKactlHash(window.location.hash);
      if (redirected !== null) window.history.replaceState(null, "", redirected);
      const id = hashItem();
      if (id !== null) latestChoose.current(id);
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
    };
  }, []);

  const backToMode = () => {
    choose(settings.mode);
  };

  const goHome = () => {
    leaveChallenge();
    setFocusTypingTab(false);
    setHome(true);
    setAutoStart(false);
    setRunning(false);
    setScreen({ name: "menu" });
  };

  const startHome = (next: NextTraining) => {
    if (next.kind === "daily") {
      choose("daily");
      setAutoStart(true);
    } else if (next.kind === "path") {
      choose("typing-learn");
    } else {
      setHome(false);
      start();
    }
  };

  const start = () => {
    leaveChallenge();
    saveSettings(store, settings);
    let params: JsonValue = effectiveModeParams(settings, settings.mode);
    if (settings.mode === "review") {
      // Due FSRS calculation cards come from the deck at start, never from settings.
      const deck = syncReviewDeck(store, loadHistory(store), clock.wallTime());
      const items = dueReviewCards(deck, clock.wallTime())
        .filter((c): c is CalcReviewCard => c.kind === "calc")
        .map((c) => c.item);
      if (items.length === 0) {
        choose("review");
        return;
      }
      params = { items };
    }
    const session = startSession(
      sessionConfig(settings.mode, params, settings, newSeed()),
      clock.now(),
    );
    setItem(settings.mode);
    setHome(false);
    setScreen((prev) => ({
      name: "game",
      mode: settings.mode,
      session,
      run: prev.name === "game" ? prev.run + 1 : 1,
    }));
  };

  /** Opens the round of a challenge: calculation modes here, other drills on their own screen. */
  const startChallenge = (c: Challenge, delayS: number) => {
    setChallenge({ phase: "play", challenge: c, delayS, score: null });
    onRound.current = false;
    setHome(false);
    setRunning(false);
    const mode = calcMode(c.drill);
    if (mode === null) {
      const vimDrill = VIM_DRILLS[c.drill];
      if (vimDrill !== undefined) chooseVimDrill(store, vimDrill);
      setItem(c.drill);
      setScreen({ name: "menu" });
      return;
    }
    const { durationS, ...params } = c.config as Record<string, JsonValue>;
    const session = startSession(
      {
        generator: MODES[mode].generator,
        params: params,
        durationMs: Number(durationS) * 1000,
        seed: c.seed,
      },
      clock.now(),
    );
    setItem(mode);
    setScreen((prev) => ({
      name: "game",
      mode,
      session,
      run: prev.name === "game" ? prev.run + 1 : 1,
    }));
  };

  // Outside Cálculo the drill opens on its configuration: start the round (T93).
  const startedChallenge = useRef<Challenge | null>(null);
  useEffect(() => {
    if (challenge?.phase !== "play" || startedChallenge.current === challenge.challenge) return;
    startedChallenge.current = challenge.challenge;
    clickStart();
  }, [challenge]);

  // After a challenge the drill asks for a seed to play again or to leave. If it
  // stays on a round it is playing again: remount it outside the challenge and
  // start a normal round (T111).
  const [seedsAfterScore, setSeedsAfterScore] = useState(0);
  const startAfterMount = useRef(false);
  useEffect(() => {
    if (!onRound.current || challengeRef.current?.phase !== "play") return;
    startAfterMount.current = true;
    leaveChallenge();
  }, [seedsAfterScore, leaveChallenge]);
  useEffect(() => {
    if (!startAfterMount.current) return;
    startAfterMount.current = false;
    clickStart();
  }, [mountKey]);

  // A challenge link pasted while the page is open only changes the hash (T93).
  useEffect(() => {
    const onHash = () => {
      const read = readChallengeHash();
      if (read.state === null && !read.invalid) return;
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      setChallenge(read.state);
      setInvalidLink(read.invalid);
      setRunning(false);
      setScreen({ name: "menu" });
    };
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  // Stable for the whole game, so the game screen's timer is not reset.
  const gameMode = screen.name === "game" ? screen.mode : settings.mode;
  const finish = useCallback(
    (session: FinishedSession<JsonValue>) => {
      const mode = gameMode;
      const { durationMs, seed, params } = session.config;
      const finishedAt = clock.wallTime();
      const record: SessionRecord = {
        version: 1,
        mode,
        finishedAt,
        durationMs,
        seed,
        params,
        log: session.log,
      };
      appendSession(store, record);
      const allEvents = loadAllEvents(store);
      recordSessionReview(store, record, allEvents, finishedAt);
      const currentAdaptive = loadAdaptiveSettings(store);
      const currentSettings = loadSettings(store);
      const inChallenge = challengeRef.current?.phase === "play";
      if (inChallenge) {
        const correct = session.log.filter((a) => a.outcome === "correct").length;
        const skipped = session.log.filter((a) => a.outcome === "skipped").length;
        const score: RoundScore = {
          score: correct,
          detail: `${String(correct)}/${String(correct + skipped)}`,
        };
        setChallenge((prev) => (prev?.phase === "play" ? { ...prev, score } : prev));
      }
      if (
        !inChallenge &&
        (mode === "arithmetic" || mode === "estimation" || mode === "sums") &&
        currentAdaptive.autoLevel[mode] &&
        !currentSettings.all[mode]
      ) {
        const elo = replayElo(allEvents, finishedAt);
        const modeRatings = Object.entries(elo.users)
          .filter(([kc]) => kc.startsWith(`${mode}.`))
          .map(([, entry]) => entry.rating);
        const userRating =
          modeRatings.length > 0
            ? modeRatings.reduce((a, b) => a + b, 0) / modeRatings.length
            : INITIAL_ELO;
        const count = drillLevelCount(mode);
        const ratings = defaultLevelRatings(count);
        updateSettings((prev) => {
          const curLevel =
            mode === "arithmetic"
              ? levelOfArithmetic(prev.arithmetic)
              : mode === "estimation"
                ? levelOfEstimation(prev.estimation)
                : levelOfSums(prev.sums);
          const nextLevel = chooseNextLevel({
            currentLevel: curLevel,
            userRating,
            levelRatings: ratings,
            targetAccuracy: currentAdaptive.targetAccuracy,
          });
          return mode === "arithmetic"
            ? { ...prev, arithmetic: arithmeticForLevel(nextLevel, prev.arithmetic) }
            : mode === "estimation"
              ? { ...prev, estimation: estimationForLevel(nextLevel) }
              : { ...prev, sums: sumsForLevel(nextLevel) };
        });
      }
      setDeckRev((n) => n + 1);
      const best = Math.max(0, ...scoresOf(loadHistory(store), mode, params, durationMs));
      setScreen({ name: "results", mode, log: session.log, seed, durationMs, best });
    },
    [clock, store, gameMode, updateSettings],
  );

  const abort = useCallback(() => {
    leaveChallenge();
    setScreen({ name: "menu" });
  }, [leaveChallenge]);

  const onResultKey = (e: KeyboardEvent) => {
    if (screen.name !== "results") return;
    if (e.key === "Escape") abort();
    else if (e.key === "Enter" && !isControl(e.target)) start();
    else return;
    e.preventDefault();
  };

  const tree: TreeState | null =
    screen.name === "menu" && !running
      ? {
          item: home ? null : item,
          closed: prefs.closed,
          reviewCount,
          touch,
          onChoose: choose,
          onFolder: (folder, open) => {
            const others = prefs.closed.filter((f) => f !== folder);
            updatePrefs({ closed: open ? others : [...others, folder] });
          },
          onStart: () => {
            if (home) return;
            if (modeOf(item) === null) {
              const startBtn = document.querySelector<HTMLButtonElement>(
                '.screen.config button.start[type="submit"]:not(:disabled)',
              );
              if (startBtn !== null) {
                startBtn.click();
                return;
              }
              document
                .querySelector<HTMLElement>(
                  "[data-panel=area] textarea, [data-panel=area] input, [data-panel=area] [data-autofocus]",
                )
                ?.focus();
            } else if (configErrors(settings, reviewCount).length === 0) {
              start();
            }
          },
          onBack: () => {
            if (!home && modeOf(item) === null) backToMode();
          },
        }
      : null;

  // In a challenge round the drill's screen gets the challenge's config and seed (T93).
  const playing = challenge?.phase === "play" ? challenge : null;
  const viewStore = useMemo(
    () =>
      playing === null
        ? store
        : challengeStore(store, playing.challenge.drill, playing.challenge.config, (score) => {
            setChallenge((prev) => (prev?.phase === "play" ? { ...prev, score } : prev));
          }),
    // The score is not a dependency: the store must stay the same across the round.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [store, playing?.challenge],
  );
  const viewSeed =
    playing === null
      ? newSeed
      : playing.score === null
        ? () => playing.challenge.seed
        : () => {
            setSeedsAfterScore((n) => n + 1);
            return newSeed();
          };

  let panel: ReactNode;
  let right: ReactNode = "rodada em andamento";
  switch (screen.name) {
    case "game": {
      panel = (
        <GameScreen
          key={screen.run}
          initial={screen.session}
          clock={clock}
          mode={screen.mode}
          onFinish={finish}
          onAbort={abort}
          onRestart={start}
        />
      );
      break;
    }
    case "results":
      right = `${String(Math.round(screen.durationMs / 1000))} s`;
      panel = (
        <>
          <ResultsScreen
            log={screen.log}
            mode={screen.mode}
            seed={screen.seed}
            durationMs={screen.durationMs}
            best={screen.best}
            onPlayAgain={start}
            onConfigure={abort}
            onReview={() => {
              choose("review");
            }}
          />
          {challengeResult()}
        </>
      );
      break;
    case "menu":
      if (!running) right = <Brand />;
      panel = menuPanel();
      break;
  }

  /** Comparison and sharing block of a finished challenge round (T93). */
  function challengeResult(): ReactNode {
    if (challenge?.phase !== "play" || challenge.score === null) return null;
    const { challenge: c, score } = challenge;
    return (
      <ChallengeResult
        score={score.score}
        detail={score.detail}
        rival={c.rival}
        delayS={challenge.delayS}
        drillLabel={challengeLabel(c.drill)}
        configLabel={challengeConfigLabel(c.drill, c.config)}
        onCopy={copyText}
        onChallenge={(name) => {
          // Same seed and config; the score of this round becomes the rival's.
          copyText(
            linkOf(
              encodeChallenge({
                v: 1,
                drill: c.drill,
                config: c.config,
                seed: c.seed,
                checksum: c.checksum,
                author: name,
                rival: { name, score: score.score, detail: score.detail },
              }),
            ),
          );
        }}
        onAgain={() => {
          if (calcMode(c.drill) !== null) start();
          else leaveChallenge();
        }}
      />
    );
  }

  function menuPanel(): ReactNode {
    if (challenge?.phase === "lobby") {
      const { challenge: c, checksumOk } = challenge;
      return (
        <ChallengeLobby
          challenge={c}
          clock={clock}
          drillLabel={challengeLabel(c.drill)}
          configLabel={challengeConfigLabel(c.drill, c.config)}
          durationMs={challengeDurationMs(c.drill, c.config)}
          checksumOk={checksumOk}
          onStart={(delayS) => {
            startChallenge(c, delayS);
          }}
          onCancel={leaveChallenge}
        />
      );
    }
    const body = drillPanel();
    const playing = challenge?.phase === "play";
    const withEntry = !home && !running && !playing && isChallengeDrill(item);
    return (
      <>
        {invalidLink ? <Notice tone="warning">Link de desafio inválido.</Notice> : null}
        <Fragment key={mountKey}>{body}</Fragment>
        {withEntry ? (
          <ChallengeEntry
            key={item}
            drill={item}
            currentConfig={() => currentChallengeConfig(item, settings, store)}
            clock={clock}
            newSeed={newSeed}
            onCopy={(hash) => {
              copyText(linkOf(hash));
            }}
            onEnter={(c) => {
              setChallenge({ phase: "lobby", challenge: c, checksumOk: true });
            }}
          />
        ) : null}
        {playing ? challengeResult() : null}
      </>
    );
  }

  function drillPanel(): ReactNode {
    if (home) {
      return (
        <HomeScreen
          store={store}
          clock={clock}
          fetchData={fetchData}
          lastMode={settings.mode}
          durationS={settings.durationS}
          onStart={startHome}
          onAgenda={() => {
            choose("contests");
          }}
        />
      );
    }
    const drill = VIM_DRILLS[item];
    if (drill !== undefined) {
      return (
        <VimScreen
          key={item}
          clock={clock}
          store={viewStore}
          newSeed={viewSeed}
          onBack={backToMode}
          onRunning={handleRunning}
          onLearn={(lessonId) => {
            setLearnLesson(lessonId ?? null);
            choose("vim-learn");
          }}
          onPractice={(targetDrill, focus) => {
            choose(targetDrill === "motion" ? "vim-motion" : "vim-edit");
            if (targetDrill === "edit" && focus !== undefined) {
              setEditPractice(focus);
            }
          }}
          onProgress={(sectionId) => {
            setProgressFocus(sectionId);
            choose("progress");
          }}
          initialLesson={learnLesson}
          readOnly={touch}
          editPractice={editPractice}
          onExitEditPractice={() => {
            setEditPractice(null);
          }}
          onSelectTab={(tab) => {
            selectGroupTab(
              tab === "learn" ? "vim-learn" : tab === "motion" ? "vim-motion" : "vim-edit",
            );
          }}
          autoFocusTab={focusTypingTab}
        />
      );
    }
    const gdbDrill = GDB_DRILLS[item];
    if (gdbDrill !== undefined) {
      return (
        <GdbScreen
          key={item}
          drill={gdbDrill}
          clock={clock}
          store={viewStore}
          newSeed={viewSeed}
          onBack={backToMode}
          onRunning={handleRunning}
          onLearn={(lessonId) => {
            setGdbLesson(lessonId ?? null);
            choose("gdb-learn");
          }}
          onPractice={(focus) => {
            choose("gdb-commands");
            if (focus !== undefined) setGdbCmdPractice(focus);
          }}
          onPracticeOutput={(focus) => {
            choose("gdb-output");
            if (focus !== undefined) setGdbOutPractice(focus);
          }}
          onProgress={(sectionId) => {
            setProgressFocus(sectionId);
            choose("progress");
          }}
          commandPractice={gdbCmdPractice}
          onExitCommandPractice={() => {
            setGdbCmdPractice(null);
          }}
          outputPractice={gdbOutPractice}
          onExitOutputPractice={() => {
            setGdbOutPractice(null);
          }}
          initialLesson={gdbLesson}
          onSelectTab={(tab) => {
            selectGroupTab(gdbItem(tab));
          }}
          autoFocusTab={focusTypingTab}
        />
      );
    }
    const shellDrill = SHELL_DRILLS[item];
    if (shellDrill !== undefined) {
      return (
        <ShellScreen
          key={item}
          drill={shellDrill}
          clock={clock}
          store={viewStore}
          newSeed={viewSeed}
          onBack={backToMode}
          onRunning={handleRunning}
          onLearn={(lessonId) => {
            setShellLesson(lessonId ?? null);
            choose("shell-learn");
          }}
          onPractice={(focus) => {
            choose("shell-commands");
            if (focus !== undefined) setShellCmdPractice(focus);
          }}
          onProgress={(sectionId) => {
            setProgressFocus(sectionId);
            choose("progress");
          }}
          commandPractice={shellCmdPractice}
          onExitCommandPractice={() => {
            setShellCmdPractice(null);
            setRegexPractice(null);
          }}
          initialLesson={shellLesson}
          onSelectTab={(tab) => {
            selectGroupTab(tab === "learn" ? "shell-learn" : "shell-commands");
          }}
          autoFocusTab={focusTypingTab}
        />
      );
    }
    const regexDrill = REGEX_DRILLS[item];
    if (regexDrill !== undefined) {
      return (
        <RegexScreen
          key={item}
          drill={regexDrill}
          clock={clock}
          store={viewStore}
          newSeed={viewSeed}
          onBack={backToMode}
          onRunning={handleRunning}
          onLearn={(lessonId) => {
            setRegexLesson(lessonId ?? null);
            choose("regex-learn");
          }}
          onPractice={(focus) => {
            choose("regex-practice");
            if (focus !== undefined) setRegexPractice(focus);
          }}
          onProgress={(sectionId) => {
            setProgressFocus(sectionId);
            choose("progress");
          }}
          practiceFocus={regexPractice}
          onExitPractice={() => {
            setRegexPractice(null);
          }}
          initialLesson={regexLesson}
          onSelectTab={(tab) => {
            selectGroupTab(tab === "learn" ? "regex-learn" : "regex-practice");
          }}
          autoFocusTab={focusTypingTab}
        />
      );
    }
    switch (item) {
      case "compile-read":
        return (
          <CompileScreen
            clock={clock}
            store={viewStore}
            newSeed={viewSeed}
            onBack={backToMode}
            onRunning={handleDrillRunning}
            onSelectTab={selectGroupTab}
            autoFocusTab={focusTypingTab}
          />
        );
      case "wa-hunt":
        return (
          <WaScreen
            clock={clock}
            store={viewStore}
            newSeed={viewSeed}
            onBack={backToMode}
            onRunning={handleDrillRunning}
            onSelectTab={selectGroupTab}
            autoFocusTab={focusTypingTab}
          />
        );
      case "typing":
        return (
          <TypingScreen
            clock={clock}
            store={viewStore}
            newSeed={viewSeed}
            onBack={backToMode}
            onRunning={handleRunning}
            onProgress={() => {
              setProgressFocus("typing");
              choose("progress");
            }}
            onSelectTab={selectTypingTab}
            autoFocusTab={focusTypingTab}
          />
        );
      case "text":
        return (
          <TextTypingScreen
            clock={clock}
            store={viewStore}
            newSeed={viewSeed}
            onBack={backToMode}
            onRunning={handleRunning}
            onProgress={() => {
              setProgressFocus("text");
              choose("progress");
            }}
            onSelectTab={selectTypingTab}
            autoFocusTab={focusTypingTab}
          />
        );
      case "typing-weak":
        return (
          <WeakTypingScreen
            clock={clock}
            store={viewStore}
            newSeed={viewSeed}
            onBack={backToMode}
            onRunning={handleRunning}
            onOpenText={() => {
              choose("text");
            }}
            onSelectTab={selectTypingTab}
            autoFocusTab={focusTypingTab}
          />
        );
      case "notebook":
        return (
          <NotebookTypingScreen
            clock={clock}
            store={viewStore}
            newSeed={viewSeed}
            initialTemplateId={notebookTemplateId}
            onConsumeInitial={() => {
              setNotebookTemplateId(null);
            }}
            onBack={backToMode}
            onRunning={handleRunning}
            onSelectTab={selectTypingTab}
            autoFocusTab={focusTypingTab}
          />
        );
      case "typing-learn":
        return (
          <TypingLearnScreen
            clock={clock}
            store={viewStore}
            newSeed={viewSeed}
            onBack={backToMode}
            onRunning={handleRunning}
            onSelectTab={selectTypingTab}
            autoFocusTab={focusTypingTab}
          />
        );
      case "ref-cpp":
        return (
          <RefScreen
            key="cpp"
            lang="cpp"
            onSelectTab={selectRefTab}
            autoFocusTab={focusTypingTab}
          />
        );
      case "ref-py":
        return (
          <RefScreen key="py" lang="py" onSelectTab={selectRefTab} autoFocusTab={focusTypingTab} />
        );
      case "ref-lib":
        return (
          <LibraryScreen
            onSelectTab={selectRefTab}
            autoFocusTab={focusTypingTab}
            onTrainTyping={trainLibraryTemplate}
          />
        );
      case "contests":
        return <ContestsScreen clock={clock} store={store} fetchData={fetchData} />;
      case "data":
        return (
          <div className="screen data">
            <PanelTitle title="Dados">Exporte ou importe tudo o que o app guarda.</PanelTitle>
            <div data-panel="options">
              <DataPanel store={store} clock={clock} />
            </div>
          </div>
        );
      case "daily":
        return (
          <DailyScreen
            store={store}
            clock={clock}
            newSeed={newSeed}
            onRunning={setRunning}
            autoStart={autoStart}
            onChooseItem={(targetId, level) => {
              if (level !== undefined) {
                if (targetId === "vim-motion" && isMotionLevel(level)) {
                  const cur = loadVimSettings(store);
                  saveVimSettings(store, { ...cur, level });
                } else if (targetId === "vim-edit" && isEditLevel(level)) {
                  const cur = loadVimEditSettings(store);
                  saveVimEditSettings(store, { ...cur, level });
                } else if (targetId === "gdb-commands" && isGdbCmdLevel(level)) {
                  const cur = loadGdbSettings(store);
                  saveGdbSettings(store, { ...cur, level });
                } else if (targetId === "gdb-output" && isGdbOutDrillLevel(level)) {
                  const cur = loadGdbOutSettings(store);
                  saveGdbOutSettings(store, { ...cur, level });
                } else if (targetId === "shell-commands" && isShellLevel(level)) {
                  const cur = loadShellSettings(store);
                  saveShellSettings(store, { ...cur, level });
                } else if (targetId === "regex-practice" && isRegexLevel(level)) {
                  const cur = loadRegexSettings(store);
                  saveRegexSettings(store, { ...cur, level });
                } else if (targetId === "arithmetic") {
                  updateSettings((prev) => ({
                    ...prev,
                    all: { ...prev.all, arithmetic: false },
                    arithmetic: arithmeticForLevel(level, prev.arithmetic),
                  }));
                } else if (targetId === "estimation") {
                  updateSettings((prev) => ({
                    ...prev,
                    all: { ...prev.all, estimation: false },
                    estimation: estimationForLevel(level),
                  }));
                } else if (targetId === "sums") {
                  updateSettings((prev) => ({
                    ...prev,
                    all: { ...prev.all, sums: false },
                    sums: sumsForLevel(level),
                  }));
                }
              }
              choose(targetId);
            }}
          />
        );
      case "progress":
        return (
          <ProgressScreen
            store={store}
            clock={clock}
            focusItem={progressFocus}
            onLearn={(lessonId) => {
              if (gdbLessonById(lessonId) !== undefined) {
                choose("gdb-learn");
                setGdbLesson(lessonId);
                return;
              }
              setLearnLesson(lessonId);
              choose("vim-learn");
            }}
          />
        );
      case "stl":
        return (
          <StlScreen
            clock={clock}
            store={viewStore}
            newSeed={viewSeed}
            onBack={backToMode}
            onRunning={handleDrillRunning}
            onSelectTab={selectGroupTab}
            autoFocusTab={focusTypingTab}
          />
        );
      case "guide": {
        const lessonSetters: Readonly<Record<GuideLearnItem, (id: string | null) => void>> = {
          "vim-learn": setLearnLesson,
          "gdb-learn": setGdbLesson,
          "shell-learn": setShellLesson,
          "regex-learn": setRegexLesson,
        };
        const openGuideLink = (link: GuideLink) => {
          if (link.kind === "lesson") lessonSetters[link.item](link.lesson);
          choose(link.item);
        };
        return (
          <GuideScreen
            store={store}
            onOpenLink={openGuideLink}
            onSelectTab={selectGroupTab}
            autoFocusTab={focusTypingTab}
          />
        );
      }
      case "icpc":
        return (
          <IcpcScreen
            clock={clock}
            store={viewStore}
            newSeed={viewSeed}
            onBack={backToMode}
            onRunning={handleDrillRunning}
            onSelectTab={selectGroupTab}
            autoFocusTab={focusTypingTab}
          />
        );
      default: {
        const autoDrill: AutoLevelDrill | null =
          settings.mode === "arithmetic" ||
          settings.mode === "estimation" ||
          settings.mode === "sums"
            ? settings.mode
            : null;
        const autoLevelCurrent =
          autoDrill === "arithmetic"
            ? levelOfArithmetic(settings.arithmetic)
            : autoDrill === "estimation"
              ? levelOfEstimation(settings.estimation)
              : autoDrill === "sums"
                ? levelOfSums(settings.sums)
                : undefined;
        return (
          <ConfigScreen
            settings={settings}
            reviewCount={settings.mode === "review" ? dueCalcCards.length : reviewCount}
            onChange={updateSettings}
            onStart={start}
            rounds={rounds}
            now={nowWall}
            plateau={modePlateau}
            onProgress={() => {
              setProgressFocus(settings.mode);
              choose("progress");
            }}
            autoLevel={autoDrill !== null ? adaptive.autoLevel[autoDrill] : false}
            autoLevelCurrent={autoLevelCurrent}
            autoLevelTotal={autoDrill !== null ? drillLevelCount(autoDrill) : undefined}
            targetAccuracy={adaptive.targetAccuracy}
            onAutoLevelChange={
              autoDrill !== null
                ? (enabled) => {
                    updateAdaptive({
                      autoLevel: { ...adaptive.autoLevel, [autoDrill]: enabled },
                    });
                  }
                : undefined
            }
            onTargetAccuracyChange={(targetAccuracy) => {
              updateAdaptive({ targetAccuracy });
            }}
            recommendations={modeRecommendations}
            vimReviewCards={settings.mode === "review" ? dueVimCards : []}
            gdbReviewCards={settings.mode === "review" ? dueGdbCards : []}
            onMarkVimCard={(cardId, rating) => {
              reviewVimCardAttempt(store, cardId, rating, clock.wallTime());
              setDeckRev((n) => n + 1);
            }}
          />
        );
      }
    }
  }

  const exitHint: Hint | null =
    screen.name === "game"
      ? ROUND_EXIT_HINT
      : screen.name === "menu" && running
        ? VIM_DRILLS[item] !== undefined
          ? VIM_EXIT_HINT
          : ROUND_EXIT_HINT
        : null;

  return (
    <ReferencesContext.Provider value={references}>
      <Shell
        right={right}
        exitHint={exitHint}
        tree={tree}
        narrow={isNarrow}
        onHome={goHome}
        collapsed={prefs.collapsed}
        onCollapsed={(collapsed) => {
          updatePrefs({ collapsed });
        }}
        onKey={onResultKey}
      >
        {panel}
      </Shell>
    </ReferencesContext.Provider>
  );
}
