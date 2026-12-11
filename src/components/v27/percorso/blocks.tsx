import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Layers,
} from "lucide-react";
import { COURSES, FIPE_SESSIONS } from "@/lib/constants/courses";
import { EDITION, type Cohort } from "@/lib/constants/edition";
import { getTeachersByCourse } from "@/lib/constants/teachers";
import { cn } from "@/lib/utils";
import { Reveal } from "../reveal";
import { Mark, SectionHead, Tag } from "../ui";
import { PATH } from "../home/content";
import s from "../v27.module.css";

const ROMAN = ["I", "II", "III"];
const AVATARS = 5;

/** Overlapping teacher faces + total count. */
function Faculty({ slug }: { slug: string }) {
  const teachers = getTeachersByCourse(slug);
  const faces = teachers.filter((t) => t.image_url).slice(0, AVATARS);
  return (
    <div className="flex items-center gap-3">
      <div className="flex -space-x-2.5">
        {faces.map((t) => (
          <span
            key={t.slug}
            className="relative size-9 overflow-hidden rounded-full bg-v27-peach ring-2 ring-white"
          >
            <Image
              src={t.image_url!}
              alt=""
              fill
              sizes="36px"
              className="object-cover object-[center_18%]"
            />
          </span>
        ))}
      </div>
      <span className="text-[13px] text-v27-muted">
        <b className="font-semibold text-v27-ink">{teachers.length} docenti</b>{" "}
        nel blocco
      </span>
    </div>
  );
}

/** The three blocks as equal cards, then the FIPE track as a wide row. */
export function BlockCards({ cohort = EDITION }: { cohort?: Cohort }) {
  const blocks = COURSES.filter((c) => c.type === "block").sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
  return (
    <section
      id="blocchi"
      aria-labelledby="blocchi-t"
      className="scroll-mt-24 pt-20 lg:pt-[110px]"
    >
      <Reveal>
        <SectionHead
          id="blocchi-t"
          title={
            <>
              FUNCTION. STRENGTH. <Mark>SCIENCE.</Mark>
            </>
          }
          aside={PATH.intro}
        />
      </Reveal>
      <Reveal className="grid gap-5 lg:grid-cols-3">
        {blocks.map((b, i) => (
          <article
            key={b.slug}
            className="group relative flex flex-col rounded-v27-card bg-v27-surface p-6 shadow-v27-ring transition duration-300 hover:-translate-y-1 hover:shadow-v27-lift sm:p-7"
          >
            <div className="flex items-start justify-between gap-3">
              <span
                className={cn(
                  s.badge,
                  "grid size-14 place-items-center rounded-v27-tile font-grotesk text-[22px] font-semibold",
                )}
              >
                {ROMAN[i]}
              </span>
              <Tag variant="white">{cohort.seasons[b.slug]}</Tag>
            </div>
            <p className="mt-6 text-[13px] font-medium text-v27-muted">
              {b.area} · {PATH.taglines[b.slug]}
            </p>
            <h3 className="mt-1 font-grotesk text-[34px] font-semibold leading-none tracking-[-0.03em]">
              <Link
                href={`/percorso/${b.slug}`}
                className="after:absolute after:inset-0 after:rounded-v27-card focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-v27-orange"
              >
                {b.blockName}
              </Link>
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed">{b.objective}</p>

            <ul className="mt-5 grid gap-2 text-sm">
              <li className="flex items-center gap-2.5">
                <CalendarDays
                  size={16}
                  strokeWidth={2.25}
                  className="text-v27-orange-ink"
                  aria-hidden
                />
                {b.duration} in presenza
              </li>
              <li className="flex items-center gap-2.5">
                <Layers
                  size={16}
                  strokeWidth={2.25}
                  className="text-v27-orange-ink"
                  aria-hidden
                />
                {b.curriculum.length} moduli nel programma
              </li>
            </ul>

            <div className="mt-auto pt-6">
            <div className="flex items-center justify-between gap-3 border-t border-dashed border-v27-line pt-5">
              <Faculty slug={b.slug} />
              <span
                aria-hidden
                className="grid size-10 flex-none place-items-center rounded-full bg-v27-canvas transition duration-300 group-hover:bg-v27-orange"
              >
                <ArrowRight size={17} strokeWidth={2.25} />
              </span>
            </div>
            </div>
          </article>
        ))}
      </Reveal>

      <Reveal className="mt-5">
        <Link
          href="/percorso/fipe-personal-trainer"
          className="group grid gap-5 rounded-v27-card bg-v27-ink p-6 text-white transition duration-300 hover:-translate-y-0.5 sm:p-7 lg:grid-cols-[auto_1fr_auto] lg:items-center lg:gap-8"
        >
          <span className="grid size-14 place-items-center rounded-v27-tile bg-white/10 font-grotesk text-lg font-semibold text-v27-orange">
            FIPE
          </span>
          <span>
            <span className="flex flex-wrap items-center gap-2">
              <b className="font-grotesk text-2xl font-semibold tracking-[-0.02em]">
                Personal Trainer FIPE
              </b>
              <Tag variant="orange">Inclusa nei pack PRO ed ELITE</Tag>
            </span>
            {/* TODO(copy): new summary line for the FIPE track. */}
            <span className="mt-1.5 block text-sm text-white/70">
              {FIPE_SESSIONS.length} sessioni da un weekend, una al termine di
              ogni blocco. Certificazione rilasciata dalla Federazione Italiana
              Pesistica.
            </span>
          </span>
          <span className="inline-flex items-center gap-2 text-sm font-medium">
            Scopri il programma
            <ArrowUpRight
              size={18}
              strokeWidth={2.25}
              className="transition-transform group-hover:rotate-45"
            />
          </span>
        </Link>
      </Reveal>
    </section>
  );
}
