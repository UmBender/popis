import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { KACTL_DATA } from "../ref/kactl";
import {
  LICENSE_INFO,
  LINK_ONLY_REASON,
  permissionNotice,
  THIRD_PARTY_NOTICE,
} from "../ref/kactl/license";
import { kactlHref, parseKactlHash } from "../ref/kactl/link";
import type {
  KactlEntry,
  KactlFull,
  KactlLink,
  KactlRow,
  KactlTopic,
  KactlView,
} from "../ref/kactl/model";
import { kactlEntryNote, kactlTopicNote, type KactlEntryNote } from "../ref/kactl/notes";
import { NOTICE_TEXTS } from "../ref/kactl/notices";
import {
  allRows,
  availableKactlLicenses,
  countOf,
  filterKactlRows,
  findEntry,
  resolveView,
  summary,
  type KactlLicenseFilter,
} from "../ref/kactl/query";
import { treeUrl } from "../ref/kactl/source";
import { Highlighted } from "./Highlight";
import {
  CopyCodeButton,
  RefBreadcrumb,
  RefHeader,
  RefTopicEditorial,
  RefTopicPager,
  type RefTabId,
} from "./ref/RefParts";
import { isField } from "./shell/Shell";

const ROWS = allRows(KACTL_DATA);
const LICENSES = availableKactlLicenses(ROWS);

const hashView = () => resolveView(KACTL_DATA, parseKactlHash(window.location.hash));

const algorithms = (n: number) => `${String(n)} ${n === 1 ? "algoritmo" : "algoritmos"}`;

const LICENSE_FILTER_LABEL: Readonly<Record<KactlLicenseFilter, string>> = {
  CC0: "CC0",
  Unlicense: "Unlicense",
  MIT: "MIT",
  "BSL-1.0": "BSL-1.0",
  "GFDL-1.2": "GFDL-1.2",
  "maintainer-permission": "Permissão do mantenedor",
  link: "Só link",
};

type Navigate = (view: KactlView) => void;

type Props = {
  readonly onSelectTab?: (tab: RefTabId) => void;
  readonly autoFocusTab?: boolean;
};

/** A link inside the area: it changes the view and keeps a history entry. */
function ViewLink({
  view,
  onNavigate,
  className,
  children,
}: {
  readonly view: KactlView;
  readonly onNavigate: Navigate;
  readonly className?: string;
  readonly children: ReactNode;
}): ReactNode {
  return (
    <a
      className={className}
      href={kactlHref(view)}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(view);
      }}
    >
      {children}
    </a>
  );
}

