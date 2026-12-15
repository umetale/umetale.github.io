import { PROJECTS } from "./projects";
import { ROLES } from "./experience";
import { TOOLKIT_GROUPS } from "./toolkit";
import { CONTACT_LINKS } from "./contact";
import { TIMELINE_ITEMS } from "./timeline";
import { SHOTS } from "./gallery";

export type LayerKind = "frame" | "text" | "image" | "group" | "component" | "link" | "chip";

export interface LayerNode {
  id: string;
  name: string;
  kind: LayerKind;
  locked?: boolean;
  children?: LayerNode[];
}

// Top-level frames match the canvas sections in stacking order (top of the
// list = top of the document). Children are the elements inside each section
// that carry a matching `data-layer-id`, so they can be selected on canvas.
export const LAYER_TREE: LayerNode[] = [
  {
    id: "hero",
    name: "hero-cover",
    kind: "frame",
    children: [
      { id: "hero.kicker", name: "kicker", kind: "text" },
      { id: "hero.title", name: "Umet Ale", kind: "text" },
      { id: "hero.tagline", name: "Research. Ideate. Design. Iterate.", kind: "text" },
      { id: "hero.bio", name: "intro", kind: "text" },
      { id: "hero.cta", name: "CTA", kind: "group" },
    ],
  },
  {
    id: "about",
    name: "about",
    kind: "frame",
    children: [
      { id: "about.lead", name: "lead paragraph", kind: "text" },
      { id: "about.bio", name: "bio", kind: "text" },
      { id: "about.location", name: "location", kind: "text" },
    ],
  },
  {
    id: "experience",
    name: "experience",
    kind: "frame",
    children: [
      ...ROLES.map((r) => ({ id: `experience.${r.id}`, name: r.org, kind: "group" as const })),
      { id: "experience.education", name: "education", kind: "group" },
    ],
  },
  {
    id: "work",
    name: "selected-work",
    kind: "frame",
    children: PROJECTS.map((p) => ({ id: `work.${p.id}`, name: p.title, kind: "component" as const })),
  },
  {
    id: "toolkit",
    name: "toolkit",
    kind: "frame",
    children: TOOLKIT_GROUPS.map((g) => ({ id: `toolkit.${g.id}`, name: g.label, kind: "chip" as const })),
  },
  {
    id: "contact",
    name: "contact",
    kind: "frame",
    children: [
      { id: "contact.heading", name: "Building something? Let's talk.", kind: "text" },
      ...CONTACT_LINKS.map((l) => ({ id: `contact.${l.id}`, name: l.label, kind: "link" as const })),
    ],
  },
  {
    id: "timeline",
    name: "work-timeline",
    kind: "frame",
    children: TIMELINE_ITEMS.map((it) => ({ id: `timeline.${it.id}`, name: it.title, kind: "group" as const })),
  },
  {
    id: "gallery",
    name: "canvas-shots",
    kind: "frame",
    children: SHOTS.map((s) => ({ id: `gallery.${s.id}`, name: s.name, kind: "image" as const })),
  },
  {
    id: "portfolio",
    name: "portfolio",
    kind: "frame",
    children: [
      { id: "portfolio.adobe", name: "Adobe Portfolio", kind: "link" },
      { id: "portfolio.behance", name: "Behance", kind: "link" },
    ],
  },
  {
    id: "articles",
    name: "outside-the-grid",
    kind: "frame",
    children: [
      { id: "articles.self-portrait", name: "Self-portrait", kind: "image" },
      { id: "articles.chess", name: "Blitz", kind: "image" },
      { id: "articles.game-note", name: "Game note", kind: "text" },
      { id: "articles.football", name: "Football", kind: "image" },
      { id: "articles.hills", name: "The hills", kind: "image" },
      { id: "articles.group-photo", name: "One for the archive", kind: "image" },
      { id: "articles.only-picture", name: "The only picture of me", kind: "text" },
      { id: "articles.artwork", name: "Artwork", kind: "image" },
      { id: "articles.color-study", name: "Color study", kind: "image" },
      { id: "articles.medium", name: "Medium", kind: "link" },
      { id: "articles.photo-note", name: "Photo note", kind: "text" },
    ],
  },
  { id: "background", name: "Background", kind: "frame", locked: true },
];

export const SECTION_IDS = LAYER_TREE.map((l) => l.id);

const INDEX = new Map<string, LayerNode>();
(function index(nodes: LayerNode[]) {
  for (const n of nodes) {
    INDEX.set(n.id, n);
    if (n.children) index(n.children);
  }
})(LAYER_TREE);

export function findLayer(id: string): LayerNode | undefined {
  return INDEX.get(id);
}

/** The top-level section that contains a layer id ("work.nepconn" → "work"). */
export function sectionOf(id: string): string {
  return id.split(".")[0];
}
