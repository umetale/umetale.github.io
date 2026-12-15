"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  Play,
  Code2,
  Component,
  MoreHorizontal,
  AlignHorizontalJustifyStart,
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  RotateCw,
  RotateCcw,
  FlipHorizontal2,
  FlipVertical2,
  Eye,
  Droplet,
  Plus,
  Copy,
  Check,
  ExternalLink,
  Link,
  Mail,
  X,
  Hash,
  Type,
  Square,
  Circle,
  Spline,
  MessageSquare,
  type LucideIcon,
} from "lucide-react";
import type { SelectionInfo } from "@/lib/editor/selection";
import type { Annotation, Point, ShapeAnnotation, TextAnnotation } from "@/lib/editor/types";
import { isShape } from "@/lib/editor/annotations";
import { ZOOM_PRESETS } from "@/lib/editor/geometry";
import { CONTACT_LINKS, EMAIL } from "@/lib/contact";
import { LAYER_TREE } from "@/lib/layers";
import { Checkbox, ColorField, IconButton, MenuList, NumberField, SectionHeader, SubLabel, useDismiss } from "./ui";

export type PanelTab = "design" | "prototype" | "inspect";

export interface DesignPanelProps {
  tab: PanelTab;
  onTab: (t: PanelTab) => void;
  devMode: boolean;
  onToggleDevMode: () => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomTo: (z: number) => void;
  onZoomFit: () => void;
  onZoomWidth: () => void;
  onZoomSelection: () => void;
  selection: SelectionInfo | null;
  sectionOpacity: number;
  onSectionOpacity: (v: number) => void;
  onUpdateAnnotation: (id: string, patch: Partial<Annotation>) => void;
  onDeleteAnnotation: (id: string) => void;
  onDuplicateAnnotation: (id: string) => void;
  /** How far the selected content layer has been dragged from its laid-out spot. */
  layerOffset: Point | null;
  onMoveLayerBy: (id: string, dx: number, dy: number) => void;
  onResetLayerPosition: (id: string) => void;
  canvasBg: string;
  onCanvasBg: (hex: string) => void;
  onPresent: () => void;
  shareUrl: string;
  onCopyLink: () => void;
  annotationsCount: number;
  commentsCount: number;
  pageName: string;
  /** Top-level frames on the current page. */
  sections: string[];
  onClose?: () => void;
}

const ANN_ICON: Record<Annotation["kind"], LucideIcon> = {
  frame: Hash,
  rect: Square,
  ellipse: Circle,
  path: Spline,
  text: Type,
  comment: MessageSquare,
};

const ALIGN = [
  AlignHorizontalJustifyStart,
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
];

