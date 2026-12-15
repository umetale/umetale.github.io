import {
  BarChart3,
  Bot,
  Braces,
  Code2,
  Component,
  Database,
  FileSpreadsheet,
  Heart,
  Image,
  Layers,
  LayoutGrid,
  MousePointer2,
  Palette,
  PenTool,
  Search,
  Sparkles,
  Terminal,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { TOOLKIT_GROUPS } from "@/lib/toolkit";

const GROUP_ICONS: Record<string, LucideIcon> = {
  "product-design": Layers,
  "ai-tools": Sparkles,
  "ai-development": Bot,
  "design-tools": Palette,
  development: Code2,
  "data-programming": BarChart3,
};

const SKILL_ICONS: Record<string, LucideIcon> = {
  "Product Design": Layers,
  "Interaction Design": MousePointer2,
  "Visual Design": Palette,
  "Design Systems": Component,
  "Component Libraries": LayoutGrid,
  "UX Research": Search,
  Prototyping: Workflow,
  ChatGPT: Sparkles,
  Claude: Bot,
  Gemini: Sparkles,
  Perplexity: Search,
  Midjourney: Image,
  Cursor: MousePointer2,
  Lovable: Heart,
  "v0": Code2,
  Replit: Terminal,
  Bolt: Zap,
  Framer: LayoutGrid,
  Figma: Component,
  "Adobe XD": PenTool,
  Lunacy: Image,
  Sketch: PenTool,
  "Adobe Photoshop": Image,
  "Adobe Illustrator": PenTool,
  HTML: Code2,
  CSS: Palette,
  "Tailwind CSS": Layers,
  JavaScript: Braces,
  Python: Code2,
  SQL: Database,
  Excel: FileSpreadsheet,
  "Power BI": BarChart3,
  "Google Data Studio": BarChart3,
};

export default function Toolkit() {
  return (
    <div className="border-t border-ink/10 px-8 py-16 sm:px-14 md:px-20">
      <div className="grid gap-8 md:grid-cols-[160px_1fr] md:gap-14">
        <span className="font-mono text-[12px] text-inkSoft">04 — Skills</span>

        <div className="min-w-0">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-[20px] font-medium tracking-[-0.02em] text-ink">
              Technical skills
            </h2>
            <span className="text-[13px] text-inkSoft">What I make things with</span>
          </div>

          <div className="border-t border-ink/10">
            {TOOLKIT_GROUPS.map((group) => {
              const GroupIcon = GROUP_ICONS[group.id];
              return (
                <div
                  key={group.id}
                  data-layer-id={`toolkit.${group.id}`}
                  className="grid gap-3 border-b border-ink/10 py-4 md:grid-cols-[160px_minmax(0,1fr)] md:gap-5"
                >
                  <div className="flex items-center gap-2.5 self-start pt-1">
                    <GroupIcon
                      aria-hidden="true"
                      size={15}
                      strokeWidth={1.8}
                      className="shrink-0 text-inkSoft"
                    />
                    <span className="text-[13px] text-inkSoft">{group.label}</span>
                    <span className="font-mono text-[11px] text-inkSoft/60">
                      {group.items.length}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {group.items.map((skill) => {
                      const SkillIcon = SKILL_ICONS[skill] ?? GroupIcon;
                      return (
                        <span
                          key={skill}
                          className="group/chip inline-flex items-center gap-1.5 rounded-lg bg-ink/[0.045] px-3 py-2 text-[13px] text-inkSoft transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-accent-bg hover:text-ink hover:shadow-[0_3px_10px_rgba(30,30,30,0.07)] motion-reduce:transform-none motion-reduce:transition-none"
                        >
                          <SkillIcon
                            aria-hidden="true"
                            size={14}
                            strokeWidth={1.8}
                            className="shrink-0 text-inkSoft transition-colors duration-200 group-hover/chip:text-accent motion-reduce:transition-none"
                          />
                          {skill}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
