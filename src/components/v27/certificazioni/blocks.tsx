import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Minus } from "lucide-react";
import type { Certification } from "@/lib/constants/certifications";
import { FIPE_PROGRAM_META } from "@/lib/constants/fipe-program";
import { cn } from "@/lib/utils";
import { HashLink } from "../scroll";
import { Tag } from "../ui";

const TIERS = ["start", "pro", "elite"] as const;

const included = (c: Certification, tier: (typeof TIERS)[number]) =>
  c.packs === "all" || tier !== "start";

const kindLabel = (c: Certification) =>
  c.kind === "credits" ? "Crediti formativi" : "Certificazione";

/** At-a-glance card: what, who issues it, where it counts, which packs. */
export function CertSummaryCard({ cert }: { cert: Certification }) {
  return (
    <HashLink
      href={`#${cert.id}`}
      className="group flex h-full flex-col rounded-v27-card bg-v27-surface p-6 shadow-v27-ring transition duration-300 hover:-translate-y-1 hover:shadow-v27-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-v27-orange"
    >
      <span className="flex items-start justify-between gap-4">
        <span className="flex items-center gap-2">
          {cert.logoCert && (
            <Image
              src={cert.logoCert}
              alt=""
              width={56}
              height={56}
              className="size-14 object-contain"
            />
          )}
          <Image
            src={cert.logo}
            alt={cert.issuer}
            width={56}
            height={56}
            className="size-14 object-contain"
          />
        </span>
        <Tag variant={cert.packs === "all" ? "peach" : "ink"}>
          {cert.packsLabel}
        </Tag>
      </span>
      <span className="mt-6 text-[13px] text-v27-muted">{kindLabel(cert)}</span>
      <span className="mt-1 font-grotesk text-2xl font-semibold leading-tight tracking-[-0.02em]">
        {cert.title} {cert.titleAccent}
      </span>
      <span className="mt-1 text-sm font-medium text-v27-orange-ink">
        {cert.recognition}
      </span>
      <span className="mt-3 text-[15px] leading-relaxed text-v27-muted">
        {cert.shortDescription}
      </span>
      <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold">
        {/* TODO(copy) */}
        Cosa attesta e dove vale
        <ArrowRight
          size={16}
          strokeWidth={2.25}
          className="text-v27-orange-ink transition-transform group-hover:translate-x-1"
          aria-hidden
        />
      </span>
    </HashLink>
  );
}

