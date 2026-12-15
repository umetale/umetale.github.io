"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Hash,
  Type,
  Image as ImageIcon,
  Box,
  Component,
  Link,
  LayoutGrid,
  Square,
  Circle,
  Spline,
  MessageSquare,
  Eye,
  EyeOff,
  Lock,
  Search,
  PanelLeftClose,
  FileText,
  Briefcase,
  Layers,
  Newspaper,
  X,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";
import { LAYER_TREE, sectionOf, type LayerKind, type LayerNode } from "@/lib/layers";
import { PAGES } from "@/lib/pages";
import { PROJECTS } from "@/lib/projects";
import { CONTACT_LINKS } from "@/lib/contact";
import type { Annotation, Point } from "@/lib/editor/types";
import { MenuList, useDismiss } from "./ui";

const KIND_ICON: Record<LayerKind, LucideIcon> = {
  frame: Hash,
  text: Type,
  image: ImageIcon,
  group: Box,
  component: Component,
  link: Link,
  chip: LayoutGrid,
};

const PAGE_ICON: Record<string, LucideIcon> = {
  cv: FileText,
  work: Briefcase,
  portfolio: Layers,
  articles: Newspaper,
};

const ANN_ICON: Record<Annotation["kind"], LucideIcon> = {
  frame: Hash,
  rect: Square,
  ellipse: Circle,
  path: Spline,
  text: Type,
  comment: MessageSquare,
};

const THUMB_GRADIENTS = [
  "linear-gradient(135deg,#0D99FF,#7C3AED)",
  "linear-gradient(135deg,#F59E0B,#EF4444)",
  "linear-gradient(135deg,#10B981,#0D99FF)",
  "linear-gradient(135deg,#EC4899,#8B5CF6)",
  "linear-gradient(135deg,#1E1E1E,#6B7280)",
  "linear-gradient(135deg,#14B8A6,#84CC16)",
];

export interface LayersPanelProps {
  pageId: string;
  onSelectPage: (id: string) => void;
  /** Top-level frames on the current page. */
  sections: string[];
  annotations: Annotation[];
  selectedId: string | null;
  hoveredId: string | null;
  inViewSectionId: string;
  hiddenSections: Record<string, boolean>;
  /** Layers the visitor has dragged on the canvas, keyed by layer id. */
  movedLayers: Record<string, Point>;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  onReorder: (ids: string[]) => void;
  onResetLayerPosition: (id: string) => void;
  onToggleSectionVisible: (id: string) => void;
  onToggleAnnotationVisible: (id: string) => void;
  onRenameAnnotation: (id: string, name: string) => void;
  onDeleteAnnotation: (id: string) => void;
  onCollapse: () => void;
  onPresent: () => void;
  onCopyLink: () => void;
  onClearAnnotations: () => void;
  onClose?: () => void;
}

