import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import {
  CalendarPlus,
  Download,
  Info,
  LogIn,
  Mail,
  Ticket,
} from "lucide-react";
import {
  accessibleEventKeys,
  eventKey,
  runningCohort,
  eventStatus,
  getCalendar,
  todayInRome,
  undatedMasterclasses,
  type CalendarEventType,
} from "@/lib/constants/calendar";
import { COHORTS } from "@/lib/constants/edition";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getCatalog } from "@/lib/catalog/server";
import { cn } from "@/lib/utils";
import {
  buttonClass,
  CONTAINER,
  display,
  ICON,
  Mark,
  Tag,
} from "@/components/v27/ui";
import { NextEvent } from "@/components/v27/calendar/next-event";
import { FilterPill } from "@/components/v27/page-blocks";
import {
  Agenda,
  MonthStrip,
} from "@/components/v27/calendar/agenda";
import { TYPE_DOT } from "@/components/v27/calendar/event-row";

export const metadata: Metadata = {
  title: "Calendario",
  description:
    "Tutte le date della Lacertosus Academy: weekend dei blocchi FUNCTION, STRENGTH e SCIENCE, sessioni FIPE e masterclass. Aggiungile al tuo calendario.",
  alternates: { canonical: "/calendario" },
};

const TYPES: { key: CalendarEventType | "tutto"; label: string }[] = [
  { key: "tutto", label: "Tutto" },
  { key: "block", label: "Blocchi" },
  { key: "fipe", label: "FIPE" },
  { key: "masterclass", label: "Masterclass" },
];

type Search = { edizione?: string; tipo?: string; vista?: string };
type Props = { searchParams: Promise<Search> };

type TicketRef = { course_id: string | null; edition?: string | null };

async function userTickets(): Promise<TicketRef[] | null> {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    // "*": `edition` only exists once migration 034 is applied.
    const { data } = await supabase
      .from("tickets")
      .select("*")
      .eq("user_id", user.id);
    return (data ?? []) as TicketRef[];
  } catch {
    return null;
  }
}

