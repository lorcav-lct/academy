import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import type { MasterclassContent } from "@/lib/constants/masterclass-content";
import type { Teacher } from "@/lib/constants/teachers";
import { Reveal } from "../reveal";
import { display, Mark, SectionHead } from "../ui";
import { FaqList, Section } from "../page-blocks";
import { MC_PAGE } from "./content";

type C = { c: MasterclassContent };

export function FacultySection({ c, teachers }: C & { teachers: Teacher[] }) {
  if (teachers.length === 0) return null;
  return (
    <Section id="faculty" labelledBy="faculty-t">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-14">
        <Reveal>
          <h2
            id="faculty-t"
            className={display("text-[clamp(34px,4.2vw,56px)]")}
          >
            La <Mark>faculty.</Mark>
          </h2>
          <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-v27-muted">
            {c.trainerPitch}
          </p>
        </Reveal>
        <ul className="grid gap-4">
          {teachers.map((t) => (
            <li key={t.slug}>
              <Reveal className="h-full">
                <article className="grid h-full grid-cols-[104px_1fr] gap-4 rounded-v27-card bg-v27-surface p-3 shadow-v27-ring sm:grid-cols-[180px_1fr] sm:gap-5">
                  <div className="relative aspect-[4/5] self-start overflow-hidden rounded-2xl bg-v27-peach sm:aspect-auto sm:min-h-[220px] sm:self-stretch">
                    {t.image_url && (
                      <Image
                        src={t.image_url}
                        alt={t.name}
                        fill
                        sizes="(min-width: 640px) 180px, 104px"
                        className="object-cover object-[center_18%]"
                      />
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col py-1 pr-2 sm:py-3 sm:pr-4">
                    <h3 className="font-grotesk text-xl font-semibold leading-tight tracking-[-0.02em] sm:text-2xl">
                      {t.name}
                    </h3>
                    <p className="mt-1 text-sm text-v27-muted">{t.role}</p>
                    {t.talkTitle && (
                      <p className="mt-4 text-[15px] leading-relaxed">
                        <span className="text-[13px] text-v27-muted">
                          Intervento ·{" "}
                        </span>
                        {t.talkTitle}
                      </p>
                    )}
                    <Link
                      href={`/docenti/${t.slug}`}
                      className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-v27-orange-ink"
                    >
                      Profilo completo{" "}
                      <ArrowRight size={16} strokeWidth={2.25} aria-hidden />
                    </Link>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export function ContentSections({ c }: C) {
  return (
    <>
      {c.modules.length > 0 && (
        <Section id="programma" labelledBy="programma-t">
          <Reveal>
            <SectionHead
              id="programma-t"
              title={
                <>
                  {/* TODO(copy) */}
                  {c.modules.length} moduli. <Mark>Zero filler.</Mark>
                </>
              }
              aside={c.whatYouLearn}
            />
          </Reveal>
          <ol className="grid gap-3 md:grid-cols-2">
            {c.modules.map((m) => (
              <li key={m.num}>
                <Reveal className="h-full">
                  <article className="flex h-full gap-4 rounded-v27-card bg-v27-surface p-5 shadow-v27-ring sm:p-6">
                    <span className="grid size-11 flex-none place-items-center rounded-xl bg-v27-ink font-grotesk text-sm font-semibold text-v27-orange">
                      {m.num}
                    </span>
                    <div>
                      <h3 className="font-grotesk text-xl font-semibold leading-tight tracking-[-0.02em]">
                        {m.title}
                      </h3>
                      <p className="mt-2 text-[15px] leading-relaxed text-v27-muted">
                        {m.body}
                      </p>
                    </div>
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {c.outcomes.length > 0 && (
        <Section id="risultati" labelledBy="risultati-t">
          <Reveal>
            <SectionHead
              id="risultati-t"
              title={
                <>
                  Il giorno dopo, <Mark>sei un coach diverso.</Mark>
                </>
              }
            />
          </Reveal>
          <Reveal>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {c.outcomes.map((o) => (
                <li
                  key={o}
                  className="flex gap-3 rounded-v27-tile bg-v27-peach p-5 text-[15px] leading-relaxed"
                >
                  <Check
                    size={18}
                    strokeWidth={2.5}
                    className="mt-0.5 flex-none text-v27-orange-ink"
                    aria-hidden
                  />
                  {o}
                </li>
              ))}
            </ul>
          </Reveal>
        </Section>
      )}

      {(c.forWho.length > 0 || c.notFor.length > 0) && (
        <Section id="per-chi" labelledBy="per-chi-t">
          <Reveal>
            <SectionHead
              id="per-chi-t"
              title="Sii onesto con te stesso prima di iscriverti."
            />
          </Reveal>
          <div className="grid gap-4 lg:grid-cols-2">
            <Reveal className="h-full">
              <div className="h-full rounded-v27-card bg-v27-surface p-6 shadow-v27-ring sm:p-8">
                <h3 className="font-grotesk text-xl font-semibold">
                  Questo Master fa per te
                </h3>
                <ul className="mt-5 grid gap-3">
                  {c.forWho.map((x) => (
                    <li
                      key={x}
                      className="flex gap-3 text-[15px] leading-relaxed"
                    >
                      <Check
                        size={18}
                        strokeWidth={2.5}
                        className="mt-0.5 flex-none text-v27-orange-ink"
                        aria-hidden
                      />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal className="h-full">
              <div className="h-full rounded-v27-card bg-v27-ink p-6 text-white sm:p-8">
                <h3 className="font-grotesk text-xl font-semibold">
                  Non fa per te se
                </h3>
                <ul className="mt-5 grid gap-3">
                  {c.notFor.map((x) => (
                    <li
                      key={x}
                      className="flex gap-3 text-[15px] leading-relaxed text-white/80"
                    >
                      <X
                        size={18}
                        strokeWidth={2.5}
                        className="mt-0.5 flex-none text-white/50"
                        aria-hidden
                      />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </Section>
      )}

      {(c.included.length > 0 || c.faq.length > 0) && (
        <Section id="dettagli" labelledBy="incluso-t">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
            {c.included.length > 0 && (
              <Reveal>
                <h2
                  id="incluso-t"
                  className="font-grotesk text-[clamp(28px,3vw,40px)] font-semibold leading-none tracking-[-0.03em]"
                >
                  Tutto quello che serve. <Mark>Niente di superfluo.</Mark>
                </h2>
                <ul className="mt-7 grid gap-2">
                  {c.included.map((x) => (
                    <li
                      key={x}
                      className="flex gap-3 rounded-xl bg-v27-surface px-4 py-3 text-[15px] shadow-v27-ring"
                    >
                      <Check
                        size={18}
                        strokeWidth={2.5}
                        className="mt-0.5 flex-none text-v27-orange-ink"
                        aria-hidden
                      />
                      {x}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
            {c.faq.length > 0 && (
              <Reveal>
                <h2 className="font-grotesk text-[clamp(28px,3vw,40px)] font-semibold leading-none tracking-[-0.03em]">
                  Tutto quello che ti serve sapere.
                </h2>
                <p className="mt-3 text-[15px] text-v27-muted">
                  Non trovi risposta?{" "}
                  <a
                    href={MC_PAGE.contactHref}
                    className="font-semibold text-v27-orange-ink underline underline-offset-2"
                  >
                    Scrivici
                  </a>{" "}
                  — rispondiamo entro 24 ore.
                </p>
                <div className="mt-6">
                  <FaqList items={c.faq} />
                </div>
              </Reveal>
            )}
          </div>
        </Section>
      )}
    </>
  );
}
