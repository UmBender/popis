import type { ReactNode } from "react";
import type { Clock } from "../core/clock";
import type { KeyValueStore } from "../storage/history";
import { type GroupTab } from "./common/GroupTabs";
import { LearnDrill } from "./regex/LearnDrill";
import { PracticeDrill, type RegexPracticeFocus } from "./regex/PracticeDrill";

export type RegexDrill = "learn" | "practice";

export const REGEX_TABS: readonly GroupTab<RegexDrill>[] = [
  { id: "learn", label: "Aprender" },
  { id: "practice", label: "Prática" },
];

export type RegexScreenProps = {
  readonly drill: RegexDrill;
  readonly clock: Clock;
  readonly store: KeyValueStore;
  readonly newSeed: () => number;
  readonly onBack: () => void;
  readonly onRunning?: (running: boolean) => void;
  readonly onLearn?: (lessonId?: string) => void;
  readonly onPractice?: (focus?: RegexPracticeFocus) => void;
  readonly onProgress?: (sectionId: "regex-practice") => void;
  readonly practiceFocus?: RegexPracticeFocus | null;
  readonly onExitPractice?: () => void;
  readonly initialLesson?: string | null;
  readonly onSelectTab?: (tab: RegexDrill) => void;
  readonly autoFocusTab?: boolean;
};

/** The Regex screen: Aprender 9-unit curriculum or Prática live drill (ADR-T45-1). */
export function RegexScreen(props: RegexScreenProps): ReactNode {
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
    <PracticeDrill
      clock={props.clock}
      store={props.store}
      newSeed={props.newSeed}
      onBack={props.onBack}
      onRunning={props.onRunning}
      onLearn={props.onLearn}
      onProgress={props.onProgress}
      practiceFocus={props.practiceFocus}
      onExitPractice={props.onExitPractice}
      onSelectTab={props.onSelectTab}
      autoFocusTab={props.autoFocusTab}
    />
  );
}
