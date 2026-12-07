'use client';

import React, { useId, useMemo, useState } from 'react';
import { Check, FolderOpen, Plus, Search, X } from 'lucide-react';
import type { NuevasImageAsset } from '@/lib/admin-nuevas';

interface NuevasImagePickerProps {
  assets: NuevasImageAsset[];
  selectedUrls: string[];
  onAddImage: (asset: NuevasImageAsset) => void;
  onClose: () => void;
}

export function NuevasImagePicker({
  assets,
  selectedUrls,
  onAddImage,
  onClose,
}: NuevasImagePickerProps) {
  const [query, setQuery] = useState('');
  const searchInputId = useId();
  const selectedSet = useMemo(() => new Set(selectedUrls), [selectedUrls]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return assets;
    return assets.filter((item) => item.fileName.toLowerCase().includes(q));
  }, [assets, query]);

  return (
    <div className="rounded-xl bg-surface-container-lowest border border-primary-container/35 p-4 space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FolderOpen className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
          <p className="text-[13px] font-semibold text-text-primary">
            Galería en <span className="font-mono text-primary-container">public/nuevas</span>{' '}
            <span className="text-text-secondary font-normal tabular-nums">
              ({filtered.length} de {assets.length})
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <label htmlFor={searchInputId} className="sr-only">
              Filtrar imágenes de public/nuevas
            </label>
            <Search className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              id={searchInputId}
              name="nuevasQuery"
              type="text"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrar (ej. uruguay, kroos, 2026)…"
              className="w-full min-h-11 bg-surface-container text-text-primary text-base sm:text-[13px] pl-9 pr-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar selector de public/nuevas"
            className="min-w-10 min-h-10 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-[13px] text-text-secondary py-6 text-center">
          No hay imágenes en <span className="font-mono">public/nuevas</span> que coincidan con &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
          {filtered.map((asset) => {
            const isAdded = selectedSet.has(asset.url);
            return (
              <button
                key={asset.url}
                type="button"
                onClick={() => {
                  if (!isAdded) onAddImage(asset);
                }}
                disabled={isAdded}
                title={isAdded ? 'Ya agregada a este producto' : `Agregar ${asset.fileName}`}
                className={`group text-left rounded-xl overflow-hidden border transition-colors flex flex-col [content-visibility:auto] [contain-intrinsic-size:auto_180px] focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none ${
                  isAdded
                    ? 'border-emerald-500/60 bg-emerald-500/10 cursor-default'
                    : 'border-border-subtle bg-pitch-card hover:border-primary-container/70 hover:bg-pitch-card-hover'
                }`}
              >
                <div className="relative w-full aspect-square bg-surface-container-low p-2 flex items-center justify-center overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset.url}
                    alt={asset.fileName}
                    width={200}
                    height={200}
                    loading="lazy"
                    className="w-full h-full object-contain rounded"
                  />
                  <span
                    className={`absolute top-1.5 right-1.5 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shadow ${
                      isAdded
                        ? 'bg-emerald-500 text-pitch-deep'
                        : 'bg-pitch-deep/85 text-primary-container border border-border-subtle/70 group-hover:bg-primary-container group-hover:text-pitch-deep'
                    }`}
                  >
                    {isAdded ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </span>
                </div>
                <span className="px-2 py-1.5 font-mono text-[10px] text-text-secondary truncate w-full">
                  {asset.fileName}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
