import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  GraduationCap,
} from "lucide-react";
import {
  FIPE_PROGRAM_META,
  FIPE_WEEKENDS,
  getWeekendHours,
  type FipeWeekend,
} from "@/lib/constants/fipe-program";
import {
  dateLabel,
  getCalendar,
  type CalendarEvent,
} from "@/lib/constants/calendar";
import { Reveal } from "../reveal";
import { ButtonLink, buttonClass, ICON, Mark, SectionHead, Tag } from "../ui";
import { CtaBand, PageHeader, Section } from "../page-blocks";

const ROMAN = ["I", "II", "III"];

const INCLUDED = [
  "3 weekend in presenza (40 ore)",
  "16 ore di teoria + 24 ore di pratica",
  "Esame finale FIPE",
  "Certificazione FIPE I Livello",
  "Riconoscimento nazionale e internazionale",
  "Materiale didattico digitale",
];

export interface FipePricing {
  original: number;
  final: number;
  promoName?: string;
  promoSubtitle?: string | null;
}

const euro = (cents: number) =>
  `€${new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0 }).format(Math.round(cents / 100))}`;

/** Edition the FIPE course is sold for (from the catalog). */
export interface FipeSale {
  edition: string;
  label: string;
  onSale: boolean;
}

/** FIPE sessions of the edition on sale, keyed by weekend number. */
function sessionDates(edition: string): Map<number, CalendarEvent> {
  const map = new Map<number, CalendarEvent>();
  for (const e of getCalendar(edition)) {
    if (e.type !== "fipe") continue;
    const n = Number(e.slug.replace("fipe-", ""));
    if (!map.has(n)) map.set(n, e);
  }
  return map;
}

function PriceCard({
  pricing,
  dates,
  sale,
}: {
  pricing: FipePricing;
  dates: Map<number, CalendarEvent>;
  sale: FipeSale;
}) {
  const discounted = pricing.final < pricing.original;
  const provisional = [...dates.values()].some((e) => e.provisional);
  return (
    <div className="rounded-v27-card bg-v27-surface p-6 shadow-v27-ring sm:p-7">
      <div className="flex items-center justify-between gap-4">
        <Image
          src="/certificazioni/fipe.webp"
          alt="FIPE — Federazione Italiana Pesistica"
          width={52}
          height={52}
          className="size-[52px] object-contain"
        />
        {discounted && (
          <Tag variant="orange">{pricing.promoName ?? "Promo"}</Tag>
        )}
      </div>
      <p className="mt-5 text-[13px] text-v27-muted">Solo percorso FIPE</p>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        {discounted && (
          <s className="font-grotesk text-2xl font-medium text-v27-muted">
            {euro(pricing.original)}
          </s>
        )}
        <span className="font-grotesk text-[52px] font-semibold leading-none tracking-[-0.03em]">
          {euro(pricing.final)}
        </span>
        <span className="text-[13px] text-v27-muted">IVA inclusa</span>
      </div>
      {discounted && pricing.promoSubtitle && (
        <p className="mt-2 text-sm font-medium text-v27-orange-ink">
          {pricing.promoSubtitle}
        </p>
      )}

      <dl className="mt-5 grid gap-2">
        {FIPE_WEEKENDS.map((wk) => {
          const e = dates.get(wk.weekend);
          return (
            <div
              key={wk.weekend}
              className="flex items-center gap-3 rounded-xl bg-v27-canvas px-4 py-2.5"
            >
              <CalendarDays
                size={16}
                strokeWidth={2.25}
                className="flex-none text-v27-orange-ink"
                aria-hidden
              />
              <dt className="w-24 flex-none text-[13px] text-v27-muted">
                {wk.label}
              </dt>
              <dd className="text-sm font-semibold">
                {e ? dateLabel(e) : "Data in arrivo"}
              </dd>
            </div>
          );
        })}
      </dl>
      {provisional && (
        // TODO(copy)
        <p className="mt-2 text-xs text-v27-muted">
          Date {sale.label} provvisorie, confermate all&apos;iscrizione.
        </p>
      )}

      {sale.onSale ? (
        <ButtonLink
          href={`/checkout?pack=fipe-personal-trainer&edizione=${sale.edition}`}
          variant="orange"
          className="mt-5 w-full justify-center"
        >
          Acquista ora <ArrowRight {...ICON} />
        </ButtonLink>
      ) : (
        <span
          className={buttonClass(
            "white",
            "mt-5 w-full cursor-not-allowed justify-center opacity-60",
          )}
        >
          Iscrizioni chiuse
        </span>
      )}
      <p className="mt-4 text-[13px] leading-relaxed text-v27-muted">
        Già{" "}
        <b className="font-semibold text-v27-ink">
          inclusa nei pack PRO ed Elite
        </b>
        .{" "}
        <Link
          href="/pack"
          className="font-semibold text-v27-orange-ink underline underline-offset-2"
        >
          Confronta i pack
        </Link>
      </p>
      <p className="mt-3 border-t border-v27-line pt-3 text-xs text-v27-muted">
        Pagamento sicuro Stripe · 14 giorni di recesso prima dell&apos;inizio
      </p>
    </div>
  );
}

