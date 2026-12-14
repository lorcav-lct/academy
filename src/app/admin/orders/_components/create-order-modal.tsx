"use client";

/**
 * Manual order creation.
 *
 * For deals closed outside the checkout (blocked card, bank transfer, extra
 * products granted commercially): pick the customer, the products, record how
 * they paid, and the order is created already fulfilled — tickets/QR included.
 */
import { useEffect, useMemo, useState } from "react";
import {
  PRODUCTS,
  getMasterclassProducts,
  getProductBySlug,
  type AcademyProduct,
} from "@/lib/constants/packs";
import { Check, Search } from "lucide-react";
import { COHORTS, EDITION } from "@/lib/constants/edition";
import { createClient } from "@/lib/supabase/client";
import {
  loadCatalog,
  productForEdition,
  resolveSaleEdition,
  type Catalog,
} from "@/lib/catalog/catalog";
import { cn } from "@/lib/utils";
import { buttonClass } from "@/components/v27/ui";
import {
  AccountHeader,
  BackLink,
  inputClass,
  labelClass,
} from "@/components/v27/panel-ui";

interface Customer {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
}

const PAYMENT_METHODS = [
  { id: "bonifico", label: "Bonifico" },
  { id: "scalapay", label: "Scalapay" },
  { id: "contanti", label: "Contanti" },
  { id: "carta", label: "Carta (POS)" },
  { id: "altro", label: "Altro" },
];

/** Products sellable as the order's main item (masterclasses are add-ons). */
const MAIN_PRODUCTS = PRODUCTS.filter((p) => p.type !== "workshop").sort(
  (a, b) => a.sortOrder - b.sortOrder,
);

/** Every masterclass, hidden and International included: a manual order exists
 *  precisely to grant what the public checkout can't sell. */
const MASTERCLASSES = getMasterclassProducts().sort(
  (a, b) => Number(a.international ?? false) - Number(b.international ?? false),
);

