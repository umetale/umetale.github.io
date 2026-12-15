"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { EMAIL } from "@/lib/contact";

const coverImage =
  "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=2200&q=85";
const portraitImage = "/profile.png";
const grainTexture =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 180 180'%3E%3Cfilter id='grain'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23grain)' opacity='.4'/%3E%3C/svg%3E\")";

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.09, delayChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function Hero() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="flex min-h-[680px] flex-col px-4 py-4 sm:px-6 sm:py-6 md:min-h-[720px] md:px-32 md:pt-24 md:pb-12"
    >
      <motion.div
        variants={item}
        role="img"
        aria-label="Landscape photo with a subtle grain filter"
        className="group relative h-[190px] overflow-hidden rounded-[18px] bg-[#d6e1d3] sm:h-[240px] md:h-[280px]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 scale-100 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          style={{
            backgroundImage: `url("${coverImage}")`,
            filter: "saturate(0.78) contrast(1.06) brightness(0.97)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/[0.02] via-transparent to-black/[0.08]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay"
          style={{ backgroundImage: grainTexture }}
        />
      </motion.div>

      <motion.div
        variants={item}
        data-layer-id="hero.kicker"
        className="mt-[-3.5rem] flex flex-col"
      >
        <div className="flex items-start justify-between px-3 sm:px-4">
          <div className="flex items-end gap-3 sm:gap-4">
            <div
              role="img"
              aria-label="Portrait of Umet Ale"
              className="relative z-10 h-28 w-28 shrink-0 rounded-[24px] border-4 border-paper bg-[#d6dbe0] bg-cover bg-center shadow-[0_5px_18px_rgba(0,0,0,0.16)] sm:h-[136px] sm:w-[136px] sm:rounded-[28px]"
              style={{
                backgroundImage: `url("${portraitImage}")`,
                backgroundPosition: "center 84%",
              }}
            />
            <div
              aria-hidden="true"
              className="mb-1 hidden flex-col items-center sm:flex"
            >
              <svg
                viewBox="0 0 94 46"
                className="h-9 w-[76px] text-inkSoft sm:h-11 sm:w-[90px]"
                fill="none"
              >
                <path
                  d="M91 39C71 38 56 34 49 24C42 14 51 7 59 12C68 19 63 31 52 35C34 42 13 29 3 8M3 8L17 9M3 8L7 21"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </svg>
              <span className="-mt-0.5 rotate-[-4deg] font-serif text-[14px] italic text-inkSoft sm:text-[16px]">
                hey, that&apos;s me!
              </span>
            </div>
          </div>

          <div className="mt-[4.25rem] inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-paper/90 px-3 py-1.5 text-[12px] text-inkSoft shadow-sm sm:mt-[5.25rem]">
            <MapPin aria-hidden="true" size={13} className="text-accent" />
            Kathmandu, Nepal
          </div>
        </div>

        <div className="mt-4 px-1 sm:mt-5">
          <p className="font-display text-[21px] font-semibold uppercase leading-tight tracking-[-0.02em] text-ink sm:text-[24px]">
            Umet Ale
          </p>
          <p className="mt-1 text-[14px] leading-tight text-inkSoft sm:text-[15px]">
            AI Product Designer & Engineer
          </p>
        </div>
      </motion.div>

      <motion.h1
        variants={item}
        data-layer-id="hero.title"
        className="mt-6 max-w-5xl px-1 text-[23px] font-medium leading-[1.45] tracking-[-0.02em] text-ink sm:mt-7 sm:text-[27px]"
      >
        I design{" "}
        <span className="relative inline-flex whitespace-nowrap px-1">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 inset-y-0 -rotate-2 rounded-[50%] border-2 border-accent/80"
          />
          <span className="relative">interfaces</span>
        </span>{" "}
        that make complex work feel simple, and build{" "}
        <span className="rounded-sm bg-[#f5e786] px-1">systems</span> that scale.
      </motion.h1>

      <motion.p
        variants={item}
        data-layer-id="hero.bio"
        className="mt-3 max-w-4xl px-1 text-[14px] leading-[1.75] text-inkSoft sm:mt-4 sm:text-[16px]"
      >
        I work across AI, SaaS, fintech, and learning products—bringing research,
        thoughtful interaction design, and reusable systems together to turn
        complex workflows into clear product experiences.
      </motion.p>

      <motion.div
        variants={item}
        data-layer-id="hero.tagline"
        className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2 px-1 sm:mt-6"
      >
        <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.1em] text-inkSoft">
          Focused on
        </span>
        {["AI products", "Design systems", "Product design"].map((focus) => (
          <span
            key={focus}
            className="rounded-full border border-ink/10 bg-ink/[0.035] px-3 py-1.5 text-[12px] text-inkSoft"
          >
            {focus}
          </span>
        ))}
      </motion.div>

      <motion.div
        variants={item}
        data-layer-id="hero.cta"
        className="mt-6 flex flex-wrap items-center gap-2.5 px-1 sm:mt-7 sm:gap-3"
      >
        <a
          href="#work"
          className="inline-flex items-center gap-2 rounded-xl bg-inkStrong px-4 py-2.5 text-[13px] font-medium text-white shadow-[0_3px_8px_rgba(0,0,0,0.14)] transition-all hover:-translate-y-0.5 hover:shadow-[0_6px_14px_rgba(0,0,0,0.18)]"
        >
          See selected work
          <ArrowUpRight aria-hidden="true" size={14} />
        </a>
        <a
          href={`mailto:${EMAIL}`}
          className="inline-flex items-center gap-2 rounded-xl border border-ink/10 bg-paper px-4 py-2.5 text-[13px] font-medium text-ink shadow-sm transition-all hover:-translate-y-0.5 hover:border-ink/20 hover:shadow-md"
        >
          <Mail aria-hidden="true" size={14} />
          Email me
        </a>
      </motion.div>
    </motion.div>
  );
}
