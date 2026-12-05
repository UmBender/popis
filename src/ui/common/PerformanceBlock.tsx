import { useState, type ReactNode } from "react";
import {
  theilSenSlope,
  WEEK_MS,
  WEEKLY_WINDOW_WEEKS,
  type Plateau,
  type RoundPoint,
} from "../../stats/learning";
import { formatSignedRate } from "../../stats/progress";
import type { Recommendation } from "../../stats/recommend";
import { DAY_MS, quartiles } from "../../stats/summary";
import { Recommendations } from "../Recommendations";
import { EMPTY_HISTORY } from "../shell/History";
import { Card } from "./Card";
import { Notice } from "./Notice";
import "./PerformanceBlock.css";

export interface PerformanceBlockProps {
  readonly rounds: readonly RoundPoint[];
  readonly now: number;
  readonly unit?: string;
  readonly lowerIsBetter?: boolean;
  readonly subtitle?: string;
  readonly note?: string;
  readonly plateau?: Plateau | null;
  readonly plateauHint?: string;
  readonly recommendations?: readonly Recommendation[];
  readonly onProgress?: () => void;
  readonly onLearn?: (lessonId: string) => void;
  readonly testId?: string;
}

type TrendLine = {
  readonly slope: number;
  readonly intercept: number;
  readonly firstAt: number;
  readonly lastAt: number;
};

const CHART_ROUNDS = 30;
const W = 800;
const H = 280;
const PAD_L = 38;
const PAD_R = 16;
const PAD_T = 24;
const PAD_B = 28;

const DATE_FMT = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" });

function formatDate(at: number): string {
  return DATE_FMT.format(at);
}

/** Computes Theil-Sen slope and median intercept over unassisted rounds in the last 4 weeks. */
function trendOver4Weeks(rounds: readonly RoundPoint[], now: number): TrendLine | null {
  const cutoff = now - WEEKLY_WINDOW_WEEKS * WEEK_MS;
  const recent = rounds.filter((p) => p.assisted !== true && p.at >= cutoff);
  if (recent.length < 2) return null;
  const firstAt = Math.min(...recent.map((p) => p.at));
  const lastAt = Math.max(...recent.map((p) => p.at));
  if (lastAt - firstAt < DAY_MS) return null;
  const pts = recent.map((p) => [(p.at - firstAt) / WEEK_MS, p.score] as const);
  const slope = theilSenSlope(pts) as number;
  const intercept = quartiles(pts.map(([x, y]) => y - slope * x))[1];
  return { slope, intercept, firstAt, lastAt };
}

function PerfFooter({
  recommendations,
  onProgress,
  onLearn,
}: {
  readonly recommendations: readonly Recommendation[];
  readonly onProgress?: () => void;
  readonly onLearn?: (lessonId: string) => void;
}): ReactNode {
  return (
    <>
      <Recommendations items={recommendations} onLearn={onLearn} />
      {onProgress !== undefined && (
        <div className="perf-actions">
          <button type="button" className="history-link" onClick={onProgress}>
            Ver Evolução →
          </button>
        </div>
      )}
    </>
  );
}

