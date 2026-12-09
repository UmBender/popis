import type { ReactNode } from "react";
import type { Clock } from "../core/clock";
import type { KeyValueStore } from "../storage/history";
import { type GroupTab } from "./common/GroupTabs";
import { CommandDrill, type GdbCmdPracticeFocus } from "./gdb/CommandDrill";
import { LearnDrill } from "./gdb/LearnDrill";
import { OutputDrill, type GdbOutPracticeFocus } from "./gdb/OutputDrill";
import { SessionDrill } from "./gdb/SessionDrill";

export type GdbDrill = "learn" | "commands" | "output" | "session";

export const GDB_TABS: readonly GroupTab<GdbDrill>[] = [
  { id: "learn", label: "Aprender" },
  { id: "commands", label: "Comandos" },
  { id: "output", label: "Saída" },
  { id: "session", label: "Sessão" },
];

export type GdbScreenProps = {
  readonly drill: GdbDrill;
  readonly clock: Clock;
  readonly store: KeyValueStore;
  readonly newSeed: () => number;
  readonly onBack: () => void;
  readonly onRunning?: (running: boolean) => void;
  readonly onLearn?: (lessonId?: string) => void;
  readonly onPractice?: (focus?: GdbCmdPracticeFocus) => void;
  readonly onPracticeOutput?: (focus?: GdbOutPracticeFocus) => void;
  readonly onProgress?: (sectionId: "gdb-commands" | "gdb-output") => void;
  readonly commandPractice?: GdbCmdPracticeFocus | null;
  readonly onExitCommandPractice?: () => void;
  readonly outputPractice?: GdbOutPracticeFocus | null;
  readonly onExitOutputPractice?: () => void;
  readonly initialLesson?: string | null;
  readonly onSelectTab?: (tab: GdbDrill) => void;
  readonly autoFocusTab?: boolean;
};

/** The GDB screen: Aprender curriculum, Comandos drill, or Saída drill (ADR-T25-1, ADR-T26-1). */
export function GdbScreen(props: GdbScreenProps): ReactNode {
  if (props.drill === "learn") {
    return (
      <LearnDrill
        store={props.store}
        onBack={props.onBack}
        onPractice={props.onPractice}
        onPracticeOutput={props.onPracticeOutput}
        initialLesson={props.initialLesson}
        onSelectTab={props.onSelectTab}
        autoFocusTab={props.autoFocusTab}
      />
    );
  }
  if (props.drill === "session") {
    return (
      <SessionDrill
        clock={props.clock}
        store={props.store}
        newSeed={props.newSeed}
        onBack={props.onBack}
        onRunning={props.onRunning}
        onSelectTab={props.onSelectTab}
        autoFocusTab={props.autoFocusTab}
      />
    );
  }
  if (props.drill === "output") {
    return (
      <OutputDrill
        clock={props.clock}
        store={props.store}
        newSeed={props.newSeed}
        onBack={props.onBack}
        onRunning={props.onRunning}
        onLearn={props.onLearn}
        onProgress={props.onProgress}
        practiceFocus={props.outputPractice}
        onExitPractice={props.onExitOutputPractice}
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
