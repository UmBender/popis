import type { ReactNode } from "react";
import type { Clock } from "../../core/clock";
import type { Mode } from "../../modes";
import type { KeyValueStore } from "../../storage/kv";
import type { NextTraining } from "./next";

export type HomeScreenProps = {
  readonly store: KeyValueStore;
  readonly clock: Clock;
  readonly fetchData?: typeof fetch;
  readonly lastMode: Mode;
  readonly durationS: number;
  readonly onStart: (next: NextTraining) => void;
  readonly onAgenda: () => void;
};

export function HomeScreen(_props: HomeScreenProps): ReactNode {
  throw new Error("todo");
}