function PerfChart({
  shown,
  trend,
  unit,
  lowerIsBetter,
}: {
  readonly shown: readonly RoundPoint[];
  readonly trend: TrendLine | null;
  readonly unit: string;
  readonly lowerIsBetter: boolean;
}): ReactNode {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const tMin = Math.min(...shown.map((r) => r.at));
  const tMax = Math.max(...shown.map((r) => r.at));
  const xOf = (at: number): number =>
    tMax > tMin
      ? PAD_L + ((at - tMin) / (tMax - tMin)) * (W - PAD_L - PAD_R)
      : PAD_L + (W - PAD_L - PAD_R) / 2;

  const trendStartAt = trend !== null ? Math.max(trend.firstAt, tMin) : 0;
  const trendEndAt = trend !== null ? Math.min(trend.lastAt, tMax) : 0;
  const hasTrendLine = trend !== null && trendEndAt > trendStartAt;
  const trendY0 =
    trend !== null ? trend.intercept + trend.slope * ((trendStartAt - trend.firstAt) / WEEK_MS) : 0;
  const trendY1 =
    trend !== null ? trend.intercept + trend.slope * ((trendEndAt - trend.firstAt) / WEEK_MS) : 0;

  const yVals = shown.map((r) => r.score).concat(hasTrendLine ? [trendY0, trendY1] : []);
  const rawMin = Math.min(...yVals);
  const rawMax = Math.max(...yVals);
  const span = Math.max(5, rawMax - rawMin);
  const step = span <= 25 ? 5 : span <= 60 ? 10 : 20;
  const lo = Math.max(0, Math.floor((rawMin - 2) / step) * step);
  const hi = Math.max(lo + step, Math.ceil((rawMax + 2) / step) * step);
  const yOf = (v: number): number => PAD_T + ((hi - v) / (hi - lo)) * (H - PAD_T - PAD_B);

  const yTicks: number[] = [];
  for (let v = lo; v <= hi; v += step) yTicks.push(v);

  const xTicks: readonly (readonly [number, RoundPoint, "start" | "middle" | "end"])[] =
    shown.length === 1
      ? [[0, shown[0]!, "middle"]]
      : shown.length === 2
        ? [
            [0, shown[0]!, "start"],
            [1, shown[1]!, "end"],
          ]
        : [
            [0, shown[0]!, "start"],
            [
              Math.floor((shown.length - 1) / 2),
              shown[Math.floor((shown.length - 1) / 2)]!,
              "middle",
            ],
            [shown.length - 1, shown[shown.length - 1]!, "end"],
          ];

  const maPoints = shown
    .map((r, i) => {
      const window = shown.slice(Math.max(0, i - 9), i + 1);
      const ma = window.reduce((sum, item) => sum + item.score, 0) / window.length;
      return `${xOf(r.at).toFixed(1)},${yOf(ma).toFixed(1)}`;
    })
    .join(" ");

  const shownBest = lowerIsBetter
    ? Math.min(...shown.map((r) => r.score))
    : Math.max(...shown.map((r) => r.score));
  const bestIdx = shown.findIndex((r) => r.score === shownBest);
  const activeRound = activeIdx !== null ? shown[activeIdx] : undefined;
  const chartLabel = unit === "acertos" ? "Acertos" : unit === "s" ? "Segundos" : unit;

  return (
    <div
      className="perf-chart"
      onMouseLeave={() => {
        setActiveIdx(null);
      }}
    >
      <svg
        className="perf-svg"
        role="img"
        aria-label={`${chartLabel} nas últimas 30 rodadas`}
        viewBox={`0 0 ${String(W)} ${String(H)}`}
      >
        {yTicks.map((v) => (
          <g key={v}>
            <line x1={PAD_L} x2={W - PAD_R} y1={yOf(v)} y2={yOf(v)} stroke="var(--selection)" />
            <text x={PAD_L - 8} y={yOf(v) + 4} textAnchor="end">
              {v}
            </text>
          </g>
        ))}

        {xTicks.map(([idx, r, anchor]) => (
          <text key={`${String(idx)}-${anchor}`} x={xOf(r.at)} y={H - 6} textAnchor={anchor}>
            {formatDate(r.at)}
          </text>
        ))}

        <polyline points={maPoints} fill="none" stroke="var(--accent)" strokeWidth={2} />

        {hasTrendLine && (
          <line
            x1={xOf(trendStartAt)}
            x2={xOf(trendEndAt)}
            y1={yOf(trendY0)}
            y2={yOf(trendY1)}
            stroke="var(--warning)"
            strokeWidth={2}
            strokeDasharray="6 5"
          />
        )}

        {shown.map((r, i) => (
          <circle
            key={`${String(r.at)}-${String(i)}`}
            data-testid="perf-point"
            cx={xOf(r.at)}
            cy={yOf(r.score)}
            r={4}
            tabIndex={0}
            role="button"
            aria-label={`${formatDate(r.at)} · ${String(Math.round(r.score))} ${unit}`}
            fill="var(--muted)"
            stroke="var(--surface)"
            strokeWidth={2}
            onMouseEnter={() => {
              setActiveIdx(i);
            }}
            onMouseLeave={() => {
              setActiveIdx((cur) => (cur === i ? null : cur));
            }}
            onFocus={() => {
              setActiveIdx(i);
            }}
            onBlur={() => {
              setActiveIdx((cur) => (cur === i ? null : cur));
            }}
          />
        ))}

        {bestIdx >= 0 && shown[bestIdx] !== undefined && (
          <text
            x={xOf(shown[bestIdx].at)}
            y={yOf(shownBest) - 8}
            textAnchor="middle"
            className="perf-best-mark"
          >
            {`★ ${String(Math.round(shownBest))}`}
          </text>
        )}
      </svg>

      {activeRound !== undefined && (
        <div
          className="perf-tip"
          data-testid="perf-tooltip"
          style={{
            left: `${((xOf(activeRound.at) / W) * 100).toFixed(2)}%`,
            top: `${((yOf(activeRound.score) / H) * 100).toFixed(2)}%`,
          }}
        >
          {`${formatDate(activeRound.at)} · ${String(Math.round(activeRound.score))} ${unit}`}
        </div>
      )}
    </div>
  );
}