export default function LayersPanel(props: LayersPanelProps) {
  const { annotations, selectedId, onCollapse, onClose, pageId, onSelectPage, sections, onReorder } = props;
  const [tab, setTab] = useState<"file" | "assets">("file");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const menuRef = useDismiss(menuOpen, () => setMenuOpen(false));

  /* --- reordering frames by dragging their rows --- */
  const listRef = useRef<HTMLDivElement>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropAt, setDropAt] = useState<number | null>(null);
  const rowMids = useRef<number[]>([]);
  const dragStartY = useRef(0);
  const dragMoved = useRef(false);
  // Set when a drag ends, so the click that follows doesn't also select.
  const clickGuard = useRef(false);

  // Selecting something inside a section reveals it in the tree.
  useEffect(() => {
    if (selectedId && selectedId.includes(".")) {
      const s = sectionOf(selectedId);
      setExpanded((e) => (e[s] ? e : { ...e, [s]: true }));
    }
  }, [selectedId]);

  const q = query.trim().toLowerCase();
  const pageTree = useMemo(
    () => sections.map((id) => LAYER_TREE.find((l) => l.id === id)).filter((l): l is LayerNode => !!l),
    [sections]
  );
  const tree = useMemo(() => {
    if (!q) return pageTree;
    const filter = (nodes: LayerNode[]): LayerNode[] => {
      const out: LayerNode[] = [];
      for (const n of nodes) {
        const kids = n.children ? filter(n.children) : undefined;
        const match = n.name.toLowerCase().includes(q);
        if (match || (kids && kids.length)) out.push({ ...n, children: kids && kids.length ? kids : n.children });
      }
      return out;
    };
    return filter(pageTree);
  }, [q, pageTree]);

  const visibleAnnotations = q ? annotations.filter((a) => a.name.toLowerCase().includes(q)) : annotations;

  const onFrameDragStart = useCallback(
    (id: string, e: React.PointerEvent) => {
      if (q || pageTree.length < 2) return;
      dragStartY.current = e.clientY;
      dragMoved.current = false;
      rowMids.current = Array.from(listRef.current?.querySelectorAll<HTMLElement>("[data-frame-row]") ?? []).map((el) => {
        const r = el.getBoundingClientRect();
        return r.top + r.height / 2;
      });
      setDragId(id);
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    },
    [q, pageTree.length]
  );

  const onFrameDragMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragId) return;
      if (!dragMoved.current) {
        if (Math.abs(e.clientY - dragStartY.current) < 4) return;
        dragMoved.current = true;
      }
      const above = rowMids.current.filter((m) => m < e.clientY).length;
      setDropAt(above);
    },
    [dragId]
  );

  const onFrameDragEnd = useCallback(
    (e: React.PointerEvent) => {
      const el = e.currentTarget as HTMLElement;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      if (dragId && dragMoved.current && dropAt !== null) {
        const ids = pageTree.map((n) => n.id);
        const from = ids.indexOf(dragId);
        const next = ids.filter((id) => id !== dragId);
        // The drop index counts the dragged row itself while it's still in place.
        next.splice(dropAt > from ? dropAt - 1 : dropAt, 0, dragId);
        if (next.some((id, i) => id !== ids[i])) onReorder(next);
        clickGuard.current = true;
      }
      setDragId(null);
      setDropAt(null);
      dragMoved.current = false;
    },
    [dragId, dropAt, pageTree, onReorder]
  );

  const menuItems = [
    { label: "Present", hint: "⌘⏎", onClick: () => { setMenuOpen(false); props.onPresent(); } },
    { label: "Copy link", onClick: () => { setMenuOpen(false); props.onCopyLink(); } },
    { divider: true, label: "" },
    ...CONTACT_LINKS.map((l) => ({ label: `Open ${l.label}`, href: l.href, onClick: () => setMenuOpen(false) })),
    { divider: true, label: "" },
    {
      label: "Clear my annotations",
      danger: true,
      onClick: () => {
        setMenuOpen(false);
        props.onClearAnnotations();
      },
    },
  ];

  return (
    <div className="flex h-full w-[248px] shrink-0 flex-col border-r border-border bg-panel font-sans text-[12px]">
      <div className="flex h-11 shrink-0 items-center justify-between px-3">
        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-label="File menu"
            onClick={() => setMenuOpen((v) => !v)}
            className={`flex h-7 items-center gap-1 rounded-md pl-1 pr-1.5 hover:bg-surface ${menuOpen ? "bg-surface" : ""}`}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-[5px] bg-inkStrong font-display text-[11px] font-semibold text-white">
              U
            </span>
            <ChevronDown size={11} className="text-chrome-dim" />
          </button>
          {menuOpen && (
            <div className="absolute left-0 top-full z-50 mt-1">
              <MenuList items={menuItems} />
            </div>
          )}
        </div>
        {onClose ? (
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-md text-chrome-muted hover:bg-surface hover:text-chrome-text"
          >
            <X size={14} />
          </button>
        ) : (
          <button
            type="button"
            aria-label="Collapse sidebar"
            title="Collapse sidebar (⌘\\)"
            onClick={onCollapse}
            className="flex h-7 w-7 items-center justify-center rounded-md text-chrome-muted hover:bg-surface hover:text-chrome-text"
          >
            <PanelLeftClose size={15} strokeWidth={1.75} />
          </button>
        )}
      </div>

      <div className="px-4 pb-3">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="-ml-1 flex items-center gap-1 rounded px-1 text-[15px] font-semibold text-chrome-text hover:bg-surface"
        >
          umet-ale-portfolio
          <ChevronDown size={13} className="text-chrome-dim" />
        </button>
      </div>

      <div className="flex h-10 shrink-0 items-center gap-1 border-y border-border px-3">
        {searchOpen ? (
          <div className="flex h-7 flex-1 items-center gap-1.5 rounded-md bg-surface px-2">
            <Search size={12} className="shrink-0 text-chrome-dim" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Escape") {
                  setQuery("");
                  setSearchOpen(false);
                }
              }}
              placeholder="Search layers…"
              className="w-full bg-transparent text-[12px] outline-none placeholder:text-chrome-dim"
            />
            <button
              type="button"
              aria-label="Close search"
              onClick={() => {
                setQuery("");
                setSearchOpen(false);
              }}
              className="text-chrome-dim hover:text-chrome-text"
            >
              <X size={12} />
            </button>
          </div>
        ) : (
          <>
            <TabButton active={tab === "file"} onClick={() => setTab("file")}>
              File
            </TabButton>
            <TabButton active={tab === "assets"} onClick={() => setTab("assets")}>
              Assets
            </TabButton>
            <button
              type="button"
              aria-label="Search"
              onClick={() => setSearchOpen(true)}
              className="ml-auto flex h-7 w-7 items-center justify-center rounded-md text-chrome-muted hover:bg-surface hover:text-chrome-text"
            >
              <Search size={14} strokeWidth={1.75} />
            </button>
          </>
        )}
      </div>

      {tab === "file" || searchOpen ? (
        <div className="chrome-scroll flex-1 overflow-y-auto">
          {!searchOpen && (
            <>
              <div className="flex h-9 items-center justify-between px-4 pt-1">
                <span className="text-[11px] font-semibold text-chrome-text">Pages</span>
              </div>
              <div className="space-y-0.5 px-2 pb-2">
                {PAGES.map((p) => {
                  const active = p.id === pageId;
                  const PageIcon = PAGE_ICON[p.id];
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectPage(p.id)}
                      className={`flex h-7 w-full items-center gap-2 rounded-md px-2.5 text-left text-[12px] transition-colors ${
                        active ? "bg-surface font-medium text-chrome-text" : "text-chrome-text hover:bg-surface/60"
                      }`}
                    >
                      <PageIcon
                        aria-hidden="true"
                        size={14}
                        strokeWidth={1.75}
                        className={active ? "text-chrome-text" : "text-chrome-muted"}
                      />
                      <span>{p.name}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mx-4 h-px bg-border" />
            </>
          )}

          <div className="flex h-9 items-center px-4 pt-1">
            <span className="text-[11px] font-semibold text-chrome-text">Layers</span>
            {annotations.length > 0 && (
              <span className="ml-2 rounded-full bg-surface px-1.5 text-[10px] text-chrome-muted">
                +{annotations.length} yours
              </span>
            )}
          </div>

          <div
            ref={listRef}
            className="pb-6"
            onPointerMove={onFrameDragMove}
            onPointerUp={onFrameDragEnd}
            onPointerCancel={onFrameDragEnd}
          >
            {[...visibleAnnotations].reverse().map((a) => (
              <AnnotationRow key={a.id} a={a} {...props} />
            ))}
            {tree.map((node, i) => (
              <div key={node.id} className="relative">
                {dropAt === i && dragMoved.current && <DropLine />}
                <TreeRow
                  node={node}
                  depth={0}
                  expanded={expanded}
                  forceExpand={!!q}
                  onToggleExpand={(id) => setExpanded((e) => ({ ...e, [id]: !e[id] }))}
                  dragId={dragId}
                  reorderable={!q && pageTree.length > 1}
                  onFrameDragStart={onFrameDragStart}
                  clickGuard={clickGuard}
                  {...props}
                />
                {dropAt === i + 1 && i === tree.length - 1 && dragMoved.current && <DropLine />}
              </div>
            ))}
            {q && tree.length === 0 && visibleAnnotations.length === 0 && (
              <div className="px-4 py-6 text-center text-[11.5px] text-chrome-dim">No layers match “{query}”.</div>
            )}
          </div>
        </div>
      ) : (
        <AssetsTab onSelect={props.onSelect} />
      )}
    </div>
  );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-7 rounded-md px-2.5 text-[12px] font-medium transition-colors ${
        active ? "bg-surface text-chrome-text" : "text-chrome-muted hover:text-chrome-text"
      }`}
    >
      {children}
    </button>
  );
}

function DropLine() {
  return <div className="pointer-events-none absolute inset-x-1 -top-px z-10 h-0.5 rounded-full bg-accent" />;
}

interface RowProps extends LayersPanelProps {
  node: LayerNode;
  depth: number;
  expanded: Record<string, boolean>;
  forceExpand: boolean;
  onToggleExpand: (id: string) => void;
  dragId?: string | null;
  reorderable?: boolean;
  onFrameDragStart?: (id: string, e: React.PointerEvent) => void;
  clickGuard?: React.MutableRefObject<boolean>;
}

function TreeRow(props: RowProps) {
  const {
    node,
    depth,
    expanded,
    forceExpand,
    onToggleExpand,
    selectedId,
    hoveredId,
    inViewSectionId,
    hiddenSections,
    movedLayers,
    onSelect,
    onHover,
    onToggleSectionVisible,
    onResetLayerPosition,
    dragId,
    reorderable,
    onFrameDragStart,
    clickGuard,
  } = props;
  const Icon = KIND_ICON[node.kind];
  const isSection = depth === 0;
  const hidden = isSection ? !!hiddenSections[node.id] : !!hiddenSections[sectionOf(node.id)];
  const selected = selectedId === node.id;
  const hovered = hoveredId === node.id;
  const inView = isSection && !selectedId && inViewSectionId === node.id;
  const hasKids = !!node.children?.length;
  const isOpen = forceExpand || !!expanded[node.id];
  const moved = movedLayers[node.id];
  const canDrag = isSection && !!reorderable && !node.locked;
  const dragging = dragId === node.id;

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        {...(isSection ? { "data-frame-row": node.id } : {})}
        onPointerDown={canDrag ? (e) => e.button === 0 && onFrameDragStart?.(node.id, e) : undefined}
        onClick={() => {
          if (clickGuard?.current) {
            clickGuard.current = false;
            return;
          }
          onSelect(node.id);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") onSelect(node.id);
          if (e.key === "ArrowRight" && hasKids && !isOpen) onToggleExpand(node.id);
          if (e.key === "ArrowLeft" && hasKids && isOpen) onToggleExpand(node.id);
        }}
        onMouseEnter={() => onHover(node.id)}
        onMouseLeave={() => onHover(null)}
        className={`group flex h-8 items-center gap-1 pr-2 outline-none ${
          canDrag ? "cursor-grab active:cursor-grabbing" : "cursor-default"
        } ${dragging ? "opacity-50" : ""} ${selected ? "bg-accent-bg" : hovered ? "bg-surface" : "hover:bg-surface"}`}
        style={{ paddingLeft: 8 + depth * 16 }}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label={isOpen ? "Collapse" : "Expand"}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            if (hasKids) onToggleExpand(node.id);
          }}
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded text-chrome-dim ${
            hasKids ? "hover:text-chrome-text" : "invisible"
          }`}
        >
          {isOpen ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
        </button>
        <Icon
          size={12}
          strokeWidth={1.75}
          className={`shrink-0 ${
            node.kind === "component" ? "text-violet-500" : selected ? "text-accent" : "text-chrome-muted"
          }`}
        />
        <span
          className={`min-w-0 flex-1 truncate ${
            hidden ? "text-chrome-dim" : selected ? "text-chrome-text" : "text-chrome-text"
          } ${isSection ? "font-medium" : ""}`}
        >
          {node.name}
        </span>
        {moved && (
          <button
            type="button"
            tabIndex={-1}
            aria-label={`Reset position of ${node.name}`}
            title={`Moved ${moved.x}, ${moved.y} — click to reset`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onResetLayerPosition(node.id);
            }}
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-accent hover:bg-surfaceHover"
          >
            <RotateCcw size={11} />
          </button>
        )}
        {inView && <span className="mr-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" title="In view" />}
        {node.locked && <Lock size={11} className="shrink-0 text-chrome-dim" />}
        {isSection && (
          <button
            type="button"
            tabIndex={-1}
            aria-label={hidden ? `Show ${node.name}` : `Hide ${node.name}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSectionVisible(node.id);
            }}
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-chrome-dim hover:bg-surfaceHover hover:text-chrome-text ${
              hidden ? "" : "opacity-0 group-hover:opacity-100"
            }`}
          >
            {hidden ? <EyeOff size={12} /> : <Eye size={12} />}
          </button>
        )}
      </div>
      {hasKids && isOpen && (
        <div>
          {node.children!.map((child) => (
            <TreeRow key={child.id} {...props} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

function AnnotationRow({
  a,
  selectedId,
  hoveredId,
  onSelect,
  onHover,
  onToggleAnnotationVisible,
  onRenameAnnotation,
  onDeleteAnnotation,
}: LayersPanelProps & { a: Annotation }) {
  const Icon = ANN_ICON[a.kind];
  const selected = selectedId === a.id;
  const hovered = hoveredId === a.id;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(a.name);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(a.id)}
      onDoubleClick={() => {
        setDraft(a.name);
        setEditing(true);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !editing) onSelect(a.id);
        if ((e.key === "Delete" || e.key === "Backspace") && !editing) {
          e.stopPropagation();
          onDeleteAnnotation(a.id);
        }
      }}
      onMouseEnter={() => onHover(a.id)}
      onMouseLeave={() => onHover(null)}
      className={`group flex h-8 cursor-default items-center gap-1 pl-2 pr-2 outline-none ${
        selected ? "bg-accent-bg" : hovered ? "bg-surface" : "hover:bg-surface"
      }`}
    >
      <span className="w-4 shrink-0" />
      <Icon size={12} strokeWidth={1.75} className={`shrink-0 ${selected ? "text-accent" : "text-chrome-muted"}`} />
      {editing ? (
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => {
            setEditing(false);
            if (draft.trim()) onRenameAnnotation(a.id, draft.trim());
          }}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            if (e.key === "Escape") {
              setDraft(a.name);
              setEditing(false);
            }
          }}
          className="h-6 min-w-0 flex-1 rounded border border-accent bg-panel px-1 text-[12px] outline-none"
        />
      ) : (
        <span className={`min-w-0 flex-1 truncate ${a.visible ? "text-chrome-text" : "text-chrome-dim"}`}>{a.name}</span>
      )}
      <button
        type="button"
        tabIndex={-1}
        aria-label={a.visible ? `Hide ${a.name}` : `Show ${a.name}`}
        onClick={(e) => {
          e.stopPropagation();
          onToggleAnnotationVisible(a.id);
        }}
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-chrome-dim hover:bg-surfaceHover hover:text-chrome-text ${
          a.visible ? "opacity-0 group-hover:opacity-100" : ""
        }`}
      >
        {a.visible ? <Eye size={12} /> : <EyeOff size={12} />}
      </button>
    </div>
  );
}

function AssetsTab({ onSelect }: { onSelect: (id: string) => void }) {
  return (
    <div className="chrome-scroll flex-1 overflow-y-auto pb-6">
      <div className="flex h-9 items-center px-4 pt-1">
        <span className="text-[11px] font-semibold text-chrome-text">Components</span>
        <span className="ml-auto text-[10.5px] text-chrome-dim">{PROJECTS.length}</span>
      </div>
      <div className="grid grid-cols-2 gap-2 px-3 pb-3">
        {PROJECTS.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelect(`work.${p.id}`)}
            className="group rounded-lg border border-border p-1.5 text-left transition-colors hover:border-accent/60 hover:bg-accent-bg/40"
          >
            <div
              className="mb-1.5 h-12 w-full rounded-md opacity-90 transition-opacity group-hover:opacity-100"
              style={{ background: THUMB_GRADIENTS[i % THUMB_GRADIENTS.length] }}
            />
            <div className="flex items-center gap-1">
              <Component size={10} className="shrink-0 text-violet-500" />
              <span className="truncate text-[11px] font-medium text-chrome-text">{p.title}</span>
            </div>
            <div className="truncate text-[10px] text-chrome-dim">{p.year}</div>
          </button>
        ))}
      </div>

      <div className="mx-4 h-px bg-border" />

      <div className="flex h-9 items-center px-4 pt-1">
        <span className="text-[11px] font-semibold text-chrome-text">Local styles</span>
      </div>
      <div className="px-4 pb-2 text-[10.5px] uppercase tracking-wide text-chrome-dim">Colors</div>
      {[
        ["Paper", "#FFFFFF"],
        ["Ink", "#1E1E1E"],
        ["Ink / soft", "#5A5A5E"],
        ["Accent", "#ff6b45"],
        ["Canvas", "#F0F0F0"],
      ].map(([name, hex]) => (
        <div key={name} className="flex h-7 items-center gap-2 px-4 hover:bg-surface">
          <span className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10" style={{ background: hex }} />
          <span className="flex-1 text-[11.5px] text-chrome-text">{name}</span>
          <span className="font-mono text-[10.5px] text-chrome-dim">{hex}</span>
        </div>
      ))}
      <div className="px-4 pb-2 pt-3 text-[10.5px] uppercase tracking-wide text-chrome-dim">Text</div>
      {[
        ["Display / 76", "font-display font-semibold"],
        ["Body / 15", "font-sans"],
        ["Mono / 12", "font-mono"],
      ].map(([name, cls]) => (
        <div key={name} className="flex h-7 items-center gap-2 px-4 hover:bg-surface">
          <span className={`w-5 text-center text-[13px] text-chrome-text ${cls}`}>Ag</span>
          <span className="flex-1 text-[11.5px] text-chrome-text">{name}</span>
        </div>
      ))}
    </div>
  );
}
