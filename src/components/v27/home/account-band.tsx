"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowRight,
  QrCode,
  ShoppingBag,
  Wallet,
  UserRound,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { ButtonLink, display, ICON, Mark, Tag } from "../ui";
import { Reveal } from "../reveal";
import s from "../v27.module.css";
import { ACCOUNT as A } from "./content";

const PERK_ICON = { buy: ShoppingBag, qr: QrCode, deposit: Wallet } as const;

/** Strong band dedicated to signing up or logging in. */
export function AccountBand({
  children,
}: {
  /** Block glued right under the band (no gap, same reveal). */
  children?: ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, session) =>
      setUser(session?.user ?? null),
    );
    return () => subscription.unsubscribe();
  }, []);

  return (
    <Reveal>
      <section
        aria-labelledby="account-title"
        className={cn(
          "mt-20 grid items-center lg:mt-[110px] gap-10 rounded-v27-panel bg-v27-ink p-6 text-white sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)] lg:gap-16 lg:p-14",
        )}
      >
        <div>
          <Tag variant="orange">
            <UserRound size={14} strokeWidth={2.25} />
            {A.tag}
          </Tag>
          <h2
            id="account-title"
            className={display("mt-6 text-[clamp(34px,4.2vw,56px)] text-white")}
          >
            {A.titleA} <Mark>{A.titleB}</Mark>
          </h2>
          <p className="mt-5 max-w-[48ch] text-base leading-relaxed text-white/70 sm:text-[17px]">
            {A.text}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {user ? (
              <ButtonLink href={A.area.href} variant="orange">
                {A.area.label} <ArrowRight {...ICON} />
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href={A.register.href} variant="orange">
                  {A.register.label} <ArrowRight {...ICON} />
                </ButtonLink>
                <ButtonLink href={A.login.href} variant="ink">
                  {A.login.label}
                </ButtonLink>
              </>
            )}
          </div>
        </div>

        <ul className="grid gap-3">
          {A.perks.map((p) => {
            const Icon = PERK_ICON[p.key];
            return (
              <li
                key={p.key}
                className="flex items-center gap-4 rounded-v27-card bg-white/[0.04] p-4 ring-1 ring-inset ring-white/10 sm:p-5"
              >
                <span
                  aria-hidden
                  className={cn(
                    s.badge,
                    "grid h-12 w-12 flex-none place-items-center rounded-v27-tile",
                  )}
                >
                  <Icon size={20} strokeWidth={2} />
                </span>
                <span>
                  <b className="block text-[15px] font-semibold">{p.label}</b>
                  <span className="mt-0.5 block text-sm text-white/60">
                    {p.sub}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>
      {children}
    </Reveal>
  );
}
