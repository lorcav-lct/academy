"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MailCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { trackMetaRegistration } from "@/app/actions/meta-track";
import {
  AuthShell,
  Field,
  FormError,
  SubmitButton,
  SwitchLink,
} from "@/components/v27/auth/auth-ui";

function RegisterForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "";

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function updateField(field: string, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          full_name: formData.fullName,
          phone: formData.phone,
        },
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    // Meta CAPI: CompleteRegistration (fire-and-forget, server-side).
    void trackMetaRegistration({
      email: formData.email,
      fullName: formData.fullName,
      phone: formData.phone,
    }).catch(() => {});

    if (next) {
      localStorage.setItem("pending_checkout", next);
    }
    setSuccess(true);
  }

  const checkoutPending = next.startsWith("/checkout");

  if (success) {
    return (
      <AuthShell
        eyebrow="Ultimo passo"
        title={
          <>
            Controlla la tua <span className="text-v27-orange">email.</span>
          </>
        }
        lead="Clicca sul link di conferma per completare l'attivazione del tuo account."
        checkoutPending={checkoutPending}
      >
        <span className="grid size-14 place-items-center rounded-2xl bg-v27-peach text-v27-orange-ink">
          <MailCheck size={26} strokeWidth={2.25} aria-hidden />
        </span>
        <p className="mt-6 text-[17px] leading-relaxed">
          Ti abbiamo inviato un link di conferma a{" "}
          <b className="font-semibold">{formData.email}</b>. Clicca sul link per
          completare l&apos;attivazione del tuo account.
        </p>
        <p className="mt-6 border-t border-v27-line pt-6 text-sm text-v27-muted">
          Non hai ricevuto la mail? Controlla lo spam o riprova fra qualche
          minuto.
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Nuovo account"
      title={
        <>
          Crea il tuo profilo.{" "}
          <span className="text-v27-orange">Inizia il tuo percorso.</span>
        </>
      }
      lead="Apri il tuo account personale per gestire ordini, ticket QR e accessi alle masterclass."
      checkoutPending={checkoutPending}
    >
      <h2 className="font-grotesk text-2xl font-semibold tracking-[-0.02em]">
        Registrati
      </h2>
      <form onSubmit={handleRegister} className="mt-6 grid gap-5">
        <Field
          id="fullName"
          label="Nome completo"
          type="text"
          value={formData.fullName}
          onChange={(e) => updateField("fullName", e.target.value)}
          required
          placeholder="Mario Rossi"
          autoComplete="name"
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            id="email"
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => updateField("email", e.target.value)}
            required
            placeholder="la-tua@email.com"
            autoComplete="email"
          />
          <Field
            id="phone"
            label="Telefono"
            type="tel"
            value={formData.phone}
            onChange={(e) => updateField("phone", e.target.value)}
            required
            placeholder="+39 333 1234567"
            autoComplete="tel"
          />
        </div>
        <Field
          id="password"
          label="Password"
          type="password"
          value={formData.password}
          onChange={(e) => updateField("password", e.target.value)}
          required
          minLength={8}
          placeholder="••••••••"
          autoComplete="new-password"
          // TODO(copy)
          hint="Almeno 8 caratteri."
        />
        {error && <FormError>{error}</FormError>}
        <SubmitButton
          loading={loading}
          label="Crea il mio profilo"
          loadingLabel="Invio in corso…"
        />
      </form>
      <SwitchLink
        question="Hai già un account?"
        href={
          next ? `/auth/login?next=${encodeURIComponent(next)}` : "/auth/login"
        }
        label="Accedi"
      />
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div data-design="v27" className="min-h-screen" />}>
      <RegisterForm />
    </Suspense>
  );
}
