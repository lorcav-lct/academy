"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  Check,
  Euro,
  Plus,
  Receipt,
  ScanLine,
  Search,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonClass, Mark } from "@/components/v27/ui";
import {
  AccountHeader,
  BackLink,
  Banner,
  ChipButton,
  EmptyState,
  inputClass,
  labelClass,
  LoadingState,
  pillClass,
  StatusTag,
} from "@/components/v27/panel-ui";
import { DEPOSIT_PRICE_CENTS } from "@/lib/constants/packs";
import { CreateOrderModal } from "./_components/create-order-modal";
import { COHORTS } from "@/lib/constants/edition";
import { editionLabel, editionOf } from "@/lib/catalog/catalog";

interface Order {
  id: string;
  status: string;
  amount_cents: number;
  billing_name: string;
  billing_email: string;
  created_at: string;
  pack_id: string | null;
  is_test: boolean;
  payment_plan: string | null;
  balance_order_id: string | null;
  settled_externally: boolean | null;
  fulfilled_at: string | null;
  agreed_total_cents: number | null;
  external_payment_cents: number | null;
  external_payment_method: string | null;
  /** Absent until migration 034 is applied (= edition 01). */
  edition?: string | null;
  profiles: { full_name: string | null } | null;
}

/**
 * What the customer actually paid for this order.
 *
 * `amount_cents` only records what Stripe charged: on a deposit settled by bank
 * transfer it stays at the 500€ caparra, which read as "paid 500€" in the list
 * even when the balance had been collected and recorded. The off-Stripe part
 * lives in `external_payment_cents`, so the real total is the sum.
 */
function paidTotalCents(o: Order): number {
  return (o.amount_cents ?? 0) + (o.external_payment_cents ?? 0);
}

/** Breakdown shown next to the total when part of it was collected off-Stripe. */
function paymentBreakdown(o: Order): string | null {
  if (!o.external_payment_cents) return null;
  const method = o.external_payment_method ?? "fuori Stripe";
  if (!o.amount_cents)
    return `${formatEUR(o.external_payment_cents)} ${method}`;
  return `${formatEUR(o.amount_cents)} caparra + ${formatEUR(o.external_payment_cents)} ${method}`;
}

/** Display name: Stripe billing name, falling back to the account profile name
 *  (deposit checkouts often don't capture a billing name → only email shows). */
function displayName(o: Order): string {
  return o.billing_name?.trim() || o.profiles?.full_name?.trim() || "—";
}

/** A paid caparra still awaiting its balance (online or external). */
function isDepositPending(o: Order): boolean {
  return (
    o.payment_plan === "deposit" &&
    o.status === "paid" &&
    !o.balance_order_id &&
    !o.settled_externally
  );
}

/** Orders an admin can activate by hand (settled outside Stripe). */
function canActivate(o: Order): boolean {
  if (o.fulfilled_at || o.balance_order_id) return false;
  return isDepositPending(o) || o.status === "pending";
}

const PAYMENT_METHODS = [
  { id: "bonifico", label: "Bonifico" },
  { id: "scalapay", label: "Scalapay" },
  { id: "contanti", label: "Contanti" },
  { id: "carta", label: "Carta (POS)" },
  { id: "altro", label: "Altro" },
];

const ORDER_STATUS_LABEL: Record<string, string> = {
  pending: "In attesa",
  paid: "Pagato",
  cancelled: "Annullato",
  refunded: "Rimborsato",
};

type Filter = "all" | "paid" | "pending" | "cancelled" | "refunded";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Tutti" },
  { id: "paid", label: "Pagati" },
  { id: "pending", label: "In attesa" },
  { id: "cancelled", label: "Annullati" },
  { id: "refunded", label: "Rimborsati" },
];

