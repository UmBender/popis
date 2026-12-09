import type { ReactNode } from "react";
import type { Clock } from "../core/clock";
import type { KeyValueStore } from "../storage/history";
import { type GroupTab } from "./common/GroupTabs";
import { CommandDrill, type ShellPracticeFocus } from "./shell-drill/CommandDrill";
import { LearnDrill } from "./shell-drill/LearnDrill";

export type ShellDrill = "learn" | "commands";

export const SHELL_TABS: readonly GroupTab<ShellDrill>[] = [
  { id: "learn", label: "Aprender" },
  { id: "commands", label: "Comandos" },
];

export type ShellScreenProps = {
  readonly drill: ShellDrill;
  readonly clock: Clock;
  readonly store: KeyValueStore;
  readonly newSeed: () => number;
  readonly onBack: () => void;
  readonly onRunning?: (running: boolean) => void;
  readonly onLearn?: (lessonId?: string) => void;
  readonly onPractice?: (focus?: ShellPracticeFocus) => void;
  readonly onProgress?: (sectionId: "shell-commands") => void;
  readonly commandPractice?: ShellPracticeFocus | null;
  readonly onExitCommandPractice?: () => void;
  readonly initialLesson?: string | null;
  readonly onSelectTab?: (tab: ShellDrill) => void;
  readonly autoFocusTab?: boolean;
};

/** The Shell screen: Aprender curriculum or Comandos timed drill (ADR-T39-1). */
export function ShellScreen(props: ShellScreenProps): ReactNode {
  if (props.drill === "learn") {
    return (
      <LearnDrill
        store={props.store}
        onBack={props.onBack}
        onPractice={props.onPractice}
        initialLesson={props.initialLesson}
        onSelectTab={props.onSelectTab}
        autoFocusTab={props.autoFocusTab}
      />
    );
  }
  return (
    <CommandDrill
      clock={props.clock}
      store={props.store}
      newSeed={props.newSeed}
      onBack={props.onBack}
      onRunning={props.onRunning}
      onLearn={props.onLearn}
      onProgress={props.onProgress}
      practiceFocus={props.commandPractice}
      onExitPractice={props.onExitCommandPractice}
      onSelectTab={props.onSelectTab}
      autoFocusTab={props.autoFocusTab}
    />
  );
}
