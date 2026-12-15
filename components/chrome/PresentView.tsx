"use client";

import { useCallback, useEffect, useRef } from "react";
import { ArrowDown, ArrowUp, X, Layers } from "lucide-react";
import PaperContent from "@/components/canvas/PaperContent";

interface PresentViewProps {
  sections: string[];
  pageId: string;
  onSelectPage: (id: string) => void;
  hidden: Record<string, boolean>;
  opacity: Record<string, number>;
  /** Layer-move rules from the canvas, so Present shows the same arrangement. */
  offsetCss: string;
  onExit: () => void;
  /** On small screens the canvas is opt-in, so the exit control reads "Open canvas". */
  compact: boolean;
}

// Figma's "Present": the frames, full-bleed, nothing else. ↑/↓ steps between
// frames; Esc returns to the canvas.
export default function PresentView({
  sections,
  pageId,
  onSelectPage,
  hidden,
  opacity,
  offsetCss,
  onExit,
  compact,
}: PresentViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const noop = useCallback(() => {}, []);
  const navigatePage = useCallback(
    (id: string) => {
      onSelectPage(id);
      scrollRef.current?.scrollTo({ top: 0 });
    },
    [onSelectPage]
  );

  const step = useCallback((dir: 1 | -1) => {
    const root = scrollRef.current;
    if (!root) return;
    const sections = Array.from(root.querySelectorAll<HTMLElement>("[data-section]")).filter((s) => !s.hidden);
    const top = root.scrollTop + 8;
    let idx = sections.findIndex((s) => s.offsetTop > top);
    if (dir < 0) {
      idx = sections.findIndex((s) => s.offsetTop >= top) - 1;
      if (idx < 0) idx = 0;
    } else if (idx < 0) idx = sections.length - 1;
    sections[idx]?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        step(-1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  return (
    <div className="relative flex h-[100dvh] w-full flex-col bg-paper">
      <div ref={scrollRef} className="chrome-scroll min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[1160px]">
          {offsetCss && <style>{offsetCss}</style>}
          <PaperContent
            sections={sections}
            pageId={pageId}
            onSelectPage={navigatePage}
            hidden={hidden}
            opacity={opacity}
            registerSection={noop}
          />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-end px-3 sm:px-4">
        <div className="pointer-events-auto flex items-center gap-0.5 rounded-xl bg-[#111111] p-1 text-white shadow-pop backdrop-blur">
          {!compact && (
            <>
              <button type="button" aria-label="Previous frame" onClick={() => step(-1)} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10">
                <ArrowUp size={15} />
              </button>
              <button type="button" aria-label="Next frame" onClick={() => step(1)} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10">
                <ArrowDown size={15} />
              </button>
              <div className="mx-1 h-4 w-px bg-white/20" />
            </>
          )}
          <button
            type="button"
            onClick={onExit}
            className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-medium hover:bg-white/10"
          >
            {compact ? (
              <>
                <Layers size={14} /> Open canvas
              </>
            ) : (
              <>
                <X size={14} /> Exit <kbd className="rounded bg-white/15 px-1 text-[10px]">esc</kbd>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
