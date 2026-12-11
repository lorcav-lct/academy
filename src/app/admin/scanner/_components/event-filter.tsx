"use client";

import { getMasterclassProducts } from "@/lib/constants/packs";

export type ScannerFilter =
  | { mode: "all" }
  | { mode: "bundle" }
  | { mode: "masterclass"; slug: string | null };

const MASTERCLASSES = getMasterclassProducts()
  .filter((p) => p.slug !== "sostieni-progetto")
  .sort((a, b) => a.sortOrder - b.sortOrder);

const MODES = [
  { key: "all", label: "Tutti" },
  { key: "bundle", label: "Percorso" },
  { key: "masterclass", label: "Masterclass" },
] as const;

/** Label leggibile del filtro attivo, o null se non filtra nulla. */
export function filterLabel(filter: ScannerFilter): string | null {
  if (filter.mode === "bundle") return "Percorso Academy";
  if (filter.mode === "masterclass") {
    if (!filter.slug) return "Tutte le masterclass";
    return MASTERCLASSES.find((p) => p.slug === filter.slug)?.name ?? null;
  }
  return null;
}

/** Payload da unire al body di /api/qr/validate. */
export function filterPayload(filter: ScannerFilter) {
  if (filter.mode === "bundle") return { expectedType: "bundle" };
  if (filter.mode === "masterclass")
    return filter.slug
      ? { expectedSlug: filter.slug }
      : { expectedType: "workshop" };
  return {};
}

interface EventFilterProps {
  value: ScannerFilter;
  onChange: (filter: ScannerFilter) => void;
}

export function EventFilter({ value, onChange }: EventFilterProps) {
  function selectMode(key: (typeof MODES)[number]["key"]) {
    if (key === "masterclass") {
      onChange({ mode: "masterclass", slug: null });
    } else {
      onChange({ mode: key });
    }
  }

  return (
    <div className="rounded-v27-card bg-v27-surface p-1.5 shadow-v27-ring">
      <div className="grid grid-cols-3 gap-1">
        {MODES.map((mode) => {
          const isActive = value.mode === mode.key;
          return (
            <button
              key={mode.key}
              onClick={() => selectMode(mode.key)}
              aria-pressed={isActive}
              className={`h-11 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? "bg-v27-ink text-white"
                  : "text-v27-muted hover:bg-v27-canvas hover:text-v27-ink"
              }`}
            >
              {mode.label}
            </button>
          );
        })}
      </div>

      {value.mode === "masterclass" && (
        <div className="p-1.5 pt-2">
          <label htmlFor="scanner-masterclass" className="sr-only">
            Masterclass da filtrare
          </label>
          <select
            id="scanner-masterclass"
            value={value.slug ?? ""}
            onChange={(e) =>
              onChange({ mode: "masterclass", slug: e.target.value || null })
            }
            className="block h-11 w-full rounded-xl bg-v27-canvas px-4 text-[15px] font-medium shadow-v27-ring outline-none focus:ring-2 focus:ring-v27-orange"
          >
            <option value="">Tutte le masterclass</option>
            {MASTERCLASSES.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
