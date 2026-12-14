import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { loadCatalog } from "./catalog";

/** Request-scoped catalog snapshot (deduped across a render). Pages using it
 *  must render per request, otherwise the state freezes at build time. */
export const getCatalog = cache(() => loadCatalog(createAdminClient()));
