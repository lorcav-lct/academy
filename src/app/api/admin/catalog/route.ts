/**
 * Admin API — catalog per edition (catalog_offers + catalog_editions).
 * GET   → { catalog, role }            (staff read)
 * PATCH → { edition, settings?, offers? } upsert for ONE edition (admin only)
 */
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  MANAGED_PRODUCTS,
  isKnownEdition,
  loadCatalog,
} from "@/lib/catalog/catalog";

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const MAX_PRICE_CENTS = 5_000_000; // 50.000€, guards against typos

async function requireStaff() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Non autenticato", status: 401 as const };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (!profile || !["admin", "staff"].includes(profile.role)) {
    return { error: "Non autorizzato", status: 403 as const };
  }
  return { role: profile.role as string };
}

class InputError extends Error {}

function day(value: unknown, label: string): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string" || !ISO_DAY.test(value)) {
    throw new InputError(`${label}: data non valida`);
  }
  if (Number.isNaN(new Date(`${value}T12:00:00Z`).getTime())) {
    throw new InputError(`${label}: data non valida`);
  }
  return value;
}

function bool(value: unknown, label: string): boolean {
  if (typeof value !== "boolean")
    throw new InputError(`${label}: valore non valido`);
  return value;
}

function parseOffer(raw: unknown, edition: string) {
  if (typeof raw !== "object" || raw === null) {
    throw new InputError("Offerta non valida");
  }
  const o = raw as Record<string, unknown>;
  const product = MANAGED_PRODUCTS.find((p) => p.slug === o.productSlug);
  if (!product)
    throw new InputError(`Prodotto non gestito: ${String(o.productSlug)}`);
  const name = product.name;

  let price: number | null = null;
  if (o.priceCents !== null && o.priceCents !== undefined) {
    if (
      typeof o.priceCents !== "number" ||
      !Number.isInteger(o.priceCents) ||
      o.priceCents <= 0 ||
      o.priceCents > MAX_PRICE_CENTS
    ) {
      throw new InputError(`${name}: prezzo non valido`);
    }
    // Same as the constants = no override, so the Stripe Price ID is reused.
    price = o.priceCents === product.priceCents ? null : o.priceCents;
  }

  const isWorkshop = product.type === "workshop";
  const startsOn = isWorkshop ? day(o.startsOn, `${name} (inizio)`) : null;
  const endsOn = isWorkshop ? day(o.endsOn, `${name} (fine)`) : null;
  if (startsOn && endsOn && endsOn < startsOn) {
    throw new InputError(`${name}: la fine precede l'inizio`);
  }
  if (endsOn && !startsOn) {
    throw new InputError(`${name}: manca la data di inizio`);
  }

  let schedule: string[] | null = null;
  if (isWorkshop && Array.isArray(o.schedule)) {
    schedule = o.schedule
      .filter((s): s is string => typeof s === "string")
      .map((s) => s.trim().slice(0, 40))
      .filter(Boolean)
      .slice(0, 6);
    if (schedule.length === 0) schedule = null;
  }

  return {
    edition,
    product_slug: product.slug,
    on_sale: bool(o.onSale, `${name} (in vendita)`),
    listed: bool(o.listed, `${name} (visibile)`),
    // Only standard masterclasses can be picked inside a pack.
    in_packs:
      isWorkshop &&
      !product.international &&
      bool(o.inPacks, `${name} (nei pack)`),
    price_cents: price,
    starts_on: startsOn,
    ends_on: endsOn,
    schedule,
    updated_at: new Date().toISOString(),
  };
}

export async function GET() {
  const auth = await requireStaff();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const catalog = await loadCatalog(createAdminClient());
  return NextResponse.json({ catalog, role: auth.role });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireStaff();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (auth.role !== "admin") {
    return NextResponse.json({ error: "Solo admin" }, { status: 403 });
  }

  const admin = createAdminClient();
  const current = await loadCatalog(admin);
  if (current.source !== "db") {
    return NextResponse.json(
      {
        error:
          "Il catalogo non è ancora attivo sul database (migration 034 da applicare).",
      },
      { status: 409 },
    );
  }

  const body = await request.json().catch(() => null);
  const edition = body?.edition;
  if (!isKnownEdition(edition)) {
    return NextResponse.json({ error: "Edizione non valida" }, { status: 400 });
  }

  try {
    if (body.settings !== undefined) {
      const s = body.settings ?? {};
      const { error } = await admin.from("catalog_editions").upsert(
        {
          edition,
          pack_purchase_deadline: day(s.packPurchase, "Scadenza acquisto pack"),
          deposit_purchase_deadline: day(s.depositPurchase, "Scadenza caparra"),
          deposit_balance_deadline: day(s.depositBalance, "Scadenza saldo"),
          deposit_enabled: bool(s.depositEnabled, "Caparra"),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "edition" },
      );
      if (error) throw error;
    }

    if (body.offers !== undefined) {
      if (!Array.isArray(body.offers))
        throw new InputError("Offerte non valide");
      const rows = body.offers.map((o: unknown) => parseOffer(o, edition));
      if (rows.length > 0) {
        const { error } = await admin
          .from("catalog_offers")
          .upsert(rows, { onConflict: "edition,product_slug" });
        if (error) throw error;
      }
    }
  } catch (err) {
    if (err instanceof InputError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("Catalog save error:", err);
    return NextResponse.json({ error: "Errore salvataggio" }, { status: 500 });
  }

  // Static pages that print catalog data (home pack prices).
  revalidatePath("/");

  const catalog = await loadCatalog(admin);
  return NextResponse.json({ catalog, role: auth.role });
}
