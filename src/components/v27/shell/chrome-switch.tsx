"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/**
 * Routes already migrated to the 2027 redesign. Add a route here when its page
 * is rebuilt; once every route is migrated, drop the switch and the legacy shell.
 */
const V27_ROUTES = new Set<string>([
  "/",
  "/percorso",
  "/percorso/function",
  "/percorso/strength",
  "/percorso/science",
  "/percorso/fipe-personal-trainer",
  "/certificazioni",
  "/privacy-policy",
  "/cookie-policy",
  "/auth/login",
  "/auth/register",
  "/auth/email-changed",
  "/checkout",
  "/conferma",
]);
/** Route prefixes whose whole subtree is migrated. */
const V27_PREFIXES = [
  "/cohort/",
  "/calendario",
  "/docenti",
  "/pack",
  "/masterclass",
  "/account",
  "/admin",
];

export function isV27Route(pathname: string | null): boolean {
  if (pathname === null) return false;
  return V27_ROUTES.has(pathname) || V27_PREFIXES.some((p) => pathname.startsWith(p));
}

/** Renders the 2027 shell (nav/footer) on migrated routes, legacy elsewhere. */
export function ChromeSwitch({
  legacy,
  next,
}: {
  legacy: ReactNode;
  next: ReactNode;
}) {
  return <>{isV27Route(usePathname()) ? next : legacy}</>;
}
