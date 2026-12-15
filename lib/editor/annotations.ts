import type { Annotation, AnnotationKind, Point, Rect, ShapeAnnotation } from "./types";

export const STORAGE_KEY = "umet-portfolio.annotations.v1";

export const COLORS = {
  shapeFill: "#D9D9D9",
  frameFill: "#FFFFFF",
  stroke: "#ff6b45",
  text: "#1E1E1E",
};

export function createId(): string {
  return `a_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

const KIND_LABEL: Record<AnnotationKind, string> = {
  frame: "Frame",
  rect: "Rectangle",
  ellipse: "Ellipse",
  path: "Vector",
  text: "Text",
  comment: "Comment",
};

export function nextName(kind: AnnotationKind, existing: Annotation[]): string {
  const base = KIND_LABEL[kind];
  const n = existing.filter((a) => a.kind === kind).length + 1;
  return `${base} ${n}`;
}

export function annotationBounds(a: Annotation): Rect {
  switch (a.kind) {
    case "frame":
    case "rect":
    case "ellipse":
      return { x: a.x, y: a.y, w: a.w, h: a.h };
    case "path": {
      if (a.points.length === 0) return { x: 0, y: 0, w: 0, h: 0 };
      let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;
      for (const p of a.points) {
        minX = Math.min(minX, p.x);
        minY = Math.min(minY, p.y);
        maxX = Math.max(maxX, p.x);
        maxY = Math.max(maxY, p.y);
      }
      return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
    }
    case "text":
      return { x: a.x, y: a.y, w: Math.max(40, a.text.length * a.fontSize * 0.55), h: a.fontSize * 1.4 };
    case "comment":
      return { x: a.x, y: a.y, w: 0, h: 0 };
  }
}

export function normalizeRect(a: Point, b: Point, square = false): Rect {
  let w = b.x - a.x;
  let h = b.y - a.y;
  if (square) {
    const s = Math.max(Math.abs(w), Math.abs(h));
    w = Math.sign(w || 1) * s;
    h = Math.sign(h || 1) * s;
  }
  return {
    x: Math.min(a.x, a.x + w),
    y: Math.min(a.y, a.y + h),
    w: Math.abs(w),
    h: Math.abs(h),
  };
}

export function moveAnnotation(a: Annotation, dx: number, dy: number): Annotation {
  switch (a.kind) {
    case "path":
      return { ...a, points: a.points.map((p) => ({ x: p.x + dx, y: p.y + dy })) };
    default:
      return { ...a, x: a.x + dx, y: a.y + dy };
  }
}

export function isShape(a: Annotation | undefined | null): a is ShapeAnnotation {
  return !!a && (a.kind === "frame" || a.kind === "rect" || a.kind === "ellipse");
}

export function loadAnnotations(): Annotation[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Annotation[]) : [];
  } catch {
    return [];
  }
}

export function saveAnnotations(list: Annotation[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Storage can be unavailable (private mode, quota) — annotations just won't persist.
  }
}
