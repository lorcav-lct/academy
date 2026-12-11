"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  ArrowRight,
  CircleCheck,
  Clock,
  Euro,
  LayoutTemplate,
  Receipt,
  RefreshCw,
  ScanLine,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Mark } from "@/components/v27/ui";
import {
  AccountHeader,
  Panel,
  PanelLink,
  pillClass,
  StatusTag,
} from "@/components/v27/panel-ui";

interface Stats {
  totalOrders: number;
  paidOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  totalTickets: number;
  usedTickets: number;
}

interface RecentOrder {
  id: string;
  status: string;
  amount_cents: number;
  billing_name: string;
  billing_email: string;
  created_at: string;
  pack_id: string | null;
}

const ORDER_STATUS_LABEL: Record<string, string> = {
  pending: "In attesa",
  paid: "Pagato",
  cancelled: "Annullato",
  refunded: "Rimborsato",
};

function formatEUR(cents: number): string {
  if (!cents) return "—";
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalOrders: 0,
    paidOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    totalTickets: 0,
    usedTickets: 0,
  });
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    const supabase = createClient();

    const [
      { count: totalOrders },
      { data: paidData },
      { count: pendingOrders },
      { count: totalTickets },
      { count: usedTickets },
      { data: recent },
    ] = await Promise.all([
      supabase.from("orders").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("amount_cents").eq("status", "paid"),
      supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending"),
      supabase.from("tickets").select("*", { count: "exact", head: true }),
      supabase
        .from("tickets")
        .select("*", { count: "exact", head: true })
        .eq("is_used", true),
      supabase
        .from("orders")
        .select(
          "id, status, amount_cents, billing_name, billing_email, created_at, pack_id",
        )
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    setStats({
      totalOrders: totalOrders || 0,
      paidOrders: paidData?.length || 0,
      pendingOrders: pendingOrders || 0,
      totalRevenue:
        paidData?.reduce((sum, o) => sum + (o.amount_cents || 0), 0) || 0,
      totalTickets: totalTickets || 0,
      usedTickets: usedTickets || 0,
    });
    if (recent) setRecentOrders(recent as unknown as RecentOrder[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function refresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  const conversionRate =
    stats.totalOrders > 0
      ? Math.round((stats.paidOrders / stats.totalOrders) * 100)
      : 0;

  const checkInRate =
    stats.totalTickets > 0
      ? Math.round((stats.usedTickets / stats.totalTickets) * 100)
      : 0;

  return (
    <div className="grid min-w-0 gap-6 lg:gap-8">
      <AccountHeader
        eyebrow="Pannello amministrativo"
        title={
          <>
            Admin <Mark>Dashboard.</Mark>
          </>
        }
        lead="Panoramica ordini, ticket e gestione contenuti."
        aside={
          <button
            onClick={refresh}
            disabled={refreshing}
            className={cn(pillClass("light"), "h-11")}
          >
            <RefreshCw
              size={15}
              strokeWidth={2.25}
              className={refreshing ? "motion-safe:animate-spin" : ""}
              aria-hidden
            />
            Aggiorna
          </button>
        }
      />

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Ordini totali"
          value={stats.totalOrders.toString()}
          hint={`${stats.pendingOrders} in attesa`}
          tone={stats.pendingOrders > 0 ? "warn" : "neutral"}
        />
        <StatCard
          label="Ordini pagati"
          value={stats.paidOrders.toString()}
          hint={`${conversionRate}% conversione`}
          tone="success"
        />
        <StatCard
          label="Ricavi totali"
          value={formatEUR(stats.totalRevenue)}
          hint={loading ? "..." : "lordo da Stripe"}
          tone="accent"
        />
        <StatCard
          label="Check-in"
          value={`${stats.usedTickets} / ${stats.totalTickets}`}
          hint={`${checkInRate}% utilizzati`}
          tone="neutral"
        />
      </section>

      <section>
        <h2 className="mb-3 font-grotesk text-lg font-semibold">
          Azioni rapide
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <ActionCard
            href="/admin/scanner"
            icon={ScanLine}
            title="Scanner QR"
            description="Check-in partecipanti tramite scansione del codice."
          />
          <ActionCard
            href="/admin/orders"
            icon={Receipt}
            title="Gestione ordini"
            description="Visualizza, filtra e gestisci gli ordini ricevuti."
            badge={
              stats.pendingOrders > 0
                ? `${stats.pendingOrders} pending`
                : undefined
            }
          />
          <ActionCard
            href="/admin/contenuti"
            icon={LayoutTemplate}
            title="Contenuti sito"
            description="Hero slides e CTA telefonica visibili sul sito."
          />
        </div>
      </section>

      <Panel
        title="Ordini recenti"
        action={<PanelLink href="/admin/orders">Tutti</PanelLink>}
      >
        {loading ? (
          <p className="px-6 py-12 text-center text-sm text-v27-muted">
            Caricamento…
          </p>
        ) : recentOrders.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-v27-muted">
            Nessun ordine ancora.
          </p>
        ) : (
          <ul className="divide-y divide-v27-line">
            {recentOrders.map((order) => (
              <li
                key={order.id}
                className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-semibold">
                      {order.billing_name || "—"}
                    </p>
                    <StatusTag
                      status={order.status}
                      label={ORDER_STATUS_LABEL[order.status]}
                    />
                  </div>
                  <p className="mt-0.5 truncate text-xs text-v27-muted">
                    {order.billing_email}
                    {order.pack_id ? ` · ${order.pack_id.toUpperCase()}` : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold tabular-nums">
                    {formatEUR(order.amount_cents)}
                  </p>
                  <p className="text-xs text-v27-muted tabular-nums">
                    {new Date(order.created_at).toLocaleDateString("it-IT")}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────
// Sub-components
// ──────────────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  tone: "neutral" | "success" | "accent" | "warn";
}) {
  const Icon =
    tone === "accent"
      ? Euro
      : tone === "success"
        ? CircleCheck
        : tone === "warn"
          ? Clock
          : Receipt;
  return (
    <div
      className={cn(
        "rounded-v27-tile p-5",
        tone === "accent"
          ? "bg-v27-ink text-white"
          : "bg-v27-surface shadow-v27-ring",
      )}
    >
      <div className="flex items-center justify-between">
        <p
          className={cn(
            "text-[13px]",
            tone === "accent" ? "text-white/60" : "text-v27-muted",
          )}
        >
          {label}
        </p>
        <Icon
          size={18}
          strokeWidth={2.25}
          className={cn(
            tone === "accent" && "text-v27-orange",
            tone === "success" && "text-emerald-600",
            tone === "warn" && "text-amber-600",
            tone === "neutral" && "text-v27-orange-ink",
          )}
          aria-hidden
        />
      </div>
      <p className="mt-3 font-grotesk text-[32px] font-semibold leading-none tracking-[-0.03em] tabular-nums">
        {value}
      </p>
      <p
        className={cn(
          "mt-2 text-xs",
          tone === "accent" ? "text-white/60" : "text-v27-muted",
        )}
      >
        {hint}
      </p>
    </div>
  );
}

function ActionCard({
  href,
  icon: Icon,
  title,
  description,
  badge,
}: {
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
  badge?: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col gap-3 rounded-v27-card bg-v27-surface p-5 shadow-v27-ring transition hover:shadow-v27-lift"
    >
      <div className="flex items-center justify-between">
        <span className="grid size-10 place-items-center rounded-xl bg-v27-peach text-v27-orange-ink">
          <Icon size={20} strokeWidth={2.25} aria-hidden />
        </span>
        {badge && (
          <span className="rounded-v27-tag bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">
            {badge}
          </span>
        )}
      </div>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-1 text-sm text-v27-muted">{description}</p>
      </div>
      <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-v27-orange-ink">
        Apri
        <ArrowRight
          size={15}
          strokeWidth={2.25}
          className="transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </span>
    </Link>
  );
}
