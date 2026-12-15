import type { ReactNode } from "react";
import { keyStroke, LAYOUTS, type KeyboardLayout } from "../../typing/learn/layouts";

export type VirtualKeyboardProps = {
  readonly layout: KeyboardLayout;
  /** Next char to type; its key gets `data-next="true"`. */
  readonly next: string | null;
  /** Last wrong char; its key gets `data-wrong="true"`. */
  readonly wrong: string | null;
  /** Anchor key to hold during anchor-hold drills (T134). */
  readonly anchor?: string | null;
  /** Whether the anchor key is currently held down (T134). */
  readonly anchorHeld?: boolean;
};

const keyOf = (layout: KeyboardLayout, ch: string | null): string | null =>
  ch === null ? null : (keyStroke(layout, ch)?.key ?? null);

/** The keys of the chosen layout, with the next and the wrong key marked. */
export function VirtualKeyboard({
  layout,
  next,
  wrong,
  anchor = null,
  anchorHeld = false,
}: VirtualKeyboardProps): ReactNode {
  const nextKey = keyOf(layout, next);
  const wrongKey = keyOf(layout, wrong);
  const anchorKey = keyOf(layout, anchor);
  const mark = (key: string) => {
    const isAnchor = key === anchorKey;
    return {
      "data-key": key,
      "data-next": key === nextKey ? "true" : undefined,
      "data-wrong": key === wrongKey ? "true" : undefined,
      "data-anchor": isAnchor ? "true" : undefined,
      "data-anchor-held": isAnchor ? (anchorHeld ? "true" : "false") : undefined,
    };
  };
  return (
    <div className="virtual-keyboard" data-testid="virtual-keyboard" aria-hidden="true">
      {LAYOUTS[layout].rows.map((row) => (
        <div className="vk-row" key={row.base}>
          {[...row.base].map((key) => (
            <span className="vk-key" key={key} {...mark(key)}>
              {key}
            </span>
          ))}
        </div>
      ))}
      <div className="vk-row">
        <span className="vk-key vk-space" {...mark(" ")} />
      </div>
    </div>
  );
}
