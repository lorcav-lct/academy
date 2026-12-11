"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Eye,
  Image as ImageIcon,
  QrCode,
  TicketPercent,
} from "lucide-react";
import { Mark } from "@/components/v27/ui";
import { AccountHeader } from "@/components/v27/panel-ui";

const CONTENT_SECTIONS = [
  {
    href: "/admin/contenuti/hero",
    label: "Hero Slides",
    desc: "Modifica titoli, descrizioni, CTA e immagini di sfondo delle slide nella sezione hero della home.",
    Icon: ImageIcon,
  },
  {
    href: "/admin/contenuti/coupon",
    label: "Promo & Coupon",
    desc: "Crea e modifica promozioni applicate a pack e masterclass: sconti fissi o percentuali, scadenza, max utilizzi. Sync automatico con Stripe.",
    Icon: TicketPercent,
  },
  {
    href: "/admin/contenuti/accessi",
    label: "Accessi QR",
    desc: "Configura quante volte ogni QR resta valido per pack e masterclass prima di risultare terminato allo scanner.",
    Icon: QrCode,
  },
  {
    href: "/admin/contenuti/scadenze",
    label: "Scadenze Pack & Caparra",
    desc: "Imposta fino a quando si può acquistare un pack, comprarlo con caparra e saldare. Le modalità di pagamento si adattano da sole.",
    Icon: CalendarClock,
  },
  {
    href: "/admin/contenuti/masterclass",
    label: "Visibilità Masterclass",
    desc: "Attiva o nascondi singole masterclass dal catalogo e dai selettori pack, senza toccare il codice.",
    Icon: Eye,
  },
];

export default function AdminContenutiPage() {
  return (
    <div className="grid min-w-0 gap-6 lg:gap-8">
      <AccountHeader
        eyebrow="Editor"
        title={
          <>
            Gestione <Mark>contenuti.</Mark>
          </>
        }
        lead="Modifica i contenuti visibili sul sito senza toccare il codice."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CONTENT_SECTIONS.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="group flex flex-col gap-4 rounded-v27-card bg-v27-surface p-6 shadow-v27-ring transition hover:shadow-v27-lift"
          >
            <div className="flex items-center justify-between">
              <span className="grid size-12 place-items-center rounded-xl bg-v27-peach text-v27-orange-ink">
                <s.Icon size={22} strokeWidth={2.25} aria-hidden />
              </span>
              <ArrowRight
                size={18}
                strokeWidth={2.25}
                className="text-v27-muted transition-transform group-hover:translate-x-1 group-hover:text-v27-orange-ink"
                aria-hidden
              />
            </div>
            <div>
              <h2 className="font-grotesk text-lg font-semibold">{s.label}</h2>
              <p className="mt-1 text-sm leading-relaxed text-v27-muted">
                {s.desc}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
