"use client";

import Image from "next/image";
import { ArrowUpRight, Shuffle } from "lucide-react";
import { useState } from "react";

interface Placement {
  left: number;
  top: number;
  width: number;
  rotation: number;
  zIndex: number;
}

type CollectionCard =
  | {
      id: string;
      kind: "photo";
      image: string;
      alt: string;
      caption: string;
      aspect: string;
      grayscale?: boolean;
    }
  | { id: string; kind: "note"; text: string; doodle?: "circle" | "star" }
  | { id: string; kind: "article" };

const CARDS: CollectionCard[] = [
  {
    id: "articles.self-portrait",
    kind: "photo",
    image: "https://picsum.photos/seed/outside-portrait/900/1100",
    alt: "A postcard photograph",
    caption: "a thing I kept",
    aspect: "aspect-[0.72/1]",
    grayscale: true,
  },
  {
    id: "articles.chess",
    kind: "photo",
    image: "https://picsum.photos/seed/outside-chess/700/1050",
    alt: "A postcard photograph",
    caption: "somewhere in the middle",
    aspect: "aspect-[0.62/1]",
  },
  {
    id: "articles.game-note",
    kind: "note",
    text: "whenever there's a game on",
  },
  {
    id: "articles.football",
    kind: "photo",
    image: "https://picsum.photos/seed/outside-football/800/1100",
    alt: "A postcard photograph",
    caption: "a good afternoon",
    aspect: "aspect-[0.72/1]",
  },
  {
    id: "articles.hills",
    kind: "photo",
    image: "https://picsum.photos/seed/outside-hills/850/1100",
    alt: "A postcard photograph",
    caption: "a place to get lost",
    aspect: "aspect-[0.72/1]",
  },
  {
    id: "articles.group-photo",
    kind: "photo",
    image: "https://picsum.photos/seed/outside-late-night/1100/900",
    alt: "A postcard photograph",
    caption: "one for the archive",
    aspect: "aspect-[1/0.82]",
    grayscale: true,
  },
  {
    id: "articles.only-picture",
    kind: "note",
    text: "the only picture of me.",
    doodle: "circle",
  },
  {
    id: "articles.artwork",
    kind: "photo",
    image: "https://picsum.photos/seed/outside-artwork/800/1050",
    alt: "A postcard photograph",
    caption: "something I kept looking at",
    aspect: "aspect-[0.72/1]",
    grayscale: true,
  },
  {
    id: "articles.color-study",
    kind: "photo",
    image: "https://picsum.photos/seed/outside-color/900/1000",
    alt: "A postcard photograph",
    caption: "found in the in-between",
    aspect: "aspect-[0.8/1]",
  },
  { id: "articles.medium", kind: "article" },
  {
    id: "articles.photo-note",
    kind: "note",
    text: "few photographer → mustache (Garrett King)",
    doodle: "star",
  },
];

const PLACEMENTS: Placement[] = [
  { left: 3, top: 12, width: 25, rotation: -2, zIndex: 20 },
  { left: 31, top: 2, width: 19, rotation: 4, zIndex: 35 },
  { left: 24, top: 0, width: 47, rotation: -1, zIndex: 16 },
  { left: 52, top: 11, width: 20, rotation: -3, zIndex: 25 },
  { left: 76, top: 21, width: 20, rotation: 4, zIndex: 12 },
  { left: 27, top: 43, width: 33, rotation: 1, zIndex: 15 },
  { left: 3, top: 50, width: 27, rotation: -2, zIndex: 40 },
  { left: 4, top: 62, width: 19, rotation: -4, zIndex: 18 },
  { left: 61, top: 69, width: 19, rotation: 2, zIndex: 20 },
  { left: 78, top: 67, width: 19, rotation: -2, zIndex: 22 },
  { left: 75, top: 61, width: 23, rotation: 1, zIndex: 32 },
];

function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function Tape() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -top-3 left-[34%] z-10 h-5 w-[34%] rotate-[-4deg] opacity-80 shadow-sm"
      style={{
        background:
          "repeating-linear-gradient(45deg, rgba(226,215,185,.82) 0px, rgba(226,215,185,.82) 7px, rgba(215,204,177,.82) 7px, rgba(215,204,177,.82) 14px)",
      }}
    />
  );
}

