import { ChevronDown, GraduationCap } from "lucide-react";
import { ROLES, EDUCATION } from "@/lib/experience";

const ROLE_MARKERS: Record<string, { background: string; borderColor: string; color: string }> = {
  sireto: {
    background: "var(--role-sireto)",
    borderColor: "#ffc5b4",
    color: "#e35b3b",
  },
  inductiv: {
    background: "var(--role-inductiv)",
    borderColor: "#d0c6ff",
    color: "#735bc8",
  },
  susankya: {
    background: "var(--role-susankya)",
    borderColor: "#ffc3d5",
    color: "#dc527b",
  },
  armis: {
    background: "var(--role-armis)",
    borderColor: "#b3e4d8",
    color: "#278b77",
  },
  codegear: {
    background: "var(--role-codegear)",
    borderColor: "#f0d7a4",
    color: "#ae781e",
  },
};

export default function Experience() {
  return (
    <div className="scroll-mt-6 border-t border-ink/10 px-4 py-12 sm:px-6 sm:py-14 md:px-32 md:py-12">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-[18px] font-semibold text-ink">
            Experience
          </h2>
        </div>
      </div>

      <ol>
        {ROLES.map((role) => (
          <li key={role.id} data-layer-id={`experience.${role.id}`} className="group/role">
            <details className="group/entry">
              <summary className="flex min-h-12 min-w-0 cursor-pointer list-none items-center gap-2 rounded-md py-2 outline-none transition-colors hover:bg-ink/[0.025] focus-visible:ring-2 focus-visible:ring-accent/50 sm:gap-3 [&::-webkit-details-marker]:hidden">
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[9px] font-semibold tracking-wide"
                  style={{
                    background: ROLE_MARKERS[role.id].background,
                    borderColor: ROLE_MARKERS[role.id].borderColor,
                    color: ROLE_MARKERS[role.id].color,
                  }}
                >
                  {role.initials.slice(0, 1)}
                </span>
                <span className="max-w-[34%] shrink truncate text-[13px] font-medium text-ink sm:max-w-none">
                  {role.org}
                </span>
                <span className="min-w-0 flex-1 truncate text-[12px] text-inkSoft sm:flex-none sm:text-[13px]">
                  {role.title}
                </span>
                <span aria-hidden="true" className="hidden min-w-4 flex-1 border-b border-ink/10 sm:block" />
                <span className="ml-auto shrink-0 whitespace-nowrap text-right font-mono text-[9px] text-inkSoft sm:ml-0 sm:text-[12px]">
                  {role.period}
                </span>
                <ChevronDown
                  aria-hidden="true"
                  size={14}
                  className="shrink-0 text-inkSoft/60 transition-transform duration-200 group-open/entry:rotate-180 motion-reduce:transition-none"
                />
              </summary>

              <div className="pb-4 pl-[34px] pr-2">
                <p className="mb-2 text-[11px] text-inkSoft">
                  {role.period} <span className="text-ink/30">·</span> {role.location}
                </p>
                <ul className="space-y-2 text-[13px] leading-relaxed text-inkSoft">
                  {role.highlights.map((highlight) => (
                    <li key={highlight} className="flex gap-2.5">
                      <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent/60" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          </li>
        ))}
      </ol>

      <div
        data-layer-id="experience.education"
        className="mt-5 flex items-start gap-3 pt-5"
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
