import type Stripe from "stripe";
import { getStripe } from "./client";

interface CreateCheckoutParams {
  priceId: string;
  /** Edition price when it differs from `priceId`'s amount: the line item is
   *  then built inline (`price_data`) on the SAME Stripe product, so coupons
   *  restricted to that product keep applying. */
  unitAmountCents?: number | null;
  /** Cohort the purchase belongs to (stored in metadata for traceability). */
  edition?: string;
  customerEmail: string;
  orderId: string;
  packId: string;
  workshopIds: string[];
  masterclassIds?: string[];
  /** Promotion code id (`promo_...`) — sconto user-entered. */
  promotionCodeId?: string | null;
  /** Coupon id auto-applicato (es. promo di lancio). Ha precedenza su
   *  `promotionCodeId` perché Stripe non permette stacking di sconti. */
  couponId?: string | null;
  /** Path relativo a `NEXT_PUBLIC_BASE_URL` per il redirect di cancellazione.
   *  Default: `/pack`. Usato per prodotti hidden che non vivono lì. */
  cancelPath?: string;
  /** `deposit` = caparra da 500€: usa il price caparra, niente sconti e niente
   *  `pack_id` nei metadata (così il webhook NON genera ticket). Default `full`. */
  paymentPlan?: "full" | "deposit";
  /** Su una sessione di SALDO: id dell'ordine caparra da chiudere al pagamento. */
  depositOrderId?: string | null;
  /** Meta CAPI click/session signals captured from the buyer's browser at
   *  checkout creation. Stashed in metadata so the (Stripe-called) webhook can
   *  attach them to the server-side Purchase event for better match quality. */
  metaContext?: {
    clientIpAddress?: string;
    clientUserAgent?: string;
    fbp?: string;
    fbc?: string;
    eventSourceUrl?: string;
  };
}

/** Stripe caps metadata values at 500 chars; keep UA/URL under the limit. */
function clampMeta(value: string | undefined, max = 480): string {
  if (!value) return "";
  return value.length > max ? value.slice(0, max) : value;
}

async function buildLineItem(
  priceId: string,
  unitAmountCents: number | null | undefined,
): Promise<Stripe.Checkout.SessionCreateParams.LineItem> {
  if (!unitAmountCents) return { price: priceId, quantity: 1 };
  const base = await getStripe().prices.retrieve(priceId);
  if (base.unit_amount === unitAmountCents) {
    return { price: priceId, quantity: 1 };
  }
  const product =
    typeof base.product === "string" ? base.product : base.product.id;
  return {
    price_data: {
      currency: base.currency,
      product,
      unit_amount: unitAmountCents,
      // Same VAT treatment as the list price (IVA inclusa).
      tax_behavior: base.tax_behavior ?? "inclusive",
    },
    quantity: 1,
  };
}

export async function createCheckoutSession(params: CreateCheckoutParams) {
  const isDeposit = params.paymentPlan === "deposit";
  const lineItem = await buildLineItem(
    params.priceId,
    isDeposit ? null : params.unitAmountCents,
  );

  const sessionParams: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    customer_email: params.customerEmail,
    line_items: [lineItem],
    automatic_tax: { enabled: true },
    tax_id_collection: { enabled: true },
    locale: "it",
    success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/conferma?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}${params.cancelPath ?? "/pack"}`,
    metadata: {
      order_id: params.orderId,
      // On a deposit session pack_id is intentionally empty so the webhook does
      // not issue tickets; the linked bundle lives in deposit_pack_id instead.
      pack_id: isDeposit ? "" : params.packId,
      deposit_pack_id: isDeposit ? params.packId : "",
      payment_plan: isDeposit ? "deposit" : "full",
      deposit_order_id: params.depositOrderId ?? "",
      edition: params.edition ?? "",
      // A deposit session carries NO ticketable slugs: this makes it impossible
      // for the webhook to ever issue tickets for a caparra, regardless of the
      // payment_plan gate. The masterclass selection is persisted on the deposit
      // order itself (by the checkout route) for the later balance flow.
      workshop_ids: JSON.stringify(isDeposit ? [] : params.workshopIds),
      masterclass_ids: JSON.stringify(
        isDeposit ? [] : (params.masterclassIds ?? []),
      ),
      promotion_code: params.promotionCodeId ?? "",
      coupon: params.couponId ?? "",
      // Meta CAPI signals (empty string when absent — Stripe rejects undefined).
      fb_ip: clampMeta(params.metaContext?.clientIpAddress),
      fb_ua: clampMeta(params.metaContext?.clientUserAgent),
      fb_fbp: clampMeta(params.metaContext?.fbp),
      fb_fbc: clampMeta(params.metaContext?.fbc),
      fb_src: clampMeta(params.metaContext?.eventSourceUrl),
    },
  };

  // No discounts on the caparra itself.
  if (isDeposit) {
    return getStripe().checkout.sessions.create(sessionParams);
  }

  // `discounts` and `allow_promotion_codes` are mutually exclusive on Stripe.
  // Priorità: coupon auto-applicato > promotion code utente > campo Stripe nativo.
  if (params.couponId) {
    sessionParams.discounts = [{ coupon: params.couponId }];
  } else if (params.promotionCodeId) {
    sessionParams.discounts = [{ promotion_code: params.promotionCodeId }];
  } else {
    sessionParams.allow_promotion_codes = true;
  }

  return getStripe().checkout.sessions.create(sessionParams);
}
