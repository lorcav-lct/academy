"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Euro,
  QrCode,
  Receipt,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  formatEUR,
  formatDateShort,
  getProductLabel,
  getProductSubtitle,
  greeting,
} from "@/lib/utils/account";
import {
  accessibleEventKeys,
  eventKey,
  eventStatus,
  getCalendar,
  todayInRome,
} from "@/lib/constants/calendar";
import {
  editionOf,
  loadCatalog,
  type Catalog,
} from "@/lib/catalog/catalog";
import { NextEvent } from "@/components/v27/calendar/next-event";
import { buttonClass, ICON, Mark } from "@/components/v27/ui";
import {
  AccountHeader,
  EmptyState,
  LoadingState,
  Panel,
  PanelLink,
  pillClass,
  StatTile,
  StatusTag,
} from "@/components/v27/panel-ui";
import { ProfilePanel, type Profile } from "./_components/profile-panel";

interface Order {
  id: string;
  status: string;
  amount_cents: number;
  created_at: string;
  pack_id: string | null;
}

interface TicketRef {
  id: string;
  order_id: string;
  is_used: boolean;
  course_id: string | null;
  /** Absent until migration 034 is applied. */
  edition?: string | null;
}

export default function AccountPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tickets, setTickets] = useState<TicketRef[]>([]);
  const [catalog, setCatalog] = useState<Catalog | undefined>();
  const [loading, setLoading] = useState(true);
  const [resuming, setResuming] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const pendingCheckout = localStorage.getItem("pending_checkout");
      if (pendingCheckout) {
        localStorage.removeItem("pending_checkout");
        router.push(pendingCheckout);
        return;
      }

      const [
        { data: profileData },
        { data: ordersData },
        { data: ticketsData },
        catalogData,
      ] = await Promise.all([
        supabase
          .from("profiles")
          .select("full_name, email, phone")
          .eq("id", user.id)
          .single(),
        supabase
          .from("orders")
          .select("id, status, amount_cents, created_at, pack_id")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        // "*": `edition` only exists once migration 034 is applied.
        supabase.from("tickets").select("*").eq("user_id", user.id),
        loadCatalog(supabase).catch(() => undefined),
      ]);

      setProfile({
        full_name:
          profileData?.full_name ||
          (user.user_metadata?.full_name as string) ||
          "",
        email: user.email || profileData?.email || "",
        phone:
          profileData?.phone || (user.user_metadata?.phone as string) || "",
      });
      if (ordersData) setOrders(ordersData as unknown as Order[]);
      if (ticketsData) setTickets(ticketsData as unknown as TicketRef[]);
      setCatalog(catalogData);
      setLoading(false);
    }
    load();
  }, [router]);

  async function handleResume(orderId: string) {
    setResuming(orderId);
    const res = await fetch("/api/checkout/resume", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    setResuming(null);
  }

  if (loading || !profile) {
    return <LoadingState label="Caricamento dashboard…" />;
  }

  const paidOrders = orders.filter((o) => o.status === "paid");
  const pendingOrders = orders.filter((o) => o.status === "pending");
  const activeTickets = tickets.filter((t) => !t.is_used);
  const totalSpent = paidOrders.reduce((s, o) => s + (o.amount_cents || 0), 0);
  const ticketOrders = new Set(tickets.map((t) => t.order_id));

  // Personal agenda: events the user's tickets give access to.
  const today = todayInRome();
  // Each ticket opens the events of its own edition.
  const mine = accessibleEventKeys(tickets);
  const myEditions = Array.from(
    new Set(tickets.map((t) => editionOf(t.edition))),
  );
  const myEvents = myEditions
    .flatMap((ed) => getCalendar(ed, catalog))
    .filter((e) => mine.has(eventKey(e)))
    .sort((a, b) => a.start.localeCompare(b.start));
  const upcoming = myEvents.filter((e) => eventStatus(e, today) !== "past");
  const path = myEvents.filter((e) => e.type !== "masterclass");
  const done = path.filter((e) => eventStatus(e, today) === "past").length;

  const firstName = (profile.full_name || "").split(" ")[0] || "Studente";

  return (
    <div className="grid min-w-0 gap-6 lg:gap-8">
      <AccountHeader
        eyebrow="Area riservata"
        title={
          <>
            {greeting()}, <Mark>{firstName}.</Mark>
          </>
        }
        lead="Da qui gestisci profilo, ordini e ticket QR per l'accesso ai corsi."
        aside={
          pendingOrders.length > 0 && (
            <Link href="/account/orders" className={pillClass("orange")}>
              <Clock size={15} strokeWidth={2.25} aria-hidden />
              {pendingOrders.length} ordin
              {pendingOrders.length === 1 ? "e" : "i"} in attesa
            </Link>
          )
        }
      />

      {myEvents.length > 0 && (
        <section aria-label="I miei appuntamenti" className="grid gap-3">
          <NextEvent
            next={upcoming[0]}
            after={upcoming.slice(1, 4)}
            today={today}
            done={done}
            total={path.length}
            linkBase="/calendario?vista=miei"
          />
          <div className="flex flex-wrap gap-3">
            <Link href="/account/tickets" className={buttonClass("ink")}>
              <QrCode {...ICON} /> I miei QR
            </Link>
            <Link
              href="/calendario?vista=miei"
              className={buttonClass("white")}
            >
              <CalendarDays {...ICON} /> Il mio calendario
            </Link>
          </div>
        </section>
      )}

      <section className="grid gap-3 sm:grid-cols-3">
        <StatTile
          icon={Receipt}
          label="Ordini totali"
          value={orders.length.toString()}
          hint={`${paidOrders.length} pagati`}
          href="/account/orders"
        />
        <StatTile
          icon={QrCode}
          label="Ticket attivi"
          value={activeTickets.length.toString()}
          hint={`${tickets.length - activeTickets.length} usati`}
          href="/account/tickets"
        />
        <StatTile
          icon={Euro}
          label="Investito"
          value={totalSpent > 0 ? formatEUR(totalSpent) : "—"}
          hint="su corsi & masterclass"
        />
      </section>

      <div className="grid min-w-0 gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Panel
          title="Ordini recenti"
          action={
            orders.length > 3 && (
              <PanelLink href="/account/orders">
                Tutti ({orders.length})
              </PanelLink>
            )
          }
        >
          {orders.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="Nessun ordine"
              description="Acquista un pack o una masterclass per iniziare il percorso."
              ctaLabel="Esplora i Pack"
              ctaHref="/pack"
            />
          ) : (
            <ul className="divide-y divide-v27-line">
              {orders.slice(0, 4).map((order) => (
                <li
                  key={order.id}
                  className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 sm:px-6"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-semibold">
                        {getProductLabel(order.pack_id)}
                      </p>
                      <StatusTag status={order.status} />
                    </div>
                    <p className="mt-0.5 truncate text-[13px] text-v27-muted">
                      {getProductSubtitle(order.pack_id) ||
                        `Ordine #${order.id.slice(0, 8)}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[15px] font-semibold tabular-nums">
                      {order.amount_cents > 0
                        ? formatEUR(order.amount_cents)
                        : "—"}
                    </p>
                    <p className="text-xs text-v27-muted tabular-nums">
                      {formatDateShort(order.created_at)}
                    </p>
                  </div>
                  {order.status === "pending" && order.pack_id && (
                    <button
                      disabled={resuming === order.id}
                      onClick={() => handleResume(order.id)}
                      className={pillClass("orange")}
                    >
                      {resuming === order.id ? "…" : "Paga ora"}
                    </button>
                  )}
                  {order.status === "paid" && ticketOrders.has(order.id) && (
                    <Link href="/account/tickets" className={pillClass()}>
                      <QrCode size={14} strokeWidth={2.25} aria-hidden />
                      Ticket
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <ProfilePanel profile={profile} onSaved={setProfile} />
      </div>

      <section className="grid gap-3 md:grid-cols-2">
        <DiscoverCard
          title="Acquista un pack"
          description="START, PRO o ELITE — il percorso 9 mesi completo."
          href="/pack"
        />
        <DiscoverCard
          title="Esplora masterclass"
          description="Workshop singoli con i migliori docenti del settore."
          href="/masterclass"
        />
      </section>
    </div>
  );
}

function DiscoverCard({
  title,
  description,
  href,
}: {
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-4 rounded-v27-card bg-v27-peach p-6 transition hover:shadow-v27-lift"
    >
      <span>
        <span className="block font-grotesk text-xl font-semibold">
          {title}
        </span>
        <span className="mt-1 block text-sm text-v27-ink/70">
          {description}
        </span>
      </span>
      <span className="grid size-11 flex-none place-items-center rounded-full bg-v27-ink text-white transition-colors group-hover:bg-v27-orange group-hover:text-v27-ink">
        <ArrowRight size={18} strokeWidth={2.25} aria-hidden />
      </span>
    </Link>
  );
}
