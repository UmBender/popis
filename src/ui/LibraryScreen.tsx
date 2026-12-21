import { useEffect, useRef, useState, type ReactNode } from "react";
import { redirectKactlHash } from "../lib/kactlRedirect";
import { loadLibrary } from "../lib/load";
import { GROUPS, type Archetype, type LibraryEntry, type LibraryGroup } from "../lib/model";
import { normalize } from "../ref/search";
import { Highlighted } from "./Highlight";
import { LIBRARY_TOPICS, libraryHref, parseLibraryHash, type LibraryView } from "./ref/libraryLink";
import {
  CopyCodeButton,
  RefBreadcrumb,
  RefExternalLink,
  RefHeader,
  RefTopicList,
  RefTopicPager,
  RefViewLink,
  scrollTopIfAbove,
  topicPagerProps,
  useSlashFocus,
  type RefTabId,
} from "./ref/RefParts";
import { VisualBlocksSection } from "./ref/VisualBlocks";

const ARCHETYPE_LABEL: Readonly<Record<Archetype, string>> = {
  structure: "estrutura",
  algorithm: "algoritmo",
  language: "linguagem",
  math: "matemática",
  infra: "infra",
};

const count = (n: number) => `${String(n)} ${n === 1 ? "verbete" : "verbetes"}`;

const hashView = (): LibraryView => {
  const hash = redirectKactlHash(window.location.hash) ?? window.location.hash;
  return parseLibraryHash(hash) ?? { kind: "home" };
};

const entriesOf = (entries: readonly LibraryEntry[], group: LibraryGroup) =>
  entries.filter((e) => e.group === group);

/** The entries whose title, id or "when to use" hold every word of `query`. */
function search(entries: readonly LibraryEntry[], query: string): readonly LibraryEntry[] {
  const terms = normalize(query).split(" ");
  return entries.filter((e) => {
    const text = normalize(`${e.title} ${e.id} ${e.when}`);
    return terms.every((term) => text.includes(term));
  });
}

type Navigate = (view: LibraryView) => void;

type Loaded =
  | { readonly state: "loading" }
  | { readonly state: "failed" }
  | { readonly state: "ready"; readonly entries: readonly LibraryEntry[] };

type Props = {
  /** Fetches the entries; `loadLibrary` when absent (ADR-T110-1, ADR-T146-1). */
  readonly load?: () => Promise<readonly LibraryEntry[]>;
  readonly onSelectTab?: (tab: RefTabId) => void;
  readonly autoFocusTab?: boolean;
  /** Opens Notebook typing directly on this entry's template (T152 AC-2). */
  readonly onTrainTyping?: (id: string) => void;
};

/** The own library area of the reference (T151, ADR-T151-1). */
export function LibraryScreen({
  load = loadLibrary,
  onSelectTab,
  autoFocusTab,
  onTrainTyping,
}: Props): ReactNode {
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
  const [view, setView] = useState<LibraryView>(hashView);
  const [query, setQuery] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let live = true;
    load().then(
      (entries) => {
        if (live) setLoaded({ state: "ready", entries });
      },
      () => {
        if (live) setLoaded({ state: "failed" });
      },
    );
    return () => {
      live = false;
    };
  }, [load]);

  // The address bar, the back button or a link elsewhere in the app.
  useEffect(() => {
    const onHash = () => {
      setView(hashView());
      setQuery("");
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
    };
  }, []);

  useSlashFocus(box);

  const navigate: Navigate = (next) => {
    history.pushState(null, "", libraryHref(next));
    setView(next);
    setQuery("");
    scrollTopIfAbove(root.current);
  };

  const filtering = query.trim() !== "";
  const entries = loaded.state === "ready" ? loaded.entries : [];
  const results = filtering ? search(entries, query) : entries;

  let body: ReactNode;
  if (loaded.state === "loading") {
    body = (
      <p className="muted" role="status">
        Carregando a Biblioteca…
      </p>
    );
  } else if (loaded.state === "failed") {
    body = <p role="alert">Não foi possível carregar a Biblioteca. Recarregue a página.</p>;
  } else if (filtering) {
    body =
      results.length > 0 ? (
        <ul className="ref-entry-list" aria-label="Resultados">
          {results.map((entry) => (
            <Row key={entry.id} entry={entry} showTopic onNavigate={navigate} />
          ))}
        </ul>
      ) : (
        <p className="muted">Nenhum verbete encontrado.</p>
      );
  } else {
    body = (
      <View entries={entries} view={view} onNavigate={navigate} onTrainTyping={onTrainTyping} />
    );
  }

  return (
    <div ref={root} className="screen ref library" data-testid="library-screen">
      <RefHeader
        active="ref-lib"
        subtitle="Biblioteca própria em C++, licença MIT."
        onSelectTab={(tab) => {
          if (tab !== "ref-lib") onSelectTab?.(tab);
        }}
        autoFocusTab={autoFocusTab}
      />
      <div className="ref-bar" data-panel="options">
        <div className="ref-search-row">
          <input
            ref={box}
            type="search"
            className="ref-search"
            aria-label="Buscar na Biblioteca"
            placeholder="/ para buscar"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setQuery("");
            }}
          />
          {loaded.state === "ready" && (
            <span className="muted" data-testid="lib-count">
              {count(results.length)}
            </span>
          )}
        </div>
      </div>
      <div className="lib-area" data-panel="area">
        {body}
      </div>
    </div>
  );
}

