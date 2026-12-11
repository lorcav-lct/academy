import { ArrowRight, MailCheck } from "lucide-react";
import { ButtonLink, CONTAINER, display, ICON, Tag } from "@/components/v27/ui";

export default function EmailChangedPage() {
  return (
    <div data-design="v27" className="text-v27-ink">
      <div className={`${CONTAINER} pb-24 pt-8 lg:pt-12`}>
        <section className="mx-auto max-w-[720px] rounded-v27-panel bg-v27-surface p-7 shadow-v27-ring sm:p-12">
          <span className="grid size-14 place-items-center rounded-2xl bg-v27-peach text-v27-orange-ink">
            <MailCheck size={26} strokeWidth={2.25} aria-hidden />
          </span>
          <div className="mt-6">
            <Tag>Email aggiornata</Tag>
          </div>
          <h1 className={display("mt-4 text-[clamp(36px,5vw,64px)]")}>
            Indirizzo <span className="text-v27-orange-ink">aggiornato.</span>
          </h1>
          <p className="mt-5 max-w-[52ch] text-[17px] leading-relaxed text-v27-muted">
            Il tuo indirizzo email è stato modificato con successo. Per
            continuare, esegui un nuovo accesso con il nuovo indirizzo.
          </p>
          <ButtonLink href="/auth/login" variant="orange" className="mt-8">
            Accedi con la nuova email <ArrowRight {...ICON} />
          </ButtonLink>
        </section>
      </div>
    </div>
  );
}
