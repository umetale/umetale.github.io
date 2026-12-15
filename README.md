# Umet Ale — Portfolio (Figma-shell concept)

A single-page portfolio for Umet Ale, presented as a live Figma-style
file: the site's sections are frames on an infinite canvas, the tools
really work (select, draw, annotate, comment, zoom), and the Layers and
Design panels are wired to what's on the canvas. Built with Next.js 14
(App Router), TypeScript, Tailwind CSS, and Framer Motion.

## Run it

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

```bash
npm run build   # production build
npm run start   # serve the production build
```

## How it's put together

- `app/PortfolioApp.tsx` — the editor: canvas layout + true zoom
  (scale transform), pointer handling for every tool, selection model,
  keyboard shortcuts, present mode, command palette.
- `components/chrome/` — the Figma shell: `LayersPanel` (left),
  `DesignPanel` (right, with Design / Prototype / Inspect tabs),
  `FloatingToolbar` (bottom), `Ruler` (viewport-fixed, infinite),
  `CommandPalette`, `PresentView`, `Toast`, and `ui.tsx` (number/color
  fields, menus, checkbox).
- `components/canvas/` — the content sections (Hero, About, Experience,
  Work, Toolkit, Contact, Background) plus the canvas layers:
  `AnnotationLayer` (shapes/paths/text in document space),
  `SelectionOverlay` (hover/selection chrome in screen space),
  `CommentLayer` (pins + popovers). Elements carry `data-layer-id` so
  they can be selected on canvas and listed in the Layers tree.
- `lib/` — data (`layers.ts` tree, `projects.ts`, `experience.ts`,
  `toolkit.ts`, `contact.ts`, `tools.ts`) and `lib/editor/` (annotation
  types, geometry, undo-able annotation store persisted to localStorage).

## The tools

| Tool | Key | What it does |
| --- | --- | --- |
| Move | V | Click selects a frame; click again inside it to select a child (⌘-click or double-click for deep select). Drag anything — frames, headings, cards, your own shapes — and resize shapes with corner handles. Shift locks the drag to one axis, arrows nudge (⇧ = 10px). A selected link opens on the next click. |
| Hand | H / hold Space | Drag to pan. |
| Zoom | Z | Click to zoom in, Alt-click out. ⌘/Ctrl + wheel and trackpad pinch zoom around the cursor; two-finger pinch on touch. |
| Frame / Rectangle / Ellipse | F / R / O | Drag to draw (Shift for square); click for a default size. |
| Pen / Pencil | P / ⇧P | Pen: click to place points, Enter or double-click to finish. Pencil: freehand. |
| Text | T | Click to place a text box and start typing. |
| Comment | C | Click to drop a pin and write a comment; resolve/delete from the popover. |

Layer moves and frame order are the visitor's own arrangement: they ride
on the CSS `translate` property (so they never disturb the underlying
layout), share one undo history with annotations, persist per page in
localStorage, and carry into Present. "Reset layer positions" in `⌘K`
puts everything back.

Other shortcuts: `+` / `−` zoom, `⇧0` 100%, `⇧1` fit, `⇧2` selection,
`⇧3` width, `⌘Z` / `⇧⌘Z` undo/redo, `⌘D` duplicate, arrows nudge,
`⌫` delete (hides a frame), `Enter` / `⇧Enter` step into/out of a
frame, `⇧D` Dev Mode, `⌘\` hide UI, `⌘K` command palette, `⌘⏎` present,
`Esc` backs out of whatever you're doing.

## Panels

- **Pages** — CV (the full document), Work, Portfolio (Adobe Portfolio +
  Behance), Outside the Grid (postcards, notes, and Medium writing). Defined in `lib/pages.ts`; each page has
  its own frames and its own annotations.
- **Work page** — a video-editor style timeline (`WorkTimeline`, data in
  `lib/timeline.ts`): preview, playback controls, year ruler, one lane
  per track with diamond markers, and a draggable playhead that swaps
  the project shown; plus `WorkGallery` (`lib/gallery.ts`) — screenshots
  scattered like frames on a Figma canvas. Both use seeded placeholder
  photos from picsum.photos (Unsplash-sourced) until real captures are
  dropped in; date ranges in `lib/timeline.ts` are placeholders too.
- **Layers** — File/Assets tabs and search. The tree lists your
  annotations on top, then every frame on the current page with its
  children (project cards, roles, toolkit groups, contact links). Hover highlights on the
  canvas, click selects and scrolls, eye toggles visibility, double-click
  renames an annotation. Drag a frame row to restack the page; a layer
  you've moved on the canvas gets a ↺ button that puts it back. Assets
  shows the projects as components plus local color/text styles.
- **Design** — Present (▶) and Share (copy link + profiles). Position,
  Layout, Appearance, Fill and Stroke edit the selection: opacity works
  for frames, everything works for your own shapes/text. With nothing
  selected you get page settings (canvas background) and document
  stats. Prototype lists the walkthrough flow and link interactions.
  Inspect (Dev Mode) shows box metrics, typography and a copyable CSS
  block for the selected element.

## Present mode

▶ / `⌘⏎` shows the frames full-bleed with ↑/↓ stepping between them.
On phones the site opens in present mode (readable), with an "Open
canvas" button for the editor.

## Content

Copy and project list are pulled from the public portfolio
(umetale.myportfolio.com) and work history. Swap anything in `lib/` or
`components/canvas/` — it's plain data/JSX. Annotations and comments
live in the visitor's localStorage only.

## Notes

- `next/font/google` needs network access at build time to fetch font
  files.
