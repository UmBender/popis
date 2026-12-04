import type { ReactNode } from "react";
import type { Clock } from "../../core/clock";

type Props = {
  readonly message: ReactNode | undefined;
  readonly clock: Clock;
  readonly testId?: string;
};

/**
 * The round's short-lived error or skip message: a `role="status"`
 * paragraph shown for `FLASH_MS`, then nothing (T76 AC-2).
 */
export function RoundFeedback(props: Props): ReactNode {
  void props;
  throw new Error("todo");
}
