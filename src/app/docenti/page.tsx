import type { Metadata } from "next";
import {
  getOrderedTeachers,
  TEACHERS,
  type Teacher,
} from "@/lib/constants/teachers";
import { PUBLIC_WORKSHOPS } from "@/lib/constants/workshops";
import { CONTAINER, Mark } from "@/components/v27/ui";
import { FilterPill, PageHeader } from "@/components/v27/page-blocks";
import {
  TeacherCard,
  WORKSHOP_SLUGS,
} from "@/components/v27/docenti/teacher-card";

export const metadata: Metadata = {
  title: "I Docenti",
  description:
    "Scopri il corpo docente di Lacertosus Academy: ricercatori universitari, professionisti d'élite e campioni internazionali.",
};

const FILTERS = [
  { key: "tutti", label: "Tutti" },
  { key: "function", label: "FUNCTION" },
  { key: "strength", label: "STRENGTH" },
  { key: "science", label: "SCIENCE" },
  { key: "masterclass", label: "Masterclass" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

function matches(t: Teacher, f: FilterKey) {
  if (f === "tutti") return true;
  if (f === "masterclass") return t.courses.some((c) => WORKSHOP_SLUGS.has(c));
  return t.courses.includes(f);
}

const count = (f: FilterKey) => TEACHERS.filter((t) => matches(t, f)).length;

type Props = { searchParams: Promise<{ filtro?: string }> };

export default async function DocentiPage({ searchParams }: Props) {
  const { filtro } = await searchParams;
  const active: FilterKey = FILTERS.some((f) => f.key === filtro)
    ? (filtro as FilterKey)
    : "tutti";
  const list = getOrderedTeachers().filter((t) => matches(t, active));

  return (
    <div data-design="v27" className="text-v27-ink">
      <div className={`${CONTAINER} pb-24`}>
        <PageHeader
          eyebrow="Il Corpo Docente"
          title={
            <>
              I volti dietro <Mark>l&apos;Academy.</Mark>
            </>
          }
          lead="Ricercatori universitari, professionisti d'élite e campioni internazionali. Ognuno selezionato per autorità reale nel suo campo — non per fama."
          facts={[
            { value: String(TEACHERS.length), unit: "docenti" },
            { value: "3", unit: "blocchi formativi" },
            { value: String(PUBLIC_WORKSHOPS.length), unit: "masterclass" },
            { value: "100%", unit: "in presenza" },
          ]}
        />

        <nav
          aria-label="Filtra i docenti"
          className="mt-14 flex flex-wrap gap-2"
        >
          {FILTERS.map((f) => (
            <FilterPill
              key={f.key}
              href={f.key === "tutti" ? "/docenti" : `/docenti?filtro=${f.key}`}
              active={f.key === active}
            >
              {f.label}
              <span
                className={
                  f.key === active ? "text-white/60" : "text-v27-muted"
                }
              >
                {count(f.key)}
              </span>
            </FilterPill>
          ))}
        </nav>

        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {list.map((t, i) => (
            <li key={t.slug} className="grid">
              <TeacherCard t={t} priority={i < 5} />
            </li>
          ))}
        </ul>
        {list.length === 0 && (
          <p className="mt-6 rounded-v27-tile bg-v27-surface p-8 text-center text-sm text-v27-muted shadow-v27-ring">
            Nessun docente trovato per questo filtro.
          </p>
        )}
      </div>
    </div>
  );
}
