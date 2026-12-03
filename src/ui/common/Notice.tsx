import type { ReactNode } from "react";

export type NoticeTone = "info" | "warning" | "success";

export interface NoticeProps {
  tone?: NoticeTone;
  className?: string;
  children: ReactNode;
}

export function Notice(_props: NoticeProps): ReactNode {
  throw new Error("todo");
}
