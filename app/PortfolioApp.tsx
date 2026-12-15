"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Layers as LayersIcon, PanelLeftOpen, PanelRightOpen, SlidersHorizontal } from "lucide-react";
import LayersPanel from "@/components/chrome/LayersPanel";
import DesignPanel, { type PanelTab } from "@/components/chrome/DesignPanel";
import FloatingToolbar from "@/components/chrome/FloatingToolbar";
import Ruler, { RulerCorner, RULER_THICKNESS } from "@/components/chrome/Ruler";
import CommandPalette, { type Command } from "@/components/chrome/CommandPalette";
import Toast from "@/components/chrome/Toast";
import PresentView from "@/components/chrome/PresentView";
import PaperContent from "@/components/canvas/PaperContent";
import AnnotationLayer from "@/components/canvas/AnnotationLayer";
import SelectionOverlay, { type Corner, type OverlayItem } from "@/components/canvas/SelectionOverlay";
import CommentLayer from "@/components/canvas/CommentLayer";
import RealtimeCursor from "@/components/canvas/RealtimeCursor";
import { LAYER_TREE, findLayer, sectionOf, type LayerKind } from "@/lib/layers";
import { DEFAULT_PAGE, PAGES, findPage } from "@/lib/pages";
import { TOOLS, DRAWING_TOOLS, toolForKey, type ToolId } from "@/lib/tools";
import { CONTACT_LINKS } from "@/lib/contact";
import type { Annotation, Draft, Point, Rect, ShapeAnnotation } from "@/lib/editor/types";
import { ANNOTATION_TYPE_LABEL, type SelectionInfo } from "@/lib/editor/selection";
import {
  COLORS,
  annotationBounds,
  createId,
  isShape,
  moveAnnotation,
  nextName,
  normalizeRect,
} from "@/lib/editor/annotations";
import { useEditorDoc } from "@/lib/editor/useEditorDoc";
import {
  BASE_WIDTH,
  GUTTER_TOP,
  clampZoom,
  computeLayout,
  rectToScreen,
  screenToDoc,
  stepZoom,
  type Viewport,
} from "@/lib/editor/geometry";

const KIND_LABEL: Record<LayerKind, string> = {
  frame: "Frame",
  text: "Text",
  image: "Image",
  group: "Group",
  component: "Component",
  link: "Link",
  chip: "Group",
};

type DragState =
  | { type: "pan"; startX: number; startY: number; scrollX: number; scrollY: number }
  | { type: "move"; id: string; start: Point; orig: Annotation; moved: boolean }
  | { type: "moveLayer"; id: string; start: Point; orig: Point; moved: boolean }
  | { type: "resize"; id: string; corner: Corner; orig: ShapeAnnotation; moved: boolean }
  | { type: "draw" }
  | null;

const EMPTY_RECT: Rect = { x: 0, y: 0, w: 0, h: 0 };
const NO_OFFSET: Point = { x: 0, y: 0 };
const MOBILE_BREAKPOINT = 1024;
/** Layer ids we're willing to interpolate into a CSS selector. */
const SAFE_LAYER_ID = /^[A-Za-z0-9_.-]+$/;

function isTypingTarget(t: EventTarget | null) {
  const el = t as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
}

