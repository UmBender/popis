import type { TrainingEvent } from "../../stats/event";

export type WeekDayMark = {
  readonly day: string;
  readonly label: string;
  readonly active: boolean;
};

export type WeekSummary = {
  /** Days with training among the last seven, 0..7. */
  readonly activeDays: number;
  /** The seven days ending at `now`, oldest first. */
  readonly days: readonly WeekDayMark[];
  /** Labels of up to three weakest skills. */
  readonly weakest: readonly string[];
  /** Change in accuracy against the previous week, in whole points. */
  readonly trend: number | null;
};

const DAY_MS = 86_400_000;
const MIN_EVENTS = 5;
const WEEKDAY_FORMAT = new Intl.DateTimeFormat("pt-BR", { weekday: "short" });

function defaultWeekdayLabel(ms: number): string {
  return WEEKDAY_FORMAT.format(ms).replace(/\.$/, "");
}

function rate(events: readonly TrainingEvent[]): number {
  return events.filter((e) => e.ok).length / events.length;
}

function groupBy(
  events: readonly TrainingEvent[],
  key: (e: TrainingEvent) => string,
): Map<string, TrainingEvent[]> {
  const groups = new Map<string, TrainingEvent[]>();
  for (const e of events) {
    const k = key(e);
    const group = groups.get(k);
    if (group === undefined) groups.set(k, [e]);
    else group.push(e);
  }
  return groups;
}

export function weekSummary(input: {
  readonly events: readonly TrainingEvent[];
  readonly now: number;
  readonly dayKey: (ms: number) => string;
  readonly labelOfKc: (kc: string) => string;
  readonly weekdayLabel?: (ms: number) => string;
}): WeekSummary {
  const { events, now, dayKey, labelOfKc } = input;
  const labelOfDay = input.weekdayLabel ?? defaultWeekdayLabel;
  const past = events.filter((e) => e.at <= now);

  const activeDayKeys = new Set(past.map((e) => dayKey(e.at)));
  let activeDays = 0;
  for (let i = 0; i < 7; i++) if (activeDayKeys.has(dayKey(now - i * DAY_MS))) activeDays++;

  const days: WeekDayMark[] = [];
  for (let i = 6; i >= 0; i--) {
    const ms = now - i * DAY_MS;
    const day = dayKey(ms);
    days.push({
      day,
      label: labelOfDay(ms),
      active: activeDayKeys.has(day),
    });
  }

  const current = past.filter((e) => e.at > now - 7 * DAY_MS);
  const previous = past.filter((e) => e.at > now - 14 * DAY_MS && e.at <= now - 7 * DAY_MS);

  const weakest = [...groupBy(current, (e) => e.kc)]
    .filter(([, group]) => group.length >= MIN_EVENTS)
    .map(([kc, group]) => ({ kc, rate: rate(group) }))
    .sort((a, b) => a.rate - b.rate || (a.kc < b.kc ? -1 : a.kc > b.kc ? 1 : 0))
    .slice(0, 3)
    .map((g) => labelOfKc(g.kc));

  const key = (e: TrainingEvent) => `${e.drill}|${e.config}`;
  const before = groupBy(previous, key);
  const deltas: number[] = [];
  for (const [k, group] of groupBy(current, key)) {
    const old = before.get(k);
    if (group.length >= MIN_EVENTS && old !== undefined && old.length >= MIN_EVENTS) {
      deltas.push(rate(group) - rate(old));
    }
  }
  const trend =
    deltas.length === 0
      ? null
      : Math.round((100 * deltas.reduce((a, b) => a + b, 0)) / deltas.length) || 0;

  return { activeDays, days, weakest, trend };
}

export function trendText(trend: number | null): string {
  if (trend === null) return "Sem dados para comparar com a semana anterior";
  const sign = trend > 0 ? "+" : "";
  return `${sign}${trend}% contra a semana anterior`;
}

export function weakestText(weakest: readonly string[]): string {
  return weakest.length === 0
    ? "Mais fracas: poucos dados ainda"
    : `Mais fracas: ${weakest.join(", ")}`;
}

export function daysText(activeDays: number): string {
  return `${activeDays} de 7 dias com treino`;
}
