import { useState, type ReactNode } from "react";
import { Button } from "../common/Button";
import "./LessonFrame.css";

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
      <p data-testid="lesson-stage" className="visually-hidden">
        {`Etapa ${String(at + 1)} de ${String(LESSON_STEPS.length)} · ${STEP_LABELS[step]}`}
      </p>
      <div className="lesson-steps" role="group" aria-label="Etapas">
        {LESSON_STEPS.map((s, i) => (
          <Button
            key={s}
            variant={s === step ? "primary" : "default"}
            className="lesson-step"
            aria-current={s === step ? "step" : undefined}
            onClick={() => {
              go(i);
            }}
          >
            {`${String(i + 1)}/${String(LESSON_STEPS.length)} ${STEP_LABELS[s]}`}
          </Button>
        ))}
      </div>
      {body}
      <div className="actions">
        {step !== "entender" && (
          <Button
            onClick={() => {
              go(at - 1);
            }}
          >
            Etapa anterior
          </Button>
        )}
        {step !== "praticar" && (
          <>
            <Button
              variant="primary"
              onClick={() => {
                go(at + 1);
              }}
            >
              Próxima etapa
            </Button>
            <Button
              onClick={() => {
                go(LESSON_STEPS.length - 1);
              }}
            >
              Pular para Praticar
            </Button>
          </>
        )}
      </div>
    </>
  );
}
