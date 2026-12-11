"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  ArrowDown,
  ArrowUp,
  Image as ImageIcon,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonClass, Mark } from "@/components/v27/ui";
import {
  AccountHeader,
  BackLink,
  Banner,
  EmptyState,
  inputClass,
  labelClass,
  pillClass,
  Switch,
} from "@/components/v27/panel-ui";

interface SlideRow {
  id: string;
  title_white: string;
  title_orange: string;
  description: string;
  cta_label: string | null;
  cta_href: string | null;
  bg_image_url: string | null;
  sort_order: number;
  active: boolean;
}

const emptySlide = (): Omit<SlideRow, "id"> => ({
  title_white: "",
  title_orange: "",
  description: "",
  cta_label: null,
  cta_href: null,
  bg_image_url: null,
  sort_order: 0,
  active: true,
});

export default function AdminHeroPage() {
  const [slides, setSlides] = useState<SlideRow[]>([]);
  const [editing, setEditing] = useState<
    (SlideRow | Omit<SlideRow, "id">) | null
  >(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const supabase = createClient();
    const { data, error: err } = await supabase
      .from("hero_slides")
      .select("*")
      .order("sort_order", { ascending: true });
    if (err) {
      setError(err.message);
      return;
    }
    if (data) setSlides(data);
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleActive(slide: SlideRow) {
    const supabase = createClient();
    await supabase
      .from("hero_slides")
      .update({ active: !slide.active })
      .eq("id", slide.id);
    setSlides((prev) =>
      prev.map((s) => (s.id === slide.id ? { ...s, active: !s.active } : s)),
    );
  }

  async function deleteSlide(id: string) {
    if (!confirm("Eliminare questa slide? L'operazione non è reversibile."))
      return;
    const supabase = createClient();
    await supabase.from("hero_slides").delete().eq("id", id);
    setSlides((prev) => prev.filter((s) => s.id !== id));
  }

  async function moveSlide(slide: SlideRow, dir: -1 | 1) {
    const newOrder = slide.sort_order + dir;
    const other = slides.find((s) => s.sort_order === newOrder);
    if (!other) return;
    const supabase = createClient();
    await Promise.all([
      supabase
        .from("hero_slides")
        .update({ sort_order: newOrder })
        .eq("id", slide.id),
      supabase
        .from("hero_slides")
        .update({ sort_order: slide.sort_order })
        .eq("id", other.id),
    ]);
    setSlides((prev) =>
      prev
        .map((s) => {
          if (s.id === slide.id) return { ...s, sort_order: newOrder };
          if (s.id === other.id) return { ...s, sort_order: slide.sort_order };
          return s;
        })
        .sort((a, b) => a.sort_order - b.sort_order),
    );
  }

  async function save() {
    if (!editing) return;
    setSaving(true);
    setError(null);
    const supabase = createClient();

    if (isNew) {
      const { data, error: err } = await supabase
        .from("hero_slides")
        .insert({
          ...(editing as Omit<SlideRow, "id">),
          sort_order: slides.length,
        })
        .select()
        .single();
      if (err) {
        setError(err.message);
        setSaving(false);
        return;
      }
      if (data) setSlides((prev) => [...prev, data]);
    } else {
      const { id, ...fields } = editing as SlideRow;
      const { error: err } = await supabase
        .from("hero_slides")
        .update(fields)
        .eq("id", id);
      if (err) {
        setError(err.message);
        setSaving(false);
        return;
      }
      setSlides((prev) =>
        prev.map((s) => (s.id === id ? (editing as SlideRow) : s)),
      );
    }

    setSaving(false);
    setEditing(null);
    setIsNew(false);
  }

  const closeEditor = () => {
    setEditing(null);
    setIsNew(false);
    setError(null);
  };
  const startNew = () => {
    setEditing(emptySlide());
    setIsNew(true);
  };

  // Editor = full view (was a modal): same props and handlers.
  if (editing) {
    return (
      <SlideEditor
        editing={editing}
        isNew={isNew}
        saving={saving}
        error={error}
        onChange={setEditing}
        onSave={save}
        onClose={closeEditor}
      />
    );
  }

  return (
    <div className="grid min-w-0 gap-6">
      <BackLink href="/admin/contenuti">Contenuti</BackLink>
      <AccountHeader
        eyebrow="Home"
        title={
          <>
            Hero <Mark>slides.</Mark>
          </>
        }
        lead="Gestisci le slide dello slider principale nella home."
        aside={
          <button onClick={startNew} className={buttonClass("orange", "h-11")}>
            <Plus size={16} strokeWidth={2.25} aria-hidden />
            Nuova slide
          </button>
        }
      />

      {error && <Banner tone="error">{error}</Banner>}

      {slides.length === 0 ? (
        <div className="rounded-v27-card bg-v27-surface shadow-v27-ring">
          <EmptyState
            icon={ImageIcon}
            title="Nessuna slide"
            description="Crea la prima slide per popolare la sezione hero della home."
          />
          <div className="flex justify-center pb-10">
            <button
              onClick={startNew}
              className={buttonClass("orange", "h-11")}
            >
              <Plus size={16} strokeWidth={2.25} aria-hidden />
              Nuova slide
            </button>
          </div>
        </div>
      ) : (
        <ul className="grid gap-3">
          {slides.map((slide, idx) => (
            <li
              key={slide.id}
              className={cn(
                "overflow-hidden rounded-v27-card bg-v27-surface shadow-v27-ring transition",
                !slide.active && "opacity-60",
              )}
            >
              <div className="flex items-stretch">
                <div className="flex shrink-0 flex-col items-center justify-center gap-1.5 border-r border-v27-line bg-v27-canvas px-3 py-4">
                  <span className="font-grotesk text-base font-semibold leading-none tabular-nums">
                    {idx + 1}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <button
                      onClick={() => moveSlide(slide, -1)}
                      disabled={idx === 0}
                      className="grid size-7 place-items-center rounded-full text-v27-muted hover:bg-v27-surface hover:text-v27-ink disabled:opacity-20"
                      aria-label="Sposta su"
                    >
                      <ArrowUp size={14} strokeWidth={2.25} aria-hidden />
                    </button>
                    <button
                      onClick={() => moveSlide(slide, 1)}
                      disabled={idx === slides.length - 1}
                      className="grid size-7 place-items-center rounded-full text-v27-muted hover:bg-v27-surface hover:text-v27-ink disabled:opacity-20"
                      aria-label="Sposta giù"
                    >
                      <ArrowDown size={14} strokeWidth={2.25} aria-hidden />
                    </button>
                  </div>
                </div>

                <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
                  <div className="min-w-0 flex-1">
                    <p className="font-grotesk text-lg font-semibold leading-tight">
                      {slide.title_white || "—"}{" "}
                      <span className="text-v27-orange-ink">
                        {slide.title_orange || ""}
                      </span>
                    </p>
                    {slide.description && (
                      <p className="mt-1 line-clamp-1 text-sm text-v27-muted">
                        {slide.description}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {slide.cta_label && (
                        <span className="rounded-v27-tag bg-v27-peach px-2.5 py-1 text-xs font-medium">
                          CTA: {slide.cta_label}
                        </span>
                      )}
                      {slide.bg_image_url && (
                        <span className="inline-flex items-center gap-1 rounded-v27-tag bg-v27-canvas px-2.5 py-1 text-xs font-medium text-v27-muted">
                          <ImageIcon size={12} strokeWidth={2.25} aria-hidden />
                          Immagine
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      onClick={() => toggleActive(slide)}
                      aria-pressed={slide.active}
                      className={cn(
                        "h-9 rounded-full px-3.5 text-xs font-medium transition-colors",
                        slide.active
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-v27-canvas text-v27-muted",
                      )}
                    >
                      {slide.active ? "Attiva" : "Inattiva"}
                    </button>
                    <button
                      onClick={() => {
                        setEditing({ ...slide });
                        setIsNew(false);
                      }}
                      className="grid size-9 place-items-center rounded-full bg-v27-canvas hover:bg-v27-peach"
                      aria-label="Modifica"
                    >
                      <Pencil size={15} strokeWidth={2.25} aria-hidden />
                    </button>
                    <button
                      onClick={() => deleteSlide(slide.id)}
                      className="grid size-9 place-items-center rounded-full bg-red-50 text-red-700 hover:bg-red-100"
                      aria-label="Elimina"
                    >
                      <Trash2 size={15} strokeWidth={2.25} aria-hidden />
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────
// Slide editor — full view (was a modal)
// ──────────────────────────────────────────────────────────────────────

function SlideEditor({
  editing,
  isNew,
  saving,
  error,
  onChange,
  onSave,
  onClose,
}: {
  editing: SlideRow | Omit<SlideRow, "id">;
  isNew: boolean;
  saving: boolean;
  error: string | null;
  onChange: (s: SlideRow | Omit<SlideRow, "id">) => void;
  onSave: () => void;
  onClose: () => void;
}) {
  return (
    <div className="grid max-w-2xl gap-6">
      <BackLink onClick={onClose}>Torna alle slide</BackLink>
      <AccountHeader
        eyebrow={isNew ? "Crea" : "Modifica"}
        title={isNew ? "Nuova slide" : "Modifica slide"}
      />
      <section className="grid gap-5 rounded-v27-card bg-v27-surface p-5 shadow-v27-ring sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="slide-title-white" className={labelClass}>
              Titolo (scuro)
            </label>
            <input
              id="slide-title-white"
              className={inputClass}
              placeholder="NON FORMIAMO"
              value={editing.title_white}
              onChange={(e) =>
                onChange({ ...editing, title_white: e.target.value })
              }
            />
          </div>
          <div>
            <label htmlFor="slide-title-orange" className={labelClass}>
              Titolo (arancione)
            </label>
            <input
              id="slide-title-orange"
              className={inputClass}
              placeholder="ISTRUTTORI."
              value={editing.title_orange}
              onChange={(e) =>
                onChange({ ...editing, title_orange: e.target.value })
              }
            />
          </div>
        </div>

        <div>
          <label htmlFor="slide-desc" className={labelClass}>
            Descrizione
          </label>
          <textarea
            id="slide-desc"
            className={cn(inputClass, "h-auto resize-none py-3")}
            rows={3}
            placeholder="Descrizione della slide..."
            value={editing.description}
            onChange={(e) =>
              onChange({ ...editing, description: e.target.value })
            }
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="slide-cta-label" className={labelClass}>
              CTA Label (opzionale)
            </label>
            <input
              id="slide-cta-label"
              className={inputClass}
              placeholder="Scopri il Percorso"
              value={editing.cta_label ?? ""}
              onChange={(e) =>
                onChange({
                  ...editing,
                  cta_label: e.target.value || null,
                })
              }
            />
          </div>
          <div>
            <label htmlFor="slide-cta-href" className={labelClass}>
              CTA URL (opzionale)
            </label>
            <input
              id="slide-cta-href"
              className={inputClass}
              placeholder="/percorso"
              value={editing.cta_href ?? ""}
              onChange={(e) =>
                onChange({
                  ...editing,
                  cta_href: e.target.value || null,
                })
              }
            />
          </div>
        </div>

        <div>
          <label htmlFor="slide-bg" className={labelClass}>
            Immagine di sfondo URL (opzionale)
          </label>
          <input
            id="slide-bg"
            className={inputClass}
            placeholder="https://..."
            value={editing.bg_image_url ?? ""}
            onChange={(e) =>
              onChange({
                ...editing,
                bg_image_url: e.target.value || null,
              })
            }
          />
          <p className="mt-1.5 text-xs text-v27-muted">
            L&apos;immagine verrà ridimensionata per coprire l&apos;intera area.
            Usa immagini ad alta risoluzione.
          </p>
        </div>

        <div className="flex items-center gap-3 border-t border-v27-line pt-4">
          <Switch
            checked={editing.active}
            onChange={() => onChange({ ...editing, active: !editing.active })}
            label={editing.active ? "Disattiva slide" : "Attiva slide"}
          />
          <span className="text-sm">
            <span className="font-medium">
              {editing.active ? "Attiva" : "Inattiva"}
            </span>{" "}
            <span className="text-v27-muted">
              ·{" "}
              {editing.active
                ? "La slide sarà visibile nella home."
                : "La slide non sarà visibile."}
            </span>
          </span>
        </div>

        {error && <Banner tone="error">{error}</Banner>}

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-v27-line pt-4">
          <button onClick={onClose} className={pillClass("light")}>
            Annulla
          </button>
          <button
            onClick={onSave}
            disabled={saving}
            className={buttonClass("orange", "h-11 disabled:opacity-50")}
          >
            {saving ? "Salvataggio..." : "Salva"}
          </button>
        </div>
      </section>
    </div>
  );
}
