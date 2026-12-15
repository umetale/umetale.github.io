"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Component,
  Globe,
  LayoutDashboard,
  Pause,
  Play,
  type LucideIcon,
} from "lucide-react";
import {
  TIMELINE_ITEMS,
  TIMELINE_RANGE,
  TRACKS,
  formatMonth,
  isYearStart,
  monthsSinceStart,
  totalMonths,
  yearsInRange,
  type TimelineItem,
  type TrackId,
} from "@/lib/timeline";

const TRACK_ICON: Record<TrackId, LucideIcon> = {
  product: LayoutDashboard,
  web: Globe,
  systems: Component,
};

/** Playback sweeps the whole range in this many seconds. */
const SWEEP_SECONDS = 48;
const RULER_H = 28;
const LANE_H = 44;

const startOf = (it: TimelineItem) => monthsSinceStart(it.start);
const endOf = (it: TimelineItem) => monthsSinceStart(it.end) + 1;

/** The item "under" the playhead: the latest-starting one that contains it, else the last one that already started. */
function itemAt(p: number): number {
  let best = -1;
  TIMELINE_ITEMS.forEach((it, i) => {
    if (startOf(it) <= p && p < endOf(it)) best = i;
  });
  if (best >= 0) return best;
  let last = 0;
  TIMELINE_ITEMS.forEach((it, i) => {
    if (startOf(it) <= p) last = i;
  });
  return last;
}