export default function Articles() {
  const [cards, setCards] = useState(() =>
    CARDS.map((card, index) => ({ card, placement: PLACEMENTS[index] }))
  );

  function shuffleCollection() {
    const placements = shuffle(PLACEMENTS);
    setCards(shuffle(CARDS).map((card, index) => ({ card, placement: placements[index] })));
  }

  return (
    <div className="px-5 pb-12 pt-8 sm:px-8 sm:pt-10 md:px-12 lg:px-20">
      <header className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between gap-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-inkSoft">
            Frame 04 / me, unscaled
          </span>
          <button
            type="button"
            onClick={shuffleCollection}
            className="inline-flex h-8 items-center gap-2 rounded-full border border-ink/10 bg-paper/70 px-3 text-[11px] font-medium text-inkSoft transition-colors hover:border-ink/20 hover:bg-paper hover:text-ink"
            aria-label="Shuffle postcards and notes"
          >
            <Shuffle aria-hidden="true" size={13} />
            Shuffle
          </button>
        </div>
        <h2 className="mt-3 font-display text-[32px] font-semibold leading-tight tracking-[-0.05em] text-ink sm:text-[40px]">
          Outside the Grid
        </h2>
      </header>

      <div className="relative mx-auto mt-3 min-h-[1120px] max-w-6xl sm:mt-0">
        {cards.map(({ card, placement }) => {
          const positionStyle = {
            left: `${placement.left}%`,
            top: `${placement.top}%`,
            width: `clamp(150px, ${placement.width}%, 310px)`,
            zIndex: placement.zIndex,
            transform: `rotate(${placement.rotation}deg)`,
          };

          if (card.kind === "note") {
            return (
              <div
                key={card.id}
                data-layer-id={card.id}
                className="absolute max-w-[310px] px-2 py-1 font-[cursive] text-[16px] leading-tight text-ink sm:text-[19px]"
                style={positionStyle}
              >
                <span className="relative inline-block">
                  {card.text}
                  {card.doodle === "circle" && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 300 58"
                      className="pointer-events-none absolute -left-3 -top-2 h-[calc(100%+16px)] w-[calc(100%+24px)] overflow-visible"
                      fill="none"
                    >
                      <path
                        d="M12 32C20 8 268 5 286 26c17 21-228 34-267 17C2 38 3 28 12 32Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}
                  {card.doodle === "star" && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 48 48"
                      className="pointer-events-none absolute -right-10 -top-3 h-9 w-9 overflow-visible"
                      fill="none"
                    >
                      <path
                        d="m24 3 5.2 14.8L45 18l-12.5 9.2L37 43l-13-9-13 9 4.5-15.8L3 18l15.8-.2L24 3Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </span>
              </div>
            );
          }

          if (card.kind === "article") {
            return (
              <div
                key={card.id}
                className="absolute transition-transform duration-300 hover:z-[90]"
                style={positionStyle}
              >
                <a
                  href="https://medium.com/@iamumetale"
                  target="_blank"
                  rel="noreferrer"
                  data-layer-id={card.id}
                  className="group relative block rotate-[2deg] border border-ink/10 bg-[#fffdf8] p-4 text-ink shadow-[2px_8px_18px_-10px_rgba(20,22,26,0.55)] transition-transform hover:scale-[1.04] dark:bg-[#252525]"
                >
                  <Tape />
                  <span className="font-mono text-[9px] uppercase tracking-[0.13em] text-inkSoft">
                    something to read
                  </span>
                  <span className="mt-6 block font-[cursive] text-[19px] font-semibold leading-tight">
                    Notes, ideas &amp; articles
                  </span>
                  <span className="mt-2 block text-[11px] leading-relaxed text-inkSoft">
                    Design process, product thinking, and what I&apos;m learning along the way.
                  </span>
                  <span className="mt-4 flex items-center justify-between border-t border-ink/10 pt-2 font-mono text-[9px] text-inkSoft">
                    medium.com/@iamumetale
                    <ArrowUpRight aria-hidden="true" size={13} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </a>
              </div>
            );
          }

          return (
            <div
              key={card.id}
              className="absolute transition-transform duration-300 hover:z-[90]"
              style={positionStyle}
            >
              <article
                data-layer-id={card.id}
                className="group relative border border-black/10 bg-[#fffefa] p-2 pb-8 shadow-[2px_8px_18px_-10px_rgba(20,22,26,0.55)] transition-transform duration-300 hover:scale-[1.04] dark:border-white/10 dark:bg-[#252525] sm:p-2.5 sm:pb-9"
              >
                <Tape />
                <div className={`relative overflow-hidden bg-ink/10 ${card.aspect}`}>
                  <Image
                    src={card.image}
                    alt={card.alt}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 42vw, (max-width: 1280px) 25vw, 310px"
                    className={`object-cover ${card.grayscale ? "grayscale" : ""}`}
                  />
                </div>
                <p className="mt-2 px-0.5 font-[cursive] text-[12px] leading-tight text-inkSoft sm:text-[14px]">
                  {card.caption}
                </p>
              </article>
            </div>
          );
        })}
      </div>
    </div>
  );
}