export default async function CalendarPage({ searchParams }: Props) {
  const sp = await searchParams;
  const today = todayInRome();
  const catalog = await getCatalog();
  const running = runningCohort(today, catalog);
  const cohort = COHORTS.find((c) => c.number === sp.edizione) ?? running;
  const type = TYPES.some((t) => t.key === sp.tipo) ? sp.tipo! : "tutto";

  const tickets = await userTickets();
  const loggedIn = tickets !== null;
  const mine = accessibleEventKeys(tickets ?? []);
  const onlyMine = loggedIn && sp.vista === "miei";

  const all = getCalendar(cohort.number, catalog);
  const events = all.filter(
    (e) =>
      (type === "tutto" || e.type === type) && (!onlyMine || mine.has(eventKey(e))),
  );
  const upcoming = events.filter((e) => eventStatus(e, today) !== "past");
  const path = all.filter((e) => e.type !== "masterclass");
  const done = path.filter((e) => eventStatus(e, today) === "past").length;
  const provisional = all.some((e) => e.provisional);
  const tbd =
    type === "tutto" || type === "masterclass" ? undatedMasterclasses(cohort.number, catalog)
      : [];

  const host = (await headers()).get("host") ?? "academy.lacertosus.com";
  const feedPath = `/calendario/ics?edizione=${cohort.number}`;
  const webcal = `webcal://${host}${feedPath}`;
  const google = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`;

  const href = (patch: Search) => {
    const q = new URLSearchParams();
    const next = {
      edizione: cohort.number,
      tipo: type,
      vista: onlyMine ? "miei" : undefined,
      ...patch,
    };
    if (next.edizione !== running.number)
      q.set("edizione", next.edizione!);
    if (next.tipo && next.tipo !== "tutto") q.set("tipo", next.tipo);
    if (next.vista) q.set("vista", next.vista);
    const s = q.toString();
    return s ? `/calendario?${s}` : "/calendario";
  };

  return (
    <div data-design="v27" className="text-v27-ink">
      <div className={cn(CONTAINER, "pb-24 pt-8 lg:pt-12")}>
        {/* Header: title left, subscribe actions right */}
        <header className="mb-8 flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <Tag>Calendario · Edizione {cohort.label}</Tag>
            <h1 className={display("mt-4 text-[clamp(34px,5.4vw,76px)]")}>
              Tutte le date, <Mark>in un colpo d&apos;occhio.</Mark>
            </h1>
          </div>
          <div className="flex flex-wrap gap-2.5 xl:flex-none xl:flex-nowrap">
            <a href={webcal} className={buttonClass("ink")}>
              <CalendarPlus {...ICON} /> Iscriviti al calendario
            </a>
            <a
              href={google}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass("white")}
            >
              Google Calendar
            </a>
            <a
              href={feedPath}
              className={buttonClass("white")}
              aria-label="Scarica il file .ics"
            >
              <Download {...ICON} /> .ics
            </a>
          </div>
        </header>

        {provisional && (
          <p className="mb-6 flex items-start gap-3 rounded-v27-tile bg-v27-peach px-5 py-4 text-sm">
            <Info
              size={18}
              strokeWidth={2.25}
              className="mt-0.5 flex-none text-v27-orange-ink"
            />
            {/* TODO(copy): confirm wording once 2027/28 dates are official. */}
            Date provvisorie: ricalcate sul calendario 2026/27, verranno
            confermate agli iscritti.
          </p>
        )}

        <NextEvent
          next={upcoming[0]}
          after={upcoming.slice(1, 4)}
          today={today}
          done={done}
          total={done > 0 && type !== "masterclass" ? path.length : 0}
        />

        {/* Filters */}
        <div className="mt-10 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Edizione"
          >
            {COHORTS.map((c) => (
              <FilterPill
                key={c.number}
                href={href({ edizione: c.number })}
                active={c.number === cohort.number}
              >
                {c.label}
              </FilterPill>
            ))}
            <span
              aria-hidden
              className="mx-1 hidden w-px self-stretch bg-v27-line sm:block"
            />
            {TYPES.map((t) => (
              <FilterPill
                key={t.key}
                href={href({ tipo: t.key })}
                active={t.key === type}
              >
                {t.key !== "tutto" && (
                  <span
                    aria-hidden
                    className={cn("size-2 rounded-full", TYPE_DOT[t.key])}
                  />
                )}
                {t.label}
              </FilterPill>
            ))}
          </div>
          {loggedIn ? (
            <FilterPill
              href={href({ vista: onlyMine ? undefined : "miei" })}
              active={onlyMine}
            >
              <Ticket size={15} strokeWidth={2.25} /> Solo i miei appuntamenti
            </FilterPill>
          ) : (
            <Link
              href="/auth/login?next=/calendario"
              className="inline-flex items-center gap-2 text-sm font-medium underline decoration-v27-orange decoration-2 underline-offset-4"
            >
              <LogIn size={15} strokeWidth={2.25} /> Accedi per vedere i tuoi
              appuntamenti
            </Link>
          )}
        </div>

        <div className="mt-5">
          <MonthStrip events={events} today={today} />
        </div>

        <div className="mt-10">
          {events.length ? (
            <Agenda events={events} today={today} mine={mine} />
          ) : (
            <p className="rounded-v27-tile bg-v27-surface p-8 text-center text-sm text-v27-muted shadow-v27-ring">
              Nessun appuntamento per questa selezione.
            </p>
          )}
        </div>

        {tbd.length > 0 && (
          <section
            aria-labelledby="tbd-t"
            className="mt-12 grid gap-3 lg:grid-cols-[200px_1fr] lg:gap-8"
          >
            <h2
              id="tbd-t"
              className="font-grotesk text-2xl font-semibold tracking-[-0.02em]"
            >
              Data in arrivo
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {tbd.map((w) => (
                <li key={w.slug}>
                  <Link
                    href={`/masterclass/${w.slug}`}
                    className="block rounded-v27-tile bg-v27-surface p-4 shadow-v27-ring transition hover:shadow-v27-lift"
                  >
                    <span className="text-xs font-medium text-v27-muted">
                      {w.international
                        ? "Masterclass International"
                        : "Masterclass"}{" "}
                      · Da definire
                    </span>
                    <b className="mt-1 block font-grotesk text-lg font-semibold leading-tight">
                      {w.title}
                    </b>
                    <span className="text-[13px] text-v27-muted">
                      {w.trainerLabel}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Help: venue/time notice + contact */}
        <aside className="mt-14 grid gap-5 rounded-v27-card bg-v27-ink p-7 text-white sm:p-9 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <h2 className="font-grotesk text-2xl font-semibold tracking-[-0.02em]">
              Sedi e orari dei weekend
            </h2>
            <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-white/75">
              Le location esatte di ogni weekend vengono comunicate agli
              iscritti con anticipo, così puoi organizzare viaggio e alloggio.
              Iscrivendoti al calendario le date si aggiornano da sole sul tuo
              telefono.
            </p>
          </div>
          <a
            href="mailto:academy@lacertosus.com"
            className={buttonClass("orange")}
          >
            <Mail {...ICON} /> Scrivici
          </a>
        </aside>
      </div>
    </div>
  );
}
