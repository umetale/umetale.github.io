import { ArrowUpRight } from "lucide-react";

const SITES = [
  {
    id: "adobe",
    title: "Adobe Portfolio",
    url: "umetale.myportfolio.com",
    href: "https://umetale.myportfolio.com",
    description: "Full case studies — NEPCONN, Freshway, AarawanTech and more, with process, research and final screens.",
  },
  {
    id: "behance",
    title: "Behance",
    url: "behance.net/iamumetale",
    href: "https://www.behance.net/iamumetale",
    description: "Visual highlights and shots from client and studio work.",
  },
];

export default function PortfolioLinks() {
  return (
    <div className="px-8 py-16 sm:px-14 md:px-20">
      <div className="grid gap-8 md:grid-cols-[160px_1fr] md:gap-14">
        <span className="font-mono text-[12px] text-inkSoft">Portfolio</span>

        <div className="max-w-2xl">
          <h2 className="font-display text-[28px] font-semibold leading-tight text-ink sm:text-[34px]">
            The long-form work lives here.
          </h2>
          <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-inkSoft">
            Case studies with the full story — research, iterations and outcomes — are published on Adobe Portfolio; Behance
            carries the visual highlights.
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {SITES.map((s) => (
              <a
                key={s.id}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                data-layer-id={`portfolio.${s.id}`}
                className="group flex flex-col rounded-lg border border-ink/10 bg-paper/60 p-5 transition-all hover:-translate-y-1 hover:border-ink/20 hover:shadow-[0_14px_30px_-16px_rgba(20,22,26,0.35)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-[17px] font-semibold text-ink">{s.title}</h3>
                  <ArrowUpRight
                    size={16}
                    className="mt-0.5 shrink-0 text-inkSoft transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
                  />
                </div>
                <div className="mt-1.5 font-mono text-[11px] text-inkSoft">{s.url}</div>
                <p className="mt-3 text-[13.5px] leading-relaxed text-inkSoft">{s.description}</p>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
