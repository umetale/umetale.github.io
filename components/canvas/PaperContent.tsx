"use client";

import { memo } from "react";
import SectionFrame from "@/components/chrome/SectionFrame";
import { LAYER_TREE } from "@/lib/layers";
import Hero from "./Hero";
import About from "./About";
import Experience from "./Experience";
import Work from "./Work";
import Toolkit from "./Toolkit";
import Contact from "./Contact";
import Background from "./Background";
import PortfolioLinks from "./PortfolioLinks";
import Articles from "./Articles";
import WorkTimeline from "./WorkTimeline";
import WorkGallery from "./WorkGallery";

const SECTION_MAP: Record<string, React.ComponentType> = {
  hero: Hero,
  about: About,
  experience: Experience,
  toolkit: Toolkit,
  contact: Contact,
  portfolio: PortfolioLinks,
  articles: Articles,
  timeline: WorkTimeline,
  gallery: WorkGallery,
  background: Background,
};

interface PaperContentProps {
  /** Which top-level frames to render, in document order (the current page). */
  sections: string[];
  pageId: string;
  onSelectPage: (id: string) => void;
  hidden: Record<string, boolean>;
  opacity: Record<string, number>;
  registerSection: (id: string, el: HTMLDivElement | null) => void;
}

// Memoized so canvas chrome (scroll, hover, selection) re-rendering doesn't
// re-render the whole portfolio each frame.
const PaperContent = memo(function PaperContent({
  sections,
  pageId,
  onSelectPage,
  hidden,
  opacity,
  registerSection,
}: PaperContentProps) {
  return (
    <>
      {sections.map((id) => LAYER_TREE.find((l) => l.id === id)!).filter(Boolean).map((layer) => {
        const Comp = SECTION_MAP[layer.id];
        const content =
          layer.id === "work" ? (
            <Work pageId={pageId} onNavigateToWork={() => onSelectPage("work")} />
          ) : Comp ? <Comp /> : null;
        return (
          <SectionFrame
            key={layer.id}
            id={layer.id}
            ref={(el) => registerSection(layer.id, el)}
            visible={!hidden[layer.id]}
            opacity={opacity[layer.id] ?? 100}
          >
            {content}
          </SectionFrame>
        );
      })}
    </>
  );
});

export default PaperContent;