/** Performance summary card with metric tiles, 30-round SVG chart, plateau notice, recommendations and progress link. */
export function PerformanceBlock({
  rounds,
  now,
  unit = "acertos",
  lowerIsBetter = false,
  subtitle,
  note,
  plateau = null,
  plateauHint,
  recommendations = [],
  onProgress,
  onLearn,
  testId,
}: PerformanceBlockProps): ReactNode {
  if (rounds.length === 0) {
    return (
      <Card title="Desempenho" className="perf-card">
        <div className="perf-body" data-panel="history" data-testid={testId}>
          <p className="history muted">{EMPTY_HISTORY}</p>
          {note !== undefined && note !== "" && (
            <p className="perf-note muted" data-testid="perf-note">
              {note}
            </p>
          )}
        </div>
        <PerfFooter recommendations={recommendations} onProgress={onProgress} onLearn={onLearn} />
      </Card>
    );
  }

  const shown = rounds.slice(-CHART_ROUNDS);
  const bestAll = Math.round(
    lowerIsBetter
      ? Math.min(...rounds.map((r) => r.score))
      : Math.max(...rounds.map((r) => r.score)),
  );
  const last10 = rounds.slice(-10);
  const mean10 = Math.round(last10.reduce((sum, r) => sum + r.score, 0) / last10.length);
  const trend = trendOver4Weeks(rounds, now);

  return (
    <Card title="Desempenho" className="perf-card">
      <div className="perf-body" data-panel="history" data-testid={testId}>
        {subtitle !== undefined && subtitle !== "" && (
          <p className="perf-subtitle muted">{subtitle}</p>
        )}

        <div className="perf-tiles">
          <div className="perf-tile">
            <span className="perf-tile-label">Melhor</span>
            <strong className="perf-tile-value">{bestAll}</strong>
            <span className="perf-tile-unit">{unit}</span>
          </div>
          <div className="perf-tile">
            <span className="perf-tile-label">Média das últimas 10</span>
            <strong className="perf-tile-value">{mean10}</strong>
            <span className="perf-tile-unit">{unit}</span>
          </div>
          <div className="perf-tile">
            <span className="perf-tile-label">Tendência (4 semanas)</span>
            <strong className="perf-tile-value">
              {trend !== null ? formatSignedRate(trend.slope) : "—"}
            </strong>
            <span className="perf-tile-unit">
              {trend !== null ? `${unit} por semana` : "menos de 2 rodadas com 1 dia entre elas"}
            </span>
          </div>
        </div>

        <div className="perf-legend">
          <span>
            <i className="perf-swatch-dot" />
            rodada
          </span>
          <span>
            <i className="perf-swatch-ma" />
            média móvel de 10
          </span>
          {trend !== null && (
            <span>
              <i className="perf-swatch-trend" />
              tendência de 4 semanas
            </span>
          )}
          <span>★ melhor</span>
        </div>

        <PerfChart shown={shown} trend={trend} unit={unit} lowerIsBetter={lowerIsBetter} />

        {note !== undefined && note !== "" && (
          <p className="perf-note muted" data-testid="perf-note">
            {note}
          </p>
        )}

        {plateau !== null && (
          <Notice tone="info">
            {plateauHint !== undefined && plateauHint !== ""
              ? `Sem melhora nas últimas 10 rodadas. ${plateauHint}`
              : "Sem melhora nas últimas 10 rodadas."}
          </Notice>
        )}

        <PerfFooter recommendations={recommendations} onProgress={onProgress} onLearn={onLearn} />
      </div>
    </Card>
  );
}
