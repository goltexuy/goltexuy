'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import {
  CAMPAIGN_ASPECT_RATIOS,
  CAMPAIGN_CATEGORIES,
  CAMPAIGN_PLATFORMS,
  DEFAULT_REFERENCE_GALLERY,
} from '@/lib/campaign-prompt-types';
import { GoltexLogo } from '@/components/GoltexLogo';
import { UserAccountMenu } from '@/components/auth/UserAccountMenu';

const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  CAMPAIGN_CATEGORIES.map((c) => [c.id, c.label])
);

function getPreviewAspectClass(ratio: string): string {
  switch (ratio) {
    case '9:16':
      return 'aspect-[9/16] max-w-[260px]';
    case '1:1':
      return 'aspect-square max-w-[320px]';
    case '16:9':
      return 'aspect-video max-w-[380px]';
    default:
      return 'aspect-[4/5] max-w-[300px]';
  }
}

export function CampaignPromptForm() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('producto-3d');
  const [aspectRatio, setAspectRatio] = useState<string>('4:5');
  const [platform, setPlatform] = useState<string>('Instagram Post');
  const [promptText, setPromptText] = useState('');
  const [negativeNotes, setNegativeNotes] = useState('');
  const [referenceImages, setReferenceImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const addReferenceUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (referenceImages.includes(trimmed)) {
      setImageUrlInput('');
      return;
    }
    setReferenceImages((prev) => [...prev, trimmed].slice(0, 8));
    setImageUrlInput('');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setErrorMsg(null);

    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files).slice(0, 4)) {
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch('/api/admin/campanas/upload', {
          method: 'POST',
          body: formData,
        });
        const json = await res.json();
        if (!res.ok || typeof json.url !== 'string') {
          throw new Error(json.error || 'No se pudo subir la imagen.');
        }
        uploadedUrls.push(json.url);
      }

      setReferenceImages((prev) =>
        [...prev, ...uploadedUrls].slice(0, 8)
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Error al subir imagen de referencia.'
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const toggleSampleImage = (src: string) => {
    setReferenceImages((prev) =>
      prev.includes(src)
        ? prev.filter((item) => item !== src)
        : [...prev, src].slice(0, 8)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/admin/campanas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          aspectRatio,
          platform,
          promptText,
          negativeNotes,
          referenceImages,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'No se pudo guardar el prompt.');
      }

      router.push('/admin/campanas');
      router.refresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Error al guardar el prompt.'
      );
      setSaving(false);
    }
  };

  const previewImage = referenceImages[0] ?? null;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-8 space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="flex items-center gap-3.5 min-w-0">
          <GoltexLogo
            variant="circular"
            surface="dark"
            sizes="48px"
            className="w-12 h-12 ring-2 ring-primary-container/30 shrink-0"
          />
          <div className="min-w-0">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-text-primary break-words">
              Cargar prompt de campaña
            </h1>
            <p className="text-sm text-text-secondary mt-0.5">
              Define la instrucción creativa y adjunta sus imágenes de referencia
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/campanas"
            className="min-h-10 px-4 py-2 rounded-lg bg-surface-container border border-border-subtle hover:bg-surface-container-high text-text-secondary hover:text-text-primary text-xs font-medium transition-colors duration-150 ease-out inline-flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Ver prompts
          </Link>
          <UserAccountMenu compact />
        </div>
      </header>

      {errorMsg && (
        <div
          role="alert"
          className="px-4 py-3 rounded-lg bg-rose-950/50 border border-rose-500/40 text-sm text-rose-200"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 items-start">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="campaign-title"
              className="block text-xs font-semibold text-text-secondary mb-1.5"
            >
              Título del prompt
            </label>
            <input
              id="campaign-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Camiseta 3D maniquí invisible sin marca (Instagram 4:5)"
              className="w-full min-h-11 px-3.5 py-2.5 rounded-lg bg-surface-container-lowest border border-border-subtle text-sm text-text-primary placeholder:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-text-secondary">
              Categoría de campaña
            </span>
            <div
              role="radiogroup"
              aria-label="Categoría de campaña"
              className="inline-flex flex-wrap rounded-lg bg-surface-container p-1 border border-border-subtle"
            >
              {CAMPAIGN_CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setCategory(cat.id)}
                    className={`min-h-10 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors duration-150 ease-out cursor-pointer focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none ${
                      active
                        ? 'bg-primary-container text-on-primary-container'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-text-secondary">
                Relación de aspecto
              </span>
              <div
                role="radiogroup"
                aria-label="Relación de aspecto"
                className="inline-flex rounded-lg bg-surface-container p-1 border border-border-subtle"
              >
                {CAMPAIGN_ASPECT_RATIOS.map((ratio) => {
                  const active = aspectRatio === ratio;
                  return (
                    <button
                      key={ratio}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setAspectRatio(ratio)}
                      className={`min-h-10 px-3 py-1.5 rounded-md text-xs font-semibold tabular-nums transition-colors duration-150 ease-out cursor-pointer focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none ${
                        active
                          ? 'bg-primary-container text-on-primary-container'
                          : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {ratio}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="campaign-platform"
                className="block text-xs font-semibold text-text-secondary mb-2"
              >
                Destino / plataforma
              </label>
              <select
                id="campaign-platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full min-h-11 px-3.5 py-2.5 rounded-lg bg-surface-container-lowest border border-border-subtle text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              >
                {CAMPAIGN_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="campaign-prompt-text"
              className="block text-xs font-semibold text-text-secondary mb-1.5"
            >
              Prompt completo
            </label>
            <textarea
              id="campaign-prompt-text"
              required
              rows={6}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="Describe el estilo visual, iluminación, encuadre, fondo y reglas de fidelidad al escudo..."
              className="w-full px-3.5 py-3 rounded-lg bg-surface-container-lowest border border-border-subtle text-sm leading-relaxed text-text-primary placeholder:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>

          <div>
            <label
              htmlFor="campaign-negative-notes"
              className="block text-xs font-semibold text-text-secondary mb-1.5"
            >
              Qué evitar / notas de dirección (opcional)
            </label>
            <textarea
              id="campaign-negative-notes"
              rows={2}
              value={negativeNotes}
              onChange={(e) => setNegativeNotes(e.target.value)}
              placeholder="Ej. Sin maniquí visible, sin marcas deportivas de proveedor, fondo transparente..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-lowest border border-border-subtle text-sm text-text-primary placeholder:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>

          {/* Reference images */}
          <div className="space-y-4 pt-2 border-t border-border-subtle">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-text-secondary">
                Imágenes de referencia ({referenceImages.length}/8)
              </span>
              <label className="min-h-10 px-3.5 py-2 rounded-lg bg-surface-container border border-border-subtle hover:bg-surface-container-high text-text-primary text-xs font-semibold transition-colors duration-150 ease-out inline-flex items-center gap-2 cursor-pointer">
                {uploading ? (
                  <Loader2
                    className="w-4 h-4 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                ) : (
                  <ImagePlus className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{uploading ? 'Subiendo…' : 'Subir imagen'}</span>
                <input
                  type="file"
                  accept="image/webp,image/png,image/jpeg"
                  multiple
                  disabled={uploading}
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Pegar URL o ruta local (ej. /images/campanas/ref-palmeiras-3d.webp)"
                aria-label="URL de imagen de referencia"
                className="flex-1 min-h-10 px-3.5 py-2 rounded-lg bg-surface-container-lowest border border-border-subtle text-sm text-text-primary placeholder:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
              <button
                type="button"
                onClick={addReferenceUrl}
                className="min-h-10 px-4 py-2 rounded-lg bg-surface-container border border-border-subtle hover:bg-surface-container-high text-text-primary text-xs font-semibold transition-colors duration-150 ease-out inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Agregar URL
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-text-secondary">
                Referencias 3D disponibles en el repositorio:
              </p>
              <div className="flex flex-wrap gap-2">
                {DEFAULT_REFERENCE_GALLERY.map((sampleSrc, idx) => {
                  const selected = referenceImages.includes(sampleSrc);
                  return (
                    <button
                      key={sampleSrc}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleSampleImage(sampleSrc)}
                      className={`w-16 h-20 rounded-lg overflow-hidden border p-1 bg-surface-container-lowest transition-colors duration-150 ease-out cursor-pointer focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none ${
                        selected
                          ? 'border-primary-container'
                          : 'border-border-subtle opacity-75 hover:opacity-100'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={sampleSrc}
                        alt={`Referencia base ${idx + 1}`}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {referenceImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {referenceImages.map((imgSrc, idx) => (
                  <div
                    key={`${imgSrc.slice(0, 40)}-${idx}`}
                    className="relative group rounded-lg overflow-hidden border border-border-subtle bg-surface-container-lowest aspect-[4/5] p-2"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgSrc}
                      alt={`Referencia adjunta ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                    <button
                      type="button"
                      aria-label={`Quitar referencia ${idx + 1}`}
                      onClick={() =>
                        setReferenceImages((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      className="absolute top-1.5 right-1.5 w-8 h-8 rounded-md bg-pitch-base/90 text-text-primary hover:text-rose-300 border border-border-subtle inline-flex items-center justify-center cursor-pointer focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="min-h-11 px-6 py-2.5 rounded-lg bg-primary-container hover:bg-primary text-on-primary-container text-sm font-semibold transition-colors duration-150 ease-out inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
            >
              {saving ? (
                <Loader2
                  className="w-4 h-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              ) : (
                <Save className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{saving ? 'Guardando…' : 'Guardar prompt'}</span>
            </button>
          </div>
        </form>

        {/* Live studio preview */}
        <aside className="lg:sticky lg:top-8 space-y-4 border-t lg:border-t-0 lg:border-l border-border-subtle pt-8 lg:pt-0 lg:pl-10">
          <h2 className="font-display text-xl font-bold tracking-tight text-text-primary">
            Vista previa en biblioteca
          </h2>

          <div
            className={`w-full rounded-xl overflow-hidden bg-surface-container-lowest border border-border-subtle flex items-center justify-center p-4 ${getPreviewAspectClass(
              aspectRatio
            )}`}
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.10), transparent 68%)',
            }}
          >
            {previewImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewImage}
                alt="Vista previa de referencia"
                className="w-full h-full object-contain"
              />
            ) : (
              <p className="text-xs text-text-secondary text-center px-4">
                Adjunta al menos una imagen de referencia para previsualizar el encuadre {aspectRatio}
              </p>
            )}
          </div>

          <div className="space-y-2 max-w-[65ch]">
            <p className="text-xs text-text-secondary tabular-nums">
              {CATEGORY_LABELS[category] ?? category} · {platform} · Formato {aspectRatio}
            </p>
            <p className="font-display text-lg font-bold text-text-primary break-words">
              {title.trim() || 'Título del prompt'}
            </p>
            <p className="text-sm leading-relaxed text-text-secondary whitespace-pre-wrap">
              {promptText.trim() ||
                'Aquí aparecerá el texto del prompt listo para copiar y usar en campañas.'}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
