import type { FormEvent, ReactNode } from "react";
import type { AlgebraKind } from "../gen/algebra";
import {
  RANGE_LIMIT,
  type ArithmeticSettings,
  type Operation,
  type Range,
} from "../gen/arithmetic";
import type { DivisionKind } from "../gen/division";
import type { EstimationKind } from "../gen/estimation";
import { LEVELS, type FactoringSettings, type Level } from "../gen/factoring";
import type { KindSettings } from "../gen/kinds";
import { PRIMES_LIMITS, type PrimesLimit } from "../gen/primes";
import type { SumsKind } from "../gen/sums";
import { MODES, type Mode } from "../modes";
import { DURATIONS_S } from "../session/engine";
import { TARGET_ACCURACY_STEPS } from "../stats/elo";
import type { Plateau, RoundPoint } from "../stats/learning";
import type { Recommendation } from "../stats/recommend";
import type { StoredSettings } from "../storage/history";
import type { VimReviewCard as VimReviewCardData } from "../storage/review";
import { Card } from "./common/Card";
import { ChoiceCard, OptionGroup, Segmented, StartButton, Switch } from "./common/Form";
import { PerformanceBlock } from "./common/PerformanceBlock";
import { PanelTitle } from "./shell/panel";
import { VimReviewCard } from "./VimReviewCard";

const ERROR_MESSAGES: Readonly<Record<string, string>> = {
  "no-operation": "Escolha pelo menos uma operação.",
  "inverted-range": "Uma faixa tem o mínimo maior que o máximo.",
  "non-integer": "As faixas aceitam só números inteiros.",
  "out-of-bounds": "As faixas vão de 0 a 1.000.000.",
  "division-by-zero": "Na divisão, o intervalo A não pode incluir 0.",
  "no-level": "Escolha pelo menos um nível.",
  "no-kind": "Escolha pelo menos um tipo.",
  "nothing-to-review": "Nada para revisar ainda.",
};

const DURATION_LABELS: Readonly<Record<number, string>> = {
  30: "30 s",
  60: "1 min",
  120: "2 min",
  300: "5 min",
  600: "10 min",
};

/** A checkbox of a kind-based mode: its label and a sample. */
type KindOption<K extends string> = {
  readonly kind: K;
  readonly label: string;
  readonly example: string;
};

const DIVISION_OPTIONS: readonly KindOption<DivisionKind>[] = [
  { kind: "cpp-div", label: "C++: a / b", example: "−7 / 2 → −3" },
  { kind: "cpp-mod", label: "C++: a % b", example: "−7 % 3 → −1" },
  { kind: "floor", label: "Piso ⌊a / b⌋", example: "⌊−7 / 2⌋ → −4" },
  { kind: "ceil", label: "Teto ⌈a / b⌉", example: "⌈−7 / 2⌉ → −3" },
  { kind: "mod", label: "a mod b", example: "−7 mod 3 → 2" },
  { kind: "inequality", label: "Desigualdades", example: "maior x com 3x + 7 ≤ 50 → 14" },
];

const ALGEBRA_OPTIONS: readonly KindOption<AlgebraKind>[] = [
  { kind: "expand", label: "Expandir", example: "(2x − 3)(x + 5)" },
  { kind: "simplify", label: "Simplificar", example: "3(x − 2) − 2(x + 1) + x" },
  { kind: "square", label: "Completar o quadrado", example: "x² + 6x + 2 → (x + 3)² − 7" },
  { kind: "divide", label: "Dividir por (x − a)", example: "(x³ − 1) ÷ (x − 1)" },
];

const ESTIMATION_OPTIONS: readonly KindOption<EstimationKind>[] = [
  { kind: "complexity", label: "Complexidade", example: "n ≤ 2·10⁵, 1 s → O(n log n)" },
  { kind: "magnitude", label: "Ordem de grandeza", example: "O(n²) com n = 3·10⁴ → 10⁹" },
  { kind: "overflow", label: "Overflow", example: "20! → int64" },
];

