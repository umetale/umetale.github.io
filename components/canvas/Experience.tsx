import { ChevronDown, GraduationCap } from "lucide-react";
import { ROLES, EDUCATION } from "@/lib/experience";

const ROLE_MARKERS: Record<string, { background: string; borderColor: string; color: string }> = {
  sireto: {
    background: "linear-gradient(135deg, #ffe0d6, #fff4ef)",
    borderColor: "#ffc5b4",
    color: "#e35b3b",
  },
  inductiv: {
    background: "linear-gradient(135deg, #e8e3ff, #f6f3ff)",
    borderColor: "#d0c6ff",
    color: "#735bc8",
  },
  susankya: {
    background: "linear-gradient(135deg, #ffe2ec, #fff3f7)",
    borderColor: "#ffc3d5",
    color: "#dc527b",
  },
  armis: {
    background: "linear-gradient(135deg, #d9f3ed, #f0fbf8)",
    borderColor: "#b3e4d8",
    color: "#278b77",
  },
  codegear: {
    background: "linear-gradient(135deg, #fff0d4, #fff9ec)",
    borderColor: "#f0d7a4",
    color: "#ae781e",
  },
};

export default function Experience() {
  return (
    <div className="scroll-mt-6 border-t border-ink/10 px-4 py-12 sm:px-6 sm:py-14 md:px-8">
      {/* <div className="flex items-center justify-between gap-4 border-b border-ink/10 pb-3">
        <span className="font-mono text-[12px] uppercase tracking-wide text-inkSoft">
          Experience
        </span>
        <span className="font-mono text-[11px] text-inkSoft/70">2020 — Present</span>
      </div> */}

            <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 font-display text-[18px] font-semibold text-ink">
            <span aria-hidden="true" className="h-2 w-2 rounded-[2px] bg-accent" />
            Experience
          </h2>
          <p className="mt-1 text-[13px] text-inkSoft sm:text-[14px]">
            The roles I&apos;ve held, the companies I&apos;ve worked with, and the highlights of my work.
          </p>
        </div>
      
      </div>

      <ol className="relative mt-3 before:absolute before:bottom-8 before:left-[17px] before:top-8 before:w-px before:bg-ink/10">
        {ROLES.map((role) => (
          <li
            key={role.id}
            data-layer-id={`experience.${role.id}`}
            className="group/role relative pl-12"
          >
            <span
              aria-hidden="true"
              className="absolute left-0 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border text-[10px] font-semibold tracking-wide transition-all duration-200 ease-out group-hover/role:scale-110 group-hover/role:shadow-[0_0_0_3px_rgba(255,107,69,0.14)] motion-reduce:transform-none motion-reduce:transition-none"
              style={{
                background: ROLE_MARKERS[role.id].background,
                borderColor: ROLE_MARKERS[role.id].borderColor,
                color: ROLE_MARKERS[role.id].color,
              }}
            >
              {role.initials}
            </span>

            <details
              className="group/entry rounded-xl border border-transparent transition-colors duration-200 ease-out group-hover/role:border-ink/10 motion-reduce:transition-none"
            >
              <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl px-4 py-4 outline-none focus-visible:ring-2 focus-visible:ring-accent/50 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0">
                  <span className="block font-display text-[17px] font-medium leading-snug text-ink transition-colors duration-200 group-hover/role:text-accent">
                    {role.title}
                  </span>
                  <span className="mt-1 block text-[13px] text-inkSoft">
                    {role.org} <span className="text-ink/30">·</span> {role.location}
                  </span>
                </span>

                <span className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-inkSoft">{role.period}</span>
                  {role.current && (
                    <span className="rounded-full bg-accent-bg px-2 py-0.5 text-[10px] font-medium text-accent">
                      Current
                    </span>
                  )}
                  <ChevronDown
                    aria-hidden="true"
                    size={15}
                    className="ml-1 shrink-0 text-inkSoft/60 transition-transform duration-200 group-open/entry:rotate-180 motion-reduce:transition-none"
                  />
                </span>
              </summary>

              <ul className="space-y-2 px-4 pb-4 pl-5 text-[13.5px] leading-relaxed text-inkSoft sm:pl-6">
                {role.highlights.map((highlight) => (
                  <li key={highlight} className="flex gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent/60"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ol>

      <div
        data-layer-id="experience.education"
        className="mt-5 flex items-start gap-3 border-t border-ink/10 pt-5"
      >
        <GraduationCap aria-hidden="true" size={17} className="mt-0.5 shrink-0 text-inkSoft" />
        <div>
          <p className="text-[13px] font-medium text-ink">
            {EDUCATION.degree} — {EDUCATION.school}
          </p>
          <p className="mt-1 text-[12px] text-inkSoft">
            {EDUCATION.year} · {EDUCATION.note}
          </p>
        </div>
      </div>
    </div>
  );
}
