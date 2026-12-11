"use client";

import { useState } from "react";
import { Check, Pencil } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { buttonClass } from "@/components/v27/ui";
import { Panel } from "@/components/v27/panel-ui";

export interface Profile {
  full_name: string;
  email: string;
  phone: string;
}

const INPUT =
  "block h-11 w-full min-w-0 rounded-xl bg-v27-canvas px-4 text-[15px] shadow-v27-ring outline-none focus:ring-2 focus:ring-v27-orange";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[13px] text-v27-muted">{label}</dt>
      <dd className="mt-0.5 break-words text-[15px] font-medium">{value}</dd>
    </div>
  );
}

/** Profile view + inline edit (name/phone) and email change request. */
export function ProfilePanel({
  profile,
  onSaved,
}: {
  profile: Profile;
  onSaved: (p: Profile) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(profile.full_name);
  const [editPhone, setEditPhone] = useState(profile.phone || "");
  const [editEmail, setEditEmail] = useState(profile.email || "");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [emailMsg, setEmailMsg] = useState("");

  async function handleSaveProfile() {
    setSaving(true);
    setSaveMsg("");
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase
      .from("profiles")
      .update({ full_name: editName.trim(), phone: editPhone.trim() })
      .eq("id", user.id);

    onSaved({
      ...profile,
      full_name: editName.trim(),
      phone: editPhone.trim(),
    });
    setSaveMsg("Profilo aggiornato.");
    setSaving(false);
    setEditing(false);
    setTimeout(() => setSaveMsg(""), 3000);
  }

  async function handleEmailChange() {
    if (!editEmail.trim() || editEmail === profile.email) return;
    setEmailMsg("");
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({
      email: editEmail.trim(),
    });
    if (error) {
      setEmailMsg("Errore: " + error.message);
    } else {
      setEmailMsg("Controlla la casella per confermare il nuovo indirizzo.");
    }
  }

  return (
    <Panel
      title="Profilo"
      action={
        <button
          onClick={() => {
            setEditing((v) => !v);
            setSaveMsg("");
            setEmailMsg("");
          }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-v27-orange-ink"
        >
          {editing ? (
            "Annulla"
          ) : (
            <>
              <Pencil size={14} strokeWidth={2.25} aria-hidden /> Modifica
            </>
          )}
        </button>
      }
    >
      <div className="p-5 sm:p-6">
        {!editing ? (
          <dl className="grid gap-4">
            <Row label="Nome" value={profile.full_name || "—"} />
            <Row label="Email" value={profile.email || "—"} />
            <Row label="Telefono" value={profile.phone || "Non impostato"} />
            {saveMsg && (
              <p className="flex items-center gap-1.5 text-sm text-emerald-700">
                <Check size={16} strokeWidth={2.5} aria-hidden /> {saveMsg}
              </p>
            )}
          </dl>
        ) : (
          <div className="grid gap-4">
            <label className="grid gap-1.5 text-sm font-medium">
              Nome
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className={INPUT}
                autoComplete="name"
              />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              Telefono
              <input
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                placeholder="+39 333 1234567"
                className={INPUT}
                autoComplete="tel"
              />
            </label>
            <button
              onClick={handleSaveProfile}
              disabled={saving}
              className={buttonClass(
                "orange",
                "h-11 w-full disabled:opacity-50",
              )}
            >
              {saving ? "Salvataggio…" : "Salva modifiche"}
            </button>

            <div className="mt-2 border-t border-v27-line pt-5">
              <label htmlFor="new-email" className="text-sm font-medium">
                Cambia email
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="new-email"
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder={profile.email}
                  className={INPUT}
                  autoComplete="email"
                />
                <button
                  onClick={handleEmailChange}
                  className="h-11 flex-none rounded-full bg-v27-ink px-4 text-sm font-medium text-white"
                >
                  Cambia
                </button>
              </div>
              <p className="mt-1.5 text-xs text-v27-muted">
                Riceverai un&apos;email di conferma all&apos;indirizzo nuovo.
              </p>
              {emailMsg && (
                <p
                  role="status"
                  className={`mt-2 text-sm ${
                    emailMsg.startsWith("Errore")
                      ? "text-red-600"
                      : "text-emerald-700"
                  }`}
                >
                  {emailMsg}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </Panel>
  );
}
