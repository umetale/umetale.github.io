"use client";

import { useState } from "react";
import {
  MousePointer2,
  Hand,
  ZoomIn,
  Frame,
  Square,
  Circle,
  PenTool,
  Pencil,
  Type,
  MessageSquare,
  Sparkles,
  Code2,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import { TOOLS, TOOL_GROUPS, type ToolId } from "@/lib/tools";
import { useDismiss } from "./ui";

const ICONS: Record<ToolId, LucideIcon> = {
  move: MousePointer2,
  hand: Hand,
  zoom: ZoomIn,
  frame: Frame,
  rect: Square,
  ellipse: Circle,
  pen: PenTool,
  pencil: Pencil,
  text: Type,
  comment: MessageSquare,
};

interface FloatingToolbarProps {
  activeTool: ToolId;
  onSelect: (id: ToolId) => void;
  devMode: boolean;
  onToggleDevMode: () => void;
  onOpenActions: () => void;
}

export default function FloatingToolbar({
  activeTool,
  onSelect,
  devMode,
  onToggleDevMode,
  onOpenActions,
}: FloatingToolbarProps) {
  // Each group remembers the last tool picked from its flyout, like Figma.
  const [choice, setChoice] = useState<Record<number, ToolId>>({});
  const [openGroup, setOpenGroup] = useState<number | null>(null);
  const menuRef = useDismiss(openGroup !== null, () => setOpenGroup(null));

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex justify-center px-2">
      <div
        ref={menuRef}
        className="pointer-events-auto flex items-center gap-0.5 rounded-xl bg-panel p-1 shadow-float"
      >
        {TOOL_GROUPS.map((group, gi) => {
          const activeInGroup = group.includes(activeTool);
          const shown = activeInGroup ? activeTool : (choice[gi] ?? group[0]);
          const Icon = ICONS[shown];
          const tool = TOOLS[shown];
          const hasMenu = group.length > 1;
          return (
            <div key={gi} className="relative flex items-center">
              <ToolButton
                icon={Icon}
                label={tool.label}
                shortcut={tool.shortcut}
                active={activeInGroup}
                onClick={() => onSelect(shown)}
              />
              {hasMenu && (
                <button
                  type="button"
                  aria-label={`More ${tool.label} tools`}
                  onClick={() => setOpenGroup(openGroup === gi ? null : gi)}
                  className={`-ml-0.5 flex h-8 w-4 items-center justify-center rounded-md text-chrome-dim hover:text-chrome-text ${
                    openGroup === gi ? "text-chrome-text" : ""
                  }`}
                >
                  <ChevronDown size={11} />
                </button>
              )}
              {openGroup === gi && (
                <div className="absolute bottom-full left-0 mb-2 min-w-[190px] rounded-lg border border-border bg-panel py-1 shadow-pop animate-pop-in">
                  {group.map((id) => {
                    const GIcon = ICONS[id];
                    const t = TOOLS[id];
                    const isActive = id === activeTool;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setChoice((c) => ({ ...c, [gi]: id }));
                          onSelect(id);
                          setOpenGroup(null);
                        }}
                        className={`flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-[12px] ${
                          isActive ? "bg-accent text-white" : "text-chrome-text hover:bg-surface"
                        }`}
                      >
                        <span className="w-3 text-center text-[10px]">{isActive ? "✓" : ""}</span>
                        <GIcon size={14} strokeWidth={1.75} />
                        <span className="flex-1">{t.label}</span>
                        <span className={`text-[10.5px] ${isActive ? "text-white/80" : "text-chrome-dim"}`}>
                          {t.shortcut}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        <ToolButton icon={Sparkles} label="Actions" shortcut="⌘K" onClick={onOpenActions} />

        <div className="mx-1 h-5 w-px bg-border" />

        <ToolButton
          icon={Code2}
          label={devMode ? "Exit Dev Mode" : "Dev Mode"}
          shortcut="⇧D"
          active={devMode}
          activeTone="dev"
          onClick={onToggleDevMode}
        />
      </div>
    </div>
  );
}

function ToolButton({
  icon: Icon,
  label,
  shortcut,
  active = false,
  activeTone = "accent",
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  shortcut: string;
  active?: boolean;
  activeTone?: "accent" | "dev";
  onClick: () => void;
}) {
  const activeCls = activeTone === "dev" ? "bg-emerald-500 text-white" : "bg-accent text-white";
  return (
    <div className="group relative">
      <button
        type="button"
        aria-label={`${label} (${shortcut})`}
        aria-pressed={active}
        onClick={onClick}
        className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
          active ? activeCls : "text-chrome-text hover:bg-surface"
        }`}
      >
        <Icon size={16} strokeWidth={1.75} />
      </button>
      <div className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-inkStrong px-2 py-1 text-[11px] text-white opacity-0 shadow-pop transition-opacity duration-100 group-hover:opacity-100">
        {label}
        <span className="ml-1.5 text-white/60">{shortcut}</span>
      </div>
    </div>
  );
}
