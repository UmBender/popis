import type { ReactNode } from "react";
import type { Clock } from "../core/clock";
import type { KeyValueStore } from "../storage/history";
import type { TypingTabId } from "./TypingScreen";

/**
 * The typing path screen (T117): a "Trilha" region listing the units
 * (`listitem` with `aria-label` = unit title), a "Teclado" radiogroup,
 * "Continuar", the lesson (keys read from `window` keydown) and the
 * "Resultado" region. See the task note for every AC.
 */
export type TypingLearnScreenProps = {
  readonly clock: Clock;
  readonly store: KeyValueStore;
  readonly newSeed: () => number;
  readonly onBack: () => void;
  readonly onRunning?: (running: boolean) => void;
  readonly onSelectTab?: (tab: TypingTabId) => void;
  readonly autoFocusTab?: boolean;
};

export function TypingLearnScreen(_props: TypingLearnScreenProps): ReactNode {
  throw new Error("todo");
}
