import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PROJECTS } from "@/lib/projects";
import { TIMELINE_ITEMS } from "@/lib/timeline";

interface WorkProps {
  pageId: string;
  onNavigateToWork: () => void;
}

export default function Work({ pageId, onNavigateToWork }: WorkProps) {
  const isWorkPage = pageId === "work";
  const projects = isWorkPage ? PROJECTS : PROJECTS.slice(0, 3);

  return (
    <div className="scroll-mt-6 border-t border-ink/10 px-4 py-12 sm:px-6 sm:py-14 md:px-32 md:py-12">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 font-display text-[18px] font-semibold text-ink">
            <span aria-hidden="true" className="h-2 w-2 rounded-[2px] bg-accent" />
            Selected work
          </h2>
          <p className="mt-1 text-[13px] text-inkSoft sm:text-[14px]">
            Products I design and build end to end
          </p>
        </div>
        <span className="shrink-0 pt-1 font-mono text-[12px] text-inkSoft">
          {projects.length} {isWorkPage ? "projects" : "products"}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => {
          const preview = TIMELINE_ITEMS.find((item) => item.id === project.id);
          const tags = project.tag.split("·").map((tag) => tag.trim()).filter(Boolean);

          return (
            <article
              key={project.id}
              data-layer-id={`work.${project.id}`}
              className="group flex min-w-0 flex-col overflow-hidden rounded-[16px] border border-ink/10 bg-paper/70 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink/20 hover:shadow-[0_10px_26px_-16px_rgba(20,22,26,0.32)]"
            >
              <div className="relative aspect-[2/1] overflow-hidden bg-ink/5">
                {preview && (
                  <Image
                    src={preview.image}
                    alt={`${project.title} project preview placeholder`}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                )}
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
                <span className="absolute bottom-2.5 left-3 rounded-full bg-paper/90 px-2 py-0.5 font-mono text-[10px] text-inkSoft">
                  {project.year}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                <h3 className="font-display text-[16px] font-semibold leading-tight text-ink">
                  {project.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-[12.5px] leading-[1.55] text-inkSoft sm:text-[13px]">
                  {project.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-ink/10 bg-ink/[0.025] px-2 py-1 text-[10.5px] text-inkSoft"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                  <span className="font-mono text-[11px] text-inkSoft">
                    {project.href ? "Project details" : "In progress"}
                  </span>
                  {project.href && (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-inkStrong px-3 py-1.5 text-[11px] font-medium text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                    >
                      Visit
                      <ArrowUpRight aria-hidden="true" size={12} />
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* {!isWorkPage && (
        <div className="mt-6 flex justify-center sm:justify-end">
          <button
            type="button"
            onClick={onNavigateToWork}
            className="inline-flex items-center gap-2 rounded-xl bg-inkStrong px-4 py-2.5 text-[12px] font-medium text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            View all work
            <ArrowRight aria-hidden="true" size={14} />
          </button>
        </div>
      )} */}
    </div>
  );
}
