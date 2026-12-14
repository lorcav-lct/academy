import Link from "next/link";
import {
  CalendarDays,
  Clock,
  Hourglass,
  MapPin,
  Mail,
} from "lucide-react";
import { MASTERCLASS_LOCATION } from "@/lib/constants/workshops";
import type { MasterclassOffer } from "@/lib/masterclass/offer";
import { cn } from "@/lib/utils";
import { ButtonLink, ICON, Tag } from "../ui";
import { Price } from "../packs/pack-ui";
import { PackBuyButton } from "../packs/purchase";
import { StatusTag } from "./card";
import { Countdown } from "./countdown";
import { interestHref } from "./content";

function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof CalendarDays;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-v27-canvas px-4 py-2.5">
      <Icon
        size={16}
        strokeWidth={2.25}
        className="mt-0.5 flex-none text-v27-orange-ink"
        aria-hidden
      />
      <dt className="w-16 flex-none text-[13px] text-v27-muted">{label}</dt>
      <dd className="text-sm font-semibold">{children}</dd>
    </div>
  );
}

/** Primary action for the current state of the masterclass. */
/** Selectable inside the PRO/ELITE packs on sale (catalog, same edition). */
function inPacks(offer: MasterclassOffer): boolean {
  return offer.inSalePacks && !offer.donation;
}

export function BuyAction({ offer }: { offer: MasterclassOffer }) {
  const w = offer.workshop;
  if (offer.buyable && offer.product) {
    return (
      <PackBuyButton
        packSlug={offer.product.slug}
        edition={offer.edition}
        label="Acquista ora"
        closed={false}
        className="w-full"
      />
    );
  }
  return (
    <ButtonLink href={interestHref(w.title)} variant="ink" className="w-full">
      <Mail {...ICON} /> Lascia il tuo interesse
    </ButtonLink>
  );
}

export function BuyCard({ offer }: { offer: MasterclassOffer }) {
  const w = offer.workshop;
  const p = offer.pricing;
  const schedule = offer.event?.schedule ?? w.schedule;
  const discounted = !!p && p.final < p.original;
  return (
    <div className="rounded-v27-card bg-v27-surface p-6 shadow-v27-ring sm:p-7">
      <div className="flex flex-wrap items-center gap-2">
        <Tag variant={w.international ? "ink" : "peach"}>
          {offer.donation
            ? "Sostegno"
            : w.international
              ? "International"
              : "Masterclass"}
        </Tag>
        {!offer.donation && <StatusTag offer={offer} />}
        {discounted && offer.buyable && (
          <Tag variant="orange">{p.promoName ?? "Promo"}</Tag>
        )}
      </div>
      <div className="mt-5">
        {p ? (
          <Price pricing={p} />
        ) : (
          // TODO(copy)
          <p className="font-grotesk text-[34px] font-semibold leading-none tracking-[-0.02em]">
            Prezzo in arrivo
          </p>
        )}
      </div>
      {discounted && offer.buyable && p.promoSubtitle && (
        <p className="mt-2 text-sm font-medium text-v27-orange-ink">
          {p.promoSubtitle}
        </p>
      )}
      {discounted && offer.buyable && p.promoEndsAt && (
        <div className="mt-4">
          <Countdown endsAt={p.promoEndsAt} />
        </div>
      )}

      {!offer.donation && (
        <dl className="mt-5 grid gap-2">
          <InfoRow icon={CalendarDays} label="Data">
            <span className={cn(offer.status === "past" && "line-through")}>
              {offer.dateLabel}
            </span>
          </InfoRow>
          {schedule && schedule.length > 0 && (
            <InfoRow icon={Clock} label="Orari">
              {schedule.join(" · ")}
            </InfoRow>
          )}
          <InfoRow icon={Hourglass} label="Durata">
            {w.duration}
          </InfoRow>
          <InfoRow icon={MapPin} label="Sede">
            {MASTERCLASS_LOCATION}
          </InfoRow>
        </dl>
      )}

      {offer.status === "past" && (
        // TODO(copy)
        <p className="mt-4 rounded-xl bg-v27-peach px-4 py-3 text-[13px] leading-relaxed">
          Questa edizione si è già svolta.{" "}
          {!inPacks(offer)
            ? "Lasciaci il tuo contatto per la prossima."
            : "Puoi ancora sceglierla tra le 2 masterclass incluse nei pack PRO ed Elite."}
        </p>
      )}

      <div className="mt-5">
        <BuyAction offer={offer} />
      </div>

      {w.international && (
        <p className="mt-4 text-[13px] leading-relaxed text-v27-muted">
          Acquisto singolo, non incluso nei pack.
        </p>
      )}
      {inPacks(offer) && offer.status !== "past" && (
        <p className="mt-4 text-[13px] leading-relaxed text-v27-muted">
          {
            <>
              {/* TODO(copy) */}
              Oppure{" "}
              <b className="font-semibold text-v27-ink">
                inclusa a scelta nei pack PRO ed Elite
              </b>
              .{" "}
              <Link
                href="/pack"
                className="font-semibold text-v27-orange-ink underline underline-offset-2"
              >
                Confronta i pack
              </Link>
            </>
          }
        </p>
      )}
      {offer.buyable && (
        <p className="mt-3 border-t border-v27-line pt-3 text-xs text-v27-muted">
          Pagamento sicuro con Stripe
        </p>
      )}
    </div>
  );
}