function formatEUR(cents: number): string {
  if (!cents) return "—";
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [showTest, setShowTest] = useState(false);
  const [editionFilter, setEditionFilter] = useState<string>("all");
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [activateTarget, setActivateTarget] = useState<Order | null>(null);
  const [activating, setActivating] = useState(false);
  const [activateError, setActivateError] = useState<string | null>(null);
  const [activateMethod, setActivateMethod] = useState("bonifico");
  const [activateAmount, setActivateAmount] = useState("");
  const [activateSilent, setActivateSilent] = useState(false);
  const [priceTarget, setPriceTarget] = useState<Order | null>(null);
  const [priceValue, setPriceValue] = useState("");
  const [priceSaving, setPriceSaving] = useState(false);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  async function load() {
    const supabase = createClient();
    const { data } = await supabase
      .from("orders")
      .select(
        // "*": `edition` only exists once migration 034 is applied.
        "*, profiles(full_name)",
      )
      .order("created_at", { ascending: false });
    if (data) setOrders(data as unknown as Order[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function cancelOrder(orderId: string) {
    if (!confirm("Annullare questo ordine?")) return;
    setCancelling(orderId);
    await fetch("/api/admin/cancel-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    await load();
    setCancelling(null);
  }

  function openActivate(order: Order) {
    setActivateTarget(order);
    setActivateError(null);
    setActivateMethod("bonifico");
    setActivateAmount("");
    setActivateSilent(false);
  }

  async function submitActivate() {
    if (!activateTarget) return;
    setActivating(true);
    setActivateError(null);
    const parsed = parseFloat(activateAmount.replace(",", "."));
    const amountCents =
      Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed * 100) : null;
    const res = await fetch("/api/admin/activate-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: activateTarget.id,
        silent: activateSilent,
        paymentMethod: activateMethod,
        amountCents,
      }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setActivateError(data.error || "Errore durante l'attivazione");
      setActivating(false);
      return;
    }
    setActivating(false);
    setActivateTarget(null);
    await load();
  }

  function openPrice(order: Order) {
    setPriceTarget(order);
    setPriceValue(
      order.agreed_total_cents != null
        ? String(order.agreed_total_cents / 100)
        : "",
    );
    setPriceError(null);
  }

  /** Save (or clear, when the field is empty) the negotiated total price. */
  async function submitPrice() {
    if (!priceTarget) return;
    setPriceSaving(true);
    setPriceError(null);
    const raw = priceValue.trim();
    let agreedTotalCents: number | null = null;
    if (raw) {
      const parsed = parseFloat(raw.replace(",", "."));
      if (!Number.isFinite(parsed) || parsed <= 0) {
        setPriceError("Importo non valido");
        setPriceSaving(false);
        return;
      }
      agreedTotalCents = Math.round(parsed * 100);
    }
    const res = await fetch("/api/admin/agreed-total", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId: priceTarget.id, agreedTotalCents }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setPriceError(data.error || "Errore durante il salvataggio");
      setPriceSaving(false);
      return;
    }
    setPriceSaving(false);
    setPriceTarget(null);
    await load();
  }

  /** Actions that actually apply to this order, in order of usefulness. */
  function actionsFor(order: Order): RowAction[] {
    const actions: RowAction[] = [];

    if (isDepositPending(order)) {
      actions.push({
        label: "Prezzo",
        icon: Euro,
        // The negotiated total stays visible without hovering: it's state, not
        // just an action.
        badge:
          order.agreed_total_cents != null
            ? formatEUR(order.agreed_total_cents)
            : undefined,
        hint:
          order.agreed_total_cents != null
            ? `concordato ${formatEUR(order.agreed_total_cents)}, saldo ${formatEUR(order.agreed_total_cents - DEPOSIT_PRICE_CENTS)}`
            : "prezzo di listino, imposta un totale personalizzato",
        onClick: () => openPrice(order),
      });
    }

    if (canActivate(order)) {
      actions.push({
        label: order.payment_plan === "deposit" ? "Salda" : "Attiva",
        icon: Check,
        hint: "pagato fuori Stripe: genera ticket e QR",
        onClick: () => openActivate(order),
      });
    }

    if (order.status === "paid" || order.status === "pending") {
      actions.push({
        label: "Annulla",
        icon: Trash2,
        hint:
          order.status === "paid"
            ? "invalida i ticket e avvisa il cliente"
            : "checkout mai pagato: nessuna email",
        onClick: () => cancelOrder(order.id),
        danger: true,
        disabled: cancelling === order.id,
      });
    }

    return actions;
  }

  const scoped = useMemo(
    () =>
      orders.filter(
        (o) =>
          (showTest || !o.is_test) &&
          (editionFilter === "all" || editionOf(o.edition) === editionFilter),
      ),
    [orders, showTest, editionFilter],
  );

  const testCount = useMemo(
    () => orders.filter((o) => o.is_test).length,
    [orders],
  );

  const counts = useMemo(
    () => ({
      all: scoped.length,
      paid: scoped.filter((o) => o.status === "paid").length,
      pending: scoped.filter((o) => o.status === "pending").length,
      cancelled: scoped.filter((o) => o.status === "cancelled").length,
      refunded: scoped.filter((o) => o.status === "refunded").length,
    }),
    [scoped],
  );

  const filtered = useMemo(() => {
    let list =
      filter === "all" ? scoped : scoped.filter((o) => o.status === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (o) =>
          o.billing_name?.toLowerCase().includes(q) ||
          o.profiles?.full_name?.toLowerCase().includes(q) ||
          o.billing_email?.toLowerCase().includes(q) ||
          o.id.toLowerCase().includes(q) ||
          o.pack_id?.toLowerCase().includes(q),
      );
    }
    return list;
  }, [scoped, filter, search]);

  // ── Full views (were modals): same state and handlers, rendered in page ──
  if (creating) {
    return (
      <CreateOrderModal
        onClose={() => setCreating(false)}
        onCreated={async () => {
          setCreating(false);
          await load();
        }}
      />
    );
  }

  if (activateTarget) {
    return (
      <div className="grid max-w-xl gap-6">
        <BackLink onClick={() => !activating && setActivateTarget(null)}>
          Torna agli ordini
        </BackLink>
        <AccountHeader
          eyebrow={
            activateTarget.payment_plan === "deposit"
              ? "Salda caparra"
              : "Attiva ordine"
          }
          title={activateTarget.billing_name || activateTarget.billing_email}
          lead={
            <>
              {activateTarget.pack_id?.toUpperCase() || "—"} · genera ticket e
              QR e attiva l&apos;accesso del cliente.
            </>
          }
        />
        <section className="grid gap-4 rounded-v27-card bg-v27-surface p-5 shadow-v27-ring sm:p-6">
          <div>
            <label htmlFor="activate-method" className={labelClass}>
              Metodo di pagamento
            </label>
            <select
              id="activate-method"
              value={activateMethod}
              onChange={(e) => setActivateMethod(e.target.value)}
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
            <label htmlFor="activate-amount" className={labelClass}>
              Importo saldato (€)
            </label>
            <input
              id="activate-amount"
              type="text"
              inputMode="decimal"
              value={activateAmount}
              onChange={(e) => setActivateAmount(e.target.value)}
              placeholder="es. 1490"
              className={inputClass}
            />
            <p className="mt-1 text-xs text-v27-muted">
              Solo per registro interno. Lascia vuoto se non rilevante.
            </p>
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={!activateSilent}
              onChange={(e) => setActivateSilent(!e.target.checked)}
              className="size-4 accent-[#F09226]"
            />
            Invia email di conferma al cliente
          </label>
          {activateError && <Banner tone="error">{activateError}</Banner>}
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-v27-line pt-4">
            <button
              onClick={() => setActivateTarget(null)}
              disabled={activating}
              className={pillClass("light")}
            >
              Annulla
            </button>
            <button
              onClick={submitActivate}
              disabled={activating}
              className={buttonClass("orange", "h-11 disabled:opacity-50")}
            >
              {activating
                ? "Attivazione..."
                : activateSilent
                  ? "Attiva senza email"
                  : "Attiva e invia email"}
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (priceTarget) {
    return (
      <div className="grid max-w-xl gap-6">
        <BackLink onClick={() => !priceSaving && setPriceTarget(null)}>
          Torna agli ordini
        </BackLink>
        <AccountHeader
          eyebrow="Prezzo concordato"
          title={priceTarget.billing_name || priceTarget.billing_email}
          lead={
            <>
              {priceTarget.pack_id?.toUpperCase() || "—"} · totale pattuito per
              il pack, caparra inclusa.
            </>
          }
        />
        <section className="grid gap-4 rounded-v27-card bg-v27-surface p-5 shadow-v27-ring sm:p-6">
          <div>
            <label htmlFor="agreed-total" className={labelClass}>
              Totale concordato (€)
            </label>
            <input
              id="agreed-total"
              type="text"
              inputMode="decimal"
              autoFocus
              value={priceValue}
              onChange={(e) => setPriceValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !priceSaving) submitPrice();
              }}
              placeholder="es. 2000"
              className={inputClass}
            />
            <p className="mt-1.5 text-xs text-v27-muted">
              Il cliente pagherà questo importo meno i{" "}
              {formatEUR(DEPOSIT_PRICE_CENTS)} di caparra già versati
              {priceValue.trim() &&
              Number.isFinite(parseFloat(priceValue.replace(",", "."))) ? (
                <>
                  {" "}
                  → saldo{" "}
                  <span className="font-semibold text-v27-ink">
                    {formatEUR(
                      Math.round(
                        parseFloat(priceValue.replace(",", ".")) * 100,
                      ) - DEPOSIT_PRICE_CENTS,
                    )}
                  </span>
                </>
              ) : null}
              . Svuota il campo per tornare al prezzo di listino.
            </p>
          </div>
          {priceError && <Banner tone="error">{priceError}</Banner>}
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-v27-line pt-4">
            <button
              onClick={() => setPriceTarget(null)}
              disabled={priceSaving}
              className={pillClass("light")}
            >
              Annulla
            </button>
            <button
              onClick={submitPrice}
              disabled={priceSaving}
              className={buttonClass("orange", "h-11 disabled:opacity-50")}
            >
              {priceSaving ? "Salvataggio..." : "Salva"}
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="grid min-w-0 gap-6">
      <AccountHeader
        eyebrow="Gestione"
        title={<Mark>Ordini.</Mark>}
        lead={
          <>
            {scoped.length} ordini {showTest ? "totali" : "live"} ·{" "}
            {filtered.length} visibili
            {testCount > 0 && !showTest && <> ({testCount} test nascosti)</>}
          </>
        }
        aside={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setCreating(true)}
              className={buttonClass("orange", "h-11")}
              title="Crea un ordine per un pagamento concluso fuori Stripe"
            >
              <Plus size={16} strokeWidth={2.25} aria-hidden />
              Nuovo ordine
            </button>
            <button
              onClick={() => setShowTest((v) => !v)}
              aria-pressed={showTest}
              className={cn(
                pillClass("light"),
                "h-11",
                showTest && "bg-amber-100 text-amber-900",
              )}
              title={
                showTest
                  ? "Nascondi ordini in test mode"
                  : "Mostra anche ordini in test mode"
              }
            >
              {showTest ? "Test ON" : "Test OFF"}
            </button>
            <Link
              href="/admin/scanner"
              className={cn(pillClass("ink"), "h-11")}
            >
              <ScanLine size={15} strokeWidth={2.25} aria-hidden />
              Scanner QR
            </Link>
          </div>
        }
      />

      <div className="grid gap-3">
        <div className="relative">
          <Search
            size={16}
            strokeWidth={2.25}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-v27-muted"
            aria-hidden
          />
          <label htmlFor="orders-search" className="sr-only">
            Cerca ordini
          </label>
          <input
            id="orders-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cerca per nome, email, ID o pack..."
            className={cn(inputClass, "bg-v27-surface pl-10")}
          />
        </div>
        <div
          role="group"
          aria-label="Filtra per stato"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
        >
          {FILTERS.map((f) => (
            <ChipButton
              key={f.id}
              active={filter === f.id}
              onClick={() => setFilter(f.id)}
              count={counts[f.id]}
            >
              {f.label}
            </ChipButton>
          ))}
        </div>
        <div
          role="group"
          aria-label="Filtra per edizione"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
        >
          <ChipButton
            active={editionFilter === "all"}
            onClick={() => setEditionFilter("all")}
          >
            Tutte le edizioni
          </ChipButton>
          {COHORTS.map((c) => (
            <ChipButton
              key={c.number}
              active={editionFilter === c.number}
              onClick={() => setEditionFilter(c.number)}
            >
              {c.label}
            </ChipButton>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingState label="Caricamento…" />
      ) : filtered.length === 0 ? (
        <div className="rounded-v27-card bg-v27-surface shadow-v27-ring">
          <EmptyState
            icon={Receipt}
            title="Nessun ordine"
            description="Nessun ordine corrisponde ai filtri attivi. Prova a modificare i criteri di ricerca."
          />
        </div>
      ) : (
        <>
          {/* Mobile: card list */}
          <ul className="grid gap-3 lg:hidden">
            {filtered.map((order) => {
              const depositPending = isDepositPending(order);
              const statusLabel = depositPending
                ? "Caparra · saldo atteso"
                : ORDER_STATUS_LABEL[order.status];
              return (
                <li
                  key={order.id}
                  className={cn(
                    "rounded-v27-card bg-v27-surface p-4 shadow-v27-ring",
                    order.is_test && "ring-2 ring-amber-300",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">
                        {displayName(order)}
                      </p>
                      <p className="truncate text-xs text-v27-muted">
                        {order.billing_email}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
                      {order.is_test && <TestTag />}
                      <StatusTag
                        status={depositPending ? "pending" : order.status}
                        label={statusLabel}
                      />
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-[15px] font-semibold tabular-nums">
                        {formatEUR(paidTotalCents(order))}
                      </p>
                      <p className="text-xs text-v27-muted">
                        {order.pack_id?.toUpperCase() || "—"} ·{" "}
                        {editionLabel(order.edition)} ·{" "}
                        {new Date(order.created_at).toLocaleDateString("it-IT")}
                      </p>
                      {paymentBreakdown(order) && (
                        <p className="text-xs text-v27-muted">
                          {paymentBreakdown(order)}
                        </p>
                      )}
                    </div>
                    <RowActions actions={actionsFor(order)} />
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Desktop: table (no overflow clipping: actions stay visible) */}
          <div className="hidden rounded-v27-card bg-v27-surface shadow-v27-ring lg:block">
            <table className="w-full">
              <caption className="sr-only">Ordini</caption>
              <thead>
                <tr className="border-b border-v27-line">
                  {[
                    { label: "Cliente", align: "left" },
                    { label: "Prodotto", align: "left" },
                    { label: "Stato", align: "left" },
                    { label: "Importo", align: "right" },
                    { label: "Data", align: "right" },
                    { label: "Azioni", align: "right" },
                  ].map((h) => (
                    <th
                      key={h.label}
                      scope="col"
                      className={cn(
                        "whitespace-nowrap px-4 py-3 text-xs font-medium text-v27-muted",
                        h.align === "right" ? "text-right" : "text-left",
                        h.label === "Azioni" && "sr-only",
                      )}
                    >
                      {h.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => {
                  const depositPending = isDepositPending(order);
                  // Short label in the table: the full wording wrapped onto
                  // three lines and blew the row width.
                  const statusLabel = depositPending
                    ? "Saldo atteso"
                    : ORDER_STATUS_LABEL[order.status];
                  return (
                    <tr
                      key={order.id}
                      className="border-b border-v27-line transition-colors last:border-b-0 hover:bg-v27-canvas"
                    >
                      <td className="px-4 py-4">
                        <p className="font-semibold">{displayName(order)}</p>
                        <p className="text-xs text-v27-muted">
                          {order.billing_email}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-sm">
                        {order.pack_id?.toUpperCase() || "—"}
                        <span className="block text-xs text-v27-muted">
                          {editionLabel(order.edition)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                          <StatusTag
                            status={depositPending ? "pending" : order.status}
                            label={statusLabel}
                          />
                          {order.is_test && <TestTag />}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right text-sm font-semibold tabular-nums">
                        {formatEUR(paidTotalCents(order))}
                        {paymentBreakdown(order) && (
                          <span className="block text-xs font-normal text-v27-muted">
                            {paymentBreakdown(order)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-right text-xs text-v27-muted tabular-nums">
                        {new Date(order.created_at).toLocaleDateString("it-IT")}
                      </td>
                      <td className="w-px px-4 py-4 text-right">
                        <RowActions actions={actionsFor(order)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function TestTag() {
  return (
    <span className="inline-flex items-center rounded-v27-tag bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">
      Test
    </span>
  );
}

interface RowAction {
  label: string;
  icon: LucideIcon;
  /** Shown in the tooltip: what the action actually does to the order. */
  hint?: string;
  /** Always-visible value next to the icon (e.g. the negotiated price). */
  badge?: string;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
}

/**
 * Inline row action: icon only, label revealed on hover/focus.
 *
 * Three full-width buttons outgrew the row, and a dropdown was worse: the menu
 * is mounted twice per order (mobile card + table row) and a portal escapes the
 * `display:none` of the hidden one, so a ghost copy showed up in the corner.
 * Icons keep the row narrow while the label still explains the action.
 */
function ActionButton({
  action,
  icon: Icon,
}: {
  action: RowAction;
  icon: LucideIcon;
}) {
  return (
    <button
      type="button"
      onClick={action.onClick}
      disabled={action.disabled}
      title={action.hint ? `${action.label} — ${action.hint}` : action.label}
      aria-label={action.label}
      className={cn(
        "group inline-flex h-9 shrink-0 items-center rounded-full px-2.5 transition-all disabled:opacity-40",
        action.danger
          ? "bg-red-50 text-red-700 hover:bg-red-100"
          : "bg-v27-canvas text-v27-ink hover:bg-v27-peach",
      )}
    >
      <Icon size={16} strokeWidth={2.25} className="shrink-0" aria-hidden />
      {/* Label stays in the DOM for screen readers, revealed on hover/focus. */}
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-xs font-medium opacity-0 transition-all duration-200 group-hover:ml-1.5 group-hover:max-w-[9rem] group-hover:opacity-100 group-focus-visible:ml-1.5 group-focus-visible:max-w-[9rem] group-focus-visible:opacity-100">
        {action.label}
      </span>
      {action.badge && (
        <span className="ml-1.5 text-xs font-semibold tabular-nums">
          {action.badge}
        </span>
      )}
    </button>
  );
}

/** The actions of one order, rendered inline. */
function RowActions({ actions }: { actions: RowAction[] }) {
  if (actions.length === 0) return null;
  return (
    <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
      {actions.map((action) => (
        <ActionButton key={action.label} action={action} icon={action.icon} />
      ))}
    </div>
  );
}
