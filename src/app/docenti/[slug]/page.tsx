import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Mic } from "lucide-react";
import { TEACHERS } from "@/lib/constants/teachers";
import { CONTAINER, Mark, SectionHead } from "@/components/v27/ui";
import { PageHeader } from "@/components/v27/page-blocks";
import {
  courseRef,
  TeacherCard,
  type CourseRef,
} from "@/components/v27/docenti/teacher-card";

/** Teacher page — replaces the legacy TeacherModal on /docenti. */
export const dynamicParams = false;

export function generateStaticParams() {
  return TEACHERS.map((t) => ({ slug: t.slug }));
}

type Props = { params: Promise<{ slug: string }> };

const find = (slug: string) => TEACHERS.find((t) => t.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = find((await params).slug);
  if (!t) return {};
  return {
    title: `${t.name} — Docente`,
    description: `${t.name}, ${t.role}. Docente della Lacertosus Academy.`,
    alternates: { canonical: `/docenti/${t.slug}` },
  };
}

export default async function TeacherPage({ params }: Props) {
  const t = find((await params).slug);
  if (!t) notFound();

  const refs = t.courses
    .map(courseRef)
    .filter((r): r is CourseRef => r !== null);
  const colleagues = TEACHERS.filter(
    (o) => o.slug !== t.slug && o.courses.some((c) => t.courses.includes(c)),
  ).slice(0, 5);

  return (
    <div data-design="v27" className="text-v27-ink">
      <div className={`${CONTAINER} pb-24`}>
        <PageHeader
          back={{ href: "/docenti", label: "Tutti i docenti" }}
          eyebrow={refs.map((r) => r.label).join(" · ") || "Docente"}
          title={t.name}
          lead={t.role}
          aside={
            t.image_url ? (
              <div className="relative mx-auto aspect-[4/5] w-full max-w-[420px] overflow-hidden rounded-v27-card bg-v27-peach shadow-v27-ring lg:mx-0 lg:ml-auto">
                <Image
                  src={t.image_url}
                  alt={t.name}
                  fill
                  priority
                  sizes="(min-width: 1024px) 420px, 90vw"
                  className="object-cover object-[center_15%]"
                />
              </div>
            ) : undefined
          }
        />

        <div className="mt-14 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <section
            aria-labelledby="bio-t"
            className="rounded-v27-card bg-v27-surface p-7 shadow-v27-ring sm:p-9"
          >
            <h2
              id="bio-t"
              className="font-grotesk text-2xl font-semibold tracking-[-0.02em]"
            >
              Profilo
            </h2>
            <p className="mt-4 text-[16px] leading-[1.75] text-v27-muted">
              {t.bio}
            </p>
          </section>

          <div className="grid content-start gap-5">
            {t.talkTitle && (
              <section
                aria-labelledby="talk-t"
                className="rounded-v27-card bg-v27-ink p-7 text-white sm:p-8"
              >
                <h2
                  id="talk-t"
                  className="inline-flex items-center gap-2 text-[13px] font-medium text-white/60"
                >
                  <Mic
                    size={15}
                    strokeWidth={2.25}
                    className="text-v27-orange"
                    aria-hidden
                  />
                  Intervento in Academy
                </h2>
                <p className="mt-3 font-grotesk text-[22px] font-semibold leading-snug tracking-[-0.01em]">
                  {t.talkTitle}
                </p>
              </section>
            )}
            {refs.length > 0 && (
              <section
                aria-labelledby="teaches-t"
                className="rounded-v27-card bg-v27-surface p-7 shadow-v27-ring sm:p-8"
              >
                <h2
                  id="teaches-t"
                  className="text-[13px] font-medium text-v27-muted"
                >
                  Insegna in
                </h2>
                <ul className="mt-3 grid gap-2">
                  {refs.map((r) => (
                    <li key={r.href}>
                      <Link
                        href={r.href}
                        className="group flex items-center justify-between gap-3 rounded-xl bg-v27-canvas px-4 py-3 transition-colors hover:bg-v27-peach"
                      >
                        <span>
                          <span className="block text-xs text-v27-muted">
                            {r.type}
                          </span>
                          <b className="font-semibold">{r.label}</b>
                        </span>
                        <ArrowRight
                          size={17}
                          strokeWidth={2.25}
                          className="flex-none transition-transform group-hover:translate-x-0.5"
                          aria-hidden
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>

        {colleagues.length > 0 && (
          <section aria-labelledby="colleghi-t" className="pt-20 lg:pt-[110px]">
            <SectionHead
              id="colleghi-t"
              title={
                <>
                  Insegna <Mark>insieme a.</Mark>
                </>
              }
            />
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
              {colleagues.map((c) => (
                <li key={c.slug} className="grid">
                  <TeacherCard t={c} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
