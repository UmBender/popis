import { useState, type ReactNode } from "react";

// T77 (ADR-T77-1): every lesson runs in three steps, Entender → Ver → Praticar.

export type LessonStep = "entender" | "ver" | "praticar";

export const LESSON_STEPS: readonly LessonStep[] = ["entender", "ver", "praticar"];

export const STEP_LABELS: Readonly<Record<LessonStep, string>> = {
  entender: "Entender",
  ver: "Ver",
  praticar: "Praticar",
};

export type LessonStepsProps = {
  readonly done: boolean;
  readonly entender: ReactNode;
  readonly ver: ReactNode;
  readonly praticar: ReactNode;
};

export function initialLessonStep(done: boolean): LessonStep {
  return done ? "praticar" : "entender";
}

export function LessonSteps({ done, entender, ver, praticar }: LessonStepsProps): ReactNode {
  const [step, setStep] = useState<LessonStep>(() => initialLessonStep(done));
  const at = LESSON_STEPS.indexOf(step);
  const go = (to: number) => {
    setStep(LESSON_STEPS[Math.min(Math.max(to, 0), LESSON_STEPS.length - 1)] as LessonStep);
  };
  const body = { entender, ver, praticar }[step];

  return (
    <>
      <p data-testid="lesson-stage">{`Etapa ${String(at + 1)} de ${String(LESSON_STEPS.length)} · ${STEP_LABELS[step]}`}</p>
      <ol aria-label="Etapas" className="lesson-steps">
        {LESSON_STEPS.map((s) => (
          <li key={s} aria-current={s === step ? "step" : undefined}>
            {STEP_LABELS[s]}
          </li>
        ))}
      </ol>
      {body}
      <div className="actions">
        {step !== "entender" && (
          <button
            type="button"
            onClick={() => {
              go(at - 1);
            }}
          >
            Etapa anterior
          </button>
        )}
        {step !== "praticar" && (
          <>
            <button
              type="button"
              onClick={() => {
                go(at + 1);
              }}
            >
              Próxima etapa
            </button>
            <button
              type="button"
              onClick={() => {
                go(LESSON_STEPS.length - 1);
              }}
            >
              Pular para Praticar
            </button>
          </>
        )}
      </div>
    </>
  );
}
