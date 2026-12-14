"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  formatEUR,
  formatDate,
  getProductLabel,
  getProductSubtitle,
  ORDER_STATUS_LABEL,
} from "@/lib/utils/account";
import { getProductBySlug, DEPOSIT_PRICE_CENTS } from "@/lib/constants/packs";
import {
  editionLabel,
  editionOf,
  loadCatalog,
  productForEdition,
  type Catalog,
} from "@/lib/catalog/catalog";
import { ArrowRight, Check, Copy, QrCode, Receipt } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonClass, ICON, Mark } from "@/components/v27/ui";
import {
  AccountHeader,
  EmptyState,
  LoadingState,
  pillClass,
  StatusTag,
} from "@/components/v27/panel-ui";

interface Order {
  id: string;
  status: string;
  amount_cents: number;
  created_at: string;
  pack_id: string | null;
  payment_plan: string | null;
  balance_order_id: string | null;
  settled_externally: boolean | null;
  deposit_promo_code: string | null;
  agreed_total_cents: number | null;
  /** Absent until migration 034 is applied (= edition 01). */
  edition?: string | null;
}

/** A paid deposit still awaiting its balance payment. */
function isDepositPending(o: Order): boolean {
  return (
    o.payment_plan === "deposit" &&
    o.status === "paid" &&
    !o.balance_order_id &&
    !o.settled_externally
  );
}

/**
 * Remaining balance for a deposit order, in cents: list price − 500€, or
 * `agreed_total_cents` − 500€ when a price was negotiated with the customer.
 * A commercial code typed below lowers it further (previewed client-side, but
 * always recomputed server-side before checkout).
 */
function balanceCents(
  o: Order,
  catalog: Catalog | null,
  extraDiscountCents = 0,
): number {
  const base = getProductBySlug(o.pack_id ?? "");
  // List price of the order's own edition.
  const pack =
    base && catalog
      ? productForEdition(catalog, base, editionOf(o.edition))
      : base;
  const total = o.agreed_total_cents ?? pack?.priceCents ?? 0;
  const discount = o.agreed_total_cents != null ? 0 : extraDiscountCents;
  return Math.max(0, total - DEPOSIT_PRICE_CENTS - discount);
}

interface TicketRef {
  id: string;
  order_id: string;
  is_used: boolean;
}

type Filter = "all" | "paid" | "pending" | "cancelled";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Tutti" },
  { id: "paid", label: "Pagati" },
  { id: "pending", label: "In attesa" },
  { id: "cancelled", label: "Annullati" },
];

