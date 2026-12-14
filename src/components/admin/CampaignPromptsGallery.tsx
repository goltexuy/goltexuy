'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Copy,
  ImageOff,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  CAMPAIGN_CATEGORIES,
  type CampaignPromptDTO,
} from '@/lib/campaign-prompt-types';
import { GoltexLogo } from '@/components/GoltexLogo';
import { UserAccountMenu } from '@/components/auth/UserAccountMenu';

const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  CAMPAIGN_CATEGORIES.map((c) => [c.id, c.label])
);

function getAspectClass(ratio: string): string {
  switch (ratio) {
    case '9:16':
      return 'aspect-[9/16] max-w-[300px]';
    case '1:1':
      return 'aspect-square max-w-[360px]';
    case '16:9':
      return 'aspect-video max-w-[440px]';
    default:
      return 'aspect-[4/5] max-w-[340px]';
  }
}

export function CampaignPromptsGallery({
  initialPrompts,
}: {
  initialPrompts: CampaignPromptDTO[];
}) {
  const [prompts, setPrompts] = useState<CampaignPromptDTO[]>(initialPrompts);
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [search, setSearch] = useState('');
  const [activeImageByPrompt, setActiveImageByPrompt] = useState<
    Record<string, number>
  >({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filteredPrompts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return prompts.filter((item) => {
      if (selectedCategory !== 'todos' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.promptText.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q)
      );
    });
  }, [prompts, selectedCategory, search]);

  const handleCopyPrompt = async (item: CampaignPromptDTO) => {
    try {
      await navigator.clipboard.writeText(item.promptText);
      setCopiedId(item.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 2200);
    } catch {
      setFeedback('No se pudo copiar automáticamente. Selecciona el texto manualmente.');
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/campanas/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        throw new Error('No se pudo eliminar el prompt.');
      }
      setPrompts((prev) => prev.filter((p) => p.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Error al eliminar el prompt.'
      );
    } finally {
      setDeletingId(null);
    }
  };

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
              Prompts de campañas
            </h1>
            <p className="text-sm text-text-secondary mt-0.5 tabular-nums">
              Biblioteca operativa con imágenes de referencia · {prompts.length} guardados
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin"
            className="min-h-10 px-4 py-2 rounded-lg bg-surface-container border border-border-subtle hover:bg-surface-container-high text-text-secondary hover:text-text-primary text-xs font-medium transition-colors duration-150 ease-out inline-flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Volver al panel
          </Link>
          <Link
            href="/admin/campanas/cargar"
            className="min-h-10 px-4 py-2 rounded-lg bg-primary-container hover:bg-primary text-on-primary-container text-xs font-semibold transition-colors duration-150 ease-out inline-flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Cargar prompt
          </Link>
          <UserAccountMenu compact />
        </div>
      </header>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filtrar prompts por categoría"
          className="inline-flex flex-wrap rounded-lg bg-surface-container p-1 border border-border-subtle"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'todos'}
            onClick={() => setSelectedCategory('todos')}
            className={`min-h-10 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors duration-150 ease-out cursor-pointer focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none ${
              selectedCategory === 'todos'
                ? 'bg-primary-container text-on-primary-container'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Todos
          </button>
          {CAMPAIGN_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`min-h-10 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors duration-150 ease-out cursor-pointer focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none ${
                selectedCategory === cat.id
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <Search
            className="w-4 h-4 text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por título o texto del prompt…"
            aria-label="Buscar prompts"
            className="w-full min-h-10 pl-10 pr-4 py-2 rounded-lg bg-surface-container-lowest border border-border-subtle text-sm text-text-primary placeholder:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          />
        </div>
      </div>

      {feedback && (
        <div
          role="alert"
          className="px-4 py-3 rounded-lg bg-rose-950/50 border border-rose-500/40 text-sm text-rose-200"
        >
          {feedback}
        </div>
      )}

      {filteredPrompts.length === 0 ? (
        <div className="border-t border-border-subtle py-16 text-center space-y-4">
          <p className="text-base text-text-secondary">
            No hay prompts cargados que coincidan con este filtro.
          </p>
          <Link
            href="/admin/campanas/cargar"
            className="min-h-10 px-5 py-2.5 rounded-lg bg-primary-container hover:bg-primary text-on-primary-container text-xs font-semibold transition-colors duration-150 ease-out inline-flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Cargar primer prompt
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-border-subtle border-t border-border-subtle">
          {filteredPrompts.map((item) => {
            const images = item.referenceImages;
            const activeIndex = Math.min(
              activeImageByPrompt[item.id] ?? 0,
              Math.max(0, images.length - 1)
            );
            const currentImage = images[activeIndex] ?? null;
            const isCopied = copiedId === item.id;
            const isConfirmingDelete = confirmDeleteId === item.id;

            return (
              <article
                key={item.id}
                className="py-10 grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-8 lg:gap-12 items-start"
              >
                {/* Reference image stage */}
                <div className="space-y-3">
                  <div
                    className={`w-full mx-auto lg:mx-0 rounded-xl overflow-hidden bg-surface-container-lowest border border-border-subtle flex items-center justify-center p-4 ${getAspectClass(
                      item.aspectRatio
                    )}`}
                    style={{
                      backgroundImage:
                        'radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.10), transparent 68%)',
                    }}
                  >
                    {currentImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={currentImage}
                        alt={`Referencia visual para ${item.title}`}
                        className="w-full h-full object-contain select-none"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-text-secondary">
                        <ImageOff className="w-8 h-8" aria-hidden="true" />
                        <span className="text-xs">Sin imagen de referencia</span>
                      </div>
                    )}
                  </div>

                  {images.length > 1 && (
                    <div
                      role="tablist"
                      aria-label={`Referencias de ${item.title}`}
                      className="flex items-center gap-2 overflow-x-auto pb-1"
                    >
                      {images.map((imgSrc, idx) => {
                        const selected = idx === activeIndex;
                        return (
                          <button
                            key={`${item.id}-ref-${idx}`}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            aria-label={`Ver referencia ${idx + 1}`}
                            onClick={() =>
                              setActiveImageByPrompt((prev) => ({
                                ...prev,
                                [item.id]: idx,
                              }))
                            }
                            className={`w-14 h-16 rounded-lg overflow-hidden border transition-colors duration-150 ease-out shrink-0 bg-surface-container-lowest p-1 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none ${
                              selected
                                ? 'border-primary-container'
                                : 'border-border-subtle opacity-70 hover:opacity-100'
                            }`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={imgSrc}
                              alt=""
                              className="w-full h-full object-contain"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Prompt details */}
                <div className="space-y-5 min-w-0">
                  <div className="space-y-1.5">
                    <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-text-primary break-words">
                      {item.title}
                    </h2>
                    <p className="text-xs text-text-secondary tabular-nums">
                      {CATEGORY_LABELS[item.category] ?? item.category} · {item.platform} · Formato {item.aspectRatio} · {images.length}{' '}
                      {images.length === 1 ? 'referencia' : 'referencias'}
                    </p>
                  </div>

                  <div className="rounded-xl bg-surface-container-lowest border border-border-subtle p-5 space-y-4">
                    <p className="text-sm sm:text-base leading-relaxed text-text-primary max-w-[65ch] whitespace-pre-wrap">
                      {item.promptText}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border-subtle">
                      <button
                        type="button"
                        onClick={() => handleCopyPrompt(item)}
                        className="min-h-10 px-4 py-2 rounded-lg bg-primary-container hover:bg-primary text-on-primary-container text-xs font-semibold transition-colors duration-150 ease-out inline-flex items-center gap-2 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-4 h-4" aria-hidden="true" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" aria-hidden="true" />
                            Copiar prompt
                          </>
                        )}
                      </button>

                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={deletingId === item.id}
                            onClick={() => handleDelete(item.id)}
                            className="min-h-10 px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors duration-150 ease-out cursor-pointer disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:outline-none"
                          >
                            {deletingId === item.id ? 'Eliminando…' : 'Confirmar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-10 px-3 py-2 rounded-lg text-xs font-medium text-text-secondary hover:text-text-primary transition-colors duration-150 ease-out cursor-pointer focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="min-h-10 px-3 py-2 rounded-lg text-xs font-medium text-text-secondary hover:text-rose-300 transition-colors duration-150 ease-out inline-flex items-center gap-1.5 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Eliminar
                        </button>
                      )}
                    </div>
                  </div>

                  {item.negativeNotes && (
                    <div className="space-y-1 max-w-[65ch]">
                      <h3 className="text-xs font-semibold text-text-secondary">
                        Qué evitar / notas de dirección
                      </h3>
                      <p className="text-sm text-text-secondary leading-relaxed">
                        {item.negativeNotes}
                      </p>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
