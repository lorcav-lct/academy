import Image from "next/image";
import Link from "next/link";
import type { Teacher } from "@/lib/constants/teachers";
import { WORKSHOPS } from "@/lib/constants/workshops";

export type CourseRef = { label: string; href: string; type: string };

const BLOCKS: Record<string, string> = {
  function: "FUNCTION",
  strength: "STRENGTH",
  science: "SCIENCE",
};

/** Where a teacher teaches: block page or masterclass page. */
export function courseRef(slug: string): CourseRef | null {
  if (BLOCKS[slug]) {
    return {
      label: BLOCKS[slug],
      href: `/percorso/${slug}`,
      type: "Blocco formativo",
    };
  }
  const w = WORKSHOPS.find((x) => x.slug === slug && !x.hidden);
  if (w)
    return {
      label: w.title,
      href: `/masterclass/${slug}`,
      type: "Masterclass",
    };
  return null;
}

export const WORKSHOP_SLUGS = new Set(WORKSHOPS.map((w) => w.slug));

/** Photo card linking to the teacher page; shows where they teach. */
export function TeacherCard({
  t,
  priority,
}: {
  t: Teacher;
  priority?: boolean;
}) {
  const refs = t.courses
    .map(courseRef)
    .filter((r): r is CourseRef => r !== null);
  return (
    <Link
      href={`/docenti/${t.slug}`}
      className="group flex min-w-0 flex-col rounded-v27-card bg-v27-surface p-3 shadow-v27-ring transition duration-300 hover:-translate-y-1 hover:shadow-v27-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-v27-orange"
    >
      <span className="relative block aspect-square overflow-hidden rounded-2xl bg-v27-peach">
        {t.image_url && (
          <Image
            src={t.image_url}
            alt={t.name}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 260px, (min-width: 640px) 30vw, 45vw"
            className="object-cover object-[center_18%] transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </span>
      <span className="mx-1 mt-3.5 block text-base font-semibold leading-tight">
        {t.name}
      </span>
      <span className="mx-1 mt-1 line-clamp-2 text-xs leading-normal text-v27-muted">
        {t.role}
      </span>
      {refs.length > 0 && (
        <span className="mx-1 mt-3 flex flex-wrap gap-1">
          {refs.slice(0, 2).map((r) => (
            <span
              key={r.href}
              className="max-w-full truncate rounded-md bg-v27-peach px-2 py-0.5 text-[11px] font-medium"
            >
              {r.label}
            </span>
          ))}
        </span>
      )}
    </Link>
  );
}