const SUMS_OPTIONS: readonly KindOption<SumsKind>[] = [
  { kind: "sum", label: "Somatório Σ", example: "Σᵢ₌₁ⁿ i → n(n + 1)/2" },
  {
    kind: "loop",
    label: "Laços aninhados",
    example: "for i < n, for j < i: ops++ → (n² − n)/2",
  },
];

/** Error codes of the chosen mode's settings. */
function errorsOf<M extends Mode>(mode: M, settings: StoredSettings): readonly string[] {
  return MODES[mode].validate(settings[mode]);
}

/** Why the chosen mode cannot start now; empty when it can. */
export function configErrors(settings: StoredSettings, reviewCount: number): readonly string[] {
  return [
    ...errorsOf(settings.mode, settings),
    ...(settings.mode === "review" && reviewCount === 0 ? ["nothing-to-review"] : []),
  ];
}

function rangeErrorsFor(ranges: readonly Range[]): string[] {
  const found = new Set<string>();
  for (const { min, max } of ranges) {
    if (!Number.isInteger(min) || !Number.isInteger(max)) {
      found.add("non-integer");
      continue;
    }
    if (min < 0 || max > RANGE_LIMIT) found.add("out-of-bounds");
    if (min > max) found.add("inverted-range");
  }
  return [...found];
}

const LEVEL_LABELS: Readonly<Record<Level, { name: string; example: string }>> = {
  1: { name: "quadrática mônica", example: "x² − 2x − 15" },
  2: { name: "quadrática não mônica", example: "6x² + x − 2" },
  3: { name: "fator comum", example: "3x² − 12x + 9" },
  4: { name: "produtos notáveis", example: "4x² − 25, x³ − 8" },
  5: { name: "cúbica com 3 raízes", example: "x³ − 7x + 6" },
  6: { name: "duas variáveis", example: "x² − 5xy + 6y²" },
};

type RangeKey = "addLeft" | "addRight" | "mulLeft" | "mulRight";

type Props = {
  readonly settings: StoredSettings;
  /** How many problems the review mode would replay now. */
  readonly reviewCount: number;
  readonly onChange: (settings: StoredSettings) => void;
  readonly onStart: () => void;
  /** Rounds in this configuration, oldest first, with score = correct answers (T86). */
  readonly rounds: readonly RoundPoint[];
  readonly now: number;
  readonly plateau?: Plateau | null;
  readonly onProgress?: () => void;
  /** Auto-level options for drills with levels/tiers (T24 AC-2). */
  readonly autoLevel?: boolean;
  readonly autoLevelCurrent?: number;
  readonly autoLevelTotal?: number;
  readonly targetAccuracy?: number;
  readonly onAutoLevelChange?: (enabled: boolean) => void;
  readonly onTargetAccuracyChange?: (target: number) => void;
  /** Honest recommendations for this drill (T24 AC-5). */
  readonly recommendations?: readonly Recommendation[];
  /** Due Vim command cards shown in Revisar (T24 AC-3). */
  readonly vimReviewCards?: readonly VimReviewCardData[];
  readonly onMarkVimCard?: (cardId: string, rating: 1 | 2 | 3 | 4) => void;
};

