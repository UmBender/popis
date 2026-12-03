import type { ReactNode } from "react";
import "./Notice.css";

export type NoticeTone = "info" | "warning" | "success";

export interface NoticeProps {
  tone?: NoticeTone;
  className?: string;
  children: ReactNode;
}

export function Notice({ tone = "info", className, children }: NoticeProps): ReactNode {
  return (
    <div
      className={["notice", `notice-${tone}`, className].filter(Boolean).join(" ")}
      role={tone === "warning" ? "alert" : "status"}
    >
      {children}
    </div>
  );
}
