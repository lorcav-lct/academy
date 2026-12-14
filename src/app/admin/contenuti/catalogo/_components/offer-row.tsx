"use client";

import type { AcademyProduct } from "@/lib/constants/packs";
import { getWorkshopBySlug } from "@/lib/constants/workshops";
import { LEGACY_EDITION, type CatalogOffer } from "@/lib/catalog/catalog";
import { cn } from "@/lib/utils";
import { inputClass, Switch } from "@/components/v27/panel-ui";

/** Editable form of a catalog offer (strings mirror the inputs). */
export interface OfferDraft {
  onSale: boolean;
  listed: boolean;
  inPacks: boolean;
  /** Euro, "" = list price from the code. */
  price: string;
  startsOn: string;
  endsOn: string;
  /** One time slot per line. */
  schedule: string;
}

export const euro = (cents: number) =>
  new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);

export function toDraft(offer: CatalogOffer | null): OfferDraft {
  return {
    onSale: offer?.onSale ?? false,
    listed: offer?.listed ?? true,
    inPacks: offer?.inPacks ?? false,
    price: offer?.priceCents ? String(offer.priceCents / 100) : "",
    startsOn: offer?.startsOn ?? "",
    endsOn: offer?.endsOn ?? "",
    schedule: (offer?.schedule ?? []).join("\n"),
  };
}

/** Draft → PATCH payload; throws a readable message on a bad price. */
export function fromDraft(product: AcademyProduct, d: OfferDraft) {
  const raw = d.price.trim().replace(",", ".");
  let priceCents: number | null = null;
  if (raw) {
    const value = Math.round(Number(raw) * 100);
    if (!Number.isFinite(value) || value <= 0) {
      throw new Error(`${product.name}: prezzo non valido`);
    }
    priceCents = value;
  }
  return {
    productSlug: product.slug,
    onSale: d.onSale,
    listed: d.listed,
    inPacks: d.inPacks,
    priceCents,
    startsOn: d.startsOn || null,
    endsOn: d.endsOn || null,
    schedule: d.schedule
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
  };
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: () => void;
  disabled: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-v27-canvas px-3.5 py-2.5">
      <div className="min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-v27-muted">{hint}</p>
      </div>
      <Switch
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        label={label}
      />
    </div>
  );
}

export function OfferRow({
  product,
  edition,
  draft,
  onChange,
  disabled,
}: {
  product: AcademyProduct;
  edition: string;
  draft: OfferDraft;
  onChange: (next: OfferDraft) => void;
  disabled: boolean;
}) {
  const isWorkshop = product.type === "workshop";
  const packable = isWorkshop && !product.international;
  const workshop = isWorkshop ? getWorkshopBySlug(product.slug) : undefined;
  const set = (patch: Partial<OfferDraft>) => onChange({ ...draft, ...patch });
  const id = `${edition}-${product.slug}`;
  const codeDate =
    edition === LEGACY_EDITION
      ? (workshop?.date ?? "—")
      : "data 2026/27 + 52 settimane (provvisoria)";

  return (
    <div className="grid gap-4 px-5 py-5 sm:px-6">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-semibold">{product.name}</h3>
        <span
          className={cn(
            "rounded-v27-tag px-2.5 py-1 text-xs font-medium",
            draft.onSale
              ? "bg-emerald-50 text-emerald-800"
              : "bg-v27-canvas text-v27-muted",
          )}
        >
          {draft.onSale ? "In vendita" : "Non in vendita"}
        </span>
        {packable && draft.inPacks && (
          <span className="rounded-v27-tag bg-v27-peach px-2.5 py-1 text-xs font-medium">
            Nei pack
          </span>
        )}
        {!draft.listed && (
          <span className="rounded-v27-tag bg-v27-canvas px-2.5 py-1 text-xs font-medium text-v27-muted">
            Solo link diretto
          </span>
        )}
      </div>
      <p className="-mt-3 text-sm text-v27-muted">
        {workshop ? `${workshop.trainerLabel} · ` : ""}
        {product.subtitle}
      </p>

      <div
        className={cn(
          "grid gap-2",
          packable ? "sm:grid-cols-3" : "sm:grid-cols-2",
        )}
      >
        <Toggle
          label="In vendita"
          hint={isWorkshop ? "Acquistabile da sola" : "Acquistabile"}
          checked={draft.onSale}
          onChange={() => set({ onSale: !draft.onSale })}
          disabled={disabled}
        />
        <Toggle
          label="Visibile"
          hint="Nelle liste del sito"
          checked={draft.listed}
          onChange={() => set({ listed: !draft.listed })}
          disabled={disabled}
        />
        {packable && (
          <Toggle
            label="Nei pack"
            hint="Scelta in PRO/ELITE"
            checked={draft.inPacks}
            onChange={() => set({ inPacks: !draft.inPacks })}
            disabled={disabled}
          />
        )}
      </div>

      <div
        className={cn(
          "grid gap-3",
          isWorkshop && "sm:grid-cols-[180px_1fr_1fr]",
        )}
      >
        <div className={cn(!isWorkshop && "sm:max-w-[220px]")}>
          <label
            htmlFor={`${id}-price`}
            className="mb-1.5 block text-xs font-medium text-v27-muted"
          >
            Prezzo € (IVA incl.)
          </label>
          <input
            id={`${id}-price`}
            inputMode="decimal"
            value={draft.price}
            onChange={(e) => set({ price: e.target.value })}
            placeholder={
              product.priceCents
                ? String(product.priceCents / 100)
                : "da definire"
            }
            disabled={disabled}
            className={inputClass}
          />
        </div>
        {isWorkshop && (
          <>
            <div>
              <label
                htmlFor={`${id}-start`}
                className="mb-1.5 block text-xs font-medium text-v27-muted"
              >
                Data inizio
              </label>
              <input
                id={`${id}-start`}
                type="date"
                value={draft.startsOn}
                onChange={(e) => set({ startsOn: e.target.value })}
                disabled={disabled}
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor={`${id}-end`}
                className="mb-1.5 block text-xs font-medium text-v27-muted"
              >
                Data fine (se più giorni)
              </label>
              <input
                id={`${id}-end`}
                type="date"
                value={draft.endsOn}
                min={draft.startsOn || undefined}
                onChange={(e) => set({ endsOn: e.target.value })}
                disabled={disabled}
                className={inputClass}
              />
            </div>
          </>
        )}
      </div>

      {isWorkshop && (
        <div className="grid gap-1.5">
          <label
            htmlFor={`${id}-schedule`}
            className="text-xs font-medium text-v27-muted"
          >
            Orari (uno per riga)
          </label>
          <textarea
            id={`${id}-schedule`}
            rows={2}
            value={draft.schedule}
            onChange={(e) => set({ schedule: e.target.value })}
            placeholder={(
              workshop?.schedule ?? ["9:30 - 12:30", "14:00 - 17:30"]
            ).join("\n")}
            disabled={disabled}
            className={cn(inputClass, "h-auto py-2.5")}
          />
          {!draft.startsOn && (
            <p className="text-xs text-v27-muted">
              Senza data qui vale: {codeDate}.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