export default function AccountOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [ticketMap, setTicketMap] = useState<Record<string, TicketRef>>({});
  const [loading, setLoading] = useState(true);
  const [resuming, setResuming] = useState<string | null>(null);
  const [completing, setCompleting] = useState<string | null>(null);
  const [actionError, setActionError] = useState<{
    orderId: string;
    message: string;
  } | null>(null);
  const [codeInput, setCodeInput] = useState<Record<string, string>>({});
  const [codeError, setCodeError] = useState<Record<string, string>>({});
  const [validating, setValidating] = useState<string | null>(null);
  /** Commercial code accepted by the server, per deposit order. */
  const [appliedCode, setAppliedCode] = useState<
    Record<string, { code: string; balanceCents: number }>
  >({});
  const [filter, setFilter] = useState<Filter>("all");
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const [{ data: ordersData }, { data: ticketsData }, catalogData] =
        await Promise.all([
        supabase
          .from("orders")
          // "*": `edition` only exists once migration 034 is applied.
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("tickets")
          .select("id, order_id, is_used")
          .eq("user_id", user.id),
        loadCatalog(supabase).catch(() => null),
      ]);
      setCatalog(catalogData);

      if (ordersData) setOrders(ordersData as unknown as Order[]);
      if (ticketsData) {
        const map: Record<string, TicketRef> = {};
        (ticketsData as unknown as TicketRef[]).forEach((t) => {
          map[t.order_id] = t;
        });
        setTicketMap(map);
      }
      setLoading(false);
    }
    load();
  }, []);

  /** Never leave the customer with a spinner that ends in silence: any failure
   *  to open the checkout must say so, with a way out. */
  async function openCheckout(
    endpoint: string,
    orderId: string,
    extra?: Record<string, unknown>,
  ) {
    setActionError(null);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, ...extra }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        window.location.href = data.url;
        return true;
      }
      setActionError({
        orderId,
        message:
          data.error ??
          "Non siamo riusciti ad aprire il pagamento. Riprova tra qualche minuto o scrivici a academy@lacertosus.com.",
      });
    } catch {
      setActionError({
        orderId,
        message:
          "Connessione non riuscita. Controlla la rete e riprova, oppure scrivici a academy@lacertosus.com.",
      });
    }
    return false;
  }

  async function handleResume(orderId: string) {
    setResuming(orderId);
    await openCheckout("/api/checkout/resume", orderId);
    setResuming(null);
  }

  async function handleCompleteDeposit(orderId: string) {
    setCompleting(orderId);
    const ok = await openCheckout("/api/checkout/complete-deposit", orderId, {
      discountCode: appliedCode[orderId]?.code ?? null,
    });
    if (!ok) setCompleting(null);
  }

  /** Validate a commercial code server-side and show the resulting balance. */
  async function applyCode(orderId: string) {
    const code = (codeInput[orderId] ?? "").trim();
    if (!code) return;
    setValidating(orderId);
    setCodeError((e) => ({ ...e, [orderId]: "" }));
    try {
      const res = await fetch("/api/checkout/balance-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, discountCode: code }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.commercialCode) {
        setAppliedCode((a) => ({
          ...a,
          [orderId]: {
            code: data.commercialCode,
            balanceCents: data.balanceCents,
          },
        }));
        setCodeInput((c) => ({ ...c, [orderId]: "" }));
      } else {
        setCodeError((e) => ({
          ...e,
          [orderId]: data.error ?? "Codice non valido.",
        }));
      }
    } catch {
      setCodeError((e) => ({
        ...e,
        [orderId]: "Connessione non riuscita, riprova.",
      }));
    }
    setValidating(null);
  }

  function removeCode(orderId: string) {
    setAppliedCode((a) => {
      const next = { ...a };
      delete next[orderId];
      return next;
    });
    setCodeError((e) => ({ ...e, [orderId]: "" }));
  }

  async function copyId(id: string) {
    await navigator.clipboard?.writeText(id);
    setCopied(id);
    setTimeout(() => setCopied((c) => (c === id ? null : c)), 1500);
  }

  const counts = useMemo(() => {
    return {
      all: orders.length,
      paid: orders.filter((o) => o.status === "paid").length,
      pending: orders.filter((o) => o.status === "pending").length,
      cancelled: orders.filter(
        (o) => o.status === "cancelled" || o.status === "refunded",
      ).length,
    };
  }, [orders]);

  const filtered = useMemo(() => {
    if (filter === "all") return orders;
    if (filter === "cancelled")
      return orders.filter(
        (o) => o.status === "cancelled" || o.status === "refunded",
      );
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  if (loading) {
    return <LoadingState label="Caricamento ordini…" />;
  }

  return (
    <div className="grid min-w-0 gap-6">
      <AccountHeader
        eyebrow="Storico"
        title={
          <>
            I miei <Mark>ordini.</Mark>
          </>
        }
        lead="Tutti gli acquisti effettuati su Lacertosus Academy."
      />

      {orders.length === 0 ? (
        <div className="rounded-v27-card bg-v27-surface shadow-v27-ring">
          <EmptyState
            icon={Receipt}
            title="Nessun ordine ancora"
            description="Acquista un pack o una masterclass per iniziare il tuo percorso formativo."
            ctaLabel="Esplora i Pack"
            ctaHref="/pack"
          />
        </div>
      ) : (
        <>
          <div
            role="group"
            aria-label="Filtra ordini"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
          >
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex h-10 flex-none items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors",
                    active
                      ? "bg-v27-ink text-white"
                      : "bg-v27-surface shadow-v27-ring hover:bg-v27-peach",
                  )}
                >
                  {f.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-xs tabular-nums",
                      active ? "bg-white/15" : "bg-v27-canvas text-v27-muted",
                    )}
                  >
                    {counts[f.id]}
                  </span>
                </button>
              );
            })}
          </div>

          {filtered.length === 0 ? (
            <p className="rounded-v27-card bg-v27-surface p-10 text-center text-sm text-v27-muted shadow-v27-ring">
              Nessun ordine in questa categoria.
            </p>
          ) : (
            <ul className="grid gap-3">
              {filtered.map((order) => {
                const ticket = ticketMap[order.id];
                const depositPending = isDepositPending(order);
                const statusLabel = depositPending
                  ? "Caparra versata"
                  : ORDER_STATUS_LABEL[order.status];
                return (
                  <li
                    key={order.id}
                    className={cn(
                      "rounded-v27-card bg-v27-surface p-5 shadow-v27-ring sm:p-6",
                      depositPending && "ring-2 ring-v27-orange",
                    )}
                  >
                    <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-start">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-grotesk text-xl font-semibold tracking-[-0.01em]">
                            {order.payment_plan === "deposit"
                              ? `Caparra · ${getProductLabel(order.pack_id)}`
                              : getProductLabel(order.pack_id)}
                          </h2>
                          <StatusTag
                            status={depositPending ? "pending" : order.status}
                            label={statusLabel}
                          />
                        </div>
                        {getProductSubtitle(order.pack_id) && (
                          <p className="mt-1 text-sm text-v27-muted">
                            {getProductSubtitle(order.pack_id)}
                          </p>
                        )}
                        {order.edition !== undefined && (
                          <p className="mt-0.5 text-xs text-v27-muted">
                            Edizione {editionLabel(order.edition)}
                          </p>
                        )}

                        <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                          <div>
                            <dt className="text-xs text-v27-muted">Data</dt>
                            <dd className="font-medium tabular-nums">
                              {formatDate(order.created_at)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs text-v27-muted">Importo</dt>
                            <dd className="font-semibold tabular-nums">
                              {order.amount_cents > 0
                                ? formatEUR(order.amount_cents)
                                : "—"}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs text-v27-muted">
                              ID ordine
                            </dt>
                            <dd>
                              <button
                                onClick={() => copyId(order.id)}
                                className="inline-flex items-center gap-1.5 font-mono text-[13px] text-v27-muted hover:text-v27-ink"
                                aria-label="Copia ID ordine"
                              >
                                #{order.id.slice(0, 12)}
                                {copied === order.id ? (
                                  <Check
                                    size={13}
                                    strokeWidth={2.5}
                                    className="text-emerald-600"
                                    aria-hidden
                                  />
                                ) : (
                                  <Copy
                                    size={13}
                                    strokeWidth={2.25}
                                    aria-hidden
                                  />
                                )}
                              </button>
                            </dd>
                          </div>
                        </dl>

                        {depositPending && order.deposit_promo_code && (
                          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-v27-peach px-4 py-3 text-sm">
                            <span className="text-xs font-medium text-v27-muted">
                              Sconto saldo
                            </span>
                            <button
                              onClick={() => copyId(order.deposit_promo_code!)}
                              className="inline-flex items-center gap-1.5 font-mono font-semibold text-v27-orange-ink"
                              aria-label="Copia codice sconto"
                            >
                              {order.deposit_promo_code}
                              {copied === order.deposit_promo_code ? (
                                <Check
                                  size={13}
                                  strokeWidth={2.5}
                                  className="text-emerald-600"
                                  aria-hidden
                                />
                              ) : (
                                <Copy
                                  size={13}
                                  strokeWidth={2.25}
                                  aria-hidden
                                />
                              )}
                            </button>
                            <span className="text-xs text-v27-muted">
                              −500€ · si applica da solo al saldo
                            </span>
                          </div>
                        )}

                        {depositPending && order.agreed_total_cents != null && (
                          <p className="mt-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                            <span className="font-semibold">
                              Prezzo concordato
                            </span>{" "}
                            {formatEUR(order.agreed_total_cents)} · caparra{" "}
                            {formatEUR(DEPOSIT_PRICE_CENTS)} già versata, resta{" "}
                            {formatEUR(balanceCents(order, catalog))}
                          </p>
                        )}

                        {/* A commercial code can only be folded in here: Stripe
                            hides its own promo field once the deposit credit is
                            applied, so we combine both into one discount. */}
                        {depositPending && order.agreed_total_cents == null && (
                          <div className="mt-3">
                            {appliedCode[order.id] ? (
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                                <span className="text-xs font-medium">
                                  Codice applicato
                                </span>
                                <span className="font-mono font-semibold">
                                  {appliedCode[order.id].code}
                                </span>
                                <span>
                                  saldo{" "}
                                  {formatEUR(
                                    appliedCode[order.id].balanceCents,
                                  )}
                                </span>
                                <button
                                  onClick={() => removeCode(order.id)}
                                  className="text-xs text-v27-muted underline hover:text-v27-ink"
                                >
                                  rimuovi
                                </button>
                              </div>
                            ) : (
                              <div className="flex flex-wrap items-center gap-2">
                                <label
                                  htmlFor={`code-${order.id}`}
                                  className="text-xs font-medium text-v27-muted"
                                >
                                  Codice sconto
                                </label>
                                <input
                                  id={`code-${order.id}`}
                                  value={codeInput[order.id] ?? ""}
                                  onChange={(e) =>
                                    setCodeInput((c) => ({
                                      ...c,
                                      [order.id]: e.target.value.toUpperCase(),
                                    }))
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") applyCode(order.id);
                                  }}
                                  placeholder="Codice del consulente"
                                  className="h-9 w-48 rounded-full bg-v27-canvas px-4 font-mono text-[13px] uppercase shadow-v27-ring outline-none placeholder:font-sans placeholder:normal-case placeholder:text-v27-muted focus:ring-2 focus:ring-v27-orange"
                                />
                                <button
                                  onClick={() => applyCode(order.id)}
                                  disabled={
                                    validating === order.id ||
                                    !(codeInput[order.id] ?? "").trim()
                                  }
                                  className={pillClass("ink")}
                                >
                                  {validating === order.id ? "…" : "Applica"}
                                </button>
                              </div>
                            )}
                            {codeError[order.id] && (
                              <p
                                role="alert"
                                className="mt-1.5 text-sm text-red-600"
                              >
                                {codeError[order.id]}
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 md:justify-end">
                        {depositPending && (
                          <button
                            disabled={completing === order.id}
                            onClick={() => handleCompleteDeposit(order.id)}
                            className={buttonClass(
                              "orange",
                              "disabled:opacity-50",
                            )}
                          >
                            {completing === order.id ? (
                              "Un attimo…"
                            ) : (
                              <>
                                Completa il saldo ·{" "}
                                {formatEUR(
                                  appliedCode[order.id]?.balanceCents ??
                                    balanceCents(order, catalog),
                                )}
                                <ArrowRight {...ICON} />
                              </>
                            )}
                          </button>
                        )}

                        {order.status === "pending" && order.pack_id && (
                          <button
                            disabled={resuming === order.id}
                            onClick={() => handleResume(order.id)}
                            className={buttonClass(
                              "orange",
                              "disabled:opacity-50",
                            )}
                          >
                            {resuming === order.id ? (
                              "Un attimo…"
                            ) : (
                              <>
                                Riprendi pagamento <ArrowRight {...ICON} />
                              </>
                            )}
                          </button>
                        )}

                        {ticket && order.status === "paid" && (
                          <Link
                            href="/account/tickets"
                            className={pillClass(
                              ticket.is_used ? "light" : "ink",
                            )}
                          >
                            <QrCode size={14} strokeWidth={2.25} aria-hidden />
                            {ticket.is_used ? "Ticket usato" : "Vedi ticket"}
                          </Link>
                        )}
                      </div>

                      {actionError?.orderId === order.id && (
                        <p
                          role="alert"
                          className="rounded-xl bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-700 md:col-span-2"
                        >
                          {actionError.message}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
