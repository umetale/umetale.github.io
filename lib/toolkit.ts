export interface ToolkitGroup {
  id: string;
  label: string;
  items: string[];
}

export const TOOLKIT_GROUPS: ToolkitGroup[] = [
  {
    id: "product-design",
    label: "Product design",
    items: [
      "Product Design",
      "Interaction Design",
      "Visual Design",
      "Design Systems",
      "Component Libraries",
      "UX Research",
      "Prototyping",
    ],
  },
  {
    id: "ai-tools",
    label: "AI tools",
    items: ["ChatGPT", "Claude", "Gemini", "Perplexity", "Midjourney"],
  },
  {
    id: "ai-development",
    label: "AI development & prototyping",
    items: ["Cursor", "Lovable", "v0", "Replit", "Bolt", "Framer"],
  },
  {
    id: "design-tools",
    label: "Design tools",
    items: ["Figma", "Adobe XD", "Lunacy", "Sketch", "Adobe Photoshop", "Adobe Illustrator"],
  },
  {
    id: "development",
    label: "Development",
    items: ["HTML", "CSS", "Tailwind CSS", "JavaScript"],
  },
  {
    id: "data-programming",
    label: "Data & programming",
    items: ["Python", "SQL", "Excel", "Power BI", "Google Data Studio"],
  },
];
