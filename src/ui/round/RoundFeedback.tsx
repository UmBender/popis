import type { ReactNode } from "react";
import type { Clock } from "../../core/clock";
import { useFlash } from "./flash";

type Props = {
  readonly message: ReactNode | undefined;
  readonly clock: Clock;
  readonly testId?: string;
};

/**
 * The round's short-lived error or skip message: a `role="status"`
 * paragraph shown for `FLASH_MS`, then nothing (T76 AC-2).
 */
export function RoundFeedback({ message, clock, testId }: Props): ReactNode {
  const shown = useFlash(message, clock);
  if (shown === undefined) return null;
  return (
    <p role="status" className="round-feedback" data-testid={testId ?? "round-feedback"}>
      {shown}
    </p>
  );
}