/** The current view; an unknown entry falls back to its topic. */
function View({
  entries,
  view,
  onNavigate,
  onTrainTyping,
}: {
  readonly entries: readonly LibraryEntry[];
  readonly view: LibraryView;
  readonly onNavigate: Navigate;
  readonly onTrainTyping?: (id: string) => void;
}): ReactNode {
  if (view.kind === "home") {
    return (
      <RefTopicList
        topics={GROUPS.map((group) => ({
          id: group,
          title: LIBRARY_TOPICS[group],
          count: count(entriesOf(entries, group).length),
          href: libraryHref({ kind: "topic", group }),
          onOpen: () => {
            onNavigate({ kind: "topic", group });
          },
        }))}
      />
    );
  }

  const { group } = view;
  const topicEntries = entriesOf(entries, group);
  const index = view.kind === "entry" ? topicEntries.findIndex((e) => e.id === view.id) : -1;
  const entry = topicEntries[index];
  const title = LIBRARY_TOPICS[group];
  const pager = topicPagerProps(topicEntries, index, (target) => {
    const next: LibraryView = { kind: "entry", group, id: target.id };
    return {
      label: target.title,
      href: libraryHref(next),
      onOpen: () => {
        onNavigate(next);
      },
    };
  });

  return (
    <>
      <RefBreadcrumb
        items={[
          {
            label: "Biblioteca",
            href: libraryHref({ kind: "home" }),
            onClick: () => {
              onNavigate({ kind: "home" });
            },
          },
          ...(entry === undefined
            ? [{ label: title }]
            : [
                {
                  label: title,
                  href: libraryHref({ kind: "topic", group }),
                  onClick: () => {
                    onNavigate({ kind: "topic", group });
                  },
                },
                { label: entry.title },
              ]),
        ]}
      />
      {entry === undefined ? (
        <section className="ref-topic-page" aria-labelledby={`lib-topic-${group}`}>
          <h2 id={`lib-topic-${group}`}>{title}</h2>
          {topicEntries.length > 0 ? (
            <ul className="ref-entry-list">
              {topicEntries.map((e) => (
                <Row key={e.id} entry={e} onNavigate={onNavigate} />
              ))}
            </ul>
          ) : (
            <p className="muted">Ainda sem verbetes.</p>
          )}
        </section>
      ) : (
        <>
          <EntryPage key={entry.id} entry={entry} onTrainTyping={onTrainTyping} />
          <RefTopicPager prev={pager.prev} next={pager.next} />
        </>
      )}
    </>
  );
}

