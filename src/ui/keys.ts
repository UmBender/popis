/** A key and what it does, shown side by side in the round exit hint. */
export type Hint = readonly [keys: string, text: string];

/** The uniform actions available during a training round (ADR-T19-1). */
export type TrainingAction = "exit" | "skip" | "restart";

export const ROUND_EXIT_HINT: Hint = ["Esc", "para sair"];

export const VIM_EXIT_HINT: Hint = [":q", "para sair"];

/** Matches a keydown event to one of the uniform training actions (ADR-T19-1). */
export function matchTrainingKey(
  event: Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "shiftKey">,
  options?: { readonly vim?: boolean },
): TrainingAction | null {
  const mod = event.ctrlKey || event.metaKey;
  if (event.key === "Enter" && mod) {
    return event.shiftKey ? "restart" : "skip";
  }
  if (event.key === "Escape" && !mod && !(options?.vim ?? false)) {
    return "exit";
  }
  return null;
}
