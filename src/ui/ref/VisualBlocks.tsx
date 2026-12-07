import type { ReactElement } from "react";
import type { HighlightLang } from "../../highlight/tokenize";
import type { VisualBlock } from "../../ref/visual";

/** Props for the declarative visual explanations section. */
export type VisualBlocksSectionProps = {
  readonly visuals: readonly VisualBlock[] | undefined;
  readonly defaultLang: HighlightLang | null;
  readonly testId?: string;
};

/** Renders declarative visual explanation blocks for a reference entry or KACTL note. */
export function VisualBlocksSection(_props: VisualBlocksSectionProps): ReactElement | null {
  void _props;
  throw new Error("todo");
}