export default function WorkTimeline() {
  const total = totalMonths();
  const [playhead, setPlayhead] = useState(() => startOf(TIMELINE_ITEMS[0]) + 0.5);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const laneRef = useRef<HTMLDivElement>(null);
  const playheadRef = useRef(playhead);
  playheadRef.current = playhead;

  const index = useMemo(() => itemAt(playhead), [playhead]);
  const item = TIMELINE_ITEMS[index];
  const years = useMemo(() => yearsInRange(), []);

  // Only animate while on screen (and never for reduced-motion users).
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    let raf = 0;
    let last = performance.now();
    const speed = total / SWEEP_SECONDS;
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      let next = playheadRef.current + dt * speed;
      if (next >= total) next = 0;
      setPlayhead(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, visible, total]);

  const goTo = useCallback((i: number) => {
    const n = (i + TIMELINE_ITEMS.length) % TIMELINE_ITEMS.length;
    setPlayhead(startOf(TIMELINE_ITEMS[n]) + 0.5);
    setPlaying(false);
  }, []);

  const scrub = useCallback(
    (clientX: number) => {
      const lane = laneRef.current;
      if (!lane) return;
      const r = lane.getBoundingClientRect();
      const f = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
      setPlayhead(f * total);
    },
    [total]
  );

  // Dragging the playhead must not bubble into the canvas (which would
  // otherwise treat it as a selection or pan).
  const onLanePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.stopPropagation();
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      setPlaying(false);
      scrub(e.clientX);
    },
    [scrub]
  );
  const onLanePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!(e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) return;
      e.stopPropagation();
      scrub(e.clientX);
    },
    [scrub]
  );
  const onLanePointerUp = useCallback((e: React.PointerEvent) => {
    const el = e.currentTarget as HTMLElement;
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    e.stopPropagation();
  }, []);

  const pct = (m: number) => `${(m / total) * 100}%`;
  const range = `${formatMonth(item.start)} – ${formatMonth(item.end)}`;
  const TrackIcon = TRACK_ICON[item.track];

  return (
    <div className="px-8 py-16 sm:px-14 md:px-20">
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <span className="font-mono text-[12px] text-inkSoft">Timeline</span>
        <span className="font-mono text-[11px] text-inkSoft/70">
          {TIMELINE_RANGE.start.slice(0, 4)} — {TIMELINE_RANGE.end.slice(0, 4)} · drag the marker
        </span>
      </div>

      

      <div
        ref={rootRef}
        className="overflow-hidden rounded-2xl bg-[#0B0D12] text-white shadow-[0_30px_80px_-30px_rgba(11,13,18,0.7)] ring-1 ring-white/10"
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#141821]">
          {TIMELINE_ITEMS.map((it, i) => (
            <Image
              key={it.id}
              src={it.image}
              alt={it.title}
              fill
              unoptimized
              sizes="(max-width: 1160px) 100vw, 1160px"
              className={`object-cover transition-opacity duration-700 ease-out ${i === index ? "opacity-100" : "opacity-0"}`}
              priority={i === 0}
            />
          ))}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B0D12] to-transparent" />
          <span className="absolute right-4 top-3 rounded bg-black/40 px-1.5 py-0.5 font-mono text-[10.5px] text-white/70 backdrop-blur">
            1920 × 1080
          </span>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 px-6 pt-4">
          <div className="min-w-0">
            <h3 className="font-display text-[22px] font-semibold leading-tight">{item.title}</h3>
            <p className="mt-1 max-w-xl text-[14px] leading-relaxed text-white/60">{item.description}</p>
          </div>
          <span className="shrink-0 font-mono text-[11px] text-white/50">{range}</span>
        </div>

        <div className="flex items-center justify-between gap-4 px-6 pb-5 pt-4">
          <span className="flex items-center gap-1.5 rounded-full border border-[#2F6BFF]/60 px-3 py-1 text-[12.5px] text-[#8FB4FF]">
            <TrackIcon size={12} />
            {TRACKS.find((t) => t.id === item.track)?.label}
          </span>
          {item.href ? (
            <a
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-[13px] font-semibold text-white transition-colors hover:text-[#8FB4FF]"
            >
              Open project <ArrowUpRight size={14} />
            </a>
          ) : (
            <span className="text-[12px] text-white/40">In progress</span>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/10 px-6 py-3.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={playing ? "Pause" : "Play"}
              onClick={() => setPlaying((p) => !p)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-white/5 text-white hover:bg-white/10"
            >
              {playing ? <Pause size={13} /> : <Play size={13} />}
            </button>
            <button
              type="button"
              aria-label="Previous project"
              onClick={() => goTo(index - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-white/5 text-white hover:bg-white/10"
            >
              <ArrowLeft size={13} />
            </button>
            <button
              type="button"
              aria-label="Next project"
              onClick={() => goTo(index + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-white/5 text-white hover:bg-white/10"
            >
              <ArrowRight size={13} />
            </button>
          </div>
          <span className="font-mono text-[11px] text-white/50">
            {range} · {index + 1} of {TIMELINE_ITEMS.length}
          </span>
        </div>

        <div className="grid grid-cols-[150px_1fr] gap-x-4 px-6 pb-6 sm:grid-cols-[180px_1fr]">
          <div>
            <div style={{ height: RULER_H }} />
            {TRACKS.map((t) => {
              const Icon = TRACK_ICON[t.id];
              const active = t.id === item.track;
              return (
                <div key={t.id} className="flex items-center gap-2 text-[13px]" style={{ height: LANE_H }}>
                  <ChevronRight size={12} className="text-white/40" />
                  <Icon size={13} className={active ? "text-[#5B8DFF]" : "text-white/45"} />
                  <span className={`truncate ${active ? "font-medium text-[#8FB4FF]" : "text-white/70"}`}>{t.label}</span>
                </div>
              );
            })}
          </div>

          <div
            ref={laneRef}
            onPointerDown={onLanePointerDown}
            onPointerMove={onLanePointerMove}
            onPointerUp={onLanePointerUp}
            onPointerCancel={onLanePointerUp}
            className="relative cursor-ew-resize select-none"
            style={{ touchAction: "none" }}
          >
            <div className="relative border-b border-white/10" style={{ height: RULER_H }}>
              {years.map(({ year, atMonth }) => (
                <span
                  key={year}
                  className="absolute top-1 -translate-x-1/2 font-mono text-[10.5px] text-white/50"
                  style={{ left: pct(atMonth) }}
                >
                  {year}
                </span>
              ))}
              {Array.from({ length: Math.ceil(total / 3) + 1 }, (_, i) => i * 3).map((m) => (
                <span
                  key={m}
                  className={`absolute bottom-0 w-px ${isYearStart(m) ? "h-2 bg-white/35" : "h-1 bg-white/20"}`}
                  style={{ left: pct(m) }}
                />
              ))}
            </div>

            {TRACKS.map((t) => (
              <div key={t.id} className="relative border-b border-white/[0.06]" style={{ height: LANE_H }}>
                <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/[0.06]" />
                {TIMELINE_ITEMS.filter((it) => it.track === t.id).map((it) => {
                  const isActive = it.id === item.id;
                  const contains = startOf(it) <= playhead && playhead < endOf(it);
                  const left = pct(startOf(it));
                  const width = pct(endOf(it) - startOf(it));
                  return (
                    <button
                      key={it.id}
                      type="button"
                      data-layer-id={`timeline.${it.id}`}
                      aria-label={`${it.title}, ${formatMonth(it.start)} – ${formatMonth(it.end)}`}
                      title={it.title}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        goTo(TIMELINE_ITEMS.indexOf(it));
                      }}
                      className="group absolute top-1/2 h-6 -translate-y-1/2"
                      style={{ left, width }}
                    >
                      {isActive || contains ? (
                        <>
                          <span
                            className={`absolute inset-y-[9px] left-1.5 right-1.5 rounded-full ${
                              isActive ? "bg-gradient-to-r from-[#2F6BFF] to-[#5B8DFF]" : "bg-white/20"
                            }`}
                          />
                          <span className={`absolute left-0 top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 ${isActive ? "bg-[#2F6BFF]" : "bg-white/40"}`} />
                          <span className={`absolute right-0 top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 ${isActive ? "bg-[#5B8DFF]" : "bg-white/40"}`} />
                        </>
                      ) : (
                        <span className="absolute left-0 top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 bg-white/35 transition-colors group-hover:bg-[#8FB4FF]" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))}

            <div className="pointer-events-none absolute bottom-0 top-0 w-px bg-[#5B8DFF]" style={{ left: pct(playhead) }}>
              <span className="absolute -left-[6px] top-1.5 h-3 w-3 rounded-full bg-[#5B8DFF] shadow-[0_0_0_4px_rgba(91,141,255,0.25)]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
