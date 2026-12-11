import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { CookiePreferencesLink } from "@/components/layout/cookie-preferences-link";
import { PUBLIC_STANDARD_WORKSHOPS } from "@/lib/constants/workshops";
import { cohortHref, cohortName, EDITION } from "@/lib/constants/edition";
import { cn } from "@/lib/utils";
import { CONTAINER } from "../ui";

const LINK =
  "text-[13px] text-white/65 transition-colors hover:text-v27-orange focus-visible:text-v27-orange";

const COLUMNS = [
  {
    title: "Percorso",
    links: [
      { href: "/percorso", label: "Il Percorso" },
      { href: cohortHref(EDITION), label: `${cohortName(EDITION)} · ${EDITION.label}` },
      { href: "/percorso/function", label: "FUNCTION" },
      { href: "/percorso/strength", label: "STRENGTH" },
      { href: "/percorso/science", label: "SCIENCE" },
      {
        href: "/percorso/fipe-personal-trainer",
        label: "Personal Trainer FIPE",
      },
      { href: "/certificazioni", label: "Certificazioni" },
    ],
  },
  {
    title: "Masterclass",
    links: PUBLIC_STANDARD_WORKSHOPS.map((w) => ({
      href: `/masterclass/${w.slug}`,
      label: w.title,
    })),
  },
  {
    title: "Informazioni",
    links: [
      { href: "/pack", label: "Pack & Prezzi" },
      { href: "/calendario", label: "Calendario" },
      { href: "/docenti", label: "Docenti" },
      { href: "/auth/login", label: "Accedi" },
      { href: "/auth/register", label: "Registrati" },
      {
        href: "mailto:academy@lacertosus.com",
        label: "academy@lacertosus.com",
      },
    ],
  },
  {
    title: "Legali",
    links: [
      { href: "/privacy-policy", label: "Privacy Policy" },
      { href: "/cookie-policy", label: "Cookie Policy" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer
      className={cn("mt-[110px] bg-v27-ink pb-[30px] pt-[60px] text-white")}
    >
      <div className={CONTAINER}>
        <div className="grid grid-cols-2 gap-[30px] lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div className="col-span-2 lg:col-span-1">
            <Link
              href="/"
              aria-label="Lacertosus Academy — Home"
              className="mb-4 inline-flex text-white"
            >
              <Logo width={150} />
            </Link>
            <p className="max-w-[28ch] text-[13px] leading-relaxed text-white/60">
              Formiamo professionisti. Formiamo imprenditori. Formiamo il tuo
              futuro.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h2 className="mb-3.5 text-[13px] font-medium text-v27-orange">
                {col.title}
              </h2>
              <ul className="grid gap-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    {l.href.startsWith("mailto:") ? (
                      <a href={l.href} className={LINK}>
                        {l.label}
                      </a>
                    ) : (
                      <Link href={l.href} className={LINK}>
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
                {col.title === "Legali" && (
                  <li>
                    <CookiePreferencesLink className={LINK} />
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-[46px] flex flex-col justify-between gap-2 border-t border-white/10 pt-[22px] text-xs text-white/50 sm:flex-row">
          <span>
            © {new Date().getFullYear()} Lacertosus Academy. Tutti i diritti
            riservati.
          </span>
          <span>Un progetto Lacertosus</span>
        </div>
      </div>
    </footer>
  );
}
