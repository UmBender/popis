import type { ReactNode } from "react";
import type { Clock } from "../core/clock";
import type { KeyValueStore } from "../storage/history";
import { NOTEBOOK_DATA, type NotebookData } from "../typing/notebook";
import type { TypingTabId } from "./TypingScreen";

export type NotebookTypingScreenProps = {
  readonly clock: Clock;
  readonly store: KeyValueStore;
  /** Seed of each random pick ("Treinar os mais lentos"). */
  readonly newSeed: () => number;
  /** The templates; the committed notebook data by default. */
  readonly data?: NotebookData;
  readonly onBack: () => void;
  /** Told when a template starts and ends, so the window hides the tree (T18). */
  readonly onRunning?: (running: boolean) => void;
  /** Jump to this item's section in Evolução. */
  readonly onProgress?: () => void;
  /** Switch to another tab in the Digitação group (T87 AC-6). */
  readonly onSelectTab?: (tab: TypingTabId) => void;
  /** Focus the active group tab on mount after keyboard tab navigation (T87 AC-6). */
  readonly autoFocusTab?: boolean;
};

/** Typing of the team's notebook templates (ADR-T48-1). */
export function NotebookTypingScreen({
  data = NOTEBOOK_DATA,
}: NotebookTypingScreenProps): ReactNode {
  void data;
  throw new Error("todo");
}
