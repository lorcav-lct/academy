"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import {
  CalendarDays,
  LayoutGrid,
  LogOut,
  QrCode,
  Receipt,
  User,
  type LucideIcon,
} from "lucide-react";
import { CONTAINER } from "@/components/v27/ui";

interface NavItem {
  href: string;
  label: string;
  Icon: LucideIcon;
  match: (path: string) => boolean;
}

const NAV: NavItem[] = [
  {
    href: "/account",
    label: "Dashboard",
    Icon: LayoutGrid,
    match: (p) => p === "/account",
  },
  {
    href: "/account/orders",
    label: "Ordini",
    Icon: Receipt,
    match: (p) => p.startsWith("/account/orders"),
  },
  {
    href: "/account/tickets",
    label: "Ticket",
    Icon: QrCode,
    match: (p) => p.startsWith("/account/tickets"),
  },
  {
    href: "/calendario?vista=miei",
    label: "Calendario",
    Icon: CalendarDays,
    match: () => false,
  },
];

export function AccountShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      setEmail(user.email || "");
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .single();
      setName(
        profile?.full_name ||
          (user.user_metadata?.full_name as string) ||
          user.email?.split("@")[0] ||
          "Studente",
      );
    });
  }, []);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const initials = name
    .split(" ")
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      data-design="v27"
      className="overflow-x-clip pb-28 text-v27-ink lg:pb-24"
    >
      {/* Mobile identity bar */}
      <div
        className={`${CONTAINER} flex items-center justify-between gap-3 pt-6 lg:hidden`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <Avatar initials={initials} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold leading-tight">
              {name || "Caricamento…"}
            </p>
            <p className="truncate text-xs text-v27-muted">{email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="inline-flex h-10 flex-none items-center gap-2 rounded-full bg-v27-surface px-4 text-sm font-medium shadow-v27-ring"
        >
          <LogOut size={16} strokeWidth={2.25} aria-hidden />
          Esci
        </button>
      </div>

      <div
        className={`${CONTAINER} flex min-w-0 flex-col gap-6 pt-6 lg:flex-row lg:gap-10 lg:pt-12`}
      >
        {/* Desktop sidebar */}
        <aside className="hidden lg:sticky lg:top-28 lg:block lg:w-64 lg:shrink-0 lg:self-start">
          <div className="flex items-center gap-3 rounded-v27-tile bg-v27-surface p-4 shadow-v27-ring">
            <Avatar initials={initials} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {name || "Caricamento…"}
              </p>
              <p className="truncate text-xs text-v27-muted">{email}</p>
            </div>
          </div>
          <nav aria-label="Area riservata" className="mt-3">
            <ul className="grid gap-1">
              {NAV.map((item) => {
                const active = item.match(pathname);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                        active
                          ? "bg-v27-ink text-white"
                          : "text-v27-ink hover:bg-v27-surface",
                      )}
                    >
                      <item.Icon
                        size={18}
                        strokeWidth={2.25}
                        className={
                          active ? "text-v27-orange" : "text-v27-muted"
                        }
                        aria-hidden
                      />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <button
              onClick={handleLogout}
              className="mt-3 flex w-full items-center gap-3 rounded-xl border-t border-v27-line px-4 py-3 text-sm font-medium text-v27-muted transition-colors hover:text-red-600"
            >
              <LogOut size={18} strokeWidth={2.25} aria-hidden />
              Esci
            </button>
          </nav>
        </aside>

        <div className="min-w-0 max-w-full flex-1">{children}</div>
      </div>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Area riservata"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-v27-line bg-v27-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-4 pr-[84px] sm:mx-0 sm:max-w-none sm:pr-[270px]">
          {NAV.map((item) => {
            const active = item.match(pathname);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium",
                    active ? "text-v27-ink" : "text-v27-muted",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-7 w-12 place-items-center rounded-full",
                      active && "bg-v27-orange",
                    )}
                  >
                    <item.Icon size={18} strokeWidth={2.25} aria-hidden />
                  </span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

function Avatar({ initials }: { initials: string }) {
  return (
    <span className="grid size-11 flex-none place-items-center rounded-full bg-v27-ink text-sm font-semibold text-v27-orange">
      {initials || <User size={18} strokeWidth={2.25} aria-hidden />}
    </span>
  );
}