function WeekendCard({
  wk,
  index,
  event,
}: {
  wk: FipeWeekend;
  index: number;
  event?: CalendarEvent;
}) {
  const hours = getWeekendHours(wk);
  return (
    <article className="flex flex-col rounded-v27-card bg-v27-surface p-5 shadow-v27-ring sm:p-6">
      <header className="flex items-start gap-4">
        <span className="grid size-12 flex-none place-items-center rounded-xl bg-v27-ink font-grotesk text-base font-semibold text-v27-orange">
          {ROMAN[index]}
        </span>
        <div>
          <h3 className="font-grotesk text-2xl font-semibold leading-none tracking-[-0.02em]">
            {wk.label}
          </h3>
          <p className="mt-1.5 text-[13px] text-v27-muted">
            {event ? dateLabel(event) : "Data in arrivo"} · {wk.days.length}{" "}
            giornate{hours > 0 ? ` · ${hours} ore` : ""}
          </p>
        </div>
      </header>
      <div className="mt-5 grid gap-4">
        {wk.days.map((d) =>
          d.isExam ? (
            <div key={d.day} className="rounded-2xl bg-v27-ink p-4 text-white">
              <p className="flex items-center gap-2 text-[13px] font-medium text-v27-orange">
                <GraduationCap size={16} strokeWidth={2.25} aria-hidden />
                {d.dayLabel} · Esame finale
              </p>
              <p className="mt-2 text-[15px] font-semibold leading-snug">
                Prova finale per il rilascio del titolo FIPE — Istruttore Sala
                Pesi e Pesistica · Personal Trainer I Livello.
              </p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-white/65">
                La valutazione conclude le 40 ore del programma e abilita
                all&apos;iscrizione all&apos;albo tecnici FIPE.
              </p>
            </div>
          ) : (
            <div key={d.day}>
              <p className="flex items-center justify-between text-[13px] text-v27-muted">
                <span className="font-medium text-v27-ink">{d.dayLabel}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock size={13} strokeWidth={2.25} aria-hidden />
                  {d.lessons.reduce((s, l) => s + (l.hours || 0), 0)} ore
                </span>
              </p>
              <ol className="mt-2 grid gap-1.5">
                {d.lessons.map((l) => (
                  <li
                    key={l.title}
                    className="grid grid-cols-[40px_1fr] items-start gap-3 rounded-xl bg-v27-canvas px-3 py-2.5"
                  >
                    <span className="rounded-lg bg-v27-peach py-1 text-center text-xs font-semibold tabular-nums text-v27-orange-ink">
                      {l.hours}h
                    </span>
                    <span className="text-sm font-medium leading-snug">
                      {l.title}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          ),
        )}
      </div>
    </article>
  );
}

export function FipeDetail({
  pricing,
  sale,
}: {
  pricing: FipePricing;
  sale: FipeSale;
}) {
  const dates = sessionDates(sale.edition);
  const facts = [
    { value: FIPE_PROGRAM_META.weekends, unit: "Weekend in presenza" },
    { value: FIPE_PROGRAM_META.daysTotal, unit: "Giornate" },
    { value: FIPE_PROGRAM_META.hoursTheory, unit: "Ore di teoria" },
    { value: FIPE_PROGRAM_META.hoursPractice, unit: "Ore di pratica" },
  ];

  return (
    <>
      <PageHeader
        back={{ href: "/percorso", label: "Il Percorso" }}
        eyebrow="Federazione Italiana Pesistica · I Livello"
        title={
          <>
            Personal Trainer <Mark>I Livello.</Mark>
          </>
        }
        lead={
          <>
            <b className="font-semibold text-v27-ink">
              Istruttore Sala Pesi e Pesistica.
            </b>{" "}
            Il titolo tecnico ufficiale rilasciato dalla Federazione Italiana
            Pesistica all&apos;interno del percorso Lacertosus Academy. Tre
            weekend in presenza, 40 ore complessive tra teoria e pratica, con
            esame finale per l&apos;abilitazione.
          </>
        }
        actions={
          <>
            <ButtonLink href="#programma" variant="ink">
              Il programma
            </ButtonLink>
            <ButtonLink href="/certificazioni" variant="white">
              Tutte le certificazioni
            </ButtonLink>
          </>
        }
        aside={<PriceCard pricing={pricing} dates={dates} sale={sale} />}
      />

      <dl className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
        {facts.map((f) => (
          <div
            key={f.unit}
            className="flex flex-col-reverse rounded-v27-tile bg-v27-surface p-5 shadow-v27-ring"
          >
            <dt className="mt-1 text-[13px] text-v27-muted">{f.unit}</dt>
            <dd className="font-grotesk text-[40px] font-semibold leading-none tracking-[-0.03em]">
              {f.value}
            </dd>
          </div>
        ))}
      </dl>

      <Section id="programma" labelledBy="programma-t">
        <Reveal>
          <SectionHead
            id="programma-t"
            title={
              <>
                Il programma, <Mark>weekend per weekend.</Mark>
              </>
            }
            aside={`${FIPE_PROGRAM_META.hoursTheory} ore di lezioni teoriche, ${FIPE_PROGRAM_META.hoursPractice} ore di lezioni pratiche, esame finale al sesto giorno per il rilascio del titolo FIPE di I livello.`}
          />
        </Reveal>
        <Reveal className="grid items-start gap-4 lg:grid-cols-3">
          {FIPE_WEEKENDS.map((wk, i) => (
            <WeekendCard
              key={wk.weekend}
              wk={wk}
              index={i}
              event={dates.get(wk.weekend)}
            />
          ))}
        </Reveal>
        <p className="mt-4 text-[13px] text-v27-muted">
          Programma ufficiale FIPE. Le giornate possono subire piccole
          variazioni organizzative; calendario e sede vengono confermati in fase
          di iscrizione.{" "}
          <Link
            href={`/calendario?edizione=${sale.edition}&tipo=fipe`}
            className="font-semibold text-v27-ink underline underline-offset-2"
          >
            Vedi nel calendario
          </Link>
        </p>
      </Section>

      <Section labelledBy="incluso-t">
        <Reveal>
          <SectionHead
            id="incluso-t"
            title={<>Cosa è incluso.</>}
            aside="Se ti interessa unicamente la certificazione FIPE, puoi iscriverti al percorso standalone — 3 weekend, esame finale, titolo ufficiale. Pagamento sicuro tramite Stripe."
          />
        </Reveal>
        <Reveal>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {INCLUDED.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 rounded-v27-tile bg-v27-surface p-5 text-[15px] font-medium shadow-v27-ring"
              >
                <span className="grid size-8 flex-none place-items-center rounded-full bg-v27-peach text-v27-orange-ink">
                  <Check size={16} strokeWidth={2.5} aria-hidden />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
      </Section>

      <CtaBand
        title={
          <>
            Inclusa nei pack <Mark>Pro ed Elite.</Mark>
          </>
        }
        text="La certificazione FIPE è già inclusa nei pack PRO ed Elite: valuta un pack se vuoi anche FUNCTION, STRENGTH e SCIENCE."
      >
        <ButtonLink href="/pack" variant="orange">
          Vedi i pack <ArrowRight {...ICON} />
        </ButtonLink>
        <ButtonLink href="/checkout?pack=fipe-personal-trainer" variant="ghost">
          {/* TODO(copy) */}
          Solo FIPE
        </ButtonLink>
      </CtaBand>
    </>
  );
}
