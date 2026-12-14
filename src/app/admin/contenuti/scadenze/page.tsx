import { redirect } from "next/navigation";

// Deadlines are per edition now: they live in the catalog.
export default function DeadlinesRedirect() {
  redirect("/admin/contenuti/catalogo");
}
