"use client";

import { useState } from "react";
import { Mark } from "@/components/v27/ui";
import { AccountHeader, BackLink, ChipButton } from "@/components/v27/panel-ui";
import { AutomaticPromosPanel } from "./_components/automatic-promos";
import { CouponCodesPanel } from "./_components/coupon-codes";

type Tab = "codes" | "automatic";

const TABS: { id: Tab; label: string }[] = [
  { id: "codes", label: "Codici coupon" },
  { id: "automatic", label: "Promo automatiche" },
];

export default function AdminCouponPage() {
  const [tab, setTab] = useState<Tab>("codes");

  return (
    <div className="grid min-w-0 gap-6 lg:gap-8">
      <BackLink href="/admin/contenuti">Contenuti</BackLink>
      <AccountHeader
        eyebrow="Promo & Coupon"
        title={
          <>
            Gestione <Mark>sconti.</Mark>
          </>
        }
      />

      <div
        role="tablist"
        aria-label="Tipo di sconto"
        className="flex flex-wrap gap-2"
      >
        {TABS.map((t) => (
          <ChipButton
            key={t.id}
            active={tab === t.id}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </ChipButton>
        ))}
      </div>

      {tab === "codes" ? <CouponCodesPanel /> : <AutomaticPromosPanel />}
    </div>
  );
}
