import type { ReactNode } from "react";
import { CONTAINER, display, Tag } from "./ui";
import { HashLink } from "./scroll";

export type TocItem = { id: string; label: string };

/**
 * Long-form legal page: header, sticky table of contents on desktop and a
 * readable article column. Section markup stays plain HTML (h2/p/ul).
 */
export function LegalLayout({
  eyebrow,
  title,
  updated,
  toc,
  children,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  toc: TocItem[];
  children: ReactNode;
}) {
  return (
    <div data-design="v27" className="text-v27-ink">
      <div className={`${CONTAINER} pb-24`}>
        <header className="max-w-[760px] pt-8 lg:pt-12">
          <Tag>{eyebrow}</Tag>
          <h1 className={display("mt-4 text-[clamp(38px,5.6vw,72px)]")}>
            {title}
          </h1>
          <p className="mt-4 text-sm text-v27-muted">
            Ultimo aggiornamento: {updated}
          </p>
        </header>

        <div className="mt-12 grid gap-10 lg:grid-cols-[260px_minmax(0,760px)] lg:gap-16">
          <nav
            aria-label="Indice"
            className="lg:sticky lg:top-28 lg:self-start"
          >
            <p className="text-[13px] font-medium text-v27-muted">Indice</p>
            <ol className="mt-3 grid gap-1 rounded-v27-tile bg-v27-surface p-2 shadow-v27-ring">
              {toc.map((t) => (
                <li key={t.id}>
                  <HashLink
                    href={`#${t.id}`}
                    className="block rounded-lg px-3 py-2 text-sm transition-colors hover:bg-v27-peach focus-visible:outline-2 focus-visible:outline-v27-orange"
                  >
                    {t.label}
                  </HashLink>
                </li>
              ))}
            </ol>
          </nav>
          <article className="grid gap-10 text-[16px] leading-relaxed text-v27-ink/80 [&_a]:font-semibold [&_a]:text-v27-orange-ink [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mb-4 [&_h2]:font-grotesk [&_h2]:text-[26px] [&_h2]:font-semibold [&_h2]:leading-tight [&_h2]:tracking-[-0.02em] [&_h2]:text-v27-ink [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:font-semibold [&_h3]:text-v27-ink [&_li]:pl-1 [&_p+p]:mt-3 [&_p+ul]:mt-3 [&_section]:scroll-mt-28 [&_strong]:font-semibold [&_strong]:text-v27-ink [&_ul+p]:mt-3 [&_ul]:grid [&_ul]:list-disc [&_ul]:gap-2 [&_ul]:pl-5 [&_ul_li::marker]:text-v27-orange">
            {children}
          </article>
        </div>
      </div>
    </div>
  );
}