function Row({
  entry,
  showTopic = false,
  onNavigate,
}: {
  readonly entry: LibraryEntry;
  readonly showTopic?: boolean;
  readonly onNavigate: Navigate;
}): ReactNode {
  const view: LibraryView = { kind: "entry", group: entry.group, id: entry.id };
  return (
    <li className="ref-entry-row">
      <RefViewLink
        className="ref-row-title"
        href={libraryHref(view)}
        onOpen={() => {
          onNavigate(view);
        }}
      >
        {entry.title}
      </RefViewLink>
      {showTopic && <span className="muted ref-row-topic">{LIBRARY_TOPICS[entry.group]}</span>}
      <span className="ref-row-when">{entry.when}</span>
      <span className="ref-row-badges">
        <span className="ref-badge">{entry.complexity.time}</span>
      </span>
    </li>
  );
}

function Code({ text, testId }: { readonly text: string; readonly testId?: string }): ReactNode {
  return (
    <>
      <div className="ref-example-head">
        <span className="muted">código</span>
        <CopyCodeButton text={text} className="lib-copy" />
      </div>
      <pre className="ref-code" data-testid={testId}>
        <Highlighted lang="cpp" text={text} />
      </pre>
    </>
  );
}

/** One entry, in the order of the entry standard (T151 AC-2). */
function EntryPage({
  entry,
  onTrainTyping,
}: {
  readonly entry: LibraryEntry;
  readonly onTrainTyping?: (id: string) => void;
}): ReactNode {
  const titleId = `lib-${entry.group}-${entry.id}`;
  const { example, complexity } = entry;
  return (
    <article className="lib-entry" aria-labelledby={titleId}>
      <div className="lib-entry-head">
        <h2 id={titleId}>{entry.title}</h2>
        <span className="ref-badge">{ARCHETYPE_LABEL[entry.archetype]}</span>
        <button
          type="button"
          onClick={() => {
            onTrainTyping?.(entry.id);
          }}
        >
          Treinar digitação
        </button>
      </div>
      <section className="ref-block">
        <h3>Quando usar</h3>
        <p>{entry.when}</p>
      </section>
      {entry.whenNot !== undefined && (
        <section className="ref-block">
          <h3>Quando não usar</h3>
          <p>{entry.whenNot}</p>
        </section>
      )}
      <section className="ref-block" data-testid="lib-template">
        <h3>Template</h3>
        <Code text={entry.code} />
      </section>
      <details className="ref-block lib-example" data-testid="lib-example">
        <summary>
          <h3>{`Exemplo: ${example.title}`}</h3>
        </summary>
        <Code text={example.code} testId="lib-example-code" />
        {example.input !== undefined && (
          <>
            <span className="muted">entrada</span>
            <pre className="ref-io" data-testid="lib-input">
              {example.input}
            </pre>
          </>
        )}
        <span className="muted">saída</span>
        <pre className="ref-io" data-testid="lib-output">
          {entry.output}
        </pre>
      </details>
      <section className="ref-block" data-testid="lib-complexity">
        <h3>Complexidade</h3>
        <p>{`Tempo: ${complexity.time}`}</p>
        <p>{`Memória: ${complexity.memory}`}</p>
      </section>
      {entry.io !== undefined && (
        <section className="ref-block">
          <h3>Entrada e saída</h3>
          <p className="ref-io-contract" data-testid="lib-io-text">
            {entry.io}
          </p>
        </section>
      )}
      <VisualBlocksSection visuals={entry.visuals} defaultLang="cpp" testId="lib-visuals" />
      {entry.pitfalls.length > 0 && (
        <section className="ref-block ref-block-warn">
          <h3>Armadilhas</h3>
          <ul className="ref-pitfalls">
            {entry.pitfalls.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </section>
      )}
      {(entry.stress !== undefined || entry.verify !== undefined) && (
        <section className="ref-block" data-testid="lib-tests">
          <h3>Testes</h3>
          {entry.stress !== undefined && <p>{`Estresse: src/lib/stress/${entry.stress}`}</p>}
          {entry.verify !== undefined && (
            <p>
              {"verify: "}
              <RefExternalLink href={entry.verify}>{entry.verify}</RefExternalLink>
            </p>
          )}
        </section>
      )}
      <footer className="lib-credits" data-testid="lib-credits">
        <h3>Créditos e licença</h3>
        <p>{`Autor: ${entry.author}`}</p>
        <p>{`Data: ${entry.date}`}</p>
        <p>{`Origem: ${entry.origin}`}</p>
        <p>Licença: MIT</p>
      </footer>
    </article>
  );
}
