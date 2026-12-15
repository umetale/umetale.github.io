"use client";

import { useEffect, useRef } from "react";
import type { Annotation, Draft, PathAnnotation, TextAnnotation } from "@/lib/editor/types";
import { COLORS, normalizeRect } from "@/lib/editor/annotations";

interface AnnotationLayerProps {
  annotations: Annotation[];
  draft: Draft | null;
  zoom: number;
  interactive: boolean;
  editingTextId: string | null;
  onTextInput: (id: string, text: string) => void;
  onTextCommit: (id: string) => void;
}

// Lives inside the scaled paper wrapper, so everything here is in document
// units and zooms with the page. Selection chrome is drawn separately, in
// screen space, so handles and labels stay crisp.
export default function AnnotationLayer({
  annotations,
  draft,
  zoom,
  interactive,
  editingTextId,
  onTextInput,
  onTextCommit,
}: AnnotationLayerProps) {
  const pe = interactive ? "auto" : "none";

  return (
    <div className="pointer-events-none absolute inset-0 overflow-visible">
      <svg className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        {annotations.map((a) => {
          if (!a.visible) return null;
          switch (a.kind) {
            case "frame":
            case "rect":
              return (
                <rect
                  key={a.id}
                  data-ann-id={a.id}
                  x={a.x}
                  y={a.y}
                  width={a.w}
                  height={a.h}
                  rx={a.radius}
                  fill={a.fill ?? "transparent"}
                  stroke={a.stroke ?? "none"}
                  strokeWidth={a.strokeWidth}
                  opacity={a.opacity / 100}
                  style={{ pointerEvents: pe, cursor: interactive ? "move" : undefined }}
                />
              );
            case "ellipse":
              return (
                <ellipse
                  key={a.id}
                  data-ann-id={a.id}
                  cx={a.x + a.w / 2}
                  cy={a.y + a.h / 2}
                  rx={a.w / 2}
                  ry={a.h / 2}
                  fill={a.fill ?? "transparent"}
                  stroke={a.stroke ?? "none"}
                  strokeWidth={a.strokeWidth}
                  opacity={a.opacity / 100}
                  style={{ pointerEvents: pe, cursor: interactive ? "move" : undefined }}
                />
              );
            case "path":
              return <PathEl key={a.id} a={a} pe={pe} interactive={interactive} />;
            default:
              return null;
          }
        })}

        {draft && draft.kind !== "path" && <DraftShape draft={draft} zoom={zoom} />}
        {draft && draft.kind === "path" && (
          <polyline
            points={[...draft.points, ...(draft.cursor && !draft.freehand ? [draft.cursor] : [])]
              .map((p) => `${p.x},${p.y}`)
              .join(" ")}
            fill="none"
            stroke={COLORS.stroke}
            strokeWidth={2 / zoom}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={draft.freehand ? undefined : `${4 / zoom} ${4 / zoom}`}
          />
        )}
        {draft && draft.kind === "path" && !draft.freehand &&
          draft.points.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={3 / zoom} fill="#fff" stroke="#ff6b45" strokeWidth={1 / zoom} />
          ))}
      </svg>

      {annotations.map((a) =>
        a.kind === "text" && a.visible ? (
          <TextEl
            key={a.id}
            a={a}
            editing={editingTextId === a.id}
            interactive={interactive}
            onInput={(t) => onTextInput(a.id, t)}
            onCommit={() => onTextCommit(a.id)}
          />
        ) : null
      )}
    </div>
  );
}

function PathEl({ a, pe, interactive }: { a: PathAnnotation; pe: string; interactive: boolean }) {
  const d = a.points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ");
  return (
    <g data-ann-id={a.id} style={{ pointerEvents: pe as "auto" | "none", cursor: interactive ? "move" : undefined }} opacity={a.opacity / 100}>
      {/* invisible fat stroke makes thin lines easy to grab */}
      <path d={d} fill="none" stroke="transparent" strokeWidth={a.strokeWidth + 10} />
      <path d={d} fill="none" stroke={a.stroke} strokeWidth={a.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function DraftShape({ draft, zoom }: { draft: Extract<Draft, { kind: "frame" | "rect" | "ellipse" }>; zoom: number }) {
  const r = normalizeRect(draft.start, draft.current, draft.shift);
  const common = {
    fill: draft.kind === "frame" ? "rgba(255,255,255,0.5)" : "rgba(255,107,69,0.12)",
    stroke: "#ff6b45",
    strokeWidth: 1 / zoom,
  };
  return draft.kind === "ellipse" ? (
    <ellipse cx={r.x + r.w / 2} cy={r.y + r.h / 2} rx={r.w / 2} ry={r.h / 2} {...common} />
  ) : (
    <rect x={r.x} y={r.y} width={r.w} height={r.h} {...common} />
  );
}

function TextEl({
  a,
  editing,
  interactive,
  onInput,
  onCommit,
}: {
  a: TextAnnotation;
  editing: boolean;
  interactive: boolean;
  onInput: (t: string) => void;
  onCommit: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editing && ref.current) {
      const el = ref.current;
      el.focus();
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  }, [editing]);

  return (
    <div
      ref={ref}
      data-ann-id={a.id}
      contentEditable={editing}
      suppressContentEditableWarning
      onInput={(e) => onInput((e.target as HTMLDivElement).innerText)}
      onBlur={() => editing && onCommit()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape" || (e.key === "Enter" && (e.metaKey || e.ctrlKey))) {
          e.preventDefault();
          (e.target as HTMLDivElement).blur();
        }
      }}
      className={`text-annotation absolute min-w-[8px] whitespace-pre-wrap break-words font-sans leading-[1.35] ${
        editing ? "z-10 outline-none" : ""
      }`}
      style={{
        left: a.x,
        top: a.y,
        fontSize: a.fontSize,
        color: a.color,
        fontWeight: a.weight,
        opacity: a.opacity / 100,
        maxWidth: 520,
        pointerEvents: interactive || editing ? "auto" : "none",
        cursor: editing ? "text" : interactive ? "move" : undefined,
        userSelect: editing ? "text" : "none",
      }}
    >
      {editing ? undefined : a.text}
    </div>
  );
}
