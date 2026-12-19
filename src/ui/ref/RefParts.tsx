import { Fragment, useEffect, useState, type ReactNode, type RefObject } from "react";
import type { SectionMeta } from "../../ref/model";
import { GroupTabs, type GroupTab } from "../common/GroupTabs";
import { Table } from "../common/Table";
import { isField } from "../shell/Shell";
import "./RefParts.css";

export type RefTabId = "ref-cpp" | "ref-py" | "ref-kactl" | "ref-lib";

export const REF_TABS: readonly GroupTab<RefTabId>[] = [
  { id: "ref-cpp", label: "C++" },
  { id: "ref-py", label: "Python" },
  { id: "ref-kactl", label: "KACTL" },
  { id: "ref-lib", label: "Biblioteca" },
];

export type BreadcrumbItem =
  | { readonly label: string }
  | { readonly label: string; readonly href: string; readonly onClick: () => void };

export type PagerTarget = {
  readonly label: string;
  readonly href: string;
  readonly onOpen: () => void;
};

/** A link inside a reference area: `onOpen` changes the view instead of the browser. */
export function RefViewLink({
  href,
  onOpen,
  className,
  children,
}: {
  readonly href: string;
  readonly onOpen: () => void;
  readonly className?: string;
  readonly children: ReactNode;
}): ReactNode {
  return (
    <a
      className={className}
      href={href}
      onClick={(e) => {
        e.preventDefault();
        onOpen();
      }}
    >
      {children}
    </a>
  );
}

/** A link that leaves the app, in a new tab. */
export function RefExternalLink({
  href,
  children,
}: {
  readonly href: string;
  readonly children: ReactNode;
}): ReactNode {
  return (
    <a className="ref-link" href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

export type RefTopicCard = {
  readonly id: string;
  readonly title: string;
  readonly count: string;
  readonly summary?: string;
  readonly href: string;
  readonly onOpen: () => void;
};

/** The cover of a reference area: one card per topic. */
export function RefTopicList({ topics }: { readonly topics: readonly RefTopicCard[] }): ReactNode {
  return (
    <ul className="ref-topics" aria-label="Tópicos">
      {topics.map((topic) => (
        <li key={topic.id} className="ref-topic-item">
          <RefViewLink className="ref-topic-card" href={topic.href} onOpen={topic.onOpen}>
            <span className="ref-topic-head">
              <strong className="ref-topic-title">{topic.title}</strong>
              <span className="muted ref-topic-count">{topic.count}</span>
            </span>
            {topic.summary !== undefined && (
              <span className="muted ref-topic-summary">{topic.summary}</span>
            )}
          </RefViewLink>
        </li>
      ))}
    </ul>
  );
}

/** Focuses `inputRef` when `/` is pressed outside form fields. */
export function useSlashFocus(inputRef: RefObject<HTMLInputElement | null>): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || isField(e.target)) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [inputRef]);
}

/** Scrolls `el` back to the top when navigating from below its top edge. */
export function scrollTopIfAbove(el: HTMLElement | null): void {
  if (el !== null && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
}

/** Builds previous/next pager targets for `items[index]`. */
export function topicPagerProps<T>(
  items: readonly T[],
  index: number,
  describe: (item: T) => PagerTarget,
): { readonly prev?: PagerTarget; readonly next?: PagerTarget } {
  const prevItem = index > 0 ? items[index - 1] : undefined;
  const nextItem = index >= 0 && index < items.length - 1 ? items[index + 1] : undefined;
  return {
    prev: prevItem !== undefined ? describe(prevItem) : undefined,
    next: nextItem !== undefined ? describe(nextItem) : undefined,
  };
}

/** Unified Referência header with GroupTabs and target/version subtitle (T101 AC-4). */
export function RefHeader({
  active,
  subtitle,
  onSelectTab,
  autoFocusTab,
}: {
  readonly active: RefTabId;
  readonly subtitle: string;
  readonly onSelectTab?: (tab: RefTabId) => void;
  readonly autoFocusTab?: boolean;
}): ReactNode {
  return (
    <>
      <GroupTabs
        title="Referência"
        tabs={REF_TABS}
        active={active}
        onSelect={onSelectTab}
        autoFocusActive={autoFocusTab}
      />
      <p className="muted ref-subtitle">{subtitle}</p>
    </>
  );
}

/** Three-level navigation breadcrumb for topic and entry views (T101 AC-3, AC-6). */
export function RefBreadcrumb({ items }: { readonly items: readonly BreadcrumbItem[] }): ReactNode {
  return (
    <nav className="ref-path" aria-label="Caminho">
      {items.map((item, idx) => (
        <Fragment key={`${item.label}:${String(idx)}`}>
          {idx > 0 && <span className="muted">/</span>}
          {"href" in item ? (
            <a
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                item.onClick();
              }}
            >
              {item.label}
            </a>
          ) : (
            <span>{item.label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}

/** Optional editorial introduction and comparison table for a topic page (T101 AC-6). */
export function RefTopicEditorial({ meta }: { readonly meta?: SectionMeta }): ReactNode {
  if (meta === undefined || (meta.intro === undefined && meta.comparison === undefined)) {
    return null;
  }
  return (
    <div className="ref-topic-editorial">
      {meta.intro !== undefined && (
        <p className="ref-topic-intro" data-testid="ref-topic-intro">
          {meta.intro}
        </p>
      )}
      {meta.comparison !== undefined && (
        <div className="ref-table-wrap">
          <Table
            caption={meta.comparison.caption}
            className="ref-comparison-table"
            head={meta.comparison.head}
            rows={meta.comparison.rows}
          />
        </div>
      )}
    </div>
  );
}

/** Previous/next entry navigation within the same topic (T101 AC-6). */
export function RefTopicPager({
  prev,
  next,
}: {
  readonly prev?: PagerTarget;
  readonly next?: PagerTarget;
}): ReactNode {
  if (prev === undefined && next === undefined) return null;
  return (
    <nav className="ref-pager" aria-label="Navegação no tópico">
      {prev !== undefined ? (
        <a
          className="ref-pager-link"
          href={prev.href}
          onClick={(e) => {
            e.preventDefault();
            prev.onOpen();
          }}
        >
          {`← Anterior: ${prev.label}`}
        </a>
      ) : (
        <span />
      )}
      {next !== undefined && (
        <a
          className="ref-pager-link ref-pager-next"
          href={next.href}
          onClick={(e) => {
            e.preventDefault();
            next.onOpen();
          }}
        >
          {`Próximo: ${next.label} →`}
        </a>
      )}
    </nav>
  );
}

/** Copy-to-clipboard button that resets when `text` changes and degrades gracefully without clipboard. */
export function CopyCodeButton({
  text,
  className,
}: {
  readonly text: string;
  readonly className?: string;
}): ReactNode {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const copied = copiedText === text;

  const copy = () => {
    const clipboard = navigator.clipboard as Clipboard | undefined;
    if (clipboard === undefined) return;
    void clipboard.writeText(text).then(() => {
      setCopiedText(text);
    });
  };

  return (
    <button
      type="button"
      className={["link ref-copy", className].filter(Boolean).join(" ")}
      onClick={copy}
    >
      {copied ? "copiado" : "copiar"}
    </button>
  );
}
