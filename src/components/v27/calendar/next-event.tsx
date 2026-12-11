import Link from "next/link";
import { ArrowRight, CalendarPlus, PartyPopper } from "lucide-react";
import {
  dateLabel,
  dateParts,
  daysUntil,
  EVENT_TYPE_LABEL,
  type CalendarEvent,
} from "@/lib/constants/calendar";
import { cn } from "@/lib/utils";
import { buttonClass, display, Dot, ICON, Tag } from "../ui";
import { EventMeta, icsHref, TYPE_DOT } from "./event-row";

function countdown(days: number, live: boolean): string {
  if (live) return "In corso";
  if (days === 0) return "Oggi";
  if (days === 1) return "Domani";
  if (days < 14) return `Tra ${days} giorni`;
  const weeks = Math.round(days / 7);
  return weeks < 9
    ? `Tra ${weeks} settimane`
    : `Tra ${Math.round(days / 30)} mesi`;
}

/**
 * The one thing an enrollee opens the page for: when and where is the next
 * appointment. Ink panel + progress on the edition's path (blocks + FIPE).
 */
export function NextEvent({
  next,
  after,
  today,
  done,
  total,
  linkBase = "",
}: {
  next: CalendarEvent | undefined;
  after: CalendarEvent[];
  today: string;
  done: number;
  total: number;
  /** Page hosting the agenda anchors ("" = this page). */
  linkBase?: string;
}) {
  if (!next) {
    return (
      <div className="flex items-center gap-4 rounded-v27-card bg-v27-ink p-7 text-white">
        <PartyPopper className="text-v27-orange" size={32} strokeWidth={1.75} />
        <p className="text-[15px]">
          Non ci sono altri appuntamenti in programma per questa selezione.
        </p>
      </div>
    );
  }

  const days = daysUntil(next, today);
  const live = days <= 0;
  const d = dateParts(next);
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr]">
      <article className="relative overflow-hidden rounded-v27-card bg-v27-ink p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Tag className="bg-white/10 text-white">
            <Dot /> Prossimo appuntamento
          </Tag>
          <Tag variant="orange">{countdown(days, live)}</Tag>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-[auto_1fr] sm:items-end">
          <div>
            <div
              className={display("text-[clamp(56px,8vw,96px)] text-v27-orange")}
            >
              {d.days}
            </div>
            <div className="mt-2 text-lg font-semibold capitalize">
              {d.weekdays} · {dateLabel(next).replace(/^[\d–]+\s/, "")}
            </div>
          </div>
          <div className="sm:pb-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/70">
              <span
                aria-hidden
                className={cn(
                  "size-2 rounded-full",
                  next.type === "fipe" ? "bg-white" : TYPE_DOT[next.type],
                )}
              />
              {EVENT_TYPE_LABEL[next.type]}
            </span>
            <h2 className="mt-1 font-grotesk text-[30px] font-semibold leading-[1.05] tracking-[-0.02em] sm:text-[36px]">
              {next.title}
            </h2>
            <p className="mt-1 text-sm text-white/70">{next.subtitle}</p>
          </div>
        </div>
        <EventMeta e={next} className="mt-6 text-white/80" />
        <div className="mt-7 flex flex-wrap gap-3">
          <a href={icsHref(next)} className={buttonClass("orange")}>
            <CalendarPlus {...ICON} /> Aggiungi al calendario
          </a>
          <Link href={next.href} className={buttonClass("ghost")}>
            Programma <ArrowRight {...ICON} />
          </Link>
        </div>
      </article>

      <aside className="grid content-start gap-3 rounded-v27-card bg-v27-surface p-6 shadow-v27-ring sm:p-7">
        {total > 0 && (
          <div>
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-semibold">
                Avanzamento del percorso
              </h3>
              <span className="font-grotesk text-2xl font-semibold">
                {done}
                <span className="text-base text-v27-muted">/{total}</span>
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${done} weekend su ${total} completati`}
              className="mt-3 flex gap-1"
            >
              {Array.from({ length: total }, (_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-2.5 flex-1 rounded-full",
                    i < done ? "bg-v27-orange" : "bg-v27-canvas",
                  )}
                />
              ))}
            </div>
            <p className="mt-2 text-xs text-v27-muted">
              Weekend di blocchi e sessioni FIPE già svolti
            </p>
          </div>
        )}
        {after.length > 0 && (
          <div
            className={cn(
              total > 0 && "mt-3 border-t border-dashed border-v27-line pt-5",
            )}
          >
            <h3 className="mb-3 text-sm font-semibold">Subito dopo</h3>
            <ul className="grid gap-2">
              {after.map((e) => {
                const p = dateParts(e);
                return (
                  <li key={e.id}>
                    <Link
                      href={`${linkBase}#${e.id}`}
                      className="flex items-center gap-3 rounded-xl bg-v27-canvas px-3 py-2.5 text-sm transition-colors hover:bg-v27-peach"
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "size-2 flex-none rounded-full",
                          TYPE_DOT[e.type],
                        )}
                      />
                      <b className="w-[74px] flex-none font-semibold">
                        {p.days} {p.month}
                      </b>
                      <span className="truncate">{e.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}
