'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { JerseyImage } from '@/components/JerseyImage';
import {
  ArrowLeft,
  Save,
  Upload,
  Plus,
  Trash2,
  Star,
  ArrowUp,
  ArrowDown,
  ChevronDown,
  ExternalLink,
  Wand2,
  Sparkles,
  FolderOpen,
  Loader2,
} from 'lucide-react';
import type {
  AdminProductDTO,
  AdminProductImageInput,
} from '@/lib/admin-products';
import type { NuevasImageAsset } from '@/lib/admin-nuevas';
import { slugifyText as slugify } from '@/lib/text-utils';
import { NuevasImagePicker } from '@/components/admin/NuevasImagePicker';

const ALL_SIZES = ['S', 'M', 'L', 'XL', 'XXL', '3XL', 'Kids'] as const;

interface AdminProductFormProps {
  mode: 'create' | 'edit';
  initialProduct?: AdminProductDTO;
  availableNuevasImages?: NuevasImageAsset[];
}

export function AdminProductForm({
  mode,
  initialProduct,
  availableNuevasImages = [],
}: AdminProductFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialProduct?.title ?? '');
  const [id, setId] = useState(initialProduct?.id ?? '');
  const [slug, setSlug] = useState(initialProduct?.slug ?? '');
  const [skuTouched, setSkuTouched] = useState(mode === 'edit');
  const [slugTouched, setSlugTouched] = useState(mode === 'edit');
  const [active, setActive] = useState(initialProduct?.active ?? true);
  const [availability, setAvailability] = useState(
    initialProduct?.availability ?? 'in stock'
  );
  const [condition, setCondition] = useState(
    initialProduct?.condition ?? 'new'
  );
  const [deliveryMode, setDeliveryMode] = useState(
    initialProduct?.delivery_mode ?? 'entrega_inmediata'
  );

  const [priceUyu, setPriceUyu] = useState(
    initialProduct?.price_uyu !== null && initialProduct?.price_uyu !== undefined
      ? String(initialProduct.price_uyu)
      : ''
  );
  const [price, setPrice] = useState(initialProduct?.price ?? '');
  const [salePrice, setSalePrice] = useState(initialProduct?.sale_price ?? '');
  const [discountPercentInput, setDiscountPercentInput] = useState('20');
  const [salePriceDate, setSalePriceDate] = useState(
    initialProduct?.sale_price_effective_date ?? ''
  );
  const [qtyFb, setQtyFb] = useState(
    initialProduct?.quantity_to_sell_on_facebook ?? ''
  );

  const [collection, setCollection] = useState(initialProduct?.collection ?? 'actual');
  const [productType, setProductType] = useState(initialProduct?.product_type ?? 'camiseta');
  const [team, setTeam] = useState(initialProduct?.team ?? '');
  const [season, setSeason] = useState(initialProduct?.season ?? '');
  const [brand, setBrand] = useState(initialProduct?.brand ?? '');
  const [playerNumber, setPlayerNumber] = useState(
    initialProduct?.player_number ?? ''
  );
  const [kitVersion, setKitVersion] = useState(
    initialProduct?.kit_version ?? 'Jugador'
  );
  const [style, setStyle] = useState(initialProduct?.style ?? 'Titular');
  const [sport, setSport] = useState(initialProduct?.sport ?? 'futbol');
  const [size, setSize] = useState(initialProduct?.size ?? 'M, L, XL');
  const [color, setColor] = useState(initialProduct?.color ?? '');
  const [gender, setGender] = useState(initialProduct?.gender ?? 'unisex');
  const [ageGroup, setAgeGroup] = useState(initialProduct?.age_group ?? 'adult');
  const [material, setMaterial] = useState(
    initialProduct?.material ?? 'Poliéster deportivo'
  );
  const [pattern, setPattern] = useState(initialProduct?.pattern ?? '');

  const [description, setDescription] = useState(
    initialProduct?.description ?? ''
  );
  const [tagsText, setTagsText] = useState(
    (initialProduct?.product_tags ?? []).join(', ')
  );

  const [imageLink, setImageLink] = useState(initialProduct?.image_link ?? '');
  const [showNuevasPicker, setShowNuevasPicker] = useState(false);
  const [images, setImages] = useState<AdminProductImageInput[]>(
    initialProduct?.images.map((img) => ({
      id: img.id,
      url: img.url,
      fileName: img.fileName,
      mimeType: img.mimeType,
      sizeBytes: img.sizeBytes,
      position: img.position,
      isCover: img.isCover,
    })) ?? []
  );
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newImageFileName, setNewImageFileName] = useState('');

  // Advanced / feed fields
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [itemGroupId, setItemGroupId] = useState(
    initialProduct?.item_group_id ?? ''
  );
  const [link, setLink] = useState(initialProduct?.link ?? '');
  const [sourceRef, setSourceRef] = useState(initialProduct?.source_ref ?? '');
  const [googleCategory, setGoogleCategory] = useState(
    initialProduct?.google_product_category ??
      'Apparel & Accessories > Clothing > Activewear'
  );
  const [fbCategory, setFbCategory] = useState(
    initialProduct?.fb_product_category ??
      'Sports & Outdoors > Team Sports > Soccer'
  );
  const [shipping, setShipping] = useState(initialProduct?.shipping ?? '');
  const [shippingWeight, setShippingWeight] = useState(
    initialProduct?.shipping_weight ?? '250 g'
  );
  const [offerDisclaimer, setOfferDisclaimer] = useState(
    initialProduct?.offer_disclaimer ?? ''
  );
  const [offerDisclaimerUrl, setOfferDisclaimerUrl] = useState(
    initialProduct?.offer_disclaimer_url ?? ''
  );
  const [videoUrl, setVideoUrl] = useState(initialProduct?.video_url ?? '');
  const [videoTag, setVideoTag] = useState(initialProduct?.video_tag ?? '');
  const [gtin, setGtin] = useState(initialProduct?.gtin ?? '');

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [autofillScope, setAutofillScope] = useState<
    'identification' | 'attributes' | 'advanced' | 'all' | null
  >(null);
  const autofilling = autofillScope !== null;
  const [isDirty, setIsDirty] = useState(false);
  const [overwriteAdvanced, setOverwriteAdvanced] = useState(false);
  const [fieldSources, setFieldSources] = useState<Record<string, 'ai' | 'rule'>>({});
  const [autofillSummary, setAutofillSummary] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const selectedSizeSet = new Set(
    size
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );

  const toggleSizeChip = (sz: string) => {
    const next = new Set(selectedSizeSet);
    if (next.has(sz)) next.delete(sz);
    else next.add(sz);
    const ordered = ALL_SIZES.filter((s) => next.has(s));
    const extras = [...next].filter(
      (s) => !ALL_SIZES.includes(s as (typeof ALL_SIZES)[number])
    );
    setSize([...ordered, ...extras].join(', '));
    setIsDirty(true);
  };

  const buildIdentifiers = (rawTitle: string) => {
    const source =
      rawTitle.trim() ||
      [team, season, playerNumber].map((v) => v.trim()).filter(Boolean).join(' ');
    if (!source) return null;

    const withoutPrefix = source.replace(/^camiseta\s+/i, '').trim() || source;
    const generatedSlug = slugify(withoutPrefix).slice(0, 160);
    if (!generatedSlug) return null;

    const generatedSku = `CAM-${generatedSlug.toUpperCase()}`.slice(0, 100);
    return { generatedSlug, generatedSku };
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (mode !== 'create') return;
    const generated = buildIdentifiers(value);
    if (!generated) return;
    if (!slugTouched) setSlug(generated.generatedSlug);
    if (!skuTouched) setId(generated.generatedSku);
  };

  const handleAutoIdentifiers = () => {
    const generated = buildIdentifiers(title);
    if (!generated) {
      setErrorMsg('Ingresa un título o equipo para autogenerar el SKU y el Slug.');
      return;
    }
    setErrorMsg(null);
    setSlug(generated.generatedSlug);
    setId(generated.generatedSku);
    setSlugTouched(false);
    setSkuTouched(false);
    setIsDirty(true);
  };

  const handleAddImageUrl = () => {
    const cleanUrl = newImageUrl.trim();
    if (!cleanUrl) return;
    const nextIdx = images.length;
    const next: AdminProductImageInput = {
      url: cleanUrl,
      fileName: newImageFileName.trim() || cleanUrl.split('/').pop() || 'imagen',
      position: nextIdx,
      isCover: images.length === 0,
    };
    setImages((prev) => [...prev, next]);
    if (images.length === 0 && !imageLink.trim()) {
      setImageLink(cleanUrl);
    }
    setNewImageUrl('');
    setNewImageFileName('');
    setIsDirty(true);
  };

  const handleAddNuevasImage = (asset: NuevasImageAsset) => {
    setImages((prev) => {
      if (prev.some((img) => img.url === asset.url)) return prev;
      const next: AdminProductImageInput = {
        url: asset.url,
        fileName: asset.fileName,
        position: prev.length,
        isCover: prev.length === 0,
      };
      return [...prev, next];
    });
    if (!imageLink.trim()) {
      setImageLink(asset.url);
    }
    setIsDirty(true);
  };

  const handleSetCover = (idx: number) => {
    setImages((prev) =>
      prev.map((img, i) => ({
        ...img,
        isCover: i === idx,
      }))
    );
    const chosen = images[idx];
    if (chosen) setImageLink(chosen.url);
    setIsDirty(true);
  };

  const handleMoveImage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return copy.map((img, i) => ({ ...img, position: i }));
    });
    setIsDirty(true);
  };

  const handleRemoveImage = (idx: number) => {
    setImages((prev) => {
      const filtered = prev.filter((_, i) => i !== idx);
      if (filtered.length > 0 && !filtered.some((img) => img.isCover)) {
        filtered[0] = { ...filtered[0], isCover: true };
      }
      return filtered.map((img, i) => ({ ...img, position: i }));
    });
    setIsDirty(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (mode !== 'edit' || !initialProduct?.uid) {
      setErrorMsg(
        'Primero guarda el producto para poder subir imágenes, o agrega una imagen por URL.'
      );
      return;
    }

    setUploading(true);
    setErrorMsg(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('productUid', initialProduct.uid);
      fd.append('isCover', String(images.length === 0));

      const res = await fetch('/api/admin/images', {
        method: 'POST',
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Error al subir la imagen.');
      }

      const uploaded = json.image as AdminProductImageInput;
      setImages((prev) => [...prev, uploaded]);
      if (uploaded.isCover || !imageLink.trim()) {
        setImageLink(uploaded.url);
      }
      setSuccessMsg('Imagen subida y guardada.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Error al subir la imagen.'
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAutofill = async (
    scope: 'identification' | 'attributes' | 'advanced' | 'all'
  ) => {
    setAutofillScope(scope);
    setErrorMsg(null);
    setAutofillSummary(null);
    if (scope === 'advanced' || scope === 'all') {
      setShowAdvanced(true);
    }

    try {
      const res = await fetch('/api/admin/products/autofill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scope,
          id,
          title,
          slug: slug || slugify(title),
          availability,
          team,
          season,
          brand,
          collection,
          product_type: productType,
          player_number: playerNumber,
          kit_version: kitVersion,
          style,
          color,
          material,
          size,
          delivery_mode: deliveryMode,
          description,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'No se pudo autocompletar.');
      }

      const suggested = json.fields as Record<string, string>;
      const sources = (json.sources ?? {}) as Record<string, 'ai' | 'rule'>;
      const appliedSources: Record<string, 'ai' | 'rule'> = {};
      let updatedCount = 0;

      const applyField = (
        key: string,
        currentVal: string,
        setter: React.Dispatch<React.SetStateAction<string>>,
        allowPlaceholderReplace = false
      ) => {
        const nextVal = suggested[key];
        if (!nextVal) return;
        const isPlaceholder =
          allowPlaceholderReplace &&
          (currentVal === 'actual' || currentVal === 'A confirmar');
        if (overwriteAdvanced || !currentVal.trim() || isPlaceholder) {
          if (nextVal !== currentVal) {
            setter(nextVal);
            updatedCount += 1;
          }
          if (sources[key]) appliedSources[key] = sources[key];
        }
      };

      if (scope === 'identification' || scope === 'all') {
        applyField('title', title, setTitle);
        applyField('id', id, setId);
        applyField('slug', slug, setSlug);
        applyField('availability', availability, setAvailability, true);
        applyField('delivery_mode', deliveryMode, setDeliveryMode, true);
      }

      if (scope === 'attributes' || scope === 'all') {
        applyField('collection', collection, setCollection, true);
        applyField('product_type', productType, setProductType, overwriteAdvanced);
        applyField('team', team, setTeam);
        applyField('season', season, setSeason);
        applyField('brand', brand, setBrand);
        applyField('player_number', playerNumber, setPlayerNumber);
        applyField('kit_version', kitVersion, setKitVersion, true);
        applyField('style', style, setStyle);
        applyField('color', color, setColor);
        applyField('material', material, setMaterial);
        applyField('description', description, setDescription);
        applyField('product_tags', tagsText, setTagsText);
      }

      if (scope === 'advanced' || scope === 'all') {
        applyField('item_group_id', itemGroupId, setItemGroupId);
        applyField('shipping_weight', shippingWeight, setShippingWeight);
        applyField('sport', sport, setSport);
        applyField('condition', condition, setCondition);
        applyField('gender', gender, setGender);
        applyField('age_group', ageGroup, setAgeGroup);
        applyField('google_product_category', googleCategory, setGoogleCategory);
        applyField('fb_product_category', fbCategory, setFbCategory);
        applyField('link', link, setLink);
        applyField('pattern', pattern, setPattern);
        applyField('shipping', shipping, setShipping);
        applyField('offer_disclaimer', offerDisclaimer, setOfferDisclaimer);
      }

      if (updatedCount > 0) {
        setIsDirty(true);
      }
      setFieldSources((prev) => ({ ...prev, ...appliedSources }));
      setAutofillSummary(
        updatedCount > 0
          ? `Se completaron ${updatedCount} campos (${json.mode === 'ai' ? 'Gemini IA + Reglas' : 'Reglas deterministas'}). Revisalos antes de guardar.`
          : 'Todos los campos sugeribles ya tenían valor. Activá "Sobrescribir existentes" si querés reemplazarlos.'
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Error al autocompletar con IA.'
      );
    } finally {
      setAutofillScope(null);
    }
  };

  const renderSourceBadge = (key: string) => {
    const src = fieldSources[key];
    if (!src) return null;
    return (
      <span
        className={`ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
          src === 'ai'
            ? 'bg-primary-container/20 text-primary-container'
            : 'bg-surface-container text-text-secondary'
        }`}
      >
        {src === 'ai' ? 'IA' : 'Regla'}
      </span>
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const parsedPriceUyu =
      priceUyu.trim() === '' ? null : Number.parseInt(priceUyu.trim(), 10);

    const payload = {
      id: id.trim(),
      slug: slug.trim() || slugify(title),
      title: title.trim(),
      description,
      availability,
      condition,
      price:
        price.trim() ||
        (parsedPriceUyu && parsedPriceUyu > 0 ? `${parsedPriceUyu} UYU` : ''),
      price_uyu: Number.isFinite(parsedPriceUyu) ? parsedPriceUyu : null,
      link,
      image_link: imageLink,
      brand,
      team,
      season,
      player_number: playerNumber,
      collection,
      product_type: productType,
      sport,
      kit_version: kitVersion,
      delivery_mode: deliveryMode,
      active,
      source_ref: sourceRef,
      google_product_category: googleCategory,
      fb_product_category: fbCategory,
      quantity_to_sell_on_facebook: qtyFb,
      sale_price: salePrice,
      sale_price_effective_date: salePriceDate,
      item_group_id: itemGroupId,
      gender,
      color,
      size,
      age_group: ageGroup,
      material,
      pattern,
      shipping,
      shipping_weight: shippingWeight,
      offer_disclaimer: offerDisclaimer,
      offer_disclaimer_url: offerDisclaimerUrl,
      video_url: videoUrl,
      video_tag: videoTag,
      gtin,
      product_tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      style,
      images,
    };

    try {
      const endpoint =
        mode === 'create'
          ? '/api/admin/products'
          : `/api/admin/products/${initialProduct?.uid}`;
      const method = mode === 'create' ? 'POST' : 'PATCH';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'No se pudo guardar el producto.');
      }

      setIsDirty(false);
      if (mode === 'create') {
        router.push(`/admin/productos/${json.product.uid}`);
        router.refresh();
      } else {
        setSuccessMsg('Cambios guardados correctamente en PostgreSQL.');
        router.refresh();
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Error al guardar producto.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      onChange={() => setIsDirty(true)}
      className="max-w-[1100px] mx-auto px-5 py-8 space-y-6"
    >
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-5">
        <div className="space-y-1">
          <Link
            href="/admin"
            className="min-h-10 inline-flex items-center gap-1.5 text-[12px] font-semibold text-text-secondary hover:text-primary-container transition-colors rounded focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Volver al listado de productos
          </Link>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-text-primary text-balance">
            {mode === 'create'
              ? 'Nuevo Producto en Prisma'
              : `Editar: ${initialProduct?.title}`}
          </h1>
          {mode === 'edit' && initialProduct && (
            <p className="text-[12px] text-text-secondary font-mono">
              uid: {initialProduct.uid}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={autofilling}
            onClick={() => handleAutofill('all')}
            className="min-h-10 px-4 py-2.5 rounded-lg bg-surface-container hover:bg-primary-container hover:text-on-primary-container text-primary-container text-[13px] font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            {autofillScope === 'all' ? (
              <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            ) : (
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {autofillScope === 'all' ? 'Sugiriendo…' : 'Sugerir 1, 3 y 5 con IA'}
            </span>
          </button>
          {mode === 'edit' && slug && (
            <Link
              href={`/producto/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-10 px-4 py-2.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-secondary hover:text-text-primary text-[13px] font-semibold inline-flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              Ver en tienda
            </Link>
          )}
          <button
            type="submit"
            disabled={saving}
            className="min-h-10 px-6 py-2.5 rounded-lg bg-primary-container hover:bg-primary text-on-primary-container text-[13px] font-bold uppercase tracking-wider inline-flex items-center gap-2 shadow disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            ) : (
              <Save className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {saving
                ? 'Guardando…'
                : mode === 'create'
                  ? 'Crear Producto'
                  : 'Guardar Cambios'}
            </span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          aria-live="polite"
          className="px-4 py-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-[13px] font-medium"
        >
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div
          role="status"
          aria-live="polite"
          className="px-4 py-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-[13px] font-medium"
        >
          {successMsg}
        </div>
      )}
      {autofillSummary && (
        <div
          role="status"
          aria-live="polite"
          className="px-4 py-3 rounded-xl bg-primary-container/10 border border-primary-container/30 text-[13px] text-primary"
        >
          {autofillSummary}
        </div>
      )}

      {/* Section 1: Identificación y Estado */}
      <section className="bg-pitch-card border border-border-subtle rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold uppercase text-text-primary">
            1. Identificación y Estado
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={autofilling}
              onClick={() => handleAutofill('identification')}
              className="min-h-10 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-primary-container hover:text-on-primary-container text-primary-container text-[12px] font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
            >
              {autofillScope === 'identification' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{autofillScope === 'identification' ? 'Sugiriendo…' : 'Sugerir con IA'}</span>
            </button>
            <button
              type="button"
              onClick={handleAutoIdentifiers}
              className="min-h-10 px-1 text-[12px] font-semibold text-primary-container hover:underline inline-flex items-center gap-1 rounded focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
            >
              <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
              Autogenerar SKU y Slug
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="product-title" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Título (`title`) *
            </label>
            <input
              id="product-title"
              name="title"
              type="text"
              autoComplete="off"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Ej. Camiseta Uruguay 2026 Valverde #15…"
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>

          <div>
            <label htmlFor="product-sku" className="block text-[12px] font-semibold text-text-secondary mb-1">
              SKU / ID (`id`) *
            </label>
            <input
              id="product-sku"
              name="id"
              type="text"
              autoComplete="off"
              required
              value={id}
              onChange={(e) => {
                setId(e.target.value);
                setSkuTouched(true);
              }}
              placeholder="CAM-URUGUAY-2026-VALVERDE-15"
              className="w-full bg-surface-container-lowest text-text-primary font-mono text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>

          <div>
            <label htmlFor="product-slug" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Slug URL (`slug`) *
            </label>
            <input
              id="product-slug"
              name="slug"
              type="text"
              autoComplete="off"
              required
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value);
                setSlugTouched(true);
              }}
              placeholder="uruguay-2026-valverde-15"
              className="w-full bg-surface-container-lowest text-text-primary font-mono text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>

          <div>
            <label htmlFor="product-availability" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Disponibilidad (`availability`)
            </label>
            <select
              id="product-availability"
              name="availability"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            >
              <option value="in stock">in stock</option>
              <option value="out of stock">out of stock</option>
              <option value="preorder">preorder</option>
            </select>
          </div>

          <div>
            <label htmlFor="product-delivery-mode" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Modo de entrega (`delivery_mode`)
            </label>
            <select
              id="product-delivery-mode"
              name="delivery_mode"
              value={deliveryMode}
              onChange={(e) => setDeliveryMode(e.target.value)}
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            >
              <option value="entrega_inmediata">entrega_inmediata</option>
              <option value="pendiente_verificacion">pendiente_verificacion</option>
              <option value="por_encargo">por_encargo</option>
            </select>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <input
              id="active-toggle"
              name="active"
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="w-4 h-4 accent-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
            <label
              htmlFor="active-toggle"
              className="text-[13px] font-semibold text-text-primary cursor-pointer"
            >
              Producto activo (visible en la tienda)
            </label>
          </div>
        </div>
      </section>

      {/* Section 2: Precios */}
      <section className="bg-pitch-card border border-border-subtle rounded-xl p-5 space-y-4">
        <h2 className="font-display text-xl font-bold uppercase text-text-primary">
          2. Precios
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="product-price-uyu" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Precio numérico (`price_uyu`)
            </label>
            <input
              id="product-price-uyu"
              name="price_uyu"
              type="number"
              inputMode="numeric"
              autoComplete="off"
              min={0}
              value={priceUyu}
              onChange={(e) => setPriceUyu(e.target.value)}
              placeholder="2300"
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>
          <div>
            <label htmlFor="product-price-text" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Texto precio (`price`)
            </label>
            <input
              id="product-price-text"
              name="price"
              type="text"
              autoComplete="off"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="2300 UYU"
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>
          <div>
            <label htmlFor="product-sale-price" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Precio oferta (`sale_price`)
            </label>
            <input
              id="product-sale-price"
              name="sale_price"
              type="text"
              autoComplete="off"
              value={salePrice}
              onChange={(e) => setSalePrice(e.target.value)}
              placeholder="1990 UYU"
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>
        </div>
        {(() => {
          const baseDigits = (priceUyu || price).replace(/[^\d]/g, '');
          const baseNum = baseDigits ? Number.parseInt(baseDigits, 10) : 0;
          const applyDiscount = (pct: number) => {
            if (!Number.isFinite(pct) || pct <= 0 || pct >= 100 || baseNum <= 0) {
              return;
            }
            const discounted = Math.round(baseNum * (1 - pct / 100));
            setDiscountPercentInput(String(pct));
            setSalePrice(`${discounted} UYU`);
            setIsDirty(true);
          };

          return (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[12px] font-semibold text-text-secondary mr-1">
                Calcular oferta automática:
              </span>
              {[10, 15, 20, 25, 30].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  disabled={baseNum <= 0}
                  onClick={() => applyDiscount(pct)}
                  className="min-h-10 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high disabled:opacity-40 text-primary-container text-[12px] font-mono font-bold border border-primary-container/30 transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
                >
                  -{pct}%
                </button>
              ))}
              <div className="flex items-center gap-1.5">
                <label htmlFor="custom-discount-pct" className="sr-only">
                  Porcentaje de descuento personalizado
                </label>
                <input
                  id="custom-discount-pct"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={99}
                  value={discountPercentInput}
                  onChange={(e) => setDiscountPercentInput(e.target.value)}
                  className="w-20 min-h-10 bg-surface-container-lowest text-text-primary text-[13px] font-mono px-2.5 py-1.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                />
                <span className="text-[12px] text-text-secondary">%</span>
                <button
                  type="button"
                  disabled={baseNum <= 0}
                  onClick={() => applyDiscount(Number.parseFloat(discountPercentInput))}
                  className="min-h-10 px-3 py-1.5 rounded-lg bg-primary-container hover:bg-primary text-pitch-deep disabled:opacity-40 text-[12px] font-bold transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
                >
                  Aplicar %
                </button>
              </div>
              {salePrice.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    setSalePrice('');
                    setIsDirty(true);
                  }}
                  className="min-h-10 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-secondary hover:text-text-primary text-[12px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
                >
                  Quitar oferta
                </button>
              )}
            </div>
          );
        })()}
        {(() => {
          const baseDigits = (priceUyu || price).replace(/[^\d]/g, '');
          const baseNum = baseDigits ? Number.parseInt(baseDigits, 10) : 0;
          const saleDigits = salePrice.replace(/[^\d]/g, '');
          const saleNum = saleDigits ? Number.parseInt(saleDigits, 10) : 0;

          if (saleNum > 0 && baseNum > 0 && saleNum < baseNum) {
            const pct = Math.round(((baseNum - saleNum) / baseNum) * 100);
            return (
              <p className="text-[12px] text-primary-container bg-surface-container-lowest/70 border border-primary-container/30 rounded-lg px-3 py-2">
                Vista previa en tienda: <span className="font-bold">OFERTA -{pct}%</span> · Se mostrará{' '}
                <span className="font-mono font-bold">$ {saleNum.toLocaleString('es-UY')}</span> y tachado{' '}
                <span className="font-mono line-through text-text-secondary">$ {baseNum.toLocaleString('es-UY')}</span>.
              </p>
            );
          }

          if (saleNum > 0 && baseNum > 0 && saleNum >= baseNum) {
            return (
              <p className="text-[12px] text-amber-300 bg-amber-950/30 border border-amber-500/30 rounded-lg px-3 py-2">
                El precio de oferta ({saleNum}) debe ser menor al precio base ({baseNum}) para mostrarse como oferta en la tienda.
              </p>
            );
          }

          return (
            <p className="text-[12px] text-text-secondary">
              Si cargás un <span className="font-mono text-text-primary">sale_price</span> menor al precio base, la tienda mostrará automáticamente el badge de oferta y el precio anterior tachado.
            </p>
          );
        })()}
      </section>

      {/* Section 3: Datos de Camiseta y Catálogo */}
      <section className="bg-pitch-card border border-border-subtle rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold uppercase text-text-primary">
            3. Datos de Camiseta y Atributos
          </h2>
          <button
            type="button"
            disabled={autofilling}
            onClick={() => handleAutofill('attributes')}
            className="min-h-10 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-primary-container hover:text-on-primary-container text-primary-container text-[12px] font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            {autofillScope === 'attributes' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{autofillScope === 'attributes' ? 'Sugiriendo…' : 'Sugerir con IA'}</span>
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="product-collection" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Colección (`collection`)
            </label>
            <select
              id="product-collection"
              name="collection"
              value={collection}
              onChange={(e) => setCollection(e.target.value)}
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            >
              <option value="selecciones">selecciones</option>
              <option value="clubes-uy">clubes-uy</option>
              <option value="clubes-int">clubes-int</option>
              <option value="retro">retro</option>
              <option value="actual">actual</option>
            </select>
          </div>
          <div>
            <label htmlFor="product-type" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Tipo de prenda (`product_type`)
            </label>
            <select
              id="product-type"
              name="product_type"
              value={productType}
              onChange={(e) => setProductType(e.target.value)}
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            >
              <option value="camiseta">camiseta</option>
              <option value="short">short</option>
              <option value="conjunto">conjunto</option>
              <option value="campera">campera</option>
              <option value="accesorio">accesorio</option>
            </select>
          </div>
          <div>
            <label htmlFor="product-team" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Equipo / Selección (`team`)
            </label>
            <input
              id="product-team"
              name="team"
              type="text"
              autoComplete="off"
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              placeholder="Uruguay, Peñarol, Real Madrid…"
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>
          <div>
            <label htmlFor="product-season" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Temporada (`season`)
            </label>
            <input
              id="product-season"
              name="season"
              type="text"
              autoComplete="off"
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              placeholder="2026, 1993/1995…"
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>
          <div>
            <label htmlFor="product-brand" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Marca (`brand`)
            </label>
            <input
              id="product-brand"
              name="brand"
              type="text"
              autoComplete="off"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Marca interna (no se muestra al cliente)…"
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>
          <div>
            <label htmlFor="product-player-number" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Dorsal / Jugador (`player_number`)
            </label>
            <input
              id="product-player-number"
              name="player_number"
              type="text"
              autoComplete="off"
              value={playerNumber}
              onChange={(e) => setPlayerNumber(e.target.value)}
              placeholder="Valverde #15"
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>
          <div>
            <label htmlFor="product-kit-version" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Versión (`kit_version`)
            </label>
            <select
              id="product-kit-version"
              name="kit_version"
              value={kitVersion}
              onChange={(e) => setKitVersion(e.target.value)}
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            >
              <option value="Jugador">Jugador</option>
              <option value="Fan">Fan</option>
              <option value="Retro">Retro</option>
              <option value="A confirmar">A confirmar</option>
            </select>
          </div>
          <div>
            <label htmlFor="product-style" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Estilo (`style`)
            </label>
            <input
              id="product-style"
              name="style"
              type="text"
              autoComplete="off"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              placeholder="Titular, Alternativa, Retro, Golero…"
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>
          <div>
            <label htmlFor="product-color" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Color (`color`)
            </label>
            <input
              id="product-color"
              name="color"
              type="text"
              autoComplete="off"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="Celeste, Negra, Blanca…"
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>
          <div>
            <label htmlFor="product-material" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Material (`material`)
            </label>
            <input
              id="product-material"
              name="material"
              type="text"
              autoComplete="off"
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              placeholder="Poliéster deportivo…"
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>
        </div>

        {/* Sizes */}
        <div className="space-y-2 pt-2">
          <label htmlFor="product-size" className="block text-[12px] font-semibold text-text-secondary">
            Talles disponibles (`size`)
          </label>
          <div className="flex flex-wrap gap-2">
            {ALL_SIZES.map((sz) => {
              const activeChip = selectedSizeSet.has(sz);
              return (
                <button
                  key={sz}
                  type="button"
                  aria-pressed={activeChip}
                  onClick={() => toggleSizeChip(sz)}
                  className={`min-h-10 min-w-10 px-3.5 py-2 rounded-lg text-[12px] font-bold border transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none ${
                    activeChip
                      ? 'bg-primary-container text-on-primary-container border-primary-container'
                      : 'bg-surface-container-lowest text-text-secondary border-border-subtle hover:text-text-primary'
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
          <input
            id="product-size"
            name="size"
            type="text"
            autoComplete="off"
            value={size}
            onChange={(e) => setSize(e.target.value)}
            placeholder="M, L, XL"
            className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          />
        </div>

        {/* Description & Tags */}
        <div className="grid grid-cols-1 gap-4 pt-2">
          <div>
            <label htmlFor="product-description" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Descripción (`description`)
            </label>
            <textarea
              id="product-description"
              name="description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descripción detallada de la camiseta…"
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>
          <div>
            <label htmlFor="product-tags" className="block text-[12px] font-semibold text-text-secondary mb-1">
              Etiquetas (`product_tags`, separadas por coma)
            </label>
            <input
              id="product-tags"
              name="product_tags"
              type="text"
              autoComplete="off"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="camiseta futbol, uruguay, 2026, entrega inmediata"
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>
        </div>
      </section>

      {/* Section 4: Imágenes */}
      <section className="bg-pitch-card border border-border-subtle rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold uppercase text-text-primary">
            4. Imágenes (`ProductImage` e `image_link`)
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            {availableNuevasImages.length > 0 && (
              <button
                type="button"
                aria-expanded={showNuevasPicker}
                onClick={() => setShowNuevasPicker((v) => !v)}
                className={`min-h-10 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[12px] font-bold transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none ${
                  showNuevasPicker
                    ? 'bg-primary-container text-pitch-deep'
                    : 'bg-surface-container hover:bg-surface-container-high text-primary-container border border-primary-container/35'
                }`}
              >
                <FolderOpen className="w-4 h-4" aria-hidden="true" />
                {showNuevasPicker
                  ? 'Ocultar galería public/nuevas'
                  : `Elegir de public/nuevas (${availableNuevasImages.length})`}
              </button>
            )}
            {mode === 'edit' && (
              <label
                htmlFor="product-file-upload"
                className="min-h-10 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary-container text-[12px] font-bold cursor-pointer focus-within:ring-2 focus-within:ring-primary-container"
              >
                {uploading ? (
                  <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                ) : (
                  <Upload className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{uploading ? 'Subiendo…' : 'Subir imagen'}</span>
                <input
                  id="product-file-upload"
                  name="file"
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            )}
          </div>
        </div>

        {showNuevasPicker && availableNuevasImages.length > 0 && (
          <NuevasImagePicker
            assets={availableNuevasImages}
            selectedUrls={images.map((img) => img.url)}
            onAddImage={handleAddNuevasImage}
            onClose={() => setShowNuevasPicker(false)}
          />
        )}

        <div>
          <label htmlFor="product-image-link" className="block text-[12px] font-semibold text-text-secondary mb-1">
            Imagen principal (`image_link`)
          </label>
          <input
            id="product-image-link"
            name="image_link"
            type="text"
            autoComplete="off"
            value={imageLink}
            onChange={(e) => setImageLink(e.target.value)}
            placeholder="/api/images/… o https://…"
            className="w-full bg-surface-container-lowest text-text-primary font-mono text-[13px] px-3.5 py-2.5 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          />
        </div>

        {/* Add image by URL */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px_auto] gap-2.5 items-end">
          <div>
            <label htmlFor="product-new-image-url" className="block text-[11px] font-semibold text-text-secondary mb-1">
              Agregar imagen por URL
            </label>
            <input
              id="product-new-image-url"
              name="newImageUrl"
              type="text"
              autoComplete="off"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              placeholder="https://… o /db-uploads/…"
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>
          <div>
            <label htmlFor="product-new-image-filename" className="block text-[11px] font-semibold text-text-secondary mb-1">
              Nombre archivo
            </label>
            <input
              id="product-new-image-filename"
              name="newImageFileName"
              type="text"
              autoComplete="off"
              value={newImageFileName}
              onChange={(e) => setNewImageFileName(e.target.value)}
              placeholder="frente.webp"
              className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            />
          </div>
          <button
            type="button"
            onClick={handleAddImageUrl}
            className="min-h-11 px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-text-primary text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Agregar
          </button>
        </div>

        {/* Image List */}
        {images.length > 0 ? (
          <div className="space-y-2">
            {images.map((img, idx) => (
              <div
                key={`${img.id ?? 'new'}-${idx}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-surface-container-lowest border border-border-subtle"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-pitch-card border border-border-subtle shrink-0">
                    <JerseyImage
                      src={img.url}
                      alt={img.fileName || 'Preview'}
                      compact
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-text-primary truncate">
                      {img.fileName || `Imagen #${idx + 1}`}
                    </p>
                    <p className="text-[11px] text-text-secondary font-mono truncate max-w-[420px]">
                      {img.url}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSetCover(idx)}
                    className={`min-h-10 px-3 py-2 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none ${
                      img.isCover
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-surface-container text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5" aria-hidden="true" />
                    {img.isCover ? 'Portada' : 'Hacer portada'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveImage(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`Subir imagen ${img.fileName || idx + 1}`}
                    className="w-10 h-10 flex items-center justify-center rounded-lg bg-surface-container text-text-secondary hover:text-text-primary disabled:opacity-30 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveImage(idx, 1)}
                    disabled={idx === images.length - 1}
                    aria-label={`Bajar imagen ${img.fileName || idx + 1}`}
                    className="w-10 h-10 flex items-center justify-center rounded-lg bg-surface-container text-text-secondary hover:text-text-primary disabled:opacity-30 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    aria-label={`Eliminar imagen ${img.fileName || idx + 1}`}
                    className="w-10 h-10 flex items-center justify-center rounded-lg bg-surface-container text-rose-400 hover:bg-rose-600 hover:text-white focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[12px] text-text-secondary">
            Este producto todavía no tiene registros en `ProductImage`.
          </p>
        )}
      </section>

      {/* Section 5: Campos avanzados de feed / SEO */}
      <section className="bg-pitch-card border border-border-subtle rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            aria-expanded={showAdvanced}
            onClick={() => setShowAdvanced((v) => !v)}
            className="min-h-10 flex items-center gap-2 text-left rounded focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            <span className="font-display text-xl font-bold uppercase text-text-primary">
              5. Campos Avanzados (Feed Meta / Google / Envío)
            </span>
            <ChevronDown
              className={`w-5 h-5 text-text-secondary transition-transform motion-reduce:transition-none ${
                showAdvanced ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="product-overwrite-advanced"
              className="min-h-10 inline-flex items-center gap-2 text-[12px] text-text-secondary cursor-pointer"
            >
              <input
                id="product-overwrite-advanced"
                name="overwriteAdvanced"
                type="checkbox"
                checked={overwriteAdvanced}
                onChange={(e) => setOverwriteAdvanced(e.target.checked)}
                className="w-4 h-4 accent-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
              Sobrescribir existentes
            </label>
            <button
              type="button"
              disabled={autofilling}
              onClick={() => handleAutofill('advanced')}
              className="min-h-10 px-4 py-2 rounded-lg bg-surface-container hover:bg-primary-container hover:text-on-primary-container text-primary-container text-[12px] font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
            >
              {autofillScope === 'advanced' ? (
                <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              ) : (
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{autofillScope === 'advanced' ? 'Generando…' : 'Autocompletar con IA'}</span>
            </button>
          </div>
        </div>

        {autofillSummary && (
          <div
            role="status"
            aria-live="polite"
            className="mt-3 px-3.5 py-2.5 rounded-lg bg-primary-container/10 border border-primary-container/30 text-[12px] text-primary"
          >
            {autofillSummary}
          </div>
        )}

        {showAdvanced && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 mt-4 border-t border-border-subtle">
            <div>
              <label htmlFor="product-item-group-id" className="block text-[12px] font-semibold text-text-secondary mb-1">
                Grupo (`item_group_id`) {renderSourceBadge('item_group_id')}
              </label>
              <input
                id="product-item-group-id"
                name="item_group_id"
                type="text"
                autoComplete="off"
                value={itemGroupId}
                onChange={(e) => setItemGroupId(e.target.value)}
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
            <div>
              <label htmlFor="product-shipping-weight" className="block text-[12px] font-semibold text-text-secondary mb-1">
                Peso envío (`shipping_weight`) {renderSourceBadge('shipping_weight')}
              </label>
              <input
                id="product-shipping-weight"
                name="shipping_weight"
                type="text"
                autoComplete="off"
                value={shippingWeight}
                onChange={(e) => setShippingWeight(e.target.value)}
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
            <div>
              <label htmlFor="product-sport" className="block text-[12px] font-semibold text-text-secondary mb-1">
                Deporte (`sport`) {renderSourceBadge('sport')}
              </label>
              <select
                id="product-sport"
                name="sport"
                value={sport}
                onChange={(e) => setSport(e.target.value)}
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              >
                <option value="futbol">futbol</option>
                <option value="basquet">basquet</option>
                <option value="rugby">rugby</option>
                <option value="voley">voley</option>
                <option value="otro">otro</option>
              </select>
            </div>
            <div>
              <label htmlFor="product-condition" className="block text-[12px] font-semibold text-text-secondary mb-1">
                Condición (`condition`) {renderSourceBadge('condition')}
              </label>
              <input
                id="product-condition"
                name="condition"
                type="text"
                autoComplete="off"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
            <div>
              <label htmlFor="product-gender" className="block text-[12px] font-semibold text-text-secondary mb-1">
                Género (`gender`) {renderSourceBadge('gender')}
              </label>
              <input
                id="product-gender"
                name="gender"
                type="text"
                autoComplete="off"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
            <div>
              <label htmlFor="product-age-group" className="block text-[12px] font-semibold text-text-secondary mb-1">
                Grupo edad (`age_group`) {renderSourceBadge('age_group')}
              </label>
              <input
                id="product-age-group"
                name="age_group"
                type="text"
                autoComplete="off"
                value={ageGroup}
                onChange={(e) => setAgeGroup(e.target.value)}
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
            <div>
              <label htmlFor="product-google-category" className="block text-[12px] font-semibold text-text-secondary mb-1">
                Google Product Category {renderSourceBadge('google_product_category')}
              </label>
              <input
                id="product-google-category"
                name="google_product_category"
                type="text"
                autoComplete="off"
                value={googleCategory}
                onChange={(e) => setGoogleCategory(e.target.value)}
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
            <div>
              <label htmlFor="product-fb-category" className="block text-[12px] font-semibold text-text-secondary mb-1">
                FB Product Category {renderSourceBadge('fb_product_category')}
              </label>
              <input
                id="product-fb-category"
                name="fb_product_category"
                type="text"
                autoComplete="off"
                value={fbCategory}
                onChange={(e) => setFbCategory(e.target.value)}
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
            <div>
              <label htmlFor="product-qty-fb" className="block text-[12px] font-semibold text-text-secondary mb-1">
                Cantidad FB (`quantity_to_sell_on_facebook`)
              </label>
              <input
                id="product-qty-fb"
                name="quantity_to_sell_on_facebook"
                type="number"
                inputMode="numeric"
                autoComplete="off"
                min={0}
                value={qtyFb}
                onChange={(e) => setQtyFb(e.target.value)}
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
            <div>
              <label htmlFor="product-source-ref" className="block text-[12px] font-semibold text-text-secondary mb-1">
                Referencia origen (`source_ref`)
              </label>
              <input
                id="product-source-ref"
                name="source_ref"
                type="text"
                autoComplete="off"
                value={sourceRef}
                onChange={(e) => setSourceRef(e.target.value)}
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
            <div>
              <label htmlFor="product-link" className="block text-[12px] font-semibold text-text-secondary mb-1">
                Link externo (`link`) {renderSourceBadge('link')}
              </label>
              <input
                id="product-link"
                name="link"
                type="url"
                autoComplete="off"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://…"
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
            <div>
              <label htmlFor="product-gtin" className="block text-[12px] font-semibold text-text-secondary mb-1">
                GTIN (`gtin`)
              </label>
              <input
                id="product-gtin"
                name="gtin"
                type="text"
                autoComplete="off"
                value={gtin}
                onChange={(e) => setGtin(e.target.value)}
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
            <div>
              <label htmlFor="product-pattern" className="block text-[12px] font-semibold text-text-secondary mb-1">
                Patrón (`pattern`) {renderSourceBadge('pattern')}
              </label>
              <input
                id="product-pattern"
                name="pattern"
                type="text"
                autoComplete="off"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
            <div>
              <label htmlFor="product-shipping" className="block text-[12px] font-semibold text-text-secondary mb-1">
                Envío (`shipping`) {renderSourceBadge('shipping')}
              </label>
              <input
                id="product-shipping"
                name="shipping"
                type="text"
                autoComplete="off"
                value={shipping}
                onChange={(e) => setShipping(e.target.value)}
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
            <div>
              <label htmlFor="product-sale-price-date" className="block text-[12px] font-semibold text-text-secondary mb-1">
                Fecha oferta (`sale_price_effective_date`)
              </label>
              <input
                id="product-sale-price-date"
                name="sale_price_effective_date"
                type="text"
                autoComplete="off"
                value={salePriceDate}
                onChange={(e) => setSalePriceDate(e.target.value)}
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
            <div>
              <label htmlFor="product-video-url" className="block text-[12px] font-semibold text-text-secondary mb-1">
                Video URL (`video_url`)
              </label>
              <input
                id="product-video-url"
                name="video_url"
                type="url"
                autoComplete="off"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://…"
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
            <div>
              <label htmlFor="product-video-tag" className="block text-[12px] font-semibold text-text-secondary mb-1">
                Video Tag (`video_tag`)
              </label>
              <input
                id="product-video-tag"
                name="video_tag"
                type="text"
                autoComplete="off"
                value={videoTag}
                onChange={(e) => setVideoTag(e.target.value)}
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
            <div>
              <label htmlFor="product-offer-disclaimer" className="block text-[12px] font-semibold text-text-secondary mb-1">
                Offer Disclaimer (`offer_disclaimer`) {renderSourceBadge('offer_disclaimer')}
              </label>
              <input
                id="product-offer-disclaimer"
                name="offer_disclaimer"
                type="text"
                autoComplete="off"
                value={offerDisclaimer}
                onChange={(e) => setOfferDisclaimer(e.target.value)}
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="product-offer-disclaimer-url" className="block text-[12px] font-semibold text-text-secondary mb-1">
                Offer Disclaimer URL (`offer_disclaimer_url`)
              </label>
              <input
                id="product-offer-disclaimer-url"
                name="offer_disclaimer_url"
                type="url"
                autoComplete="off"
                value={offerDisclaimerUrl}
                onChange={(e) => setOfferDisclaimerUrl(e.target.value)}
                placeholder="https://…"
                className="w-full min-h-11 bg-surface-container-lowest text-text-primary text-base sm:text-[13px] px-3 py-2 rounded-lg border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
            </div>
          </div>
        )}
      </section>
    </form>
  );
}
