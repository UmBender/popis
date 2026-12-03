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
import { NOTICE_TEXTS } from "../ref/kactl/notices";
import { allRows, countOf, findEntry, resolveView, searchKactl, summary } from "../ref/kactl/query";
import { treeUrl } from "../ref/kactl/source";
import { Highlighted } from "./Highlight";
import { PanelTitle } from "./shell/panel";
import { isField } from "./shell/Shell";

const ROWS = allRows(KACTL_DATA);

const hashView = () => resolveView(KACTL_DATA, parseKactlHash(window.location.hash));

const algorithms = (n: number) => `${String(n)} ${n === 1 ? "algoritmo" : "algoritmos"}`;

type Navigate = (view: KactlView) => void;

/** A link inside the area: it changes the view and keeps a history entry. */
function ViewLink({
  view,
  onNavigate,
  children,
}: {
  readonly view: KactlView;
  readonly onNavigate: Navigate;
  readonly children: ReactNode;
}): ReactNode {
  return (
    <a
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

/** The KACTL area of the reference (T63 AC-9, ADR-T63-1). */
export function KactlScreen(): ReactNode {
  const [view, setView] = useState<KactlView>(hashView);
  const [query, setQuery] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLInputElement>(null);
  const results = useMemo(() => searchKactl(ROWS, query), [query]);

  // The address bar, the back button or a link elsewhere in the app.
  useEffect(() => {
    const onHash = () => {
      setView(hashView());
      setQuery("");
    };
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener("hashchange", onHash);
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
    setQuery("");
    // A row far down a long list must not open the next page half-way.
    const el = root.current;
    if (el !== null && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  };

  const filtering = query.trim() !== "";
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
      <PanelTitle title="KACTL">
        {`KTH Algorithm Competition Template Library, versão ${KACTL_DATA.commit.slice(0, 7)}.`}
      </PanelTitle>
      <div className="ref-bar" data-panel="options">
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
  return (
    <>
      <nav className="kactl-path" aria-label="Caminho">
        <ViewLink view={{ kind: "home" }} onNavigate={onNavigate}>
          KACTL
        </ViewLink>
        <span className="muted">/</span>
        <ViewLink view={{ kind: "topic", topic: topic.id }} onNavigate={onNavigate}>
          {topic.title}
        </ViewLink>
        {entry !== null && (
          <>
            <span className="muted">/</span>
            <span>{entry.name}</span>
          </>
        )}
      </nav>
      {entry === null ? (
        <Topic topic={topic} onNavigate={onNavigate} />
      ) : (
        <EntryPage key={entry.path} entry={entry} />
      )}
    </>
  );
}

function Topics({ onNavigate }: { readonly onNavigate: Navigate }): ReactNode {
  return (
    <ul className="kactl-topics" aria-label="Tópicos">
      {KACTL_DATA.topics.map((topic) => (
        <li key={topic.id}>
          <ViewLink view={{ kind: "topic", topic: topic.id }} onNavigate={onNavigate}>
            {topic.title}
          </ViewLink>
          <span className="muted">{algorithms(countOf(topic))}</span>
        </li>
      ))}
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
  return (
    <>
      <h2>{topic.title}</h2>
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
  return (
    <article className="kactl-entry" aria-labelledby={title}>
      <h2 id={title}>{entry.name}</h2>
      {entry.kind === "full" ? <Published entry={entry} /> : <LinkOnly entry={entry} />}
    </article>
  );
}

function Published({ entry }: { readonly entry: KactlFull }): ReactNode {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    const clipboard = navigator.clipboard as Clipboard | undefined;
    if (clipboard === undefined) return;
    void clipboard.writeText(entry.code).then(() => {
      setCopied(true);
    });
  };
  return (
    <>
      {entry.description !== undefined && (
        <p className="kactl-description" data-testid="kactl-description">
          {entry.description}
        </p>
      )}
      {entry.usage !== undefined && <pre data-testid="kactl-usage">{entry.usage}</pre>}
      {entry.time !== undefined && (
        <p className="kactl-note" data-testid="kactl-time">{`complexidade: ${entry.time}`}</p>
      )}
      {entry.includes.length > 0 && (
        <p className="kactl-note">{`depende de: ${entry.includes.join(", ")}`}</p>
      )}
      {entry.code !== "" && (
        <>
          <button type="button" className="link ref-copy kactl-copy" onClick={copy}>
            {copied ? "copiado" : "copiar"}
          </button>
          <pre className="ref-code" data-testid="kactl-code">
            <Highlighted lang="cpp" text={entry.code} />
          </pre>
        </>
      )}
      <Credits entry={entry} />
    </>
  );
}

function Credits({ entry }: { readonly entry: KactlFull }): ReactNode {
  const info = entry.license === "maintainer-permission" ? undefined : LICENSE_INFO[entry.license];
  return (
    <footer className="kactl-credits" aria-label="Créditos">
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

function LinkOnly({ entry }: { readonly entry: KactlLink }): ReactNode {
  return (
    <>
      <p data-testid="kactl-blurb">{entry.blurb}</p>
      <p className="muted" data-testid="kactl-link-only">
        {`Código não publicado aqui: ${LINK_ONLY_REASON[entry.reason]}.`}
      </p>
      <p>
        <External href={entry.url}>ver no GitHub</External>
      </p>
    </>
  );
}
