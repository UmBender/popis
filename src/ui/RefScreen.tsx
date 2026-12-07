import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toHighlightLang } from "../highlight/tokenize";
import { docsLabel, entriesOf, LANG_LABEL, LANG_TARGET, sectionsOf } from "../ref/langs";
import { parseRefHash, parseRefView, refHref, type RefView } from "../ref/link";
import { JUDGE_BADGE, type Entry, type Lang, type Section } from "../ref/model";
import { availableTags, availableVersions, filterEntries } from "../ref/search";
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

type Props = {
  readonly lang: Lang;
  readonly onSelectTab?: (tab: RefTabId) => void;
  readonly autoFocusTab?: boolean;
};

const entryAnchor = (lang: Lang, id: string) => `${lang}-${id}`;
const verbetes = (n: number) => `${String(n)} ${n === 1 ? "verbete" : "verbetes"}`;

/** The view the URL hash opens in this language, falling back to its cover. */
function hashView(lang: Lang): RefView {
  const parsed = parseRefView(window.location.hash);
  if (parsed !== null && parsed.lang === lang) return parsed;
  return { kind: "cover", lang };
}

/** Three-level reader for the C++ and Python reference (T46, T101, ADR-T97-1). */
export function RefScreen({ lang, onSelectTab, autoFocusTab }: Props): ReactNode {
  const entries = entriesOf(lang);
  const sections = sectionsOf(lang);
  const [view, setView] = useState<RefView>(() => hashView(lang));
  const [query, setQuery] = useState("");
  const [sectionFilter, setSectionFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [sinceFilter, setSinceFilter] = useState("");
  const [judgeOnly, setJudgeOnly] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLInputElement>(null);

  const versions = useMemo(() => availableVersions(entries), [entries]);
  const tags = useMemo(() => availableTags(entries), [entries]);
  const sectionTitles = useMemo(
    () => new Map(sections.map((s) => [s.id, s.title] as const)),
    [sections],
  );

  const filtering =
    query.trim() !== "" ||
    sectionFilter !== "" ||
    tagFilter !== "" ||
    sinceFilter !== "" ||
    judgeOnly;

  const results = useMemo(
    () =>
      filtering
        ? filterEntries(entries, {
            query,
            section: sectionFilter,
            tag: tagFilter,
            since: sinceFilter,
            judgeOnly,
          })
        : entries,
    [entries, filtering, query, sectionFilter, tagFilter, sinceFilter, judgeOnly],
  );

  const resetFilters = () => {
    setQuery("");
    setSectionFilter("");
    setTagFilter("");
    setSinceFilter("");
    setJudgeOnly(false);
  };

  // A link elsewhere in the app, the address bar, or browser history updates the view.
  useEffect(() => {
    const onHash = () => {
      const parsed = parseRefView(window.location.hash);
      if (parsed === null || parsed.lang !== lang) return;
      setView(parsed);
      resetFilters();
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
    };
  }, [lang]);

  // "/" jumps to the search box, as in most documentation sites.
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

  const navigate = (next: RefView) => {
    history.pushState(null, "", refHref(next));
    setView(next);
    resetFilters();
    const el = root.current;
    if (el !== null && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  };

  let body: ReactNode;
  if (filtering) {
    body =
      results.length > 0 ? (
        <ul className="ref-results" aria-label="Resultados">
          {results.map((entry) => (
            <li key={entry.id} className="ref-entry-row">
              <a
                className="ref-row-title"
                href={refHref({ kind: "entry", lang, id: entry.id })}
                onClick={(e) => {
                  e.preventDefault();
                  navigate({ kind: "entry", lang, id: entry.id });
                }}
              >
                {entry.title}
              </a>
              <span className="muted ref-row-topic">
                {sectionTitles.get(entry.section) ?? entry.section}
              </span>
              <span className="ref-row-when">{entry.when}</span>
              <span className="ref-row-badges">
                {entry.since !== undefined && <span className="ref-badge">{entry.since}</span>}
                {entry.judge === true && <span className="ref-badge ref-judge">{JUDGE_BADGE}</span>}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">Nenhum verbete encontrado.</p>
      );
  } else {
    body = (
      <RefViewContent
        lang={lang}
        view={view}
        sections={sections}
        entries={entries}
        onNavigate={navigate}
      />
    );
  }

  return (
    <div ref={root} className="screen ref" data-testid="ref-screen">
      <RefHeader
        active={lang === "cpp" ? "ref-cpp" : "ref-py"}
        subtitle={`Referência rápida para a maratona. Alvo: ${LANG_TARGET[lang]}.`}
        onSelectTab={(tab) => {
          if (tab !== (lang === "cpp" ? "ref-cpp" : "ref-py")) onSelectTab?.(tab);
        }}
        autoFocusTab={autoFocusTab}
      />
      <div className="ref-bar" data-panel="options">
        <div className="ref-search-row">
          <input
            ref={box}
            type="search"
            className="ref-search"
            aria-label="Buscar na referência"
            placeholder="/ para buscar"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setQuery("");
            }}
          />
          <span className="muted" data-testid="ref-count">
            {verbetes(results.length)}
          </span>
        </div>
        <div className="ref-filters">
          <select
            className="ref-select"
            aria-label="Filtrar por tópico"
            value={sectionFilter}
            onChange={(e) => {
              setSectionFilter(e.target.value);
            }}
          >
            <option value="">Todos os tópicos</option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
          <select
            className="ref-select"
            aria-label="Versão mínima"
            value={sinceFilter}
            onChange={(e) => {
              setSinceFilter(e.target.value);
            }}
          >
            <option value="">Todas as versões</option>
            {versions.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
          <select
            className="ref-select"
            aria-label="Filtrar por tag"
            value={tagFilter}
            onChange={(e) => {
              setTagFilter(e.target.value);
            }}
          >
            <option value="">Todas as tags</option>
            {tags.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="ref-filter-btn"
            aria-pressed={judgeOnly}
            onClick={() => {
              setJudgeOnly((v) => !v);
            }}
          >
            {JUDGE_BADGE}
          </button>
        </div>
      </div>
      <div className="ref-area" data-panel="area">
        {body}
      </div>
    </div>
  );
}

function RefViewContent({
  lang,
  view,
  sections,
  entries,
  onNavigate,
}: {
  readonly lang: Lang;
  readonly view: RefView;
  readonly sections: readonly Section[];
  readonly entries: readonly Entry[];
  readonly onNavigate: (next: RefView) => void;
}): ReactNode {
  if (view.kind === "topic") {
    const section = sections.find((s) => s.id === view.topic);
    if (section !== undefined) {
      const topicEntries = entries.filter((e) => e.section === section.id);
      return (
        <>
          <RefBreadcrumb
            items={[
              {
                label: LANG_LABEL[lang],
                href: refHref({ kind: "cover", lang }),
                onClick: () => {
                  onNavigate({ kind: "cover", lang });
                },
              },
              { label: section.title },
            ]}
          />
          <TopicPage lang={lang} section={section} entries={topicEntries} onNavigate={onNavigate} />
        </>
      );
    }
  }

  if (view.kind === "entry") {
    const entry = entries.find((e) => e.id === view.id);
    const section = entry !== undefined ? sections.find((s) => s.id === entry.section) : undefined;
    if (entry !== undefined && section !== undefined) {
      const topicEntries = entries.filter((e) => e.section === section.id);
      const index = topicEntries.findIndex((e) => e.id === entry.id);
      const prev = index > 0 ? topicEntries[index - 1] : undefined;
      const next =
        index >= 0 && index < topicEntries.length - 1 ? topicEntries[index + 1] : undefined;
      return (
        <>
          <RefBreadcrumb
            items={[
              {
                label: LANG_LABEL[lang],
                href: refHref({ kind: "cover", lang }),
                onClick: () => {
                  onNavigate({ kind: "cover", lang });
                },
              },
              {
                label: section.title,
                href: refHref({ kind: "topic", lang, topic: section.id }),
                onClick: () => {
                  onNavigate({ kind: "topic", lang, topic: section.id });
                },
              },
              { label: entry.title },
            ]}
          />
          <EntryPage key={entry.id} entry={entry} />
          <RefTopicPager
            prev={
              prev !== undefined
                ? {
                    label: prev.title,
                    href: refHref({ kind: "entry", lang, id: prev.id }),
                    onOpen: () => {
                      onNavigate({ kind: "entry", lang, id: prev.id });
                    },
                  }
                : undefined
            }
            next={
              next !== undefined
                ? {
                    label: next.title,
                    href: refHref({ kind: "entry", lang, id: next.id }),
                    onOpen: () => {
                      onNavigate({ kind: "entry", lang, id: next.id });
                    },
                  }
                : undefined
            }
          />
        </>
      );
    }
  }

  return (
    <ul className="ref-topics" aria-label="Tópicos">
      {sections.map((section) => {
        const count = entries.filter((e) => e.section === section.id).length;
        return (
          <li key={section.id} className="ref-topic-item">
            <a
              className="ref-topic-card"
              href={refHref({ kind: "topic", lang, topic: section.id })}
              onClick={(e) => {
                e.preventDefault();
                onNavigate({ kind: "topic", lang, topic: section.id });
              }}
            >
              <span className="ref-topic-head">
                <strong className="ref-topic-title">{section.title}</strong>
                <span className="muted ref-topic-count">{verbetes(count)}</span>
              </span>
              {section.summary !== undefined && (
                <span className="muted ref-topic-summary">{section.summary}</span>
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

function TopicPage({
  lang,
  section,
  entries,
  onNavigate,
}: {
  readonly lang: Lang;
  readonly section: Section;
  readonly entries: readonly Entry[];
  readonly onNavigate: (next: RefView) => void;
}): ReactNode {
  return (
    <section className="ref-topic-page" aria-labelledby={`ref-topic-${lang}-${section.id}`}>
      <h2 id={`ref-topic-${lang}-${section.id}`}>{section.title}</h2>
      <RefTopicEditorial meta={section} />
      <ul className="ref-entry-list" aria-label={`Verbetes de ${section.title}`}>
        {entries.map((entry) => (
          <li key={entry.id} className="ref-entry-row">
            <a
              className="ref-row-title"
              href={refHref({ kind: "entry", lang, id: entry.id })}
              onClick={(e) => {
                e.preventDefault();
                onNavigate({ kind: "entry", lang, id: entry.id });
              }}
            >
              {entry.title}
            </a>
            <span className="ref-row-when">{entry.when}</span>
            <span className="ref-row-badges">
              {entry.since !== undefined && <span className="ref-badge">{entry.since}</span>}
              {entry.judge === true && <span className="ref-badge ref-judge">{JUDGE_BADGE}</span>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function EntryPage({ entry }: { readonly entry: Entry }): ReactNode {
  const anchor = entryAnchor(entry.lang, entry.id);
  const titleId = `${anchor}-title`;
  const { complexity } = entry;
  const pair = entry.pair !== undefined ? parseRefHash(entry.pair) : null;
  const hlLang = toHighlightLang(entry.lang);

  return (
    <article id={anchor} className="ref-entry" aria-labelledby={titleId} tabIndex={-1}>
      <header className="ref-entry-head">
        <div className="ref-entry-title-group">
          <h2 id={titleId}>{entry.title}</h2>
          {entry.since !== undefined && <span className="ref-badge">{entry.since}</span>}
          {entry.judge === true && <span className="ref-badge ref-judge">{JUDGE_BADGE}</span>}
        </div>
        {(entry.link !== undefined || pair !== null) && (
          <div className="ref-links">
            {entry.link !== undefined && (
              <a className="ref-link" href={entry.link} target="_blank" rel="noreferrer">
                {docsLabel(entry.lang, entry.link)}
              </a>
            )}
            {pair !== null && (
              <a className="ref-link" href={`#${pair.lang}/${pair.id}`}>
                {`em ${LANG_LABEL[pair.lang]}`}
              </a>
            )}
          </div>
        )}
      </header>

      <section className="ref-block">
        <h3>Quando usar</h3>
        <p className="ref-when" data-testid="ref-when">
          {entry.when}
        </p>
      </section>

      <section className="ref-block">
        <h3>Como utilizar</h3>
        <pre className="ref-signature" data-testid="ref-signature">
          <code>
            <Highlighted lang={hlLang} text={entry.signature} />
          </code>
        </pre>
        <div className="ref-example-head">
          <span className="muted">exemplo rápido</span>
          <CopyCodeButton text={entry.example} />
        </div>
        <pre className="ref-code" data-testid="ref-example">
          <code>
            <Highlighted lang={hlLang} text={entry.example} />
          </code>
        </pre>
        {entry.input !== undefined && (
          <>
            <span className="muted">entrada</span>
            <pre className="ref-io" data-testid="ref-input">
              {entry.input}
            </pre>
          </>
        )}
        <span className="muted">saída</span>
        <pre className="ref-io" data-testid="ref-output">
          {entry.output}
        </pre>
      </section>

      {complexity !== undefined && (
        <section className="ref-block">
          <h3>Complexidade</h3>
          {typeof complexity === "string" ? (
            <p className="ref-complexity" data-testid="ref-complexity">
              {complexity}
            </p>
          ) : (
            <div className="ref-table-wrap">
              <table className="ref-table" aria-label="Complexidade">
                <thead>
                  <tr>
                    <th scope="col">Operação</th>
                    <th scope="col">Custo</th>
                  </tr>
                </thead>
                <tbody>
                  {complexity.map(([op, cost]) => (
                    <tr key={op}>
                      <td>
                        <code>{op}</code>
                      </td>
                      <td>{cost}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <section className="ref-block">
        <h3>Exemplos completos</h3>
        <p className="ref-explain" data-testid="ref-explain">
          {entry.explain}
        </p>
        <div className="ref-examples" data-testid="ref-examples">
          {entry.examples.map((ex) => (
            <figure key={ex.title} className="ref-full-example" data-testid="ref-full-example">
              <div className="ref-example-head">
                <figcaption data-testid="ref-full-title">{ex.title}</figcaption>
                <CopyCodeButton text={ex.code} />
              </div>
              <pre className="ref-code" data-testid="ref-full-code">
                <code>
                  <Highlighted lang={hlLang} text={ex.code} />
                </code>
              </pre>
              {ex.input !== undefined && (
                <>
                  <span className="muted">entrada</span>
                  <pre className="ref-io" data-testid="ref-full-input">
                    {ex.input}
                  </pre>
                </>
              )}
              <span className="muted">saída</span>
              <pre className="ref-io" data-testid="ref-full-output">
                {ex.output}
              </pre>
              {ex.explain !== undefined && (
                <p className="ref-full-explain" data-testid="ref-full-explain">
                  {ex.explain}
                </p>
              )}
              {ex.annotations !== undefined && ex.annotations.length > 0 && (
                <ul className="ref-full-annotations" data-testid="ref-full-annotations">
                  {ex.annotations.map((ann) => (
                    <li key={`${ann.code}:${ann.note}`}>
                      <code>{ann.code}</code>
                      <span>{ann.note}</span>
                    </li>
                  ))}
                </ul>
              )}
            </figure>
          ))}
        </div>
      </section>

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
    </article>
  );
}