function formatEUR(cents: number): string {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function CreateOrderModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Customer[]>([]);
  const [searching, setSearching] = useState(false);
  const [customer, setCustomer] = useState<Customer | null>(null);

  const [packSlug, setPackSlug] = useState("");
  // Edition the granted products belong to (classes, tickets, list price).
  // Follows the sale edition of the first chosen product until set by hand.
  const [manualEdition, setManualEdition] = useState<string | null>(null);
  const [catalog, setCatalog] = useState<Catalog | null>(null);

  useEffect(() => {
    loadCatalog(createClient()).then(setCatalog).catch(() => setCatalog(null));
  }, []);
  const [addons, setAddons] = useState<string[]>([]);
  const firstProduct = getProductBySlug(packSlug || addons[0] || "");
  const edition =
    manualEdition ??
    (catalog && firstProduct
      ? resolveSaleEdition(catalog, firstProduct)
      : null) ??
    EDITION.number;
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("bonifico");
  const [silent, setSilent] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsForce, setNeedsForce] = useState(false);

  // Debounced lookup: the admin types an email, we resolve it to a real account
  // (an order needs a user_id, and the customer must see the tickets).
  useEffect(() => {
    if (customer) return;
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(async () => {
      const res = await fetch(
        `/api/admin/customers?q=${encodeURIComponent(q)}`,
      ).catch(() => null);
      if (cancelled) return;
      const data = res && res.ok ? await res.json() : { customers: [] };
      setResults(data.customers ?? []);
      setSearching(false);
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, customer]);

  function toggleAddon(slug: string) {
    setNeedsForce(false);
    setAddons((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }

  const priceOf = (p: AcademyProduct) =>
    (catalog ? productForEdition(catalog, p, edition) : p).priceCents;

  const listPriceCents = useMemo(() => {
    const slugs = [...(packSlug ? [packSlug] : []), ...addons];
    return slugs.reduce((sum, slug) => {
      const p = getProductBySlug(slug);
      if (!p) return sum;
      return (
        sum + (catalog ? productForEdition(catalog, p, edition) : p).priceCents
      );
    }, 0);
  }, [packSlug, addons, catalog, edition]);

  const canSubmit =
    !!customer && (packSlug !== "" || addons.length > 0) && !saving;

  async function submit(force = false) {
    if (!customer) return;
    setSaving(true);
    setError(null);
    const parsed = parseFloat(amount.replace(",", "."));
    const amountCents =
      Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed * 100) : null;

    const res = await fetch("/api/admin/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: customer.id,
        packId: packSlug || null,
        edition,
        addonSlugs: addons,
        amountCents,
        paymentMethod: method,
        silent,
        force,
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Errore durante la creazione dell'ordine");
      setNeedsForce(res.status === 409 && Array.isArray(data.alreadyOwned));
      setSaving(false);
      return;
    }
    setSaving(false);
    onCreated();
  }

  return (
    <div className="grid max-w-2xl gap-6">
      <BackLink onClick={() => !saving && onClose()}>
        Torna agli ordini
      </BackLink>
      <AccountHeader
        eyebrow="Nuovo ordine"
        title="Assegna un pack o una masterclass"
        lead={
          <>
            Per pagamenti conclusi fuori Stripe. L&apos;ordine nasce già pagato:
            ticket, QR ed email di conferma vengono generati subito.
          </>
        }
      />
      <section className="rounded-v27-card bg-v27-surface p-5 shadow-v27-ring sm:p-6">
        <div className="grid gap-5">
          {/* Customer */}
          <div>
            <label htmlFor="customer-search" className={labelClass}>
              Cliente
            </label>
            {customer ? (
              <div className="flex items-center justify-between gap-3 rounded-xl bg-v27-peach px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {customer.full_name || "—"}
                  </p>
                  <p className="truncate text-xs text-v27-muted">
                    {customer.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCustomer(null);
                    setQuery("");
                    setNeedsForce(false);
                  }}
                  className="shrink-0 text-sm font-semibold text-v27-orange-ink"
                >
                  Cambia
                </button>
              </div>
            ) : (
              <>
                <div className="relative">
                  <Search
                    size={16}
                    strokeWidth={2.25}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-v27-muted"
                    aria-hidden
                  />
                  <input
                    id="customer-search"
                    type="text"
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cerca per email o nome..."
                    className={cn(inputClass, "pl-10")}
                  />
                </div>
                {query.trim().length >= 2 && (
                  <ul className="mt-2 max-h-56 divide-y divide-v27-line overflow-y-auto rounded-xl bg-v27-canvas">
                    {searching && results.length === 0 && (
                      <li className="px-4 py-3 text-sm text-v27-muted">
                        Ricerca...
                      </li>
                    )}
                    {!searching && results.length === 0 && (
                      <li className="px-4 py-3 text-sm text-v27-muted">
                        Nessun account trovato. Il cliente deve registrarsi
                        prima.
                      </li>
                    )}
                    {results.map((c) => (
                      <li key={c.id}>
                        <button
                          type="button"
                          onClick={() => setCustomer(c)}
                          className="w-full px-4 py-3 text-left transition-colors hover:bg-v27-peach"
                        >
                          <span className="block text-sm font-semibold">
                            {c.full_name || "—"}
                          </span>
                          <span className="block text-xs text-v27-muted">
                            {c.email}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>

          {/* Edition */}
          <div>
            <label htmlFor="order-edition" className={labelClass}>
              Edizione
            </label>
            <select
              id="order-edition"
              value={edition}
              onChange={(e) => {
                setManualEdition(e.target.value);
                setNeedsForce(false);
              }}
              className={inputClass}
            >
              {COHORTS.map((c) => (
                <option key={c.number} value={c.number}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Pack */}
          <div>
            <label htmlFor="main-product" className={labelClass}>
              Pack / prodotto principale
            </label>
            <select
              id="main-product"
              value={packSlug}
              onChange={(e) => {
                setPackSlug(e.target.value);
                setNeedsForce(false);
              }}
              className={inputClass}
            >
              <option value="">— Nessuno (solo masterclass) —</option>
              {MAIN_PRODUCTS.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name} · {formatEUR(priceOf(p))}
                </option>
              ))}
            </select>
          </div>

          {/* Masterclasses */}
          <div>
            <p className={labelClass}>
              Masterclass ({addons.length} selezionate)
            </p>
            <div className="grid max-h-64 gap-1 overflow-y-auto rounded-xl bg-v27-canvas p-2">
              {MASTERCLASSES.map((m) => {
                const checked = addons.includes(m.slug);
                return (
                  <label
                    key={m.slug}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                      checked ? "bg-v27-peach" : "hover:bg-v27-surface"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAddon(m.slug)}
                      className="h-4 w-4 accent-[#F09226]"
                    />
                    <span className="min-w-0 flex-1 truncate">{m.name}</span>
                    {m.international && (
                      <span className="shrink-0 rounded-full bg-v27-ink px-2 py-0.5 text-[10px] font-medium text-white">
                        Int
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  setAddons(
                    addons.length === MASTERCLASSES.length
                      ? []
                      : MASTERCLASSES.map((m) => m.slug),
                  )
                }
                className="text-sm font-semibold text-v27-orange-ink"
              >
                {addons.length === MASTERCLASSES.length
                  ? "Deseleziona tutte"
                  : "Seleziona tutte"}
              </button>
              {listPriceCents > 0 && (
                <span className="text-xs text-v27-muted tabular-nums">
                  listino {formatEUR(listPriceCents)}
                </span>
              )}
            </div>
          </div>

          {/* Payment */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pay-method" className={labelClass}>
                Metodo
              </label>
              <select
                id="pay-method"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className={inputClass}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="paid-amount" className={labelClass}>
                Importo incassato (€)
              </label>
              <input
                id="paid-amount"
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="es. 5900"
                className={inputClass}
              />
            </div>
          </div>
          <p className="-mt-3 text-xs text-v27-muted">
            L&apos;importo compare nell&apos;email di conferma e nella lista
            ordini. Se lo lasci vuoto l&apos;email mostra il prezzo di listino
            {listPriceCents > 0 ? ` (${formatEUR(listPriceCents)})` : ""} e
            l&apos;ordine risulta a €0 in lista.
          </p>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={!silent}
              onChange={(e) => setSilent(!e.target.checked)}
              className="h-4 w-4 accent-[#F09226]"
            />
            Invia email di conferma con i QR
          </label>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
            <p>{error}</p>
            {needsForce && (
              <button
                type="button"
                onClick={() => submit(true)}
                disabled={saving}
                className="mt-2 text-sm font-semibold text-red-800 underline disabled:opacity-50"
              >
                Crea comunque
              </button>
            )}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-v27-line pt-4">
          <button
            onClick={onClose}
            disabled={saving}
            className="inline-flex h-11 items-center rounded-full bg-v27-canvas px-5 text-sm font-medium hover:bg-v27-peach disabled:opacity-50"
          >
            Annulla
          </button>
          <button
            onClick={() => submit(false)}
            disabled={!canSubmit}
            className={buttonClass("orange", "h-11 disabled:opacity-50")}
          >
            <Check size={16} strokeWidth={2.5} aria-hidden />
            {saving
              ? "Creazione..."
              : silent
                ? "Crea senza email"
                : "Crea e invia email"}
          </button>
        </div>
      </section>
    </div>
  );
}
