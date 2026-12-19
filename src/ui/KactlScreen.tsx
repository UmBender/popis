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
  KactlData,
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
  scrollTopIfAbove,
  topicPagerProps,
  useSlashFocus,
  type RefTabId,
} from "./ref/RefParts";
import { VisualBlocksSection } from "./ref/VisualBlocks";

const hashView = (data: KactlData) => resolveView(data, parseKactlHash(window.location.hash));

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
  /** The entries to show; the imported KACTL when absent (ADR-T110-1). */
  readonly data?: KactlData;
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
export function KactlScreen({ data = KACTL_DATA, onSelectTab, autoFocusTab }: Props): ReactNode {
  const rows = useMemo(() => allRows(data), [data]);
  const licenses = useMemo(() => availableKactlLicenses(rows), [rows]);
  const [view, setView] = useState<KactlView>(() => hashView(data));
  const [query, setQuery] = useState("");
  const [topicFilter, setTopicFilter] = useState("");
  const [licenseFilter, setLicenseFilter] = useState<KactlLicenseFilter | "">("");
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLInputElement>(null);

  const filtering = query.trim() !== "" || topicFilter !== "" || licenseFilter !== "";
  const results = useMemo(
    () =>
      filtering
        ? filterKactlRows(rows, {
            query,
            topic: topicFilter,
            license: licenseFilter === "" ? undefined : licenseFilter,
          })
        : rows,
    [rows, filtering, query, topicFilter, licenseFilter],
  );

  const resetFilters = () => {
    setQuery("");
    setTopicFilter("");
    setLicenseFilter("");
  };

  // The address bar, the back button or a link elsewhere in the app.
  useEffect(() => {
    const onHash = () => {
      setView(hashView(data));
      resetFilters();
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
    };
  }, [data]);

  // "/" jumps to the search box, as in the other reference screens.
  useSlashFocus(box);

  const navigate: Navigate = (next) => {
    history.pushState(null, "", kactlHref(next));
    setView(next);
    resetFilters();
    // A row far down a long list must not open the next page half-way.
    scrollTopIfAbove(root.current);
  };

  let body: ReactNode;
  if (filtering) {
    body =
      results.length > 0 ? (
        <ul className="ref-entry-list" aria-label="Resultados">
          {results.map((row) => (
            <Row key={row.entry.path} row={row} showTopic onNavigate={navigate} />
          ))}
        </ul>
      ) : (
        <p className="muted">Nenhum algoritmo encontrado.</p>
      );
  } else {
    body = <View data={data} view={view} onNavigate={navigate} />;
  }

  return (
    <div ref={root} className="screen ref kactl" data-testid="kactl-screen">
      <RefHeader
        active="ref-kactl"
        subtitle={`KTH Algorithm Competition Template Library, versão ${data.commit.slice(0, 7)}.`}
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
          <External href={treeUrl(data.commit)}>repositório</External>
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
            {data.topics.map((t) => (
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
            {licenses.map((l) => (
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
  data,
  view,
  onNavigate,
}: {
  readonly data: KactlData;
  readonly view: KactlView;
  readonly onNavigate: Navigate;
}): ReactNode {
  const topic = view.kind === "home" ? undefined : data.topics.find((t) => t.id === view.topic);
  if (topic === undefined) return <Topics data={data} onNavigate={onNavigate} />;
  const entry = view.kind === "entry" ? findEntry(data, view.topic, view.id) : null;
  const topicEntries = topic.sections.flatMap((s) => s.entries);
  const index = entry !== null ? topicEntries.findIndex((e) => e.id === entry.id) : -1;
  const pager = topicPagerProps(topicEntries, index, (target) => ({
    label: target.name,
    href: kactlHref({ kind: "entry", topic: topic.id, id: target.id }),
    onOpen: () => {
      onNavigate({ kind: "entry", topic: topic.id, id: target.id });
    },
  }));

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
          <RefTopicPager prev={pager.prev} next={pager.next} />
        </>
      )}
    </>
  );
}

function Topics({
  data,
  onNavigate,
}: {
  readonly data: KactlData;
  readonly onNavigate: Navigate;
}): ReactNode {
  return (
    <ul className="ref-topics" aria-label="Tópicos">
      {data.topics.map((topic) => {
        const note = kactlTopicNote(topic.id);
        return (
          <li key={topic.id} className="ref-topic-item">
            <ViewLink
              className="ref-topic-card"
              view={{ kind: "topic", topic: topic.id }}
              onNavigate={onNavigate}
            >
              <span className="ref-topic-head">
                <strong className="ref-topic-title">{topic.title}</strong>
                <span className="muted ref-topic-count">{algorithms(countOf(topic))}</span>
              </span>
              {note?.summary !== undefined && (
                <span className="muted ref-topic-summary">{note.summary}</span>
              )}
            </ViewLink>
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
    <section className="ref-topic-page" aria-labelledby={`kactl-topic-${topic.id}`}>
      <h2 id={`kactl-topic-${topic.id}`}>{topic.title}</h2>
      <RefTopicEditorial meta={note} />
      {topic.sections.map((section) => (
        <section key={section.title} className="ref-section kactl-subsection">
          {section.title !== "" && <h3>{section.title}</h3>}
          <ul className="ref-entry-list">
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
    </section>
  );
}

function rowSummary(entry: KactlEntry): string {
  const text = summary(entry).trim();
  if (text !== "") return text;
  const noteWhen = kactlEntryNote(entry.topic, entry.id)?.when?.trim();
  if (noteWhen !== undefined && noteWhen !== "") return noteWhen;
  return entry.path;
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
  const time = entry.kind === "full" ? entry.time : undefined;
  return (
    <li className="ref-entry-row">
      <ViewLink
        className="ref-row-title"
        view={{ kind: "entry", topic: entry.topic, id: entry.id }}
        onNavigate={onNavigate}
      >
        {entry.name}
      </ViewLink>
      {showTopic && <span className="muted ref-row-topic">{topicTitle}</span>}
      <span className="ref-row-when">{rowSummary(entry)}</span>
      {(time !== undefined || entry.kind === "link") && (
        <span className="ref-row-badges">
          {time !== undefined && <span className="ref-badge">{time}</span>}
          {entry.kind === "link" && <span className="ref-badge">só link</span>}
        </span>
      )}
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
      {note?.whenNot !== undefined && (
        <section className="ref-block" data-testid="kactl-note-when-not">
          <h3>Quando não usar</h3>
          <p>{note.whenNot}</p>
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
      {note.io !== undefined && (
        <section className="ref-block" data-testid="kactl-note-io">
          <h3>Entrada e saída</h3>
          <p className="ref-io-contract" data-testid="kactl-io-text">
            {note.io}
          </p>
        </section>
      )}
      <VisualBlocksSection visuals={note.visuals} defaultLang="cpp" testId="kactl-visuals" />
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
