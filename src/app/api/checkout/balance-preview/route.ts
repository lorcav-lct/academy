/**
 * Preview the balance of a deposit before opening the checkout.
 *
 * POST { orderId, discountCode? } → { balanceCents, amountOffCents, source }
 *
 * Read-only: it resolves the discount with the exact same engine the checkout
 * uses (`resolveBalanceDiscount`) but creates nothing on Stripe, so the amount
 * shown in /account/orders can never drift from the amount actually charged.
 */
import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getProductBySlug } from "@/lib/constants/packs";
import { getCatalog } from "@/lib/catalog/server";
import { editionOf, productForEdition } from "@/lib/catalog/catalog";
import {
  BalanceDiscountError,
  resolveBalanceDiscount,
} from "@/lib/stripe/balance-discount";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Non autenticato" }, { status: 401 });
    }

    const { orderId, discountCode } = await request.json();
    if (!orderId) {
      return NextResponse.json({ error: "orderId mancante" }, { status: 400 });
    }

    const { data: deposit } = await supabase
      .from("orders")
      // "*": `edition` only exists once migration 034 is applied.
      .select("*")
      .eq("id", orderId)
      .eq("user_id", user.id)
      .single();

    if (
      !deposit ||
      deposit.payment_plan !== "deposit" ||
      deposit.status !== "paid" ||
      deposit.balance_order_id ||
      deposit.settled_externally
    ) {
      return NextResponse.json(
        { error: "Caparra non trovata o saldo già completato" },
        { status: 404 },
      );
    }

    const basePack = getProductBySlug(deposit.pack_id);
    if (!basePack) {
      return NextResponse.json(
        { error: "Prodotto non trovato" },
        { status: 404 },
      );
    }

    // The balance is computed on the list price of the deposit's edition.
    const pack = productForEdition(
      await getCatalog(),
      basePack,
      editionOf(deposit.edition),
    );

    const discount = await resolveBalanceDiscount({
      deposit,
      pack,
      commercialCode: typeof discountCode === "string" ? discountCode : null,
    });

    return NextResponse.json({
      balanceCents: discount.balanceCents,
      amountOffCents: discount.amountOffCents,
      commercialCode: discount.commercialCode,
      source: discount.source,
    });
  } catch (error) {
    if (error instanceof BalanceDiscountError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Balance preview error:", error);
    return NextResponse.json(
      { error: "Errore di validazione, riprova." },
      { status: 500 },
    );
  }
}