export default function PortfolioApp() {
  /* ----------------------------- state ----------------------------- */
  const [mounted, setMounted] = useState(false);
  const [presenting, setPresenting] = useState(false);
  const [compact, setCompact] = useState(false);

  const [pageId, setPageId] = useState(DEFAULT_PAGE);
  const page = findPage(pageId);
  const [tool, setToolState] = useState<ToolId>("move");
  const [spaceHeld, setSpaceHeld] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [scroll, setScroll] = useState<Point>({ x: 0, y: 0 });
  const [viewport, setViewport] = useState<Viewport>({ width: 0, height: 0 });
  const [paperH, setPaperH] = useState(0);
  const [layoutTick, setLayoutTick] = useState(0);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [openCommentId, setOpenCommentId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [inViewSectionId, setInViewSectionId] = useState("hero");

  const [sectionOpacity, setSectionOpacity] = useState<Record<string, number>>({});
  const [hiddenSections, setHiddenSections] = useState<Record<string, boolean>>({});

  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [devMode, setDevMode] = useState(false);
  const [panelTab, setPanelTab] = useState<PanelTab>("design");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [toast, setToastState] = useState<string | null>(null);
  const [canvasBg, setCanvasBg] = useState("#F0F0F0");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [mobileLayers, setMobileLayers] = useState(false);
  const [mobileDesign, setMobileDesign] = useState(false);

  const ann = useEditorDoc();
  const { annotations, offsets } = ann;
  // Annotations belong to the page they were drawn on, like Figma's.
  const pageAnnotations = useMemo(
    () => annotations.filter((a) => (a.page ?? DEFAULT_PAGE) === pageId),
    [annotations, pageId]
  );

  // Frame order: the visitor's arrangement for this page, falling back to the
  // page's own list and tolerating ids that have since moved pages.
  const orderedSections = useMemo(() => {
    const stored = ann.order[pageId];
    if (!stored) return page.sections;
    const kept = stored.filter((id) => page.sections.includes(id));
    return [...kept, ...page.sections.filter((id) => !kept.includes(id))];
  }, [ann.order, pageId, page.sections]);

  // Layer moves ride on the CSS `translate` property, which composes with the
  // `transform`s Framer Motion and hover states already set on these elements.
  const offsetCss = useMemo(
    () =>
      Object.entries(offsets)
        .filter(([id, p]) => SAFE_LAYER_ID.test(id) && (p.x !== 0 || p.y !== 0))
        .map(([id, p]) => `[data-layer-id="${id}"]{translate:${p.x}px ${p.y}px}`)
        .join(""),
    [offsets]
  );

  /* ------------------------------ refs ------------------------------ */
  const regionRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const dragRef = useRef<DragState>(null);
  const hoverRaf = useRef(false);
  const scrollRaf = useRef(false);
  const pendingScroll = useRef<Point | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedAtPointerDown = useRef<string | null>(null);
  const draggedSincePointerDown = useRef(false);
  const zoomInitialized = useRef(false);
  const pointers = useRef(new Map<number, Point>());
  const pinch = useRef<{ lastDist: number; lastCenter: Point } | null>(null);

  /* ---------------------------- derived ----------------------------- */
  const layout = useMemo(() => computeLayout(viewport, zoom, paperH), [viewport, zoom, paperH]);
  const paperOffset = useMemo<Point>(
    () => ({ x: layout.paperLeft - scroll.x, y: layout.paperTop - scroll.y }),
    [layout, scroll]
  );

  const latest = useRef({
    tool,
    zoom,
    paperOffset,
    selectedId,
    annotations,
    offsets,
    draft,
    spaceHeld,
    editingTextId,
    openCommentId,
    presenting,
    paletteOpen,
    hiddenSections,
    viewport,
    layout,
    paperH,
    devMode,
    panelTab,
    pageId,
  });
  latest.current = {
    tool,
    zoom,
    paperOffset,
    selectedId,
    annotations,
    offsets,
    draft,
    spaceHeld,
    editingTextId,
    openCommentId,
    presenting,
    paletteOpen,
    hiddenSections,
    viewport,
    layout,
    paperH,
    devMode,
    panelTab,
    pageId,
  };

  const showToast = useCallback((msg: string) => {
    setToastState(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastState(null), 1800);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      window.localStorage.setItem("portfolio-theme", next);
      setCanvasBg(next === "dark" ? "#171717" : "#F0F0F0");
      return next;
    });
  }, []);

  const setTool = useCallback(
    (t: ToolId, announce = false) => {
      setToolState(t);
      setDraft(null);
      if (announce) showToast(`${TOOLS[t].label} (${TOOLS[t].shortcut})`);
    },
    [showToast]
  );

  /* -------------------------- mount / sizing ------------------------ */
  useEffect(() => {
    const small = window.innerWidth < MOBILE_BREAKPOINT;
    setCompact(small);
    setPresenting(small);
    setMounted(true);
    const storedTheme = window.localStorage.getItem("portfolio-theme");
    const initialTheme = storedTheme === "dark" ? "dark" : "light";
    setTheme(initialTheme);
    document.documentElement.classList.toggle("dark", initialTheme === "dark");
    setCanvasBg(initialTheme === "dark" ? "#171717" : "#F0F0F0");
    const onResize = () => setCompact(window.innerWidth < MOBILE_BREAKPOINT);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // The canvas DOM only exists once mounted and not presenting; every
  // observer below has to (re)attach when that flips.
  const canvasReady = mounted && !presenting;

  useEffect(() => {
    const el = regionRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect;
      if (!r) return;
      setViewport({ width: Math.round(r.width), height: Math.round(r.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [canvasReady]);

  useEffect(() => {
    const el = paperRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect;
      if (!r) return;
      setPaperH(Math.round(r.height));
      setLayoutTick((t) => t + 1);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [canvasReady]);

  // Scrollspy for the "in view" indicator in the Layers list.
  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        // The frame showing the most pixels wins (not the highest ratio, so a
        // small footer doesn't beat a tall frame that's fully visible too).
        let best: { id: string; px: number } | null = null;
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.layerId;
          if (!id) continue;
          const px = entry.intersectionRect.height;
          if (entry.isIntersecting && (!best || px > best.px)) best = { id, px };
        }
        if (best) setInViewSectionId(best.id);
      },
      { root, threshold: [0.2, 0.5, 0.8] }
    );
    Object.values(sectionRefs.current).forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [canvasReady, paperH, pageId]);

  /* ------------------------------ zoom ------------------------------ */
  const scrollTo = useCallback((x: number, y: number, smooth = false) => {
    const el = scrollRef.current;
    if (!el) return;
    if (smooth) el.scrollTo({ left: x, top: y, behavior: "smooth" });
    else {
      el.scrollLeft = x;
      el.scrollTop = y;
      setScroll({ x: el.scrollLeft, y: el.scrollTop });
    }
  }, []);

  /** Zoom keeping the given screen point (relative to the canvas region) fixed. */
  const zoomAt = useCallback((next: number, anchor?: Point) => {
    const { zoom: z0, paperOffset: off, viewport: vp, paperH: ph, layout: lay } = latest.current;
    const z1 = clampZoom(next);
    if (z1 === z0) return;
    const a = anchor ?? { x: vp.width / 2, y: vp.height / 2 };
    const doc = screenToDoc(a, off, z0);
    const nextLayout = computeLayout(vp, z1, ph);
    pendingScroll.current = {
      x: nextLayout.paperLeft + doc.x * z1 - a.x,
      y: nextLayout.paperTop + doc.y * z1 - a.y,
    };
    void lay;
    setZoom(z1);
  }, []);

  useLayoutEffect(() => {
    if (pendingScroll.current) {
      const p = pendingScroll.current;
      pendingScroll.current = null;
      scrollTo(p.x, p.y);
    }
  }, [zoom, scrollTo]);

  const zoomIn = useCallback(() => zoomAt(stepZoom(latest.current.zoom, 1)), [zoomAt]);
  const zoomOut = useCallback(() => zoomAt(stepZoom(latest.current.zoom, -1)), [zoomAt]);
  const zoomTo = useCallback((z: number) => zoomAt(z), [zoomAt]);

  const zoomWidth = useCallback(() => {
    const { viewport: vp } = latest.current;
    if (!vp.width) return;
    const gutter = vp.width < 640 ? 20 : 96;
    const z = clampZoom((vp.width - 2 * gutter) / BASE_WIDTH);
    const nextLayout = computeLayout(vp, z, latest.current.paperH);
    pendingScroll.current = { x: nextLayout.paperLeft - (vp.width - BASE_WIDTH * z) / 2, y: 0 };
    setZoom(z);
  }, []);

  const zoomFit = useCallback(() => {
    const { viewport: vp, paperH: ph } = latest.current;
    if (!vp.width || !ph) return;
    const z = clampZoom(Math.min((vp.width - 120) / BASE_WIDTH, (vp.height - 120) / ph));
    const nextLayout = computeLayout(vp, z, ph);
    pendingScroll.current = {
      x: nextLayout.paperLeft - (vp.width - BASE_WIDTH * z) / 2,
      y: nextLayout.paperTop - (vp.height - ph * z) / 2,
    };
    setZoom(z);
  }, []);

  useEffect(() => {
    if (zoomInitialized.current || !viewport.width || !canvasReady) return;
    zoomInitialized.current = true;
    zoomWidth();
  }, [viewport.width, canvasReady, zoomWidth]);

  // Ctrl/⌘ + wheel (and trackpad pinch) zooms around the cursor.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const rr = regionRef.current!.getBoundingClientRect();
      const factor = Math.exp(-e.deltaY * 0.0018);
      zoomAt(latest.current.zoom * factor, { x: e.clientX - rr.left, y: e.clientY - rr.top });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt, canvasReady]);

  /* --------------------------- selection ---------------------------- */
  const domDocRect = useCallback((el: HTMLElement): Rect => {
    const paper = paperRef.current;
    if (!paper) return EMPTY_RECT;
    const pr = paper.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const z = latest.current.zoom;
    return { x: (r.left - pr.left) / z, y: (r.top - pr.top) / z, w: r.width / z, h: r.height / z };
  }, []);

  const buildSelection = useCallback(
    (id: string | null): SelectionInfo | null => {
      if (!id) return null;
      const a = annotations.find((x) => x.id === id);
      if (a) {
        return {
          id,
          kind: "annotation",
          name: a.name,
          typeLabel: ANNOTATION_TYPE_LABEL[a.kind],
          rect: annotationBounds(a),
          annotation: a,
          locked: false,
        };
      }
      const node = findLayer(id);
      if (!node || typeof document === "undefined") return null;
      const el = document.querySelector<HTMLElement>(`[data-layer-id="${id}"]`);
      const rect = el && !el.hidden ? domDocRect(el) : EMPTY_RECT;
      const link = el?.closest("a");
      return {
        id,
        kind: id.includes(".") ? "layer" : "section",
        name: node.name,
        typeLabel: KIND_LABEL[node.kind],
        rect,
        element: el,
        locked: !!node.locked,
        href: link?.getAttribute("href") ?? undefined,
      };
    },
    [annotations, domDocRect]
  );

  // Content-layer rects are measured from the DOM, so anything that reflows or
  // shifts them (zoom, hiding a frame, a layer move) has to re-run these.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const selection = useMemo(() => buildSelection(selectedId), [buildSelection, selectedId, layoutTick, hiddenSections, zoom, offsets, orderedSections]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const hovered = useMemo(() => (hoveredId && hoveredId !== selectedId ? buildSelection(hoveredId) : null), [buildSelection, hoveredId, selectedId, layoutTick, zoom, offsets, orderedSections]);

  const revealRect = useCallback(
    (r: Rect) => {
      const { viewport: vp, layout: lay, zoom: z } = latest.current;
      const el = scrollRef.current;
      if (!el || !r.w) return;
      const sx = lay.paperLeft + r.x * z;
      const sy = lay.paperTop + r.y * z;
      const sw = r.w * z;
      const sh = r.h * z;
      const inX = sx >= el.scrollLeft && sx + sw <= el.scrollLeft + vp.width;
      const inY = sy >= el.scrollTop && sy + sh <= el.scrollTop + vp.height;
      if (inX && inY) return;
      const tx = sw > vp.width ? sx - 40 : sx - (vp.width - sw) / 2;
      const ty = sh > vp.height ? sy - 40 : sy - (vp.height - sh) / 2;
      el.scrollTo({ left: Math.max(0, tx), top: Math.max(0, ty), behavior: "smooth" });
    },
    []
  );

  const selectAndReveal = useCallback(
    (id: string) => {
      setSelectedId(id);
      setOpenCommentId(null);
      const info = buildSelection(id);
      if (info) revealRect(info.rect);
      setMobileLayers(false);
    },
    [buildSelection, revealRect]
  );

  const zoomSelection = useCallback(() => {
    const info = buildSelection(latest.current.selectedId);
    const { viewport: vp } = latest.current;
    if (!info || !info.rect.w) {
      showToast("Select something first");
      return;
    }
    const r = info.rect;
    const z = clampZoom(Math.min(2, (vp.width - 160) / r.w, (vp.height - 160) / r.h));
    const nextLayout = computeLayout(vp, z, latest.current.paperH);
    pendingScroll.current = {
      x: nextLayout.paperLeft + r.x * z - (vp.width - r.w * z) / 2,
      y: nextLayout.paperTop + r.y * z - (vp.height - r.h * z) / 2,
    };
    setZoom(z);
  }, [buildSelection, showToast]);

  /* -------------------------- annotations --------------------------- */
  const addShape = useCallback(
    (kind: "frame" | "rect" | "ellipse", r: Rect) => {
      const a: ShapeAnnotation = {
        id: createId(),
        kind,
        name: nextName(kind, latest.current.annotations),
        page: latest.current.pageId,
        visible: true,
        opacity: 100,
        x: Math.round(r.x),
        y: Math.round(r.y),
        w: Math.round(r.w),
        h: Math.round(r.h),
        fill: kind === "frame" ? COLORS.frameFill : COLORS.shapeFill,
        stroke: null,
        strokeWidth: 1,
        radius: 0,
      };
      ann.add(a);
      setSelectedId(a.id);
      setTool("move");
    },
    [ann, setTool]
  );

  const addPath = useCallback(
    (points: Point[]) => {
      if (points.length < 2) return;
      const a: Annotation = {
        id: createId(),
        kind: "path",
        name: nextName("path", latest.current.annotations),
        page: latest.current.pageId,
        visible: true,
        opacity: 100,
        points: points.map((p) => ({ x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 })),
        stroke: COLORS.stroke,
        strokeWidth: 2,
      };
      ann.add(a);
      setSelectedId(a.id);
    },
    [ann]
  );

  const addText = useCallback(
    (p: Point) => {
      const a: Annotation = {
        id: createId(),
        kind: "text",
        name: nextName("text", latest.current.annotations),
        page: latest.current.pageId,
        visible: true,
        opacity: 100,
        x: Math.round(p.x),
        y: Math.round(p.y),
        text: "",
        fontSize: 18,
        color: COLORS.text,
        weight: 500,
      };
      ann.add(a);
      setSelectedId(a.id);
      setEditingTextId(a.id);
      setTool("move");
    },
    [ann, setTool]
  );

  const addComment = useCallback(
    (p: Point) => {
      const a: Annotation = {
        id: createId(),
        kind: "comment",
        name: nextName("comment", latest.current.annotations),
        page: latest.current.pageId,
        visible: true,
        opacity: 100,
        x: Math.round(p.x),
        y: Math.round(p.y),
        text: "",
        author: "Guest",
        createdAt: Date.now(),
        resolved: false,
      };
      ann.add(a);
      setSelectedId(a.id);
      setOpenCommentId(a.id);
    },
    [ann]
  );

  const deleteAnnotation = useCallback(
    (id: string) => {
      ann.remove(id);
      setSelectedId((s) => (s === id ? null : s));
      setOpenCommentId((c) => (c === id ? null : c));
      setEditingTextId((t) => (t === id ? null : t));
    },
    [ann]
  );

  const duplicateAnnotation = useCallback(
    (id: string) => {
      const src = latest.current.annotations.find((a) => a.id === id);
      if (!src || src.kind === "comment") return;
      const copy = moveAnnotation({ ...src, id: createId(), name: nextName(src.kind, latest.current.annotations) }, 16, 16);
      ann.add(copy);
      setSelectedId(copy.id);
    },
    [ann]
  );

  const commitText = useCallback(
    (id: string) => {
      setEditingTextId((cur) => (cur === id ? null : cur));
      const a = latest.current.annotations.find((x) => x.id === id);
      if (a && a.kind === "text" && a.text.trim() === "") {
        ann.remove(id);
        setSelectedId((s) => (s === id ? null : s));
      }
    },
    [ann]
  );

  const updateAnnotation = useCallback((id: string, patch: Partial<Annotation>) => ann.update(id, patch), [ann]);

  /* ------------------------- moving layers -------------------------- */
  const nudgeLayer = useCallback(
    (id: string, dx: number, dy: number, record = true) => {
      if (findLayer(sectionOf(id))?.locked) return;
      const o = latest.current.offsets[id] ?? NO_OFFSET;
      ann.setOffset(id, { x: Math.round(o.x + dx), y: Math.round(o.y + dy) }, record);
    },
    [ann]
  );

  const resetLayerPosition = useCallback(
    (id: string) => {
      ann.resetOffset(id);
      showToast("Position reset");
    },
    [ann, showToast]
  );

  const finishPen = useCallback(() => {
    const d = latest.current.draft;
    if (d && d.kind === "path" && !d.freehand) {
      addPath(d.points);
    }
    setDraft(null);
  }, [addPath]);

  /* ------------------------- pointer handling ----------------------- */
  const toRegion = useCallback((e: { clientX: number; clientY: number }): Point => {
    const rr = regionRef.current?.getBoundingClientRect();
    return { x: e.clientX - (rr?.left ?? 0), y: e.clientY - (rr?.top ?? 0) };
  }, []);

  const toDoc = useCallback(
    (e: { clientX: number; clientY: number }): Point => {
      const { paperOffset: off, zoom: z } = latest.current;
      return screenToDoc(toRegion(e), off, z);
    },
    [toRegion]
  );

  /** Which layer a click on `target` resolves to, following Figma's progressive selection. */
  const resolveLayer = useCallback((target: EventTarget | null, deep: boolean): string | null => {
    const el = (target as HTMLElement | null)?.closest?.("[data-layer-id]") as HTMLElement | null;
    if (!el) return null;
    const deepId = el.dataset.layerId!;
    if (deep) return deepId;
    const top = sectionOf(deepId);
    const sel = latest.current.selectedId;
    if (sel && deepId !== top && (sel === top || sectionOf(sel) === top) && !latest.current.annotations.some((a) => a.id === sel)) {
      return deepId;
    }
    return top;
  }, []);

  const hitAnnotation = (target: EventTarget | null): string | null => {
    const el = (target as HTMLElement | null)?.closest?.("[data-ann-id]") as HTMLElement | null;
    return el?.dataset.annId ?? null;
  };

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      const { tool: t, spaceHeld: space, editingTextId: editing } = latest.current;
      const el = scrollRef.current!;
      if (editing && hitAnnotation(e.target) === editing) return;

      // Two fingers → pinch zoom / pan, never a draw.
      if (e.pointerType === "touch") {
        pointers.current.set(e.pointerId, toRegion(e));
        if (pointers.current.size === 2) {
          const [a, b] = Array.from(pointers.current.values());
          pinch.current = { lastDist: Math.hypot(b.x - a.x, b.y - a.y), lastCenter: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
          dragRef.current = null;
          setDraft(null);
          el.setPointerCapture(e.pointerId);
          return;
        }
      }

      // Suppressing the default keeps focus on a text box or comment we create
      // here — but it also cancels the compatibility mouse events, so the Move
      // tool must not do it or links and buttons would never see a click.
      if (t !== "move") e.preventDefault();

      if (e.button === 1 || space || t === "hand") {
        e.preventDefault();
        dragRef.current = { type: "pan", startX: e.clientX, startY: e.clientY, scrollX: el.scrollLeft, scrollY: el.scrollTop };
        el.setPointerCapture(e.pointerId);
        return;
      }
      if (e.button !== 0) return;

      const doc = toDoc(e);

      if (t === "zoom") {
        zoomAt(stepZoom(latest.current.zoom, e.altKey ? -1 : 1), toRegion(e));
        return;
      }

      if (t === "move") {
        selectedAtPointerDown.current = latest.current.selectedId;
        draggedSincePointerDown.current = false;
        const annId = hitAnnotation(e.target);
        if (annId) {
          const a = latest.current.annotations.find((x) => x.id === annId);
          setSelectedId(annId);
          setOpenCommentId(null);
          // Capture is deferred until the drag really starts (see onPointerMove):
          // capturing here would retarget mouseup and break clicks on links.
          if (a && a.kind !== "comment") {
            dragRef.current = { type: "move", id: annId, start: doc, orig: a, moved: false };
          }
          return;
        }
        const layerId = resolveLayer(e.target, e.ctrlKey || e.metaKey);
        setSelectedId(layerId);
        setOpenCommentId(null);
        // Arm a drag on the layer we just selected — Figma moves what you grab.
        if (layerId && !findLayer(sectionOf(layerId))?.locked) {
          dragRef.current = {
            type: "moveLayer",
            id: layerId,
            start: doc,
            orig: latest.current.offsets[layerId] ?? NO_OFFSET,
            moved: false,
          };
        }
        return;
      }

      if (t === "frame" || t === "rect" || t === "ellipse") {
        setDraft({ kind: t, start: doc, current: doc, shift: e.shiftKey });
        dragRef.current = { type: "draw" };
        el.setPointerCapture(e.pointerId);
        setSelectedId(null);
        return;
      }
      if (t === "pencil") {
        setDraft({ kind: "path", points: [doc], cursor: null, freehand: true });
        dragRef.current = { type: "draw" };
        el.setPointerCapture(e.pointerId);
        return;
      }
      if (t === "pen") {
        setDraft((d) =>
          d && d.kind === "path" && !d.freehand ? { ...d, points: [...d.points, doc] } : { kind: "path", points: [doc], cursor: doc, freehand: false }
        );
        return;
      }
      if (t === "text") {
        addText(doc);
        return;
      }
      if (t === "comment") {
        addComment(doc);
        return;
      }
    },
    [toDoc, toRegion, zoomAt, resolveLayer, addText, addComment]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const drag = dragRef.current;
      const { tool: t } = latest.current;

      if (e.pointerType === "touch" && pointers.current.has(e.pointerId)) {
        pointers.current.set(e.pointerId, toRegion(e));
        const p = pinch.current;
        if (p && pointers.current.size === 2) {
          const [a, b] = Array.from(pointers.current.values());
          const dist = Math.hypot(b.x - a.x, b.y - a.y);
          const center = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
          const el = scrollRef.current!;
          el.scrollLeft -= center.x - p.lastCenter.x;
          el.scrollTop -= center.y - p.lastCenter.y;
          if (p.lastDist > 0) zoomAt(latest.current.zoom * (dist / p.lastDist), center);
          p.lastDist = dist;
          p.lastCenter = center;
          return;
        }
      }

      if (drag?.type === "pan") {
        const el = scrollRef.current!;
        el.scrollLeft = drag.scrollX - (e.clientX - drag.startX);
        el.scrollTop = drag.scrollY - (e.clientY - drag.startY);
        return;
      }

      if (drag?.type === "move") {
        const doc = toDoc(e);
        const dx = doc.x - drag.start.x;
        const dy = doc.y - drag.start.y;
        if (!drag.moved) {
          if (Math.hypot(dx, dy) * latest.current.zoom < 3) return;
          drag.moved = true;
          draggedSincePointerDown.current = true;
          scrollRef.current?.setPointerCapture(e.pointerId);
          ann.checkpoint();
        }
        ann.update(drag.id, () => moveAnnotation(drag.orig, Math.round(dx), Math.round(dy)), false);
        return;
      }

      if (drag?.type === "moveLayer") {
        const doc = toDoc(e);
        let dx = doc.x - drag.start.x;
        let dy = doc.y - drag.start.y;
        if (!drag.moved) {
          if (Math.hypot(dx, dy) * latest.current.zoom < 3) return;
          drag.moved = true;
          draggedSincePointerDown.current = true;
          scrollRef.current?.setPointerCapture(e.pointerId);
          ann.checkpoint();
        }
        // Shift locks the drag to the axis you've travelled furthest along.
        if (e.shiftKey) {
          if (Math.abs(dx) > Math.abs(dy)) dy = 0;
          else dx = 0;
        }
        ann.setOffset(drag.id, { x: Math.round(drag.orig.x + dx), y: Math.round(drag.orig.y + dy) }, false);
        return;
      }

      if (drag?.type === "resize") {
        const doc = toDoc(e);
        const o = drag.orig;
        if (!drag.moved) {
          drag.moved = true;
          ann.checkpoint();
        }
        let x1 = o.x, y1 = o.y, x2 = o.x + o.w, y2 = o.y + o.h;
        if (drag.corner.includes("w")) x1 = doc.x;
        if (drag.corner.includes("e")) x2 = doc.x;
        if (drag.corner.includes("n")) y1 = doc.y;
        if (drag.corner.includes("s")) y2 = doc.y;
        if (e.shiftKey) {
          const s = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
          x2 = x1 + Math.sign(x2 - x1 || 1) * s;
          y2 = y1 + Math.sign(y2 - y1 || 1) * s;
        }
        const r = normalizeRect({ x: x1, y: y1 }, { x: x2, y: y2 });
        ann.update(drag.id, { x: Math.round(r.x), y: Math.round(r.y), w: Math.max(1, Math.round(r.w)), h: Math.max(1, Math.round(r.h)) }, false);
        return;
      }

      if (drag?.type === "draw") {
        const doc = toDoc(e);
        setDraft((d) => {
          if (!d) return d;
          if (d.kind === "path") {
            const last = d.points[d.points.length - 1];
            if (last && Math.hypot(doc.x - last.x, doc.y - last.y) * latest.current.zoom < 2) return d;
            return { ...d, points: [...d.points, doc] };
          }
          return { ...d, current: doc, shift: e.shiftKey };
        });
        return;
      }

      if (t === "pen" && latest.current.draft?.kind === "path") {
        const doc = toDoc(e);
        setDraft((d) => (d && d.kind === "path" ? { ...d, cursor: doc } : d));
        return;
      }

      if (t === "move") {
        if (hoverRaf.current) return;
        hoverRaf.current = true;
        const target = e.target;
        requestAnimationFrame(() => {
          hoverRaf.current = false;
          const id = hitAnnotation(target) ?? resolveLayer(target, false);
          setHoveredId((h) => (h === id ? h : id));
        });
      }
    },
    [toDoc, toRegion, zoomAt, ann, resolveLayer]
  );

  const onPointerUp = useCallback(
    (e: React.PointerEvent) => {
      const drag = dragRef.current;
      dragRef.current = null;
      const el = scrollRef.current;
      if (el?.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      if (e.pointerType === "touch") {
        pointers.current.delete(e.pointerId);
        if (pointers.current.size < 2) pinch.current = null;
      }

      if (drag?.type === "draw") {
        const d = latest.current.draft;
        setDraft(null);
        if (!d) return;
        if (d.kind === "path") {
          if (d.points.length > 1) addPath(d.points);
          return;
        }
        const r = normalizeRect(d.start, d.current, d.shift);
        const z = latest.current.zoom;
        if (r.w * z < 4 && r.h * z < 4) addShape(d.kind, { x: d.start.x, y: d.start.y, w: 100, h: 100 });
        else addShape(d.kind, r);
      }
    },
    [addPath, addShape]
  );

  const onDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      const { tool: t } = latest.current;
      if (t === "pen") {
        setDraft((d) => {
          if (!d || d.kind !== "path") return d;
          const pts = d.points.slice(0, -1);
          return { ...d, points: pts };
        });
        setTimeout(finishPen, 0);
        return;
      }
      if (t === "move") {
        const annId = hitAnnotation(e.target);
        if (annId) {
          const a = latest.current.annotations.find((x) => x.id === annId);
          if (a?.kind === "text") setEditingTextId(annId);
          return;
        }
        const deep = resolveLayer(e.target, true);
        if (deep) setSelectedId(deep);
      }
    },
    [finishPen, resolveLayer]
  );

  // Links inside frames: first click selects, a click on the already-selected layer opens it.
  const onClickCapture = useCallback((e: React.MouseEvent) => {
    // A drag that ends on a link must never count as a click on it.
    if (draggedSincePointerDown.current) {
      draggedSincePointerDown.current = false;
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const a = (e.target as HTMLElement).closest("a");
    if (!a || !scrollRef.current?.contains(a)) return;
    const { tool: t } = latest.current;
    if (t !== "move") {
      e.preventDefault();
      return;
    }
    // Open a link once its frame is selected: the first click picks the frame,
    // the second follows the link.
    const layer = (a.closest("[data-layer-id]") as HTMLElement | null)?.dataset.layerId;
    const armed = selectedAtPointerDown.current;
    if (!layer || !armed || (armed !== layer && armed !== sectionOf(layer))) e.preventDefault();
  }, []);

  const onHandlePointerDown = useCallback(
    (id: string, corner: Corner, e: React.PointerEvent) => {
      e.stopPropagation();
      e.preventDefault();
      const a = latest.current.annotations.find((x) => x.id === id);
      if (!a || !isShape(a)) return;
      dragRef.current = { type: "resize", id, corner, orig: a, moved: false };
      scrollRef.current?.setPointerCapture(e.pointerId);
    },
    []
  );

  const onPinPointerDown = useCallback((id: string, e: React.PointerEvent) => {
    e.stopPropagation();
    const a = latest.current.annotations.find((x) => x.id === id);
    if (!a) return;
    setSelectedId(id);
    const doc = toDoc(e);
    dragRef.current = { type: "move", id, start: doc, orig: a, moved: false };
    scrollRef.current?.setPointerCapture(e.pointerId);
  }, [toDoc]);

  const onScroll = useCallback(() => {
    if (scrollRaf.current) return;
    scrollRaf.current = true;
    requestAnimationFrame(() => {
      scrollRaf.current = false;
      const el = scrollRef.current;
      if (el) setScroll({ x: el.scrollLeft, y: el.scrollTop });
    });
  }, []);

  /* ------------------------------ actions --------------------------- */
  const copyLink = useCallback(() => {
    const url = window.location.href;
    navigator.clipboard?.writeText(url).then(() => showToast("Link copied")).catch(() => showToast(url));
  }, [showToast]);

  const toggleDevMode = useCallback(() => {
    setDevMode((d) => {
      const next = !d;
      setPanelTab(next ? "inspect" : "design");
      showToast(next ? "Dev Mode on — Inspect tab" : "Dev Mode off");
      return next;
    });
  }, [showToast]);

  const toggleUI = useCallback(() => {
    const hide = !(leftCollapsed && rightCollapsed);
    setLeftCollapsed(hide);
    setRightCollapsed(hide);
    showToast(hide ? "UI hidden · ⌘\\ to show" : "UI shown");
  }, [leftCollapsed, rightCollapsed, showToast]);

  const toggleSectionVisible = useCallback((id: string) => {
    setHiddenSections((h) => ({ ...h, [id]: !h[id] }));
    setLayoutTick((t) => t + 1);
  }, []);

  const deleteSelection = useCallback(() => {
    const id = latest.current.selectedId;
    if (!id) return;
    if (latest.current.annotations.some((a) => a.id === id)) {
      deleteAnnotation(id);
      return;
    }
    const section = sectionOf(id);
    if (findLayer(section)?.locked) {
      showToast("Background is locked");
      return;
    }
    toggleSectionVisible(section);
    setSelectedId(null);
    showToast(`Hid ${findLayer(section)?.name} · restore it in Layers`);
  }, [deleteAnnotation, toggleSectionVisible, showToast]);

  const present = useCallback(() => {
    setPresenting(true);
    setPaletteOpen(false);
  }, []);

  const selectPage = useCallback(
    (id: string) => {
      if (id === latest.current.pageId) return;
      setPageId(id);
      setSelectedId(null);
      setHoveredId(null);
      setOpenCommentId(null);
      setEditingTextId(null);
      setDraft(null);
      setMobileLayers(false);
      scrollRef.current?.scrollTo({ top: 0 });
      showToast(findPage(id).name);
    },
    [showToast]
  );

  const commands = useMemo<Command[]>(() => {
    const list: Command[] = [];
    for (const p of PAGES) list.push({ id: `page-${p.id}`, label: p.name, group: "Go to page", run: () => selectPage(p.id) });
    for (const l of LAYER_TREE.filter((l) => orderedSections.includes(l.id)))
      list.push({ id: `go-${l.id}`, label: l.name, group: "Go to frame", run: () => selectAndReveal(l.id) });
    (Object.keys(TOOLS) as ToolId[]).forEach((t) =>
      list.push({ id: `tool-${t}`, label: TOOLS[t].label, group: "Tools", hint: TOOLS[t].shortcut, run: () => setTool(t, true) })
    );
    list.push(
      { id: "zoom-in", label: "Zoom in", group: "Zoom", hint: "+", run: zoomIn },
      { id: "zoom-out", label: "Zoom out", group: "Zoom", hint: "−", run: zoomOut },
      { id: "zoom-100", label: "Zoom to 100%", group: "Zoom", hint: "⇧0", run: () => zoomTo(1) },
      { id: "zoom-fit", label: "Zoom to fit", group: "Zoom", hint: "⇧1", run: zoomFit },
      { id: "zoom-sel", label: "Zoom to selection", group: "Zoom", hint: "⇧2", run: zoomSelection },
      { id: "zoom-width", label: "Zoom to width", group: "Zoom", hint: "⇧3", run: zoomWidth },
      { id: "present", label: "Present", group: "View", hint: "⌘⏎", run: present },
      { id: "dev", label: devMode ? "Exit Dev Mode" : "Dev Mode", group: "View", hint: "⇧D", run: toggleDevMode },
      { id: "ui", label: leftCollapsed && rightCollapsed ? "Show UI" : "Hide UI", group: "View", hint: "⌘\\", run: toggleUI },
      { id: "undo", label: "Undo", group: "Edit", hint: "⌘Z", run: () => (ann.undo() ? showToast("Undo") : showToast("Nothing to undo")) },
      { id: "redo", label: "Redo", group: "Edit", hint: "⇧⌘Z", run: () => (ann.redo() ? showToast("Redo") : showToast("Nothing to redo")) },
      { id: "clear", label: "Clear my annotations", group: "Edit", run: () => { ann.clear(); setSelectedId(null); showToast("Annotations cleared"); } },
      {
        id: "reset-layout",
        label: "Reset layer positions",
        group: "Edit",
        run: () => {
          ann.resetAllOffsets();
          ann.setOrder(latest.current.pageId, findPage(latest.current.pageId).sections);
          showToast("Layout reset");
        },
      },
      { id: "copy-link", label: "Copy link", group: "Share", run: copyLink }
    );
    for (const l of CONTACT_LINKS) list.push({ id: `link-${l.id}`, label: `Open ${l.label}`, group: "Share", run: () => window.open(l.href, l.id === "email" ? "_self" : "_blank") });
    return list;
  }, [selectAndReveal, selectPage, orderedSections, setTool, zoomIn, zoomOut, zoomTo, zoomFit, zoomSelection, zoomWidth, present, devMode, toggleDevMode, leftCollapsed, rightCollapsed, toggleUI, ann, showToast, copyLink]);

  /* ----------------------------- keyboard --------------------------- */
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const L = latest.current;
      if (L.presenting) {
        if (e.key === "Escape") setPresenting(false);
        return;
      }
      if (L.paletteOpen) return;
      const mod = e.metaKey || e.ctrlKey;

      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
        return;
      }
      if (isTypingTarget(e.target)) return;

      if (e.key === "Escape") {
        e.preventDefault();
        if (L.draft) setDraft(null);
        else if (L.editingTextId) commitText(L.editingTextId);
        else if (L.openCommentId) setOpenCommentId(null);
        else if (L.selectedId) setSelectedId(null);
        else if (L.tool !== "move") setTool("move");
        return;
      }
      if (e.key === " " && !e.repeat) {
        e.preventDefault();
        setSpaceHeld(true);
        return;
      }
      if (e.key === "Enter") {
        if (L.draft?.kind === "path" && !L.draft.freehand) {
          e.preventDefault();
          finishPen();
          return;
        }
        if (mod) {
          e.preventDefault();
          present();
          return;
        }
        if (L.selectedId && !e.shiftKey) {
          const node = findLayer(L.selectedId);
          if (node?.children?.length) {
            e.preventDefault();
            setSelectedId(node.children[0].id);
          }
        } else if (L.selectedId && e.shiftKey && L.selectedId.includes(".")) {
          e.preventDefault();
          setSelectedId(sectionOf(L.selectedId));
        }
        return;
      }
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) ann.redo() ? showToast("Redo") : showToast("Nothing to redo");
        else ann.undo() ? showToast("Undo") : showToast("Nothing to undo");
        return;
      }
      if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        ann.redo();
        return;
      }
      if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        if (L.selectedId) duplicateAnnotation(L.selectedId);
        return;
      }
      if (mod && e.key === "\\") {
        e.preventDefault();
        toggleUI();
        return;
      }
      if (mod && e.key === "a") {
        e.preventDefault();
        return;
      }
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        deleteSelection();
        return;
      }
      if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        zoomIn();
        return;
      }
      if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        zoomOut();
        return;
      }
      if (e.shiftKey && (e.key === "0" || e.key === ")")) {
        e.preventDefault();
        zoomTo(1);
        return;
      }
      if (e.shiftKey && (e.key === "1" || e.key === "!")) {
        e.preventDefault();
        zoomFit();
        return;
      }
      if (e.shiftKey && (e.key === "2" || e.key === "@")) {
        e.preventDefault();
        zoomSelection();
        return;
      }
      if (e.shiftKey && (e.key === "3" || e.key === "#")) {
        e.preventDefault();
        zoomWidth();
        return;
      }
      if (e.shiftKey && e.key.toLowerCase() === "d") {
        e.preventDefault();
        toggleDevMode();
        return;
      }
      if (e.key.startsWith("Arrow") && L.selectedId) {
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        if (L.annotations.some((a) => a.id === L.selectedId)) {
          e.preventDefault();
          ann.update(L.selectedId, (a) => moveAnnotation(a, dx, dy), !e.repeat);
          return;
        }
        if (findLayer(L.selectedId)) {
          e.preventDefault();
          nudgeLayer(L.selectedId, dx, dy, !e.repeat);
          return;
        }
      }
      if (!mod && !e.altKey) {
        const t = toolForKey(e.key, e.shiftKey);
        if (t) {
          e.preventDefault();
          setTool(t, true);
        }
      }
    }
    function onKeyUp(e: KeyboardEvent) {
      if (e.key === " ") setSpaceHeld(false);
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [ann, commitText, deleteSelection, duplicateAnnotation, finishPen, nudgeLayer, present, setTool, showToast, toggleDevMode, toggleUI, zoomFit, zoomIn, zoomOut, zoomSelection, zoomTo, zoomWidth]);

  /* ------------------------------ render ---------------------------- */
  const registerSection = useCallback((id: string, el: HTMLDivElement | null) => {
    sectionRefs.current[id] = el;
  }, []);

  const overlayItems = useMemo<OverlayItem[]>(() => {
    const items: OverlayItem[] = [];
    const off = paperOffset;
    // The paper's own name label yields to a hovered/selected frame that starts at the top edge.
    const topTaken = (hovered && hovered.rect.w > 0 && hovered.rect.y < 4) || (selection && selection.rect.w > 0 && selection.rect.y < 4);
    if (!topTaken) {
      items.push({
        id: "__paper",
        rect: rectToScreen({ x: 0, y: 0, w: BASE_WIDTH, h: paperH }, off, zoom),
        docRect: { x: 0, y: 0, w: BASE_WIDTH, h: paperH },
        name: "umet-ale-portfolio",
        state: "label",
        resizable: false,
      });
    }
    for (const a of pageAnnotations) {
      if (a.kind === "frame" && a.visible && a.id !== selectedId && a.id !== hoveredId) {
        const r = annotationBounds(a);
        items.push({ id: `lbl-${a.id}`, rect: rectToScreen(r, off, zoom), docRect: r, name: a.name, state: "label", resizable: false });
      }
    }
    if (hovered && hovered.rect.w > 0 && !dragRef.current) {
      items.push({ id: `hov-${hovered.id}`, rect: rectToScreen(hovered.rect, off, zoom), docRect: hovered.rect, name: hovered.name, state: "hovered", resizable: false });
    }
    if (selection && selection.rect.w > 0 && selection.annotation?.kind !== "comment" && editingTextId !== selection.id) {
      items.push({
        id: selection.id,
        rect: rectToScreen(selection.rect, off, zoom),
        docRect: selection.rect,
        name: selection.name,
        state: "selected",
        resizable: isShape(selection.annotation),
      });
    }
    return items;
  }, [paperOffset, zoom, paperH, pageAnnotations, selection, hovered, selectedId, hoveredId, editingTextId]);

  const band = selection && selection.rect.w > 0 ? selection.rect : null;
  const comments = useMemo(
    () => pageAnnotations.filter((a): a is Extract<Annotation, { kind: "comment" }> => a.kind === "comment"),
    [pageAnnotations]
  );
  const activeSectionForOpacity = selection ? (selection.kind === "annotation" ? null : sectionOf(selection.id)) : null;

  const effectiveTool: ToolId = spaceHeld ? "hand" : tool;
  const cursorDef = TOOLS[effectiveTool].cursor;
  const cursorClass = cursorDef.startsWith(".") ? cursorDef.slice(1) : "";
  const cursorStyle = cursorDef.startsWith(".") ? undefined : dragRef.current?.type === "pan" ? "grabbing" : cursorDef;

  if (!mounted) return <div className="h-[100dvh] w-full bg-shell" />;

  if (presenting) {
    return (
      <PresentView
        sections={orderedSections}
        pageId={pageId}
        onSelectPage={selectPage}
        hidden={hiddenSections}
        opacity={sectionOpacity}
        offsetCss={offsetCss}
        compact={compact}
        onExit={() => {
          setPresenting(false);
          zoomInitialized.current = false;
        }}
      />
    );
  }

  const layersPanelProps = {
    pageId,
    onSelectPage: selectPage,
    sections: orderedSections,
    annotations: pageAnnotations,
    selectedId,
    hoveredId,
    inViewSectionId,
    hiddenSections,
    movedLayers: offsets,
    onSelect: selectAndReveal,
    onHover: setHoveredId,
    onReorder: (ids: string[]) => {
      ann.setOrder(pageId, ids);
      showToast("Frame order updated");
    },
    onResetLayerPosition: resetLayerPosition,
    onToggleSectionVisible: toggleSectionVisible,
    onToggleAnnotationVisible: (id: string) => ann.update(id, (a) => ({ ...a, visible: !a.visible })),
    onRenameAnnotation: (id: string, name: string) => ann.update(id, { name }),
    onDeleteAnnotation: deleteAnnotation,
    onCollapse: () => setLeftCollapsed(true),
    onPresent: present,
    onCopyLink: copyLink,
    onClearAnnotations: () => {
      ann.clear();
      setSelectedId(null);
      showToast("Annotations cleared");
    },
  };

  const designPanelProps = {
    tab: panelTab,
    onTab: setPanelTab,
    devMode,
    onToggleDevMode: toggleDevMode,
    zoom,
    onZoomIn: zoomIn,
    onZoomOut: zoomOut,
    onZoomTo: zoomTo,
    onZoomFit: zoomFit,
    onZoomWidth: zoomWidth,
    onZoomSelection: zoomSelection,
    selection,
    sectionOpacity: activeSectionForOpacity ? (sectionOpacity[activeSectionForOpacity] ?? 100) : 100,
    onSectionOpacity: (v: number) => activeSectionForOpacity && setSectionOpacity((o) => ({ ...o, [activeSectionForOpacity]: v })),
    onUpdateAnnotation: updateAnnotation,
    onDeleteAnnotation: deleteAnnotation,
    onDuplicateAnnotation: duplicateAnnotation,
    layerOffset: selection && selection.kind !== "annotation" ? (offsets[selection.id] ?? null) : null,
    onMoveLayerBy: nudgeLayer,
    onResetLayerPosition: resetLayerPosition,
    canvasBg,
    onCanvasBg: setCanvasBg,
    onPresent: present,
    theme,
    onToggleTheme: toggleTheme,
    shareUrl: typeof window !== "undefined" ? window.location.href : "",
    onCopyLink: copyLink,
    annotationsCount: pageAnnotations.length,
    commentsCount: comments.length,
    pageName: page.name,
    sections: orderedSections,
  };

  const hLen = Math.max(0, viewport.width - RULER_THICKNESS);
  const vLen = Math.max(0, viewport.height - RULER_THICKNESS);

  return (
    <div className="relative flex h-[100dvh] w-full overflow-hidden bg-shell">
      {!leftCollapsed && (
        <div className="hidden lg:flex">
          <LayersPanel {...layersPanelProps} />
        </div>
      )}

      <div
        ref={regionRef}
        className={`relative min-h-0 flex-1 overflow-hidden ${cursorClass}`}
        style={{ cursor: cursorStyle }}
      >
        <div
          ref={scrollRef}
          onScroll={onScroll}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={onDoubleClick}
          onClickCapture={onClickCapture}
          onPointerLeave={() => setHoveredId(null)}
          // Links and images are natively draggable; that would hijack a layer drag.
          onDragStart={(e) => e.preventDefault()}
          className={`canvas-scroll absolute inset-0 overflow-auto ${effectiveTool === "move" ? "cursor-realtime" : ""}`}
          style={{
            backgroundColor: canvasBg,
            touchAction: DRAWING_TOOLS.includes(tool) || tool === "text" || tool === "comment" ? "none" : "auto",
          }}
        >
          <div className="relative" style={{ width: layout.spacerW, height: layout.spacerH }}>
            <div
              className="absolute"
              style={{
                left: layout.paperLeft,
                top: layout.paperTop,
                width: BASE_WIDTH,
                transform: `scale(${zoom})`,
                transformOrigin: "0 0",
              }}
            >
              <div
                ref={paperRef}
                className="relative select-none bg-paper shadow-[0_2px_24px_rgba(0,0,0,0.10),0_0_0_1px_rgba(0,0,0,0.04)]"
              >
                {offsetCss && <style>{offsetCss}</style>}
                <PaperContent
                  sections={orderedSections}
                  pageId={pageId}
                  onSelectPage={selectPage}
                  hidden={hiddenSections}
                  opacity={sectionOpacity}
                  registerSection={registerSection}
                />
                <AnnotationLayer
                  annotations={pageAnnotations}
                  draft={draft}
                  zoom={zoom}
                  interactive={tool === "move"}
                  editingTextId={editingTextId}
                  onTextInput={(id, text) => ann.update(id, { text }, false)}
                  onTextCommit={commitText}
                />
              </div>
            </div>
          </div>
        </div>

        {effectiveTool === "move" && <RealtimeCursor containerRef={scrollRef} />}
        <SelectionOverlay items={overlayItems} onHandlePointerDown={onHandlePointerDown} showSizes />
        <CommentLayer
          comments={comments}
          offset={paperOffset}
          zoom={zoom}
          openId={openCommentId}
          onOpen={(id) => {
            setOpenCommentId(id);
            if (id) setSelectedId(id);
          }}
          onPost={(id, text) => {
            ann.update(id, { text, createdAt: Date.now() });
            setOpenCommentId(null);
            showToast("Comment posted");
          }}
          onDelete={deleteAnnotation}
          onToggleResolved={(id) => ann.update(id, (a) => (a.kind === "comment" ? { ...a, resolved: !a.resolved } : a))}
          onPinPointerDown={onPinPointerDown}
        />

        <div className="absolute top-0 z-20" style={{ left: RULER_THICKNESS, right: 0, height: RULER_THICKNESS }}>
          <Ruler
            orientation="horizontal"
            lengthPx={hLen}
            scale={zoom}
            originPx={paperOffset.x - RULER_THICKNESS}
            band={band ? { start: band.x, end: band.x + band.w } : null}
          />
        </div>
        <div className="absolute left-0 z-20" style={{ top: RULER_THICKNESS, bottom: 0, width: RULER_THICKNESS }}>
          <Ruler
            orientation="vertical"
            lengthPx={vLen}
            scale={zoom}
            originPx={paperOffset.y - RULER_THICKNESS}
            band={band ? { start: band.y, end: band.y + band.h } : null}
          />
        </div>
        <RulerCorner className="absolute left-0 top-0 z-30" />

        {leftCollapsed && (
          <button
            type="button"
            aria-label="Show layers"
            onClick={() => setLeftCollapsed(false)}
            className="absolute left-8 top-8 z-30 hidden h-8 w-8 items-center justify-center rounded-lg bg-panel text-chrome-muted shadow-float hover:text-chrome-text lg:flex"
          >
            <PanelLeftOpen size={15} />
          </button>
        )}
        {rightCollapsed && (
          <button
            type="button"
            aria-label="Show design panel"
            onClick={() => setRightCollapsed(false)}
            className="absolute right-4 top-8 z-30 hidden h-8 w-8 items-center justify-center rounded-lg bg-panel text-chrome-muted shadow-float hover:text-chrome-text lg:flex"
          >
            <PanelRightOpen size={15} />
          </button>
        )}

        <button
          type="button"
          aria-label="Layers"
          onClick={() => setMobileLayers(true)}
          className="absolute left-8 top-8 z-30 flex h-9 w-9 items-center justify-center rounded-lg bg-panel text-chrome-muted shadow-float lg:hidden"
        >
          <LayersIcon size={16} />
        </button>
        <button
          type="button"
          aria-label="Design"
          onClick={() => setMobileDesign(true)}
          className="absolute right-4 top-8 z-30 flex h-9 w-9 items-center justify-center rounded-lg bg-panel text-chrome-muted shadow-float lg:hidden"
        >
          <SlidersHorizontal size={16} />
        </button>

        <FloatingToolbar
          activeTool={tool}
          onSelect={(t) => setTool(t)}
          devMode={devMode}
          onToggleDevMode={toggleDevMode}
          onOpenActions={() => setPaletteOpen(true)}
        />
        <Toast message={toast} />
      </div>

      {!rightCollapsed && (
        <div className="hidden lg:flex">
          <DesignPanel {...designPanelProps} />
        </div>
      )}

      {mobileLayers && (
        <div className="absolute inset-0 z-40 flex lg:hidden">
          <div className="flex h-full shadow-pop">
            <LayersPanel {...layersPanelProps} onClose={() => setMobileLayers(false)} />
          </div>
          <button type="button" aria-label="Close" onClick={() => setMobileLayers(false)} className="flex-1 bg-black/30" />
        </div>
      )}
      {mobileDesign && (
        <div className="absolute inset-0 z-40 flex lg:hidden">
          <button type="button" aria-label="Close" onClick={() => setMobileDesign(false)} className="flex-1 bg-black/30" />
          <div className="flex h-full shadow-pop">
            <DesignPanel {...designPanelProps} onClose={() => setMobileDesign(false)} />
          </div>
        </div>
      )}

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} commands={commands} />
    </div>
  );
}
