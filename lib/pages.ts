export interface PageDef {
  id: string;
  name: string;
  /** Top-level frames (section ids from the layer tree) that live on this page. */
  sections: string[];
}

export const PAGES: PageDef[] = [
  {
    id: "cv",
    name: "CV",
    sections: ["hero", "experience", "work", "toolkit", "contact", "background"],
  },
  { id: "work", name: "Work", sections: ["timeline", "work", "gallery", "background"] },
  { id: "portfolio", name: "Portfolio", sections: ["portfolio", "background"] },
  { id: "articles", name: "Outside the Grid", sections: ["articles", "background"] },
];

export const DEFAULT_PAGE = PAGES[0].id;

export function findPage(id: string): PageDef {
  return PAGES.find((p) => p.id === id) ?? PAGES[0];
}
