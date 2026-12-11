import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Layers,
  Users,
} from "lucide-react";
import type { Course } from "@/lib/constants/courses";
import { EDITION } from "@/lib/constants/edition";
import { getTeachersByCourse } from "@/lib/constants/teachers";
import { Reveal } from "../reveal";
import { ButtonLink, ICON, Mark, SectionHead } from "../ui";
import { PageHeader } from "../page-blocks";
import { PATH } from "../home/content";

const ROMAN = ["I", "II", "III"];

/** Key facts + the two actions, as the header's right column. */
function FactsCard({ course }: { course: Course }) {
  const teachers = getTeachersByCourse(course.slug).length;
  const rows = [
    {
      Icon: CalendarDays,
      label: "Quando",
      value: `${EDITION.seasons[course.slug]} · ${course.duration}`,
    },
    {
      Icon: Layers,
      label: "Programma",
      value: `${course.curriculum.length} moduli`,
    },
    { Icon: Users, label: "Docenti", value: `${teachers} specialisti` },
  ];
  return (
    <div className="rounded-v27-card bg-v27-surface p-6 shadow-v27-ring sm:p-7">
      <dl className="grid gap-3">
        {rows.map(({ Icon, label, value }) => (
          <div
            key={label}
            className="flex items-center gap-4 rounded-xl bg-v27-canvas px-4 py-3"
          >
            <Icon
              size={18}
              strokeWidth={2.25}
              className="flex-none text-v27-orange-ink"
              aria-hidden
            />
            <dt className="w-24 flex-none text-[13px] text-v27-muted">
              {label}
            </dt>
            <dd className="text-[15px] font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        <ButtonLink href="/pack" variant="orange">
          Vedi i Pack <ArrowRight {...ICON} />
        </ButtonLink>
        <ButtonLink
          href={`/calendario?edizione=${EDITION.number}&tipo=block`}
          variant="white"
        >
          Le date
        </ButtonLink>
      </div>
    </div>
  );
}

export function BlockDetail({
  course,
  prev,
  next,
}: {
  course: Course;
  prev: Course | null;
  next: Course | null;
}) {
  const teachers = getTeachersByCourse(course.slug);
  const roman = ROMAN[course.blockNumber - 1];

  return (
    <>
      <PageHeader
        back={{ href: "/percorso", label: "Il Percorso" }}
        eyebrow={`Blocco ${roman} · ${PATH.taglines[course.slug]}`}
        title={
          <>
            <Mark>{course.blockName}</Mark>
          </>
        }
        lead={
          <>
            <b className="font-semibold text-v27-ink">{course.area}.</b>{" "}
            {course.objective}
          </>
        }
        aside={<FactsCard course={course} />}
      />

      {/* Programme: description left (sticky), numbered modules right */}
      <section
        aria-labelledby="programma-t"
        className="scroll-mt-24 pt-20 lg:pt-[110px]"
      >
        <div className="grid items-start gap-8 lg:grid-cols-[380px_1fr] lg:gap-12">
          <Reveal className="lg:sticky lg:top-28">
            <h2
              id="programma-t"
              className="font-grotesk text-[clamp(32px,3.6vw,48px)] font-semibold leading-none tracking-[-0.035em]"
            >
              Il programma.
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-v27-muted">
              {course.description}
            </p>
          </Reveal>
          <Reveal>
            <ol className="grid gap-3">
              {course.curriculum.map((item, i) => (
                <li
                  key={item}
                  className="grid grid-cols-[48px_1fr] gap-4 rounded-v27-tile bg-v27-surface p-4 shadow-v27-ring sm:p-5"
                >
                  <span className="grid size-12 place-items-center rounded-xl bg-v27-ink font-grotesk text-base font-semibold text-v27-orange">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <b className="block text-base font-semibold leading-snug">
                      {item}
                    </b>
                    {course.curriculumDescs[i] && (
                      <span className="mt-1 block text-sm leading-relaxed text-v27-muted">
                        {course.curriculumDescs[i]}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* Faculty */}
      <section
        aria-labelledby="docenti-t"
        className="scroll-mt-24 pt-20 lg:pt-[110px]"
      >
        <Reveal>
          <SectionHead
            id="docenti-t"
            title={
              <>
                {teachers.length} docenti per <Mark>{course.blockName}.</Mark>
              </>
            }
            aside={`Ricercatori universitari, professionisti e operatori sul campo. Ogni docente del blocco ${course.title} porta competenza specialistica e applicazione pratica diretta sui propri argomenti.`}
          />
        </Reveal>
        <Reveal className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {teachers.map((t) => (
            <Link
              key={t.slug}
              href={`/docenti/${t.slug}`}
              className="group flex flex-col rounded-v27-card bg-v27-surface p-3 shadow-v27-ring transition duration-300 hover:-translate-y-1 hover:shadow-v27-lift"
            >
              <span className="relative block aspect-square overflow-hidden rounded-2xl bg-v27-peach">
                {t.image_url && (
                  <Image
                    src={t.image_url}
                    alt={t.name}
                    fill
                    sizes="(min-width: 1024px) 300px, 45vw"
                    className="object-cover object-[center_18%] transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </span>
              <span className="mx-1 mt-3.5 block text-base font-semibold">
                {t.name}
              </span>
              {t.talkTitle && (
                <span className="mx-1 mt-1 line-clamp-3 text-[13px] leading-snug text-v27-muted">
                  {t.talkTitle}
                </span>
              )}
            </Link>
          ))}
        </Reveal>
      </section>

      {/* Prev / next block */}
      <nav
        aria-label="Altri blocchi"
        className="mt-20 grid gap-3 sm:grid-cols-2 lg:mt-[110px]"
      >
        {prev ? (
          <Link
            href={`/percorso/${prev.slug}`}
            className="group flex items-center gap-4 rounded-v27-card bg-v27-surface p-6 shadow-v27-ring transition hover:shadow-v27-lift"
          >
            <ArrowLeft
              size={20}
              strokeWidth={2.25}
              className="transition-transform group-hover:-translate-x-1"
              aria-hidden
            />
            <span>
              <span className="block text-[13px] text-v27-muted">
                Blocco precedente
              </span>
              <b className="font-grotesk text-2xl font-semibold">
                {prev.blockName}
              </b>
            </span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        {next ? (
          <Link
            href={`/percorso/${next.slug}`}
            className="group flex items-center justify-end gap-4 rounded-v27-card bg-v27-ink p-6 text-right text-white transition hover:-translate-y-0.5"
          >
            <span>
              <span className="block text-[13px] text-white/60">
                Blocco successivo
              </span>
              <b className="font-grotesk text-2xl font-semibold">
                {next.blockName}
              </b>
            </span>
            <ArrowRight
              size={20}
              strokeWidth={2.25}
              className="text-v27-orange transition-transform group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
        ) : (
          <Link
            href="/percorso/fipe-personal-trainer"
            className="group flex items-center justify-end gap-4 rounded-v27-card bg-v27-ink p-6 text-right text-white transition hover:-translate-y-0.5"
          >
            <span>
              <span className="block text-[13px] text-white/60">
                Nei pack PRO ed ELITE
              </span>
              <b className="font-grotesk text-2xl font-semibold">
                Personal Trainer FIPE
              </b>
            </span>
            <ArrowRight
              size={20}
              strokeWidth={2.25}
              className="text-v27-orange transition-transform group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
        )}
      </nav>
    </>
  );
}
