"use client";

import type { Rect } from "@/lib/editor/types";
import { fmt } from "@/lib/editor/geometry";

export type Corner = "nw" | "ne" | "sw" | "se";

export interface OverlayItem {
  id: string;
  /** Screen-space rect relative to the canvas region. */
  rect: Rect;
  name: string;
  state: "selected" | "hovered" | "label";
  resizable: boolean;
  /** The rect in document units, for the size badge. */
  docRect: Rect;
}

interface SelectionOverlayProps {
  items: OverlayItem[];
  onHandlePointerDown: (id: string, corner: Corner, e: React.PointerEvent) => void;
  showSizes: boolean;
}

const HANDLE = 8;

// Screen-space chrome: hover outlines, selection box with corner handles,
// name label above and dimensions badge below — like Figma's frame selection.
export default function SelectionOverlay({ items, onHandlePointerDown, showSizes }: SelectionOverlayProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {items.map((it) => {
        const { x, y, w, h } = it.rect;
        if (it.state === "label") {
          return (
            <span
              key={it.id}
              className="absolute -translate-y-full whitespace-nowrap pb-1 font-sans text-[11px] text-chrome-muted"
              style={{ left: x, top: y }}
            >
              {it.name}
            </span>
          );
        }
        const selected = it.state === "selected";
        return (
          <div key={it.id}>
            <div
              className="absolute"
              style={{
                left: x,
                top: y,
                width: w,
                height: h,
                outline: `${selected ? 1.5 : 1.5}px solid #ff6b45`,
                outlineOffset: -0.5,
              }}
            />
            {(selected || it.state === "hovered") && (
              <span
                className="absolute -translate-y-full whitespace-nowrap pb-1 font-sans text-[11px] font-medium text-accent"
                style={{ left: x, top: y }}
              >
                {it.name}
              </span>
            )}
            {selected && showSizes && (
              <span
                className="absolute -translate-x-1/2 whitespace-nowrap rounded-[3px] bg-accent px-1.5 py-[2px] font-sans text-[10.5px] font-medium text-white"
                style={{ left: x + w / 2, top: y + h + 6 }}
              >
                {fmt(it.docRect.w)} × {fmt(it.docRect.h)}
              </span>
            )}
            {selected &&
              (["nw", "ne", "sw", "se"] as Corner[]).map((c) => {
                const hx = c.includes("e") ? x + w : x;
                const hy = c.includes("s") ? y + h : y;
                const cursor = c === "nw" || c === "se" ? "nwse-resize" : "nesw-resize";
                return (
                  <div
                    key={c}
                    onPointerDown={it.resizable ? (e) => onHandlePointerDown(it.id, c, e) : undefined}
                    className={`handle absolute rounded-[1px] bg-white ${it.resizable ? "pointer-events-auto" : ""}`}
                    style={{
                      left: hx - HANDLE / 2,
                      top: hy - HANDLE / 2,
                      width: HANDLE,
                      height: HANDLE,
                      cursor: it.resizable ? cursor : undefined,
                    }}
                  />
                );
              })}
          </div>
        );
      })}
    </div>
  );
}
