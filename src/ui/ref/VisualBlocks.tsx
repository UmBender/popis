import { useId, useMemo, type ReactElement } from "react";
import type { HighlightLang } from "../../highlight/tokenize";
import type {
  AnnotatedVisualBlock,
  DiagramSpec,
  StepCell,
  StepsVisualBlock,
  VisualBlock,
} from "../../ref/visual";
import { layoutDiagram, type SvgPrimitive } from "../../ref/visualLayout";
import { Highlighted } from "../Highlight";

/** Props for the declarative visual explanations section. */
export type VisualBlocksSectionProps = {
  readonly visuals: readonly VisualBlock[] | undefined;
  readonly defaultLang: HighlightLang | null;
  readonly testId?: string;
};

function AnnotatedBlock({
  block,
  defaultLang,
}: {
  readonly block: AnnotatedVisualBlock;
  readonly defaultLang: HighlightLang | null;
}): ReactElement {
  const effectiveLang = block.lang === undefined ? defaultLang : block.lang;
  return (
    <div className="annotated-list">
      {block.rows.map((row, idx) => {
        const kind = row.kind ?? "code";
        const highlight = kind !== "output" && effectiveLang !== null;
        return (
          <div key={idx} className="annotated-row" data-row-kind={kind}>
            <code>
              {highlight ? <Highlighted lang={effectiveLang} text={row.code} /> : row.code}
            </code>
            <p>{row.note}</p>
          </div>
        );
      })}
    </div>
  );
}

function renderStepCell(cell: StepCell, index: number): ReactElement {
  if (typeof cell === "string") {
    return <td key={index}>{cell}</td>;
  }
  return (
    <td key={index} data-tone={cell.tone}>
      {cell.code === true ? <code>{cell.text}</code> : cell.text}
    </td>
  );
}

function StepsBlock({ block }: { readonly block: StepsVisualBlock }): ReactElement {
  return (
    <div className="ref-table-wrap">
      <table className="ref-table">
        <thead>
          <tr>
            {block.columns.map((col, idx) => (
              <th key={idx} scope="col">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, rIdx) => (
            <tr key={rIdx}>{row.cells.map((cell, cIdx) => renderStepCell(cell, cIdx))}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderSvgPrimitive(
  shape: SvgPrimitive,
  index: number,
  markerByStroke: ReadonlyMap<string, string>,
): ReactElement {
  switch (shape.kind) {
    case "rect":
      return (
        <rect
          key={index}
          x={shape.x}
          y={shape.y}
          width={shape.width}
          height={shape.height}
          rx={shape.rx}
          fill={shape.fill}
          stroke={shape.stroke}
          strokeWidth={shape.strokeWidth}
          strokeDasharray={shape.strokeDasharray}
        />
      );
    case "line": {
      const markerId = shape.arrowEnd === true ? markerByStroke.get(shape.stroke) : undefined;
      return (
        <line
          key={index}
          x1={shape.x1}
          y1={shape.y1}
          x2={shape.x2}
          y2={shape.y2}
          stroke={shape.stroke}
          strokeWidth={shape.strokeWidth}
          strokeDasharray={shape.strokeDasharray}
          markerEnd={markerId !== undefined ? `url(#${markerId})` : undefined}
        />
      );
    }
    case "circle":
      return (
        <circle
          key={index}
          cx={shape.cx}
          cy={shape.cy}
          r={shape.r}
          fill={shape.fill}
          stroke={shape.stroke}
          strokeWidth={shape.strokeWidth}
        />
      );
    case "text":
      return (
        <text
          key={index}
          x={shape.x}
          y={shape.y}
          fill={shape.fill}
          fontSize={shape.fontSize}
          fontWeight={shape.fontWeight}
          fontFamily={shape.mono === true ? "var(--font-mono)" : "var(--font-ui)"}
          textAnchor={shape.textAnchor}
          dominantBaseline={shape.dominantBaseline}
        >
          {shape.text}
        </text>
      );
  }
}

function DiagramSvg({
  title,
  spec,
}: {
  readonly title: string;
  readonly spec: DiagramSpec;
}): ReactElement {
  const rawId = useId();
  const baseId = `visual-arrow-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const layout = useMemo(() => layoutDiagram(spec), [spec]);

  const { markerByStroke, markers } = useMemo(() => {
    const map = new Map<string, string>();
    const list: { readonly id: string; readonly stroke: string }[] = [];
    for (const shape of layout.shapes) {
      if (shape.kind === "line" && shape.arrowEnd === true && !map.has(shape.stroke)) {
        const id = `${baseId}-${String(list.length)}`;
        map.set(shape.stroke, id);
        list.push({ id, stroke: shape.stroke });
      }
    }
    return { markerByStroke: map, markers: list };
  }, [baseId, layout.shapes]);

  return (
    <svg
      className="visual-diagram"
      viewBox={layout.viewBox}
      role="img"
      aria-label={layout.ariaLabel}
    >
      <title>{title}</title>
      {markers.length > 0 && (
        <defs>
          {markers.map((marker) => (
            <marker
              key={marker.id}
              id={marker.id}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill={marker.stroke} />
            </marker>
          ))}
        </defs>
      )}
      {layout.shapes.map((shape, idx) => renderSvgPrimitive(shape, idx, markerByStroke))}
    </svg>
  );
}

/** Renders declarative visual explanation blocks for a reference entry or KACTL note. */
export function VisualBlocksSection({
  visuals,
  defaultLang,
  testId,
}: VisualBlocksSectionProps): ReactElement | null {
  if (visuals === undefined || visuals.length === 0) return null;

  return (
    <section className="ref-block" data-testid={testId}>
      <h3>Explicação visual</h3>
      <div className="visual-grid">
        {visuals.map((block, idx) => (
          <div
            key={`${block.kind}-${block.title}-${String(idx)}`}
            className="visual-block"
            data-visual={block.kind}
          >
            <h4 className="visual-title">{block.title}</h4>
            {block.kind === "annotated" && (
              <AnnotatedBlock block={block} defaultLang={defaultLang} />
            )}
            {block.kind === "steps" && <StepsBlock block={block} />}
            {block.kind === "diagram" && <DiagramSvg title={block.title} spec={block.diagram} />}
            {block.caption !== undefined && <p className="visual-caption">{block.caption}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
