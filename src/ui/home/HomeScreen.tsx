import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { buildAgenda, formatCountdown } from "../../contests/agenda";
import { parseSnapshot, type Contest } from "../../contests/model";
import { loadContestsPrefs } from "../../contests/prefs";
import type { Clock } from "../../core/clock";
import { MODES, type Mode } from "../../modes";
import { replayElo } from "../../stats/elo";
import { buildDailyPlan } from "../../stats/recommend";
import { loadAdaptiveSettings } from "../../storage/adaptive";
import { loadAllEvents } from "../../storage/events";
import { loadHistory, type KeyValueStore } from "../../storage/history";
import { dueReviewCards, syncReviewDeck } from "../../storage/review";
import { skillLabel } from "../format";
import { durationText, nextTraining, type NextTraining } from "./next";
import { daysText, trendText, weakestText, weekSummary } from "./summary";
import "./home.css";

export type HomeScreenProps = {
  readonly store: KeyValueStore;
  readonly clock: Clock;
  readonly fetchData?: typeof fetch;
  readonly lastMode: Mode;
  readonly durationS: number;
  readonly onStart: (next: NextTraining) => void;
  readonly onAgenda: () => void;
};

const UPCOMING_SHOWN = 5;
const CONTROLS = new Set(["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"]);

type Load =
  | { readonly kind: "loading" }
  | { readonly kind: "missing" }
  | {
      readonly kind: "ready";
      readonly contests: readonly Contest[];
    };

const dayParts = new Intl.DateTimeFormat("pt-BR", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const whenParts = new Intl.DateTimeFormat("pt-BR", {
  weekday: "short",
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Local calendar day as `YYYY-MM-DD`, the same key the agenda uses. */
function dayKey(ms: number): string {
  const parts = new Map(dayParts.formatToParts(ms).map((p) => [p.type, p.value]));
  return `${parts.get("year")}-${parts.get("month")}-${parts.get("day")}`;
}

/** `sáb 14/03 14:35`. */
function whenText(ms: number): string {
  const parts = new Map(whenParts.formatToParts(ms).map((p) => [p.type, p.value]));
  const weekday = (parts.get("weekday") ?? "").replace(/\.$/, "");
  return `${weekday} ${parts.get("day")}/${parts.get("month")} ${parts.get("hour")}:${parts.get("minute")}`;
}

function contestsUrl(): string {
  return `${import.meta.env.BASE_URL}contests.json`;
}

/** The start screen: next training, the week so far and the next contests (T75). */
export function HomeScreen({
  store,
  clock,
  fetchData,
  lastMode,
  durationS,
  onStart,
  onAgenda,
}: HomeScreenProps): ReactNode {
  const now = useMemo(() => clock.wallTime(), [clock]);
  const [load, setLoad] = useState<Load>({ kind: "loading" });

  const events = useMemo(() => loadAllEvents(store), [store]);
  const adaptive = useMemo(() => loadAdaptiveSettings(store), [store]);

  const next = useMemo(() => {
    const deck = syncReviewDeck(store, loadHistory(store), now);
    const plan = buildDailyPlan({
      dueCards: dueReviewCards(deck, now),
      events,
      elo: replayElo(events, now),
      mode: adaptive.dailyMode,
      targetAccuracy: adaptive.targetAccuracy,
      labelOfKc: skillLabel,
    });
    return nextTraining({
      plan,
      dailySessions: adaptive.dailySessions,
      lastMode,
      lastModeLabel: MODES[lastMode].label,
      durationS,
      now,
      dayKey,
    });
  }, [store, events, adaptive, lastMode, durationS, now]);

  const summary = useMemo(
    () => weekSummary({ events, now, dayKey, labelOfKc: skillLabel }),
    [events, now],
  );

  const latest = useRef(next);
  const latestStart = useRef(onStart);
  useEffect(() => {
    latest.current = next;
    latestStart.current = onStart;
  });
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
      if (e.target instanceof Element && CONTROLS.has(e.target.tagName)) return;
      e.preventDefault();
      latestStart.current(latest.current);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const loader = fetchData ?? fetch;
    void (async () => {
      let state: Load = { kind: "missing" };
      try {
        const res = await loader(contestsUrl(), { cache: "no-cache" });
        if (res.ok) {
          const snapshot = parseSnapshot((await res.json()) as unknown);
          if (snapshot !== null) {
            const sites = new Set(loadContestsPrefs(store).sites);
            state = {
              kind: "ready",
              contests: snapshot.contests.filter((c) => sites.has(c.site)),
            };
          }
        }
      } catch {
        // Missing or unreadable data keeps the missing state.
      }
      if (!cancelled) setLoad(state);
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchData, store]);

  const agenda = useMemo(
    () => (load.kind === "ready" ? buildAgenda(load.contests, now, dayKey) : null),
    [load, now],
  );
  const listed =
    agenda === null
      ? []
      : [
          ...agenda.running.map((c) => ({ c, running: true })),
          ...agenda.upcoming.slice(0, UPCOMING_SHOWN).map((c) => ({ c, running: false })),
        ];

  return (
    <main className="home">
      <h1>Início</h1>
      <section className="card" aria-labelledby="home-next-title">
        <h2 id="home-next-title">Próximo treino</h2>
        <p>{next.title}</p>
        <p className="muted" data-testid="home-next-reason">
          {next.reason}
        </p>
        <p className="muted">
          <span data-testid="home-next-duration">{durationText(next.minutes)}</span>
        </p>
        <p>
          <button
            type="button"
            className="primary"
            onClick={() => {
              onStart(next);
            }}
          >
            Começar
          </button>{" "}
          <span className="muted">ou Enter</span>
        </p>
      </section>
      <section className="card" aria-labelledby="home-week-title">
        <h2 id="home-week-title">Resumo da semana</h2>
        <p data-testid="home-days">{daysText(summary.activeDays)}</p>
        <p className="muted" data-testid="home-weakest">
          {weakestText(summary.weakest)}
        </p>
        <p data-testid="home-trend">{trendText(summary.trend)}</p>
      </section>
      <section className="card contests" aria-labelledby="home-contests-title">
        <h2 id="home-contests-title">Próximos contests</h2>
        {load.kind === "missing" && <p className="muted">Agenda indisponível agora.</p>}
        {load.kind === "ready" && listed.length === 0 && (
          <p className="muted">Nenhum contest nos próximos dias.</p>
        )}
        {listed.length > 0 && (
          <ul className="list">
            {listed.map(({ c, running }) => (
              <li key={`${c.site}-${c.id}`} data-testid="home-contest">
                <span className="contest-name" title={c.name}>
                  {c.name}
                </span>{" "}
                <span className="muted">
                  {running ? "em andamento" : `${whenText(c.startMs)} · ${formatCountdown(c, now)}`}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p>
          <button type="button" onClick={onAgenda}>
            Ver agenda
          </button>
        </p>
      </section>
    </main>
  );
}