function External({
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

/** The KACTL area of the reference (T63 AC-9, T101, ADR-T63-1, ADR-T97-1). */
export function KactlScreen({ onSelectTab, autoFocusTab }: Props = {}): ReactNode {
  const [view, setView] = useState<KactlView>(hashView);
  const [query, setQuery] = useState("");
  const [topicFilter, setTopicFilter] = useState("");
  const [licenseFilter, setLicenseFilter] = useState<KactlLicenseFilter | "">("");
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLInputElement>(null);

  const filtering = query.trim() !== "" || topicFilter !== "" || licenseFilter !== "";
  const results = useMemo(
    () =>
      filtering
        ? filterKactlRows(ROWS, {
            query,
            topic: topicFilter,
            license: licenseFilter === "" ? undefined : licenseFilter,
          })
        : ROWS,
    [filtering, query, topicFilter, licenseFilter],
  );

  const resetFilters = () => {
    setQuery("");
    setTopicFilter("");
    setLicenseFilter("");
  };

  // The address bar, the back button or a link elsewhere in the app.
  useEffect(() => {
    const onHash = () => {
      setView(hashView());
      resetFilters();
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
    };
  }, []);

  // "/" jumps to the search box, as in the other reference screens.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || isField(e.target)) return;
      e.preventDefault();
      box.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const navigate: Navigate = (next) => {
    history.pushState(null, "", kactlHref(next));
    setView(next);
    resetFilters();
    // A row far down a long list must not open the next page half-way.
    const el = root.current;
    if (el !== null && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  };

  let body: ReactNode;
  if (filtering) {
    body =
      results.length > 0 ? (
        <ul className="kactl-rows" aria-label="Resultados">
          {results.map((row) => (
            <Row key={row.entry.path} row={row} showTopic onNavigate={navigate} />
          ))}
        </ul>
      ) : (
        <p className="muted">Nenhum algoritmo encontrado.</p>
      );
  } else {
    body = <View view={view} onNavigate={navigate} />;
  }

  return (
    <div ref={root} className="screen ref kactl" data-testid="kactl-screen">
      <RefHeader
        active="ref-kactl"
        subtitle={`KTH Algorithm Competition Template Library, versão ${KACTL_DATA.commit.slice(0, 7)}.`}
        onSelectTab={(tab) => {
          if (tab !== "ref-kactl") onSelectTab?.(tab);
        }}
        autoFocusTab={autoFocusTab}
      />
      <div className="ref-bar" data-panel="options">
        <div className="ref-search-row">
          <input
            ref={box}
            type="search"
            className="ref-search"
            aria-label="Buscar no KACTL"
            placeholder="/ para buscar"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setQuery("");
            }}
          />
          <span className="muted" data-testid="kactl-count">
            {algorithms(results.length)}
          </span>
          <External href={treeUrl(KACTL_DATA.commit)}>repositório</External>
        </div>
        <div className="ref-filters">
          <select
            className="ref-select"
            aria-label="Filtrar por tópico"
            value={topicFilter}
            onChange={(e) => {
              setTopicFilter(e.target.value);
            }}
          >
            <option value="">Todos os tópicos</option>
            {KACTL_DATA.topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
          <select
            className="ref-select"
            aria-label="Filtrar por licença"
            value={licenseFilter}
            onChange={(e) => {
              setLicenseFilter(e.target.value as KactlLicenseFilter | "");
            }}
          >
            <option value="">Todas as licenças</option>
            {LICENSES.map((l) => (
              <option key={l} value={l}>
                {LICENSE_FILTER_LABEL[l]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="kactl-area" data-panel="area">
        {body}
      </div>
    </div>
  );
}

/** The current view; `view` is always resolved against the data. */
function View({
  view,
  onNavigate,
}: {
  readonly view: KactlView;
  readonly onNavigate: Navigate;
}): ReactNode {
  const topic =
    view.kind === "home" ? undefined : KACTL_DATA.topics.find((t) => t.id === view.topic);
  if (topic === undefined) return <Topics onNavigate={onNavigate} />;
  const entry = view.kind === "entry" ? findEntry(KACTL_DATA, view.topic, view.id) : null;
  const topicEntries = topic.sections.flatMap((s) => s.entries);
  const index = entry !== null ? topicEntries.findIndex((e) => e.id === entry.id) : -1;
  const prev = index > 0 ? topicEntries[index - 1] : undefined;
  const next = index >= 0 && index < topicEntries.length - 1 ? topicEntries[index + 1] : undefined;

  return (
    <>
      <RefBreadcrumb
        items={[
          {
            label: "KACTL",
            href: kactlHref({ kind: "home" }),
            onClick: () => {
              onNavigate({ kind: "home" });
            },
          },
          entry === null
            ? { label: topic.title }
            : {
                label: topic.title,
                href: kactlHref({ kind: "topic", topic: topic.id }),
                onClick: () => {
                  onNavigate({ kind: "topic", topic: topic.id });
                },
              },
          ...(entry !== null ? [{ label: entry.name }] : []),
        ]}
      />
      {entry === null ? (
        <Topic topic={topic} onNavigate={onNavigate} />
      ) : (
        <>
          <EntryPage key={entry.path} entry={entry} />
          <RefTopicPager
            prev={
              prev !== undefined
                ? {
                    label: prev.name,
                    href: kactlHref({ kind: "entry", topic: topic.id, id: prev.id }),
                    onOpen: () => {
                      onNavigate({ kind: "entry", topic: topic.id, id: prev.id });
                    },
                  }
                : undefined
            }
            next={
              next !== undefined
                ? {
                    label: next.name,
                    href: kactlHref({ kind: "entry", topic: topic.id, id: next.id }),
                    onOpen: () => {
                      onNavigate({ kind: "entry", topic: topic.id, id: next.id });
                    },
                  }
                : undefined
            }
          />
        </>
      )}
    </>
  );
}

function Topics({ onNavigate }: { readonly onNavigate: Navigate }): ReactNode {
  return (
    <ul className="kactl-topics" aria-label="Tópicos">
      {KACTL_DATA.topics.map((topic) => {
        const note = kactlTopicNote(topic.id);
        return (
          <li key={topic.id} className="kactl-topic-card">
            <div className="kactl-topic-head">
              <ViewLink view={{ kind: "topic", topic: topic.id }} onNavigate={onNavigate}>
                {topic.title}
              </ViewLink>
              <span className="muted">{algorithms(countOf(topic))}</span>
            </div>
            {note?.summary !== undefined && (
              <p className="muted ref-topic-summary">{note.summary}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Topic({
  topic,
  onNavigate,
}: {
  readonly topic: KactlTopic;
  readonly onNavigate: Navigate;
}): ReactNode {
  const note = kactlTopicNote(topic.id);
  return (
    <>
      <h2>{topic.title}</h2>
      <RefTopicEditorial meta={note} />
      {topic.sections.map((section) => (
        <section key={section.title} className="ref-section">
          {section.title !== "" && <h3>{section.title}</h3>}
          <ul className="kactl-rows">
            {section.entries.map((entry) => (
              <Row
                key={entry.path}
                row={{ entry, topicTitle: topic.title, sectionTitle: section.title }}
                onNavigate={onNavigate}
              />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function Row({
  row: { entry, topicTitle },
  showTopic = false,
  onNavigate,
}: {
  readonly row: KactlRow;
  readonly showTopic?: boolean;
  readonly onNavigate: Navigate;
}): ReactNode {
  return (
    <li className="kactl-row">
      <ViewLink view={{ kind: "entry", topic: entry.topic, id: entry.id }} onNavigate={onNavigate}>
        {entry.name}
      </ViewLink>
      {showTopic && <span className="muted">{topicTitle}</span>}
      <span className="kactl-summary">{summary(entry)}</span>
      {entry.kind === "full" && entry.time !== undefined && (
        <span className="kactl-row-time">{entry.time}</span>
      )}
      {entry.kind === "link" && <span className="ref-badge">só link</span>}
    </li>
  );
}

function EntryPage({ entry }: { readonly entry: KactlEntry }): ReactNode {
  const title = `kactl-${entry.topic}-${entry.id}`;
  const note = kactlEntryNote(entry.topic, entry.id);
  return (
    <article className="kactl-entry" aria-labelledby={title}>
      <h2 id={title}>{entry.name}</h2>
      {note?.when !== undefined && (
        <section className="ref-block" data-testid="kactl-note-when">
          <h3>Quando usar</h3>
          <p>{note.when}</p>
        </section>
      )}
      {entry.kind === "full" ? (
        <Published entry={entry} note={note} />
      ) : (
        <LinkOnly entry={entry} note={note} />
      )}
    </article>
  );
}

function NoteDetails({ note }: { readonly note: KactlEntryNote | undefined }): ReactNode {
  if (note === undefined) return null;
  return (
    <>
      {note.explain !== undefined && (
        <section className="ref-block" data-testid="kactl-note-explain">
          <h3>Como funciona</h3>
          <p>{note.explain}</p>
        </section>
      )}
      {note.pitfalls !== undefined && note.pitfalls.length > 0 && (
        <section className="ref-block ref-block-warn" data-testid="kactl-note-pitfalls">
          <h3>Armadilhas</h3>
          <ul className="ref-pitfalls">
            {note.pitfalls.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function Published({
  entry,
  note,
}: {
  readonly entry: KactlFull;
  readonly note: KactlEntryNote | undefined;
}): ReactNode {
  const hasUsageBlock = entry.usage !== undefined || entry.includes.length > 0 || entry.code !== "";
  return (
    <>
      {entry.description !== undefined && (
        <p className="kactl-description" data-testid="kactl-description">
          {entry.description}
        </p>
      )}
      {hasUsageBlock && (
        <section className="ref-block">
          <h3>Como utilizar</h3>
          {entry.usage !== undefined && <pre data-testid="kactl-usage">{entry.usage}</pre>}
          {entry.includes.length > 0 && (
            <p className="kactl-note">{`depende de: ${entry.includes.join(", ")}`}</p>
          )}
          {entry.code !== "" && (
            <>
              <div className="ref-example-head">
                <span className="muted">código</span>
                <CopyCodeButton text={entry.code} className="kactl-copy" />
              </div>
              <pre className="ref-code" data-testid="kactl-code">
                <Highlighted lang="cpp" text={entry.code} />
              </pre>
            </>
          )}
        </section>
      )}
      {entry.time !== undefined && (
        <section className="ref-block">
          <h3>Complexidade</h3>
          <p className="kactl-note" data-testid="kactl-time">{`complexidade: ${entry.time}`}</p>
        </section>
      )}
      <NoteDetails note={note} />
      <Credits entry={entry} />
    </>
  );
}

function Credits({ entry }: { readonly entry: KactlFull }): ReactNode {
  const info = entry.license === "maintainer-permission" ? undefined : LICENSE_INFO[entry.license];
  return (
    <footer className="kactl-credits" aria-label="Créditos">
      <h3>Créditos</h3>
      {entry.author !== undefined && <p>{`Autor: ${entry.author}`}</p>}
      {entry.date !== undefined && <p>{`Data: ${entry.date}`}</p>}
      {entry.source !== undefined && (
        <p>
          {"Fonte: "}
          {entry.source.startsWith("http") ? (
            <External href={entry.source}>{entry.source}</External>
          ) : (
            entry.source
          )}
        </p>
      )}
      {entry.status !== undefined && <p>{`Status: ${entry.status}`}</p>}
      {info !== undefined ? (
        <p>
          {"Licença: "}
          <External href={info.url}>{info.label}</External>
        </p>
      ) : (
        <>
          <p data-testid="kactl-permission">{permissionNotice(entry.licenseField)}</p>
          {entry.source !== undefined && (
            <p data-testid="kactl-third-party">{THIRD_PARTY_NOTICE}</p>
          )}
        </>
      )}
      <p>
        <External href={entry.url}>ver no GitHub</External>
      </p>
      {entry.notice !== null && (
        <details>
          <summary>texto da licença</summary>
          <pre className="kactl-notice" data-testid="kactl-notice">
            {NOTICE_TEXTS[entry.notice]}
          </pre>
        </details>
      )}
    </footer>
  );
}

function LinkOnly({
  entry,
  note,
}: {
  readonly entry: KactlLink;
  readonly note: KactlEntryNote | undefined;
}): ReactNode {
  return (
    <>
      <p data-testid="kactl-blurb">{entry.blurb}</p>
      <p className="muted" data-testid="kactl-link-only">
        {`Código não publicado aqui: ${LINK_ONLY_REASON[entry.reason]}.`}
      </p>
      <NoteDetails note={note} />
      <p>
        <External href={entry.url}>ver no GitHub</External>
      </p>
    </>
  );
}
