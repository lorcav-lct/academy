import Link from "next/link";
import {
  ArrowRight,
  CalendarPlus,
  Check,
  Clock,
  MapPin,
  Ticket,
} from "lucide-react";
import {
  dateParts,
  EVENT_TYPE_LABEL,
  type CalendarEvent,
  type CalendarEventType,
  type EventStatus,
} from "@/lib/constants/calendar";
import { cn } from "@/lib/utils";
import { Dot, Tag } from "../ui";

/** Date tile colour per event type — same legend everywhere on the page. */
export const TYPE_TILE: Record<CalendarEventType, string> = {
  block: "bg-v27-orange text-v27-ink",
  fipe: "bg-v27-ink text-white",
  masterclass: "bg-v27-peach text-v27-ink",
};

export const TYPE_DOT: Record<CalendarEventType, string> = {
  block: "bg-v27-orange",
  fipe: "bg-v27-ink",
  masterclass: "bg-v27-orange/40 ring-1 ring-v27-orange",
};

export function icsHref(e: CalendarEvent) {
  return `/calendario/ics?evento=${encodeURIComponent(e.id)}&edizione=${e.cohort}`;
}

/** Venue/time line; falls back to the enrollee notice when unknown. */
export function EventMeta({
  e,
  className,
}: {
  e: CalendarEvent;
  className?: string;
}) {
  return (
    <div
      className={cn("flex flex-wrap gap-x-4 gap-y-1 text-[13px]", className)}
    >
      <span className="inline-flex items-center gap-1.5">
        <Clock size={14} strokeWidth={2.25} aria-hidden />
        {e.schedule?.length
          ? e.schedule.join(" · ")
          : "Orari comunicati agli iscritti"}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <MapPin size={14} strokeWidth={2.25} aria-hidden />
        {e.location ?? "Sede comunicata agli iscritti"}
      </span>
    </div>
  );
}

/** One agenda line: date tile, title + meta, status and quick actions. */
export function EventRow({
  e,
  status,
  mine,
}: {
  e: CalendarEvent;
  status: EventStatus;
  mine: boolean;
}) {
  const d = dateParts(e);
  const past = status === "past";
  return (
    <li
      id={e.id}
      className={cn(
        "group relative grid scroll-mt-28 grid-cols-[76px_1fr] items-center gap-4 rounded-v27-tile bg-v27-surface p-3 shadow-v27-ring transition duration-200 hover:shadow-v27-lift sm:grid-cols-[84px_1fr_auto] sm:gap-5 sm:p-3.5",
        status === "live" && "shadow-[0_0_0_2px_#f09226]",
      )}
    >
      <div
        className={cn(
          "grid h-[72px] place-content-center rounded-[14px] text-center sm:h-[80px]",
          past ? "bg-v27-canvas text-v27-muted" : TYPE_TILE[e.type],
        )}
      >
        <span className="whitespace-nowrap font-grotesk text-[20px] font-semibold leading-none tracking-[-0.03em] sm:text-[23px]">
          {d.days}
        </span>
        <span className="mt-1 text-[11px] font-semibold uppercase tracking-wide">
          {d.month}
        </span>
        <span className="text-[11px] capitalize opacity-75">{d.weekdays}</span>
      </div>

      <div className={cn("min-w-0", past && "opacity-60")}>
        <div className="mb-1 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-v27-muted">
            <span
              aria-hidden
              className={cn("size-2 rounded-full", TYPE_DOT[e.type])}
            />
            {EVENT_TYPE_LABEL[e.type]}
          </span>
          {status === "live" && (
            <Tag variant="orange" className="py-0.5">
              <Dot className="bg-v27-ink" /> In corso
            </Tag>
          )}
          {past && (
            <span className="inline-flex items-center gap-1 text-xs text-v27-muted">
              <Check size={13} strokeWidth={2.5} aria-hidden /> Concluso
            </span>
          )}
          {e.provisional && (
            <Tag variant="white" className="py-0.5">
              Provvisorio
            </Tag>
          )}
        </div>
        <h3 className="font-grotesk text-lg font-semibold leading-tight tracking-[-0.01em] sm:text-xl">
          <Link
            href={e.href}
            className="after:absolute after:inset-0 after:rounded-v27-tile focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-v27-orange"
          >
            {e.title}
          </Link>
        </h3>
        <p className="mt-0.5 text-[13px] text-v27-muted">{e.subtitle}</p>
        <EventMeta e={e} className="mt-2 text-v27-muted max-sm:hidden" />
      </div>

      <div className="relative z-10 col-span-2 flex items-center justify-between gap-2 border-t border-dashed border-v27-line pt-3 sm:col-span-1 sm:border-0 sm:pt-0">
        {mine ? (
          <Tag variant="ink">
            <Ticket size={13} strokeWidth={2.25} aria-hidden /> Il tuo biglietto
          </Tag>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          {!past && (
            <a
              href={icsHref(e)}
              aria-label={`Aggiungi ${e.title} al calendario`}
              title="Aggiungi al calendario"
              className="grid size-10 place-items-center rounded-full bg-v27-canvas transition-colors hover:bg-v27-peach focus-visible:outline-2 focus-visible:outline-v27-orange"
            >
              <CalendarPlus size={17} strokeWidth={2.25} />
            </a>
          )}
          <span
            aria-hidden
            className="grid size-10 place-items-center rounded-full bg-v27-canvas transition duration-200 group-hover:translate-x-0.5 group-hover:bg-v27-orange"
          >
            <ArrowRight size={17} strokeWidth={2.25} />
          </span>
        </div>
      </div>
    </li>
  );
}