export default function DesignPanel(props: DesignPanelProps) {
  const { tab, onTab, devMode, selection, onClose } = props;
  const [shareOpen, setShareOpen] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const shareRef = useDismiss(shareOpen, () => setShareOpen(false));
  const zoomRef = useDismiss(zoomOpen, () => setZoomOpen(false));
  const moreRef = useDismiss(moreOpen, () => setMoreOpen(false));
  const avatarRef = useDismiss(avatarOpen, () => setAvatarOpen(false));
  const [copied, setCopied] = useState(false);

  const copyLink = () => {
    props.onCopyLink();
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const zoomItems = [
    { label: "Zoom in", hint: "+", onClick: () => { setZoomOpen(false); props.onZoomIn(); } },
    { label: "Zoom out", hint: "−", onClick: () => { setZoomOpen(false); props.onZoomOut(); } },
    { divider: true, label: "" },
    { label: "Zoom to fit", hint: "⇧1", onClick: () => { setZoomOpen(false); props.onZoomFit(); } },
    { label: "Zoom to width", hint: "⇧3", onClick: () => { setZoomOpen(false); props.onZoomWidth(); } },
    { label: "Zoom to selection", hint: "⇧2", onClick: () => { setZoomOpen(false); props.onZoomSelection(); } },
    { divider: true, label: "" },
    ...ZOOM_PRESETS.map((z) => ({
      label: `${Math.round(z * 100)}%`,
      hint: z === 1 ? "⇧0" : undefined,
      onClick: () => {
        setZoomOpen(false);
        props.onZoomTo(z);
      },
    })),
  ];

  const moreItems = selection
    ? [
        { label: "Zoom to selection", hint: "⇧2", onClick: () => { setMoreOpen(false); props.onZoomSelection(); } },
        {
          label: "Copy name",
          onClick: () => {
            setMoreOpen(false);
            navigator.clipboard?.writeText(selection.name).catch(() => {});
          },
        },
        ...(selection.kind === "annotation"
          ? [
              { divider: true, label: "" },
              { label: "Duplicate", hint: "⌘D", onClick: () => { setMoreOpen(false); props.onDuplicateAnnotation(selection.id); } },
              { label: "Delete", hint: "⌫", danger: true, onClick: () => { setMoreOpen(false); props.onDeleteAnnotation(selection.id); } },
            ]
          : props.layerOffset
            ? [
                { divider: true, label: "" },
                { label: "Reset position", onClick: () => { setMoreOpen(false); props.onResetLayerPosition(selection.id); } },
              ]
            : []),
      ]
    : [];

  return (
    <div className="flex h-full w-[264px] shrink-0 flex-col border-l border-border bg-panel font-sans text-[12px]">
      <div className="flex h-11 shrink-0 items-center justify-end gap-1 px-3">
        {onClose && (
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="mr-auto flex h-7 w-7 items-center justify-center rounded-md text-chrome-muted hover:bg-surface hover:text-chrome-text"
          >
            <X size={14} />
          </button>
        )}
        <div ref={avatarRef} className="relative">
          <button
            type="button"
            aria-label="Account"
            onClick={() => setAvatarOpen((v) => !v)}
            className="flex h-7 items-center gap-1 rounded-md pl-0.5 pr-1 hover:bg-surface"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-accent to-violet-500 text-[10px] font-semibold text-white">
              UA
            </span>
            <ChevronDown size={11} className="text-chrome-dim" />
          </button>
          {avatarOpen && (
            <div className="absolute right-0 top-full z-50 mt-1">
              <MenuList
                items={[
                  { label: "Umet Ale", hint: "Kathmandu" },
                  { divider: true, label: "" },
                  { label: "Email", href: `mailto:${EMAIL}`, onClick: () => setAvatarOpen(false) },
                  ...CONTACT_LINKS.filter((l) => l.id !== "email").map((l) => ({
                    label: l.label,
                    href: l.href,
                    onClick: () => setAvatarOpen(false),
                  })),
                ]}
              />
            </div>
          )}
        </div>
        <button
          type="button"
          aria-label="Present"
          title="Present (⌘⏎)"
          onClick={props.onPresent}
          className="flex h-7 items-center gap-0.5 rounded-md px-1.5 text-chrome-text hover:bg-surface"
        >
          <Play size={13} strokeWidth={2} />
          <ChevronDown size={11} className="text-chrome-dim" />
        </button>
        <div ref={shareRef} className="relative">
          <button
            type="button"
            onClick={() => setShareOpen((v) => !v)}
            className="h-7 rounded-md bg-accent px-3 text-[12px] font-medium text-white hover:bg-accent-strong"
          >
            Share
          </button>
          {shareOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-[300px] rounded-xl border border-border bg-panel p-3 shadow-pop animate-pop-in">
              <div className="mb-2 text-[13px] font-semibold text-chrome-text">Share this file</div>
              <div className="flex items-center gap-1.5 rounded-md border border-border bg-shell px-2 py-1.5">
                <Link size={12} className="shrink-0 text-chrome-dim" />
                <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-chrome-muted">{props.shareUrl}</span>
                <button
                  type="button"
                  onClick={copyLink}
                  className="flex h-6 shrink-0 items-center gap-1 rounded bg-accent px-2 text-[11px] font-medium text-white hover:bg-accent-strong"
                >
                  {copied ? <Check size={11} /> : <Copy size={11} />}
                  {copied ? "Copied" : "Copy link"}
                </button>
              </div>
              <div className="mt-1.5 text-[11px] text-chrome-dim">Anyone with the link can view.</div>
              <div className="my-3 h-px bg-border" />
              <div className="mb-1.5 text-[11px] font-semibold text-chrome-text">Find me elsewhere</div>
              <div className="grid grid-cols-2 gap-1.5">
                {CONTACT_LINKS.map((l) => (
                  <a
                    key={l.id}
                    href={l.href}
                    target={l.id === "email" ? undefined : "_blank"}
                    rel="noreferrer"
                    className="flex items-center gap-1.5 rounded-md border border-border px-2 py-1.5 text-[11.5px] text-chrome-text hover:border-accent/50 hover:bg-accent-bg/50"
                  >
                    {l.id === "email" ? <Mail size={12} /> : <ExternalLink size={12} />}
                    {l.label}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex h-10 shrink-0 items-center border-y border-border pl-2 pr-2">
        <Tab active={tab === "design"} onClick={() => onTab("design")}>
          Design
        </Tab>
        <Tab active={tab === "prototype"} onClick={() => onTab("prototype")}>
          Prototype
        </Tab>
        {devMode && (
          <Tab active={tab === "inspect"} onClick={() => onTab("inspect")} tone="dev">
            Inspect
          </Tab>
        )}
        <div ref={zoomRef} className="relative ml-auto">
          <button
            type="button"
            aria-label="Zoom options"
            onClick={() => setZoomOpen((v) => !v)}
            className={`flex h-7 items-center gap-0.5 rounded-md px-1.5 font-mono text-[11.5px] text-chrome-text hover:bg-surface ${zoomOpen ? "bg-surface" : ""}`}
          >
            {Math.round(props.zoom * 100)}%
            <ChevronDown size={11} className="text-chrome-dim" />
          </button>
          {zoomOpen && (
            <div className="absolute right-0 top-full z-50 mt-1">
              <MenuList items={zoomItems} />
            </div>
          )}
        </div>
      </div>

      {selection && (
        <div className="flex h-10 shrink-0 items-center gap-1 border-b border-border px-3">
          {selection.kind === "annotation" && selection.annotation ? (
            (() => {
              const I = ANN_ICON[selection.annotation!.kind];
              return <I size={12} className="shrink-0 text-chrome-muted" />;
            })()
          ) : (
            <Hash size={12} className="shrink-0 text-chrome-muted" />
          )}
          <span className="min-w-0 truncate text-[12.5px] font-semibold text-chrome-text">{selection.typeLabel}</span>
          <ChevronDown size={11} className="shrink-0 text-chrome-dim" />
          <div className="ml-auto flex items-center gap-0.5">
            <IconButton icon={Code2} label={devMode ? "Exit Dev Mode" : "Dev Mode"} active={devMode} onClick={props.onToggleDevMode} />
            <IconButton icon={Component} label="Create component" inert />
            <div ref={moreRef} className="relative">
              <IconButton icon={MoreHorizontal} label="More" active={moreOpen} onClick={() => setMoreOpen((v) => !v)} />
              {moreOpen && (
                <div className="absolute right-0 top-full z-50 mt-1">
                  <MenuList items={moreItems} />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="chrome-scroll flex-1 overflow-y-auto">
        {tab === "design" && (selection ? <DesignBody {...props} selection={selection} /> : <PageBody {...props} />)}
        {tab === "prototype" && <PrototypeBody {...props} />}
        {tab === "inspect" && <InspectBody {...props} />}
      </div>
    </div>
  );
}

function Tab({
  active,
  onClick,
  children,
  tone = "default",
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  tone?: "default" | "dev";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-7 rounded-md px-2.5 text-[12px] font-medium transition-colors ${
        active
          ? tone === "dev"
            ? "bg-emerald-50 text-emerald-700"
            : "bg-surface text-chrome-text"
          : "text-chrome-muted hover:text-chrome-text"
      }`}
    >
      {children}
    </button>
  );
}

function Section({ title, right, children }: { title: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="border-b border-border px-3 py-2">
      <SectionHeader title={title} right={right} />
      <div className="pb-1.5">{children}</div>
    </div>
  );
}

function DesignBody(props: DesignPanelProps & { selection: SelectionInfo }) {
  const { selection, onUpdateAnnotation, layerOffset, onMoveLayerBy, onResetLayerPosition } = props;
  const ann = selection.annotation;
  const shape = isShape(ann) ? (ann as ShapeAnnotation) : null;
  const text = ann?.kind === "text" ? (ann as TextAnnotation) : null;
  const movableLayer = selection.kind !== "annotation" && !selection.locked && selection.rect.w > 0;
  const editablePos = (!!ann && ann.kind !== "path") || movableLayer;
  const r = selection.rect;

  const setPos = (axis: "x" | "y", v: number) => {
    if (ann) {
      if (ann.kind === "path") return;
      onUpdateAnnotation(ann.id, { [axis]: v } as Partial<Annotation>);
      return;
    }
    // Content layers keep their laid-out position; we only move them by a delta.
    if (!movableLayer) return;
    const delta = v - (axis === "x" ? r.x : r.y);
    onMoveLayerBy(selection.id, axis === "x" ? delta : 0, axis === "y" ? delta : 0);
  };

  return (
    <>
      <Section title="Position">
        <SubLabel>Alignment</SubLabel>
        <div className="mb-2.5 grid grid-cols-6 gap-0.5 rounded-md bg-surface p-0.5">
          {ALIGN.map((I, i) => (
            <span key={i} className="flex h-6 items-center justify-center rounded text-chrome-dim/80">
              <I size={13} strokeWidth={1.75} />
            </span>
          ))}
        </div>
        <SubLabel>Position</SubLabel>
        <div className="grid grid-cols-2 gap-2">
          <NumberField label="X" value={r.x} onCommit={editablePos ? (v) => setPos("x", v) : undefined} readOnly={!editablePos} />
          <NumberField label="Y" value={r.y} onCommit={editablePos ? (v) => setPos("y", v) : undefined} readOnly={!editablePos} />
        </div>
        {layerOffset && (
          <button
            type="button"
            onClick={() => onResetLayerPosition(selection.id)}
            className="mt-2 flex w-full items-center justify-between rounded-md bg-accent-bg px-2 py-1.5 text-[11px] text-accent hover:bg-accent/20"
          >
            <span className="font-mono">
              Moved {layerOffset.x}, {layerOffset.y}
            </span>
            <span className="flex items-center gap-1">
              <RotateCcw size={11} /> Reset
            </span>
          </button>
        )}
        <SubLabel>
          <span className="mt-2.5 inline-block">Transform</span>
        </SubLabel>
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <NumberField label="∠" value={0} suffix="°" readOnly />
          <div className="flex items-center gap-0.5 rounded-md bg-surface px-0.5">
            <IconButton icon={RotateCw} label="Rotate 90°" inert />
            <IconButton icon={FlipHorizontal2} label="Flip horizontal" inert />
            <IconButton icon={FlipVertical2} label="Flip vertical" inert />
          </div>
        </div>
      </Section>

      {ann?.kind !== "comment" && (
      <Section title="Layout">
        <SubLabel>Dimensions</SubLabel>
        <div className="grid grid-cols-2 gap-2">
          <NumberField
            label="W"
            value={r.w}
            min={1}
            onCommit={shape ? (v) => onUpdateAnnotation(shape.id, { w: v }) : undefined}
            readOnly={!shape}
          />
          <NumberField
            label="H"
            value={r.h}
            min={1}
            onCommit={shape ? (v) => onUpdateAnnotation(shape.id, { h: v }) : undefined}
            readOnly={!shape}
          />
        </div>
        {(selection.kind !== "annotation" || shape?.kind === "frame") && (
          <div className="mt-2.5">
            <Checkbox checked label="Clip content" inert />
          </div>
        )}
      </Section>
      )}

      <Section
        title="Appearance"
        right={
          <>
            <IconButton icon={Eye} label="Visible" inert />
            <IconButton icon={Droplet} label="Blend mode" inert />
          </>
        }
      >
        <div className="grid grid-cols-2 gap-2">
          <div>
            <SubLabel>Opacity</SubLabel>
            <NumberField
              label=""
              value={ann ? ann.opacity : props.sectionOpacity}
              suffix="%"
              min={ann ? 5 : 20}
              max={100}
              onCommit={(v) => (ann ? onUpdateAnnotation(ann.id, { opacity: v }) : props.onSectionOpacity(v))}
            />
          </div>
          {ann?.kind !== "comment" && ann?.kind !== "path" && (
            <div>
              <SubLabel>Corner radius</SubLabel>
              <NumberField
                label="⌜"
                value={shape && shape.kind !== "ellipse" ? shape.radius : 0}
                min={0}
                max={500}
                onCommit={shape && shape.kind !== "ellipse" ? (v) => onUpdateAnnotation(shape.id, { radius: v }) : undefined}
                readOnly={!shape || shape.kind === "ellipse"}
              />
            </div>
          )}
        </div>
        {selection.kind !== "annotation" && (
          <p className="mt-2 text-[10.5px] leading-snug text-chrome-dim">
            Opacity applies to the whole {selection.kind === "section" ? "frame" : "parent frame"} — it&apos;s live on the canvas.
          </p>
        )}
      </Section>

      {text && (
        <Section title="Text">
          <div className="grid grid-cols-2 gap-2">
            <NumberField label="Aa" value={text.fontSize} min={8} max={200} onCommit={(v) => onUpdateAnnotation(text.id, { fontSize: v })} />
            <select
              value={text.weight}
              onChange={(e) => onUpdateAnnotation(text.id, { weight: Number(e.target.value) as 400 | 500 | 600 })}
              className="h-7 rounded-md bg-surface px-2 text-[11px] text-chrome-text outline-none"
            >
              <option value={400}>Regular</option>
              <option value={500}>Medium</option>
              <option value={600}>Semibold</option>
            </select>
          </div>
        </Section>
      )}

      {ann?.kind === "comment" && (
        <Section title="Comment">
          <p className="rounded-md bg-shell px-2.5 py-2 text-[11.5px] leading-relaxed text-chrome-text">{ann.text || "—"}</p>
          <div className="mt-2">
            <Checkbox checked={ann.resolved} label="Resolved" onChange={(v) => onUpdateAnnotation(ann.id, { resolved: v })} />
          </div>
        </Section>
      )}

      {ann?.kind !== "comment" && ann?.kind !== "path" && (
        <Section
          title="Fill"
          right={
            shape && shape.fill === null ? (
              <IconButton icon={Plus} label="Add fill" onClick={() => onUpdateAnnotation(shape.id, { fill: "#D9D9D9" })} />
            ) : (
              <IconButton icon={Plus} label="Add fill" inert />
            )
          }
        >
          {shape ? (
            shape.fill !== null ? (
              <ColorField
                value={shape.fill}
                onChange={(hex) => onUpdateAnnotation(shape.id, { fill: hex })}
                onRemove={() => onUpdateAnnotation(shape.id, { fill: null })}
              />
            ) : (
              <div className="text-[11px] text-chrome-dim">No fill</div>
            )
          ) : text ? (
            <ColorField value={text.color} onChange={(hex) => onUpdateAnnotation(text.id, { color: hex })} />
          ) : (
            <ColorField value="#FFFFFF" opacity={100} readOnly />
          )}
        </Section>
      )}

      {(shape || ann?.kind === "path") && (
        <Section
          title="Stroke"
          right={
            shape && shape.stroke === null ? (
              <IconButton icon={Plus} label="Add stroke" onClick={() => onUpdateAnnotation(shape.id, { stroke: "#1E1E1E", strokeWidth: 1 })} />
            ) : (
              <IconButton icon={Plus} label="Add stroke" inert />
            )
          }
        >
          {ann?.kind === "path" ? (
            <div className="grid grid-cols-[1fr_84px] gap-2">
              <ColorField value={ann.stroke} onChange={(hex) => onUpdateAnnotation(ann.id, { stroke: hex })} />
              <NumberField label="W" value={ann.strokeWidth} min={1} max={40} onCommit={(v) => onUpdateAnnotation(ann.id, { strokeWidth: v })} />
            </div>
          ) : shape && shape.stroke !== null ? (
            <div className="grid grid-cols-[1fr_84px] gap-2">
              <ColorField
                value={shape.stroke}
                onChange={(hex) => onUpdateAnnotation(shape.id, { stroke: hex })}
                onRemove={() => onUpdateAnnotation(shape.id, { stroke: null })}
              />
              <NumberField label="W" value={shape.strokeWidth} min={1} max={40} onCommit={(v) => onUpdateAnnotation(shape.id, { strokeWidth: v })} />
            </div>
          ) : (
            <div className="text-[11px] text-chrome-dim">No stroke</div>
          )}
        </Section>
      )}

      {selection.kind !== "annotation" && (
        <Section title="Stroke" right={<IconButton icon={Plus} label="Add stroke" inert />}>
          <div className="text-[11px] text-chrome-dim">No stroke</div>
        </Section>
      )}

      {selection.href && (
        <Section title="Link">
          <a
            href={selection.href}
            target={selection.href.startsWith("mailto:") ? undefined : "_blank"}
            rel="noreferrer"
            className="flex items-center gap-1.5 rounded-md bg-surface px-2 py-1.5 text-[11px] text-accent hover:bg-accent-bg"
          >
            <ExternalLink size={11} />
            <span className="truncate">{selection.href.replace(/^mailto:/, "")}</span>
          </a>
          <p className="mt-1.5 text-[10.5px] text-chrome-dim">Click the selected layer again on the canvas to open it.</p>
        </Section>
      )}
    </>
  );
}

function PageBody(props: DesignPanelProps) {
  const frames = useMemo(
    () => props.sections.map((id) => LAYER_TREE.find((l) => l.id === id)).filter((l): l is (typeof LAYER_TREE)[number] => !!l),
    [props.sections]
  );
  const layerCount = useMemo(() => frames.reduce((n, l) => n + 1 + (l.children?.length ?? 0), 0), [frames]);
  return (
    <>
      <Section title="Page">
        <div className="mb-2.5 flex h-7 items-center rounded-md bg-surface px-2 text-[11.5px] font-medium text-chrome-text">
          {props.pageName}
        </div>
        <SubLabel>Canvas background</SubLabel>
        <ColorField value={props.canvasBg} onChange={props.onCanvasBg} opacity={100} readOnly={false} />
      </Section>
      <Section title="Local styles" right={<IconButton icon={Plus} label="Add style" inert />}>
        <div className="space-y-1">
          {[
            ["Paper", "#FFFFFF"],
            ["Ink", "#1E1E1E"],
            ["Ink / soft", "#5A5A5E"],
            ["Accent", "#ff6b45"],
          ].map(([name, hex]) => (
            <div key={name} className="flex h-6 items-center gap-2 rounded px-1 hover:bg-surface">
              <span className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10" style={{ background: hex }} />
              <span className="flex-1 text-[11.5px] text-chrome-text">{name}</span>
              <span className="font-mono text-[10.5px] text-chrome-dim">{hex}</span>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Document">
        <dl className="grid grid-cols-[1fr_auto] gap-y-1 text-[11.5px]">
          <dt className="text-chrome-muted">Frames</dt>
          <dd className="font-mono text-chrome-text">{frames.length}</dd>
          <dt className="text-chrome-muted">Layers</dt>
          <dd className="font-mono text-chrome-text">{layerCount}</dd>
          <dt className="text-chrome-muted">Your annotations</dt>
          <dd className="font-mono text-chrome-text">{props.annotationsCount}</dd>
          <dt className="text-chrome-muted">Comments</dt>
          <dd className="font-mono text-chrome-text">{props.commentsCount}</dd>
        </dl>
        <p className="mt-2.5 text-[10.5px] leading-snug text-chrome-dim">
          Select a frame on the canvas or in the Layers list to edit its properties. Draw with the tools below — your marks stay on this device.
        </p>
      </Section>
    </>
  );
}

function PrototypeBody(props: DesignPanelProps) {
  const { selection } = props;
  return (
    <>
      <Section title="Flows" right={<IconButton icon={Plus} label="Add flow" inert />}>
        <button
          type="button"
          onClick={props.onPresent}
          className="flex w-full items-center gap-2 rounded-md border border-border px-2 py-2 text-left hover:border-accent/60 hover:bg-accent-bg/40"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent text-white">
            <Play size={11} strokeWidth={2.5} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] font-medium text-chrome-text">Flow 1 · Portfolio walkthrough</span>
            <span className="block text-[10.5px] text-chrome-dim">Starts at hero-cover · ↑↓ to step between frames</span>
          </span>
        </button>
      </Section>
      <Section title="Interactions" right={<IconButton icon={Plus} label="Add interaction" inert />}>
        {selection?.href ? (
          <div className="rounded-md bg-surface px-2 py-1.5 text-[11.5px]">
            <div className="text-chrome-text">On click → Open link</div>
            <div className="truncate font-mono text-[10.5px] text-chrome-muted">{selection.href}</div>
          </div>
        ) : (
          <div className="text-[11px] text-chrome-dim">
            {selection ? "No interactions on this layer." : "Select a layer to see its interactions."}
          </div>
        )}
      </Section>
      <Section title="Prototype settings">
        <dl className="grid grid-cols-[1fr_auto] gap-y-1 text-[11.5px]">
          <dt className="text-chrome-muted">Device</dt>
          <dd className="text-chrome-text">Presentation</dd>
          <dt className="text-chrome-muted">Background</dt>
          <dd className="font-mono text-chrome-text">#FFFFFF</dd>
        </dl>
      </Section>
    </>
  );
}

function InspectBody(props: DesignPanelProps) {
  const { selection } = props;
  const [copied, setCopied] = useState(false);

  const css = useMemo(() => {
    if (!selection) return "";
    const r = selection.rect;
    const lines: string[] = [];
    lines.push(`/* ${selection.name} */`);
    lines.push(`width: ${Math.round(r.w)}px;`);
    lines.push(`height: ${Math.round(r.h)}px;`);
    const el = selection.element;
    if (el) {
      const cs = getComputedStyle(el);
      const fam = prettyFont(cs.fontFamily);
      lines.push(`font-family: ${fam};`);
      lines.push(`font-size: ${cs.fontSize};`);
      lines.push(`font-weight: ${cs.fontWeight};`);
      lines.push(`line-height: ${cs.lineHeight};`);
      lines.push(`color: ${cs.color};`);
      if (cs.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)") lines.push(`background: ${cs.backgroundColor};`);
      if (cs.padding !== "0px") lines.push(`padding: ${cs.padding};`);
      if (cs.borderRadius !== "0px") lines.push(`border-radius: ${cs.borderRadius};`);
    } else if (selection.annotation) {
      const a = selection.annotation;
      if (isShape(a)) {
        if (a.fill) lines.push(`background: ${a.fill};`);
        if (a.stroke) lines.push(`border: ${a.strokeWidth}px solid ${a.stroke};`);
        if (a.kind === "ellipse") lines.push(`border-radius: 50%;`);
        else if (a.radius) lines.push(`border-radius: ${a.radius}px;`);
      } else if (a.kind === "text") {
        lines.push(`font-size: ${a.fontSize}px;`);
        lines.push(`font-weight: ${a.weight};`);
        lines.push(`color: ${a.color};`);
      }
      lines.push(`opacity: ${a.opacity / 100};`);
    }
    return lines.join("\n");
  }, [selection]);

  if (!selection) {
    return (
      <div className="px-4 py-8 text-center text-[11.5px] leading-relaxed text-chrome-dim">
        Select a layer to inspect its box, typography and colors.
      </div>
    );
  }

  const r = selection.rect;
  const cs = selection.element ? getComputedStyle(selection.element) : null;
  const fam = cs ? prettyFont(cs.fontFamily) : null;

  return (
    <>
      <Section title="Box">
        <dl className="grid grid-cols-4 gap-2 text-center">
          {[
            ["X", r.x],
            ["Y", r.y],
            ["W", r.w],
            ["H", r.h],
          ].map(([k, v]) => (
            <div key={k as string} className="rounded-md bg-surface py-1.5">
              <dt className="text-[10px] text-chrome-dim">{k}</dt>
              <dd className="font-mono text-[11.5px] text-chrome-text">{Math.round(v as number)}</dd>
            </div>
          ))}
        </dl>
      </Section>
      {cs && (
        <Section title="Typography">
          <dl className="grid grid-cols-[1fr_auto] gap-y-1 text-[11.5px]">
            <dt className="text-chrome-muted">Font</dt>
            <dd className="text-chrome-text">{fam}</dd>
            <dt className="text-chrome-muted">Size / line</dt>
            <dd className="font-mono text-chrome-text">
              {cs.fontSize} / {cs.lineHeight}
            </dd>
            <dt className="text-chrome-muted">Weight</dt>
            <dd className="font-mono text-chrome-text">{cs.fontWeight}</dd>
            <dt className="text-chrome-muted">Color</dt>
            <dd className="flex items-center gap-1.5 font-mono text-chrome-text">
              <span className="h-3 w-3 rounded-sm ring-1 ring-black/10" style={{ background: cs.color }} />
              {rgbToHex(cs.color)}
            </dd>
          </dl>
        </Section>
      )}
      <Section
        title="CSS"
        right={
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(css).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 1400);
              }).catch(() => {});
            }}
            className="flex h-6 items-center gap-1 rounded-md px-2 text-[11px] text-chrome-muted hover:bg-surface hover:text-chrome-text"
          >
            {copied ? <Check size={11} /> : <Copy size={11} />}
            {copied ? "Copied" : "Copy"}
          </button>
        }
      >
        <pre className="chrome-scroll max-h-[260px] overflow-auto rounded-md bg-[#1E1E1E] p-3 font-mono text-[10.5px] leading-relaxed text-[#D4D4D4]">
          {css}
        </pre>
      </Section>
    </>
  );
}

// next/font renames families to things like "__Inter_f367f3" — show the real name.
function prettyFont(family: string) {
  const first = family.split(",")[0].replace(/["']/g, "").trim();
  const m = first.match(/^__(.+?)_[0-9a-f]+$/i);
  return (m ? m[1] : first).replace(/_/g, " ");
}

function rgbToHex(rgb: string) {
  const m = rgb.match(/\d+(\.\d+)?/g);
  if (!m || m.length < 3) return rgb;
  return (
    "#" +
    m
      .slice(0, 3)
      .map((n) => Math.round(parseFloat(n)).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}