/** Certification × pack matrix (the question most visitors arrive with). */
export function PackMatrix({ certs }: { certs: Certification[] }) {
  return (
    <div className="overflow-x-auto rounded-v27-card bg-v27-surface shadow-v27-ring">
      <table className="w-full min-w-[560px] border-collapse text-left">
        <caption className="sr-only">
          Certificazioni incluse in ogni pack
        </caption>
        <thead>
          <tr className="border-b border-v27-line">
            <th
              scope="col"
              className="px-5 py-4 text-[13px] font-medium text-v27-muted"
            >
              Certificazione
            </th>
            {TIERS.map((t) => (
              <th
                key={t}
                scope="col"
                className={cn(
                  "w-[18%] px-3 py-4 text-center text-sm font-semibold uppercase tracking-wide",
                  t === "pro" && "bg-v27-peach",
                )}
              >
                <Link href={`/pack/${t}`} className="hover:text-v27-orange-ink">
                  {t}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {certs.map((c) => (
            <tr key={c.id} className="border-b border-v27-line last:border-0">
              <th scope="row" className="px-5 py-4 font-normal">
                <span className="block text-[15px] font-semibold">
                  {c.title} {c.titleAccent}
                </span>
                <span className="text-[13px] text-v27-muted">{c.issuer}</span>
              </th>
              {TIERS.map((t) => (
                <td
                  key={t}
                  className={cn(
                    "px-3 py-4 text-center",
                    t === "pro" && "bg-v27-peach",
                  )}
                >
                  {included(c, t) ? (
                    <span className="inline-grid size-8 place-items-center rounded-full bg-v27-ink text-v27-orange">
                      <Check
                        size={16}
                        strokeWidth={2.75}
                        aria-label="Incluso"
                      />
                    </span>
                  ) : (
                    <Minus
                      size={16}
                      strokeWidth={2.25}
                      className="mx-auto text-v27-muted"
                      aria-label="Non incluso"
                    />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CheckList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-[13px] font-medium text-v27-muted">{title}</h3>
      <ul className="mt-3 grid gap-2.5">
        {items.map((x) => (
          <li key={x} className="flex gap-3 text-[15px] leading-relaxed">
            <Check
              size={18}
              strokeWidth={2.5}
              className="mt-0.5 flex-none text-v27-orange-ink"
              aria-hidden
            />
            {x}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Full certification block: logos panel + description + attests/validity. */
export function CertDetail({
  cert,
  index,
}: {
  cert: Certification;
  index: number;
}) {
  const fipe = cert.id === "fipe-elite";
  return (
    <article
      id={cert.id}
      aria-labelledby={`${cert.id}-t`}
      className="grid scroll-mt-28 gap-6 rounded-v27-panel bg-v27-surface p-3 shadow-v27-ring lg:grid-cols-[minmax(0,360px)_1fr] lg:gap-10"
    >
      <div className="flex flex-col rounded-2xl bg-v27-peach p-6 sm:p-8">
        <span className="font-grotesk text-sm font-semibold text-v27-orange-ink">
          {String(index + 1).padStart(2, "0")} · {kindLabel(cert)}
        </span>
        <div className="my-8 flex flex-1 items-center justify-center gap-4">
          {cert.logoCert && (
            <Image
              src={cert.logoCert}
              alt={`${cert.title} ${cert.titleAccent}`}
              width={160}
              height={160}
              className="size-32 object-contain sm:size-40"
            />
          )}
          <Image
            src={cert.logo}
            alt={`${cert.issuer} — ${cert.issuerFull}`}
            width={160}
            height={160}
            className={cn(
              "object-contain",
              cert.logoCert ? "size-24 sm:size-28" : "size-36 sm:size-44",
            )}
          />
        </div>
        <p className="text-[15px] font-semibold">{cert.issuer}</p>
        <p className="text-[13px] text-v27-muted">{cert.issuerFull}</p>
      </div>
      <div className="px-3 pb-5 lg:py-8 lg:pr-8">
        <div className="flex flex-wrap gap-2">
          <Tag variant={cert.packs === "all" ? "peach" : "ink"}>
            {cert.packs === "all"
              ? "Inclusa in tutti i pack"
              : "Solo pack Pro & Elite"}{" "}
            · {cert.packsLabel}
          </Tag>
          <Tag variant="white">{cert.recognition}</Tag>
        </div>
        <h2
          id={`${cert.id}-t`}
          className="mt-5 font-grotesk text-[clamp(30px,3.4vw,46px)] font-semibold leading-none tracking-[-0.03em]"
        >
          {cert.title}{" "}
          <span className="text-v27-orange-ink">{cert.titleAccent}</span>
        </h2>
        <p className="mt-5 max-w-[70ch] text-[15px] leading-relaxed text-v27-muted">
          {cert.description}
        </p>
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <CheckList title="Cosa attesta" items={cert.attests} />
          <CheckList title="Dove vale" items={cert.validity} />
        </div>
        {fipe && (
          <Link
            href="/percorso/fipe-personal-trainer"
            className="group mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-v27-ink p-5 text-white sm:p-6"
          >
            <span>
              {/* TODO(copy) */}
              <span className="block text-[13px] text-white/60">
                Programma del corso FIPE
              </span>
              <span className="mt-1 block text-[15px] font-semibold">
                {FIPE_PROGRAM_META.weekends} weekend in presenza ·{" "}
                {FIPE_PROGRAM_META.hoursTheory} ore di teoria ·{" "}
                {FIPE_PROGRAM_META.hoursPractice} ore di pratica · esame finale
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-v27-orange">
              Pagina dedicata
              <ArrowRight
                size={16}
                strokeWidth={2.25}
                className="transition-transform group-hover:translate-x-1"
                aria-hidden
              />
            </span>
          </Link>
        )}
      </div>
    </article>
  );
}

/** Issuing bodies, one card each. */
export function IssuerCard({ cert }: { cert: Certification }) {
  return (
    <article className="flex h-full flex-col rounded-v27-card bg-v27-surface p-6 shadow-v27-ring">
      <Image
        src={cert.logo}
        alt={`${cert.issuer} — ${cert.issuerFull}`}
        width={64}
        height={64}
        className="size-16 object-contain"
      />
      <h3 className="mt-5 font-grotesk text-xl font-semibold">{cert.issuer}</h3>
      <p className="text-[13px] text-v27-muted">{cert.issuerFull}</p>
      <p className="mt-4 text-[15px] leading-relaxed text-v27-muted">
        {cert.issuerAbout}
      </p>
    </article>
  );
}
