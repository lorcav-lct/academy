import { Check, ChevronDown } from "lucide-react";
import {
  eventKey,
  eventStatus,
  monthKey,
  monthLabel,
  toDate,
  type CalendarEvent,
} from "@/lib/constants/calendar";
import { cn } from "@/lib/utils";
import { HashLink } from "../scroll";
import { EventRow, TYPE_DOT } from "./event-row";

const monthShort = new Intl.DateTimeFormat("it-IT", {
  month: "short",
  timeZone: "UTC",
});

function groupByMonth(events: CalendarEvent[]) {
  const map = new Map<string, CalendarEvent[]>();
  for (const e of events) {
    const k = monthKey(e.start);
    map.set(k, [...(map.get(k) ?? []), e]);
  }
  return [...map.entries()];
}

/** Every month of the season between first and last event (empty ones too). */
function seasonMonths(events: CalendarEvent[]): string[] {
  if (!events.length) return [];
  const first = toDate(`${monthKey(events[0].start)}-01`);
  const last = monthKey(events[events.length - 1].start);
  const out: string[] = [];
  const d = new Date(first);
  while (monthKey(d.toISOString()) <= last && out.length < 13) {
    out.push(monthKey(d.toISOString()));
    d.setUTCMonth(d.getUTCMonth() + 1);
  }
  return out;
}

/** Whole season at a glance: one column per month, a dot per event. */
export function MonthStrip({
  events,
  today,
}: {
  events: CalendarEvent[];
  today: string;
}) {
  const months = seasonMonths(events);
  const current = monthKey(today);
  return (
    <nav aria-label="Mesi della stagione" className="overflow-x-auto">
      <ol
        className="grid gap-1 sm:gap-1.5"
        style={{
          gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))`,
        }}
      >
        {months.map((m) => {
          const inMonth = events.filter((e) => monthKey(e.start) === m);
          const isNow = m === current;
          const isPast = m < current;
          const target = inMonth.every((e) => eventStatus(e, today) === "past")
            ? "#conclusi"
            : `#mese-${m}`;
          const label = monthShort.format(toDate(`${m}-01`)).replace(".", "");
          const body = (
            <>
              <span className="text-[11px] font-semibold uppercase tracking-wide">
                {label}
              </span>
              <span className="flex min-h-2 flex-wrap justify-center gap-1">
                {inMonth.map((e) => (
                  <span
                    key={e.id}
                    className={cn(
                      "size-2 rounded-full",
                      isNow ? "bg-v27-orange" : TYPE_DOT[e.type],
                    )}
                  />
                ))}
              </span>
            </>
          );
          const cls = cn(
            "flex h-[64px] flex-col items-center justify-center gap-2 rounded-[14px] transition-colors",
            isNow
              ? "bg-v27-ink text-white"
              : "bg-v27-surface shadow-v27-ring hover:bg-v27-peach",
            isPast && !isNow && "text-v27-muted opacity-70",
          );
          return (
            <li key={m}>
              {inMonth.length ? (
                <HashLink href={target as `#${string}`} className={cls}>
                  <span className="sr-only">
                    {monthLabel(m)}: {inMonth.length}{" "}
                    {inMonth.length === 1 ? "appuntamento" : "appuntamenti"}.
                  </span>
                  <span aria-hidden className="contents">
                    {body}
                  </span>
                </HashLink>
              ) : (
                <div className={cn(cls, "opacity-50")} aria-hidden>
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function MonthGroups({
  events,
  today,
  mine,
  idSuffix = "",
}: {
  events: CalendarEvent[];
  today: string;
  mine: Set<string>;
  idSuffix?: string;
}) {
  return (
    <div className="grid gap-10">
      {groupByMonth(events).map(([m, list]) => (
        <section
          key={m}
          id={`mese-${m}${idSuffix}`}
          aria-labelledby={`mese-${m}${idSuffix}-t`}
          className="scroll-mt-24 grid gap-3 lg:grid-cols-[200px_1fr] lg:gap-8"
        >
          <header className="lg:sticky lg:top-28 lg:self-start">
            <h2
              id={`mese-${m}${idSuffix}-t`}
              className="font-grotesk text-2xl font-semibold tracking-[-0.02em]"
            >
              {monthLabel(m)}
            </h2>
            <p className="text-[13px] text-v27-muted">
              {list.length}{" "}
              {list.length === 1 ? "appuntamento" : "appuntamenti"}
            </p>
          </header>
          <ol className="grid gap-3">
            {list.map((e) => (
              <EventRow
                key={e.id}
                e={e}
                status={eventStatus(e, today)}
                mine={mine.has(eventKey(e))}
              />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

/**
 * Chronological agenda grouped by month. Past events fold into one closed
 * block on top, so the next appointment is the first thing in the list.
 */
export function Agenda({
  events,
  today,
  mine,
}: {
  events: CalendarEvent[];
  today: string;
  mine: Set<string>;
}) {
  const past = events.filter((e) => eventStatus(e, today) === "past");
  const next = events.filter((e) => eventStatus(e, today) !== "past");
  return (
    <div className="grid gap-10">
      {past.length > 0 && (
        <details id="conclusi" className="group scroll-mt-24 rounded-v27-tile bg-v27-surface shadow-v27-ring">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-2.5">
              <Check size={17} strokeWidth={2.5} className="text-v27-orange-ink" aria-hidden />
              Appuntamenti conclusi
              <span className="text-v27-muted">({past.length})</span>
            </span>
            <ChevronDown
              size={18}
              strokeWidth={2.5}
              aria-hidden
              className="transition-transform group-open:rotate-180"
            />
          </summary>
          <div className="border-t border-v27-line p-3 pt-6 sm:p-5 sm:pt-8">
            <MonthGroups events={past} today={today} mine={mine} idSuffix="-c" />
          </div>
        </details>
      )}
      {next.length > 0 && <MonthGroups events={next} today={today} mine={mine} />}
    </div>
  );
}
