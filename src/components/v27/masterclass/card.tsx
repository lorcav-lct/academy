import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock } from "lucide-react";
import { getTeacherBySlug, type Teacher } from "@/lib/constants/teachers";
import type { MasterclassOffer } from "@/lib/masterclass/offer";
import { cn } from "@/lib/utils";
import { masterclassDomain } from "@/lib/constants/masterclass-content";
import { Tag } from "../ui";
import { Price } from "../packs/pack-ui";

export function teachersOf(slugs: string[]): Teacher[] {
  return slugs.map((s) => getTeacherBySlug(s)).filter((t): t is Teacher => !!t);
}

/** Date status as a tag; nothing for far-away dates. */
export function StatusTag({ offer }: { offer: MasterclassOffer }) {
  switch (offer.status) {
    case "past":
      // TODO(copy)
      return <Tag variant="ink">Edizione conclusa</Tag>;
    case "live":
      return <Tag variant="orange">In corso</Tag>;
    case "tbd":
      return <Tag variant="white">Data in arrivo</Tag>;
    default:
      if (offer.daysLeft === undefined || offer.daysLeft > 90) return null;
      return (
        <Tag variant="white">
          {offer.daysLeft === 0
            ? "Oggi"
            : offer.daysLeft === 1
              ? "Domani"
              : `Tra ${offer.daysLeft} giorni`}
        </Tag>
      );
  }
}

/** Faculty photos side by side (one or two teachers). */
export function FacultyPhotos({
  teachers,
  sizes,
  priority,
  muted,
}: {
  teachers: Teacher[];
  sizes: string;
  priority?: boolean;
  muted?: boolean;
}) {
  const shown = teachers.filter((t) => t.image_url).slice(0, 2);
  return (
    <span
      className={cn(
        "grid h-full w-full",
        shown.length > 1 ? "grid-cols-2 gap-0.5" : "grid-cols-1",
      )}
    >
      {shown.map((t) => (
        <span key={t.slug} className="relative block overflow-hidden">
          <Image
            src={t.image_url as string}
            alt={t.name}
            fill
            priority={priority}
            sizes={sizes}
            className={cn(
              "object-cover object-[center_18%] transition-transform duration-500 group-hover:scale-105",
              muted && "grayscale",
            )}
          />
        </span>
      ))}
    </span>
  );
}

/** Listing card: who, what, when and how much — the whole card links. */
export function MasterclassCard({
  offer,
  priority,
}: {
  offer: MasterclassOffer;
  priority?: boolean;
}) {
  const w = offer.workshop;
  const teachers = teachersOf(w.teacherSlugs);
  const past = offer.status === "past";
  return (
    <article className="group relative flex h-full flex-col rounded-v27-card bg-v27-surface p-3 shadow-v27-ring transition duration-300 hover:-translate-y-1 hover:shadow-v27-lift">
      <div className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-v27-peach">
        <FacultyPhotos
          teachers={teachers}
          priority={priority}
          muted={past}
          sizes="(min-width: 1024px) 440px, (min-width: 640px) 45vw, 92vw"
        />
        <span className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <StatusTag offer={offer} />
        </span>
      </div>
      <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
        <p className="text-xs font-medium text-v27-orange-ink">
          {masterclassDomain(w)}
        </p>
        <h3 className="mt-1.5 font-grotesk text-[22px] font-semibold leading-tight tracking-[-0.02em]">
          <Link
            href={`/masterclass/${w.slug}`}
            className="after:absolute after:inset-0 after:rounded-v27-card focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-v27-orange"
          >
            {w.title}
          </Link>
        </h3>
        <p className="mt-1 text-sm font-medium">{w.trainerLabel}</p>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-v27-muted">
          {w.focus}
        </p>
        <dl className="mt-4 grid gap-1.5 text-[13px]">
          <div className="flex items-center gap-2">
            <CalendarDays
              size={15}
              strokeWidth={2.25}
              className="flex-none text-v27-orange-ink"
              aria-hidden
            />
            <dt className="sr-only">Data</dt>
            <dd className={cn(past && "text-v27-muted line-through")}>
              {w.date}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <Clock
              size={15}
              strokeWidth={2.25}
              className="flex-none text-v27-orange-ink"
              aria-hidden
            />
            <dt className="sr-only">Durata</dt>
            <dd>{w.duration}</dd>
          </div>
        </dl>
        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between gap-3 border-t border-v27-line pt-4">
            {offer.pricing ? (
              <Price pricing={offer.pricing} size="md" />
            ) : (
              // TODO(copy)
              <span className="text-[15px] font-semibold">
                Prezzo in arrivo
              </span>
            )}
            <span
              aria-hidden
              className="grid size-11 flex-none place-items-center rounded-full bg-v27-ink text-white transition-colors group-hover:bg-v27-orange group-hover:text-v27-ink"
            >
              <ArrowRight size={18} strokeWidth={2.25} />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
