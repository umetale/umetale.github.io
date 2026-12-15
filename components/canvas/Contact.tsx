import { ArrowUpRight } from "lucide-react";
import { CONTACT_LINKS } from "@/lib/contact";

export default function Contact() {
  return (
    <div className="border-t border-ink/10 px-8 py-16 sm:px-14 md:px-32 md:py-12">
      <div className="grid gap-8 md:grid-cols-[160px_1fr] md:gap-14">
        <span className="font-mono text-[12px] text-inkSoft">05 — Contact</span>

        <div className="max-w-2xl">
          <h2
            data-layer-id="contact.heading"
            className="w-fit font-display text-[28px] font-semibold leading-tight text-ink sm:text-[34px]"
          >
            Building something? Let&apos;s talk.
          </h2>
          <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-inkSoft">
            Open to product design work — SaaS, dashboards, design systems,
            and the occasional Figma plugin.
          </p>

          <ul className="mt-7 divide-y divide-ink/10 border-y border-ink/10">
            {CONTACT_LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={link.href}
                  data-layer-id={`contact.${link.id}`}
                  target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noreferrer"
                  className="group flex items-center justify-between py-3.5 text-[14.5px]"
                >
                  <span className="text-inkSoft">{link.label}</span>
                  <span className="flex items-center gap-1.5 text-ink transition-colors group-hover:text-accent">
                    {link.value}
                    <ArrowUpRight
                      size={14}
                      className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
