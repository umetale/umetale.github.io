"use client";

import { motion } from "framer-motion";
import { EMAIL } from "@/lib/contact";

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
      className="flex min-h-[440px] flex-col justify-center px-8 py-16 sm:px-14 md:min-h-[480px] md:px-20"
    >
      <motion.div
        variants={item}
        data-layer-id="hero.kicker"
        className="mb-7 flex w-fit items-center gap-3"
      >
        <span
          aria-hidden="true"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-ink/10 bg-[#f7eee8] font-display text-[15px] font-semibold tracking-[-0.02em] text-ink"
        >
          UA
        </span>
        <span className="flex flex-col gap-0.5">
          <span className="text-[15px] font-medium leading-tight text-ink">Umet Ale</span>
          <span className="text-[13.5px] leading-tight text-inkSoft">
            UI/UX Designer · Kathmandu, Nepal
          </span>
        </span>
      </motion.div>

      <motion.h1
        variants={item}
        data-layer-id="hero.title"
        className="max-w-4xl font-display text-[36px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[48px] md:text-[60px]"
      >
        I design products that{" "}
        <span className="text-accent">make complex work feel simple.</span>
      </motion.h1>

      <motion.p
        variants={item}
        data-layer-id="hero.tagline"
        className="mt-4 max-w-3xl font-mono text-[11px] uppercase tracking-[0.12em] text-inkSoft"
      >
        Product design · UX research · Design systems
      </motion.p>

      <motion.p
        variants={item}
        data-layer-id="hero.bio"
        className="mt-3 max-w-3xl text-[15px] leading-[1.7] text-inkSoft sm:text-[17px]"
      >
        UI/UX designer at Sireto Technology and part-time instructor at
        Broadway Infosys. I work across SaaS, fintech, and case management,
        turning research and complex workflows into clear product experiences.
      </motion.p>

      <motion.div
        variants={item}
        data-layer-id="hero.cta"
        className="mt-6 flex flex-wrap items-center gap-3"
      >
        <a
          href="#work"
          className="rounded-full bg-ink px-5 py-2.5 text-[13.5px] font-medium text-paper transition-transform hover:-translate-y-0.5"
        >
          See selected work
        </a>
        <a
          href={`mailto:${EMAIL}`}
          className="rounded-full px-4 py-2.5 text-[13.5px] font-medium text-ink transition-colors hover:bg-ink/5"
        >
          Email me
        </a>
      </motion.div>
    </motion.div>
  );
}