export function ConfigScreen({
  settings,
  reviewCount,
  onChange,
  onStart,
  rounds,
  now,
  plateau,
  onProgress,
  autoLevel = false,
  autoLevelCurrent,
  autoLevelTotal,
  targetAccuracy = 0.85,
  onAutoLevelChange,
  onTargetAccuracyChange,
  recommendations = [],
  vimReviewCards = [],
  onMarkVimCard,
}: Props): ReactNode {
  const reviewing = settings.mode === "review";
  const errors = configErrors(settings, reviewCount);
  const generalErrors =
    settings.mode === "arithmetic" ? errors.filter((e) => e === "no-operation") : errors;
  const supportsAutoLevel =
    settings.mode === "arithmetic" || settings.mode === "estimation" || settings.mode === "sums";

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (errors.length === 0) onStart();
  };

  return (
    <form className="screen config" onSubmit={submit}>
      <PanelTitle title={MODES[settings.mode].label}>{MODES[settings.mode].hint}</PanelTitle>

      <Card title="Configuração" className="config-card">
        <div className="fields" data-panel="options">
          {supportsAutoLevel && onAutoLevelChange !== undefined && (
            <>
              <Switch
                label="Nível automático"
                detail={
                  autoLevel && autoLevelCurrent !== undefined
                    ? autoLevelTotal !== undefined
                      ? `· nível ${String(autoLevelCurrent)} de ${String(autoLevelTotal)}`
                      : `· nível ${String(autoLevelCurrent)}`
                    : undefined
                }
                hint={
                  settings.mode === "arithmetic"
                    ? autoLevel
                      ? "Depois de cada rodada o app troca os intervalos para você acertar perto da meta."
                      : "Desligado: você escolhe os intervalos."
                    : autoLevel
                      ? "Depois de cada rodada o app ajusta os tipos para você acertar perto da meta."
                      : "Desligado: você escolhe os tipos."
                }
                checked={autoLevel}
                onChange={onAutoLevelChange}
              />
              {autoLevel && onTargetAccuracyChange !== undefined && (
                <Segmented
                  legend="Meta de acerto"
                  name="target-accuracy"
                  options={TARGET_ACCURACY_STEPS.map((step) => ({
                    value: String(step),
                    label: `${String(Math.round(step * 100))}%`,
                  }))}
                  value={String(targetAccuracy)}
                  onChange={(v) => {
                    onTargetAccuracyChange(Number(v));
                  }}
                />
              )}
            </>
          )}

          {reviewing && reviewCount > 0 && (
            <p data-testid="review-count">
              {reviewCount === 1
                ? "1 questão para revisar"
                : `${String(reviewCount)} questões para revisar`}
            </p>
          )}

          {reviewing && vimReviewCards.length > 0 && (
            <div className="vim-review-list" data-testid="vim-review-cards">
              <h3>Comandos de Vim vencidos</h3>
              <ul>
                {vimReviewCards.map((card) => (
                  <li key={card.id} className="vim-review-card">
                    <VimReviewCard card={card} onMark={onMarkVimCard} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {settings.mode === "arithmetic" && (
            <ArithmeticFields
              arithmetic={settings.arithmetic}
              disabledRanges={autoLevel}
              onChange={(arithmetic) => {
                onChange({ ...settings, arithmetic });
              }}
            />
          )}
          {settings.mode === "factoring" && (
            <FactoringFields
              factoring={settings.factoring}
              onChange={(factoring) => {
                onChange({ ...settings, factoring });
              }}
            />
          )}
          {settings.mode === "algebra" && (
            <KindFields
              options={ALGEBRA_OPTIONS}
              settings={settings.algebra}
              onChange={(algebra) => {
                onChange({ ...settings, algebra });
              }}
            />
          )}
          {settings.mode === "sums" && (
            <KindFields
              options={SUMS_OPTIONS}
              settings={settings.sums}
              disabled={autoLevel}
              onChange={(sums) => {
                onChange({ ...settings, sums });
              }}
            />
          )}
          {settings.mode === "primes" && (
            <Segmented
              legend="Limite"
              name="primes-limit"
              options={PRIMES_LIMITS.map((limit) => ({
                value: String(limit),
                label: limit.toLocaleString("pt-BR"),
              }))}
              value={String(settings.primes.limit)}
              onChange={(v) => {
                onChange({ ...settings, primes: { limit: Number(v) as PrimesLimit } });
              }}
              hint="Sorteia números de 2 até o limite escolhido; digite o menor fator primo."
            />
          )}
          {settings.mode === "division" && (
            <KindFields
              options={DIVISION_OPTIONS}
              settings={settings.division}
              onChange={(division) => {
                onChange({ ...settings, division });
              }}
            />
          )}
          {settings.mode === "estimation" && (
            <KindFields
              options={ESTIMATION_OPTIONS}
              settings={settings.estimation}
              disabled={autoLevel}
              onChange={(estimation) => {
                onChange({ ...settings, estimation });
              }}
            />
          )}

          {generalErrors.length > 0 && !(reviewing && vimReviewCards.length > 0) && (
            <ul role="alert" className="errors">
              {generalErrors.map((e) => (
                <li key={e}>{ERROR_MESSAGES[e]}</li>
              ))}
            </ul>
          )}

          <Segmented
            legend="Duração da rodada"
            ariaLabel="Duração"
            name="duration"
            options={DURATIONS_S.map((s) => ({
              value: String(s),
              label: DURATION_LABELS[s] ?? `${String(s)} s`,
            }))}
            value={String(settings.durationS)}
            onChange={(v) => {
              onChange({ ...settings, durationS: Number(v) });
            }}
          />

          {reviewing && reviewCount === 0 && vimReviewCards.length > 0 && (
            <p className="muted">
              Nenhuma questão de cálculo vencida — revise os comandos de Vim acima.
            </p>
          )}
        </div>

        <StartButton disabled={errors.length > 0} />
      </Card>

      <PerformanceBlock
        rounds={rounds}
        now={now}
        plateau={plateau}
        plateauHint={
          supportsAutoLevel
            ? "Tente subir o nível ou treinar uma opção só."
            : "Tente variar os tipos ou treinar o ponto mais lento."
        }
        recommendations={recommendations}
        onProgress={onProgress}
        testId="mode-history"
      />
    </form>
  );
}

function ArithmeticFields({
  arithmetic,
  disabledRanges,
  onChange,
}: {
  readonly arithmetic: ArithmeticSettings;
  readonly disabledRanges: boolean;
  readonly onChange: (arithmetic: ArithmeticSettings) => void;
}): ReactNode {
  const patch = (changes: Partial<ArithmeticSettings>) => {
    onChange({ ...arithmetic, ...changes });
  };

  const toggleOp = (op: Operation, enabled: boolean) => {
    patch({
      operations: enabled
        ? arithmetic.operations.includes(op)
          ? arithmetic.operations
          : [...arithmetic.operations, op]
        : arithmetic.operations.filter((o) => o !== op),
    });
  };

  const bound = (key: RangeKey, end: keyof Range, label: string) => {
    const value = arithmetic[key][end];
    return (
      <input
        type="number"
        className="bound"
        aria-label={label}
        disabled={disabledRanges}
        value={Number.isNaN(value) ? "" : value}
        onChange={(e) => {
          patch({ [key]: { ...arithmetic[key], [end]: e.target.valueAsNumber } });
        }}
      />
    );
  };

  const addActive = arithmetic.operations.includes("add") || arithmetic.operations.includes("sub");
  const addErrors = addActive ? rangeErrorsFor([arithmetic.addLeft, arithmetic.addRight]) : [];

  const mulActive = arithmetic.operations.includes("mul") || arithmetic.operations.includes("div");
  const mulErrors = mulActive ? rangeErrorsFor([arithmetic.mulLeft, arithmetic.mulRight]) : [];
  if (
    arithmetic.operations.includes("div") &&
    arithmetic.mulLeft.min <= 0 &&
    arithmetic.mulLeft.max >= 0
  ) {
    mulErrors.push("division-by-zero");
  }

  return (
    <>
      <div className="arith-pairs">
        <div role="group" aria-label="Adição e subtração" className="arith-pair">
          <span className="arith-pair-legend">Adição e subtração</span>
          <div className="arith-ops">
            <ChoiceCard
              label="Adição"
              example="A + B = C"
              checked={arithmetic.operations.includes("add")}
              onChange={(checked) => {
                toggleOp("add", checked);
              }}
            />
            <ChoiceCard
              label="Subtração"
              example="C − A = B"
              checked={arithmetic.operations.includes("sub")}
              onChange={(checked) => {
                toggleOp("sub", checked);
              }}
            />
          </div>
          <div className="arith-range">
            <b>A</b> de {bound("addLeft", "min", "Adição e subtração: A mínimo")} a{" "}
            {bound("addLeft", "max", "Adição e subtração: A máximo")}
          </div>
          <div className="arith-range">
            <b>B</b> de {bound("addRight", "min", "Adição e subtração: B mínimo")} a{" "}
            {bound("addRight", "max", "Adição e subtração: B máximo")}
          </div>
          {addErrors.length > 0 && (
            <ul role="alert" className="errors">
              {addErrors.map((e) => (
                <li key={e}>{ERROR_MESSAGES[e]}</li>
              ))}
            </ul>
          )}
        </div>

        <div role="group" aria-label="Multiplicação e divisão" className="arith-pair">
          <span className="arith-pair-legend">Multiplicação e divisão</span>
          <div className="arith-ops">
            <ChoiceCard
              label="Multiplicação"
              example="A × B = C"
              checked={arithmetic.operations.includes("mul")}
              onChange={(checked) => {
                toggleOp("mul", checked);
              }}
            />
            <ChoiceCard
              label="Divisão"
              example="C ÷ A = B"
              checked={arithmetic.operations.includes("div")}
              onChange={(checked) => {
                toggleOp("div", checked);
              }}
            />
          </div>
          <div className="arith-range">
            <b>A</b> de {bound("mulLeft", "min", "Multiplicação e divisão: A mínimo")} a{" "}
            {bound("mulLeft", "max", "Multiplicação e divisão: A máximo")}
          </div>
          <div className="arith-range">
            <b>B</b> de {bound("mulRight", "min", "Multiplicação e divisão: B mínimo")} a{" "}
            {bound("mulRight", "max", "Multiplicação e divisão: B máximo")}
          </div>
          {mulErrors.length > 0 && (
            <ul role="alert" className="errors">
              {mulErrors.map((e) => (
                <li key={e}>{ERROR_MESSAGES[e]}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <p className="arith-hint muted">
        A e B são sorteados dentro dos intervalos; C é o resultado.
      </p>
    </>
  );
}

function FactoringFields({
  factoring,
  onChange,
}: {
  readonly factoring: FactoringSettings;
  readonly onChange: (factoring: FactoringSettings) => void;
}): ReactNode {
  return (
    <OptionGroup legend="Níveis">
      <div className="choice-grid">
        {LEVELS.map((level) => {
          const enabled = factoring.levels.includes(level);
          const { name, example } = LEVEL_LABELS[level];
          return (
            <ChoiceCard
              key={level}
              label={`Nível ${String(level)}: ${name}`}
              example={example}
              checked={enabled}
              onChange={(checked) => {
                onChange({
                  levels: checked
                    ? LEVELS.filter((l) => l === level || factoring.levels.includes(l))
                    : factoring.levels.filter((l) => l !== level),
                });
              }}
            />
          );
        })}
      </div>
    </OptionGroup>
  );
}

function KindFields<K extends string>({
  options,
  settings,
  disabled = false,
  onChange,
}: {
  readonly options: readonly KindOption<K>[];
  readonly settings: KindSettings<K>;
  readonly disabled?: boolean;
  readonly onChange: (settings: KindSettings<K>) => void;
}): ReactNode {
  return (
    <OptionGroup legend="Tipos">
      <div className="choice-grid">
        {options.map(({ kind, label, example }) => {
          const enabled = settings.kinds.includes(kind);
          return (
            <ChoiceCard
              key={kind}
              label={label}
              example={example}
              checked={enabled}
              disabled={disabled}
              onChange={(checked) => {
                onChange({
                  kinds: checked
                    ? options
                        .map((o) => o.kind)
                        .filter((k) => k === kind || settings.kinds.includes(k))
                    : settings.kinds.filter((k) => k !== kind),
                });
              }}
            />
          );
        })}
      </div>
    </OptionGroup>
  );
}
