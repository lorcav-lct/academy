import { CalendarClock, Mail, Wallet } from "lucide-react";
import { cohortName } from "@/lib/constants/edition";
import { DEPOSIT_PRICE_CENTS } from "@/lib/constants/packs";
import { CREDENTIALS } from "@/lib/constants/masterclass-credentials";
import type { Workshop } from "@/lib/constants/workshops";
import type { PackOffer, PackPricing } from "@/lib/packs/offer";
import { euro } from "../home/content";
import { ButtonLink, display, ICON, Tag } from "../ui";
import { PACKS_PAGE } from "./content";
import type { MasterclassOption } from "./purchase";

/** Price with optional promo strike-through. */
export function Price({
  pricing,
  size = "lg",
}: {
  pricing: PackPricing;
  size?: "lg" | "md";
}) {
  const discounted = pricing.final < pricing.original;
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      {discounted && (
        <s className="font-grotesk text-xl font-medium text-v27-muted">
          {euro(pricing.original)}
        </s>
      )}
      <span
        className={
          size === "lg"
            ? "font-grotesk text-[52px] font-semibold leading-none tracking-[-0.03em]"
            : "font-grotesk text-[34px] font-semibold leading-none tracking-[-0.02em]"
        }
      >
        {euro(pricing.final)}
      </span>
      <span className="text-[13px] text-v27-muted">IVA inclusa</span>
    </div>
  );
}

/** Enrolment state for bundles: closed, deposit window or plain open. */
export function EnrolmentNotice({
  offer,
  compact = false,
  closed = offer.packClosed,
}: {
  offer: PackOffer;
  compact?: boolean;
  /** Override for a single bundle (defaults to the whole edition). */
  closed?: boolean;
}) {
  if (closed) {
    return (
      <div className="grid gap-5 rounded-v27-card bg-v27-ink p-6 text-white sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <Tag variant="orange">
            {cohortName(offer.cohort)} · {offer.cohort.label}
          </Tag>
          <h2 className={display("mt-4 text-[clamp(28px,3vw,40px)]")}>
            {PACKS_PAGE.closedTitle}
          </h2>
          {!compact && (
            <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-white/70">
              {PACKS_PAGE.closedText}
            </p>
          )}
        </div>
        <ButtonLink href={PACKS_PAGE.waitlistHref} variant="orange">
          <Mail {...ICON} /> {PACKS_PAGE.closedCta}
        </ButtonLink>
      </div>
    );
  }
  const rows = [
    offer.depositOpen && {
      Icon: Wallet,
      text: (
        <>
          Puoi bloccare il posto con una{" "}
          <b className="font-semibold">
            caparra di {Math.round(DEPOSIT_PRICE_CENTS / 100)}€
          </b>{" "}
          (IVA inclusa, non rimborsabile)
          {offer.deadlines.depositBalance
            ? `: versi il saldo entro il ${offer.deadlines.depositBalance}`
            : ""}
          . Scegli la modalità al checkout.
        </>
      ),
    },
    offer.deadlines.packPurchase && {
      Icon: CalendarClock,
      // TODO(copy)
      text: (
        <>
          Iscrizioni ai pack aperte fino al{" "}
          <b className="font-semibold">
            {offer.deadlines.packPurchase}
          </b>
          .
        </>
      ),
    },
  ].filter(Boolean) as { Icon: typeof Wallet; text: React.ReactNode }[];
  return (
    <ul className="grid gap-2">
      {rows.map(({ Icon, text }, i) => (
        <li
          key={i}
          className="flex items-start gap-3 rounded-xl bg-v27-peach px-4 py-3 text-sm leading-snug"
        >
          <Icon
            size={17}
            strokeWidth={2.25}
            className="mt-px flex-none text-v27-orange-ink"
            aria-hidden
          />
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}

/** Masterclass choices for a bundle (dates live on each masterclass page). */
export function masterclassOptions(workshops: Workshop[]): MasterclassOption[] {
  return workshops.map((w) => {
    const cred = CREDENTIALS[w.slug];
    return {
      slug: w.slug,
      title: w.title,
      trainer: w.trainerLabel,
      domain: cred?.domain,
      pitch: cred?.pitch,
    };
  });
}
