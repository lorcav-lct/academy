"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, Phone, UserRound, X } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/layout/logo";
import { PHONE_HREF } from "@/components/layout/whatsapp-float";
import { cn } from "@/lib/utils";
import { CONTAINER, NAV_H, buttonClass } from "../ui";

/** Mobile: edge-to-edge bar flush to the top; from sm up: floating rounded pill. */
const BAR =
  "flex h-16 w-full items-center gap-3 px-4 sm:mx-auto sm:h-[58px] sm:w-[min(1440px,100%_-_64px)] sm:rounded-[20px] sm:px-3 lg:h-[62px] lg:gap-6 lg:px-5";

export const NAV_LINKS = [
  { href: "/percorso", label: "Il Percorso" },
  { href: "/pack", label: "Pack" },
  { href: "/masterclass", label: "Masterclass" },
  { href: "/docenti", label: "Docenti" },
  { href: "/calendario", label: "Calendario" },
  { href: "/certificazioni", label: "Certificazioni" },
];

const PRIMARY_CTA = { href: "/pack", label: "Scopri i Pack" };

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-v27-orange";

/** Flat pill per state: clear over the hero, solid ink while scrolling it, white elsewhere. */
const PILL = {
  clear: "text-white",
  smoked: "bg-v27-ink text-white shadow-[0_18px_40px_-20px_rgb(0_0_0/0.6)]",
  frosted: "bg-white text-v27-ink shadow-[0_0_0_1px_#e5e5ea,0_18px_40px_-24px_rgb(0_0_0/0.3)]",
};

export function SiteNav() {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Home: nav floats over the full-screen hero photo.
  const [overHero, setOverHero] = useState(pathname === "/");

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

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      // Over a full-screen hero (data-nav-overlay) while it is under the nav.
      const hero = document.querySelector("[data-nav-overlay]");
      setOverHero(!!hero && hero.getBoundingClientRect().bottom > 90);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  // Close the mobile panel on navigation and on Escape.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const dark = overHero && !open;
  const pill = !dark ? PILL.frosted : scrolled ? PILL.smoked : PILL.clear;
  const round = cn(
    FOCUS,
    "grid h-10 w-10 flex-none place-items-center rounded-full transition duration-300",
    dark
      ? "bg-white/10 text-white ring-1 ring-inset ring-white/25 hover:bg-white/20"
      : "bg-v27-canvas text-v27-ink hover:bg-v27-line",
  );

  const account = user
    ? { href: "/account", label: "Tu", aria: "Area personale" }
    : { href: "/auth/login", label: "Accedi", aria: "Accedi" };

  return (
    <header className={cn("sticky top-0 z-50 sm:pt-2 lg:pt-2.5", NAV_H)}>
      <nav
        aria-label="Navigazione principale"
        className={cn(
          BAR,
          "transition-[background-color,box-shadow,color] duration-300",
          pill,
        )}
      >
        <Link
          href="/"
          aria-label="Lacertosus Academy — Home"
          className={cn(FOCUS, "flex shrink-0 items-center rounded-md")}
        >
          <Logo width={124} />
        </Link>

        <ul className="mx-auto hidden items-center gap-7 xl:flex">
          {NAV_LINKS.map((l) => {
            const active = pathname.startsWith(l.href);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    FOCUS,
                    "relative whitespace-nowrap rounded-sm text-[12.5px] font-medium uppercase tracking-[0.16em] transition-colors",
                    "after:absolute after:-bottom-2 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-v27-orange after:transition-opacity",
                    active ? "after:opacity-100" : "after:opacity-0",
                    dark
                      ? "text-white/80 hover:text-white"
                      : "text-v27-muted hover:text-v27-ink",
                    active && (dark ? "text-white" : "text-v27-ink"),
                  )}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="ml-auto flex items-center gap-2 xl:ml-0 lg:gap-2.5">
          <a
            href={PHONE_HREF}
            aria-label="Chiamaci"
            className={cn(round, "hidden sm:grid")}
          >
            <Phone size={17} strokeWidth={2.25} />
          </a>
          <Link
            href={account.href}
            aria-label={account.aria}
            title={account.aria}
            className={cn(round, "hidden sm:grid")}
          >
            <UserRound size={18} strokeWidth={2.25} />
          </Link>
          <Link
            href={PRIMARY_CTA.href}
            className={buttonClass(
              "orange",
              "ml-1 h-10 whitespace-nowrap px-4 text-sm lg:h-[42px] lg:px-[18px]",
            )}
          >
            {PRIMARY_CTA.label}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="v27-mobile-menu"
            aria-label={open ? "Chiudi menu" : "Apri menu"}
            className={cn(round, "xl:hidden")}
          >
            {open ? (
              <X size={18} strokeWidth={2.25} />
            ) : (
              <Menu size={18} strokeWidth={2.25} />
            )}
          </button>
        </div>
      </nav>

      <div
        id="v27-mobile-menu"
        hidden={!open}
        className="absolute inset-x-0 top-full xl:hidden"
      >
        <div
          className={cn(
            CONTAINER,
            "mt-2 rounded-[20px] bg-white p-2 text-v27-ink shadow-[0_0_0_1px_#e5e5ea,0_24px_48px_-20px_rgb(0_0_0/0.3)]",
          )}
        >
          <ul className="grid gap-0.5">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={cn(
                    FOCUS,
                    "flex items-center justify-between rounded-v27-tile px-4 py-3 font-grotesk text-2xl font-semibold tracking-[-0.02em] hover:bg-white",
                  )}
                >
                  {l.label}
                  <ArrowRight
                    size={20}
                    strokeWidth={2}
                    className="text-v27-muted"
                  />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-v27-line p-2 pt-3">
            <Link href={account.href} className={buttonClass("white", "h-11")}>
              <UserRound size={17} strokeWidth={2.25} />
              {account.label}
            </Link>
            <a href={PHONE_HREF} className={buttonClass("white", "h-11")}>
              <Phone size={16} strokeWidth={2.25} />
              Chiamaci
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
