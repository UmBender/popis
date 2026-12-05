import { Fragment, type ReactNode } from "react";
import { SITE_LABEL, type Contest } from "../../contests/model";
import "./ContestCard.css";

export interface ContestCardProps {
  readonly contest: Contest;
  readonly countdown: string;
  readonly when: string;
  readonly wrapName?: boolean;
  readonly actions?: ReactNode;
  readonly testId?: string;
}

function renderWhen(when: string): ReactNode {
  if (!when.includes(" · ")) return <span className="when">{when}</span>;
  const parts = when.split(" · ");
  return (
    <span className="when">
      {parts.map((part, index) => (
        <Fragment key={`${String(index)}-${part}`}>
          {index > 0 && " · "}
          <span>{part}</span>
        </Fragment>
      ))}
    </span>
  );
}

/** Shared contest card rendered as a link or stretched-link card with overlaid actions. */
export function ContestCard({
  contest,
  countdown,
  when,
  wrapName = false,
  actions,
  testId,
}: ContestCardProps): ReactNode {
  const classes = [
    "contest-card",
    actions !== undefined && "contest-card-rich",
    wrapName && "contest-card-wrap",
  ]
    .filter(Boolean)
    .join(" ");

  const header = (
    <span className="row">
      <span className="site">{SITE_LABEL[contest.site]}</span>
      <span className="left">{countdown}</span>
    </span>
  );

  if (actions === undefined) {
    return (
      <a
        className={classes}
        data-testid={testId}
        data-site={contest.site}
        href={contest.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        {header}
        <span className="name" title={contest.name}>
          {contest.name}
        </span>
        {renderWhen(when)}
      </a>
    );
  }

  return (
    <div className={classes} data-testid={testId} data-site={contest.site}>
      <div className="contest-card-info">
        {header}
        <a
          className="name"
          href={contest.url}
          target="_blank"
          rel="noopener noreferrer"
          title={contest.name}
        >
          {contest.name}
        </a>
        {renderWhen(when)}
      </div>
      <div className="contest-card-actions">{actions}</div>
    </div>
  );
}
