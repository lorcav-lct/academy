"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  AuthShell,
  Field,
  FormError,
  SubmitButton,
  SwitchLink,
} from "@/components/v27/auth/auth-ui";

function LoginForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("Email o password non corretti");
      setLoading(false);
      return;
    }

    const pending = localStorage.getItem("pending_checkout");
    const destination = next || pending || "/account";
    if (pending) localStorage.removeItem("pending_checkout");
    router.push(destination);
    router.refresh();
  }

  return (
    <AuthShell
      eyebrow="Area riservata"
      title={
        <>
          Bentornato.{" "}
          <span className="text-v27-orange">Riprendi il percorso.</span>
        </>
      }
      lead="Accedi al tuo account per gestire ordini, ticket e check-in delle giornate."
      checkoutPending={next.startsWith("/checkout")}
    >
      <h2 className="font-grotesk text-2xl font-semibold tracking-[-0.02em]">
        Accedi
      </h2>
      <form onSubmit={handleLogin} className="mt-6 grid gap-5">
        <Field
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="la-tua@email.com"
          autoComplete="email"
        />
        <Field
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          placeholder="••••••••"
          autoComplete="current-password"
        />
        {error && <FormError>{error}</FormError>}
        <SubmitButton
          loading={loading}
          label="Entra"
          loadingLabel="Accesso in corso…"
        />
      </form>
      <SwitchLink
        question="Non hai un account?"
        href={
          next
            ? `/auth/register?next=${encodeURIComponent(next)}`
            : "/auth/register"
        }
        label="Registrati"
      />
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div data-design="v27" className="min-h-screen" />}>
      <LoginForm />
    </Suspense>
  );
}
