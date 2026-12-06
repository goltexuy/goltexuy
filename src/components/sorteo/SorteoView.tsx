'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  Clock,
  Copy,
  Gift,
  Share2,
  ShieldAlert,
  Sparkles,
  Truck,
  Trophy,
} from 'lucide-react';
import { JerseyImage } from '@/components/JerseyImage';
import { GoltexLogo } from '@/components/GoltexLogo';
import {
  EMAIL_REGEX,
  SORTEO_CONFIG,
  buildSorteoWhatsAppShareUrl,
  normalizeUyWhatsapp,
  suggestEmailTypo,
} from '@/lib/sorteo';

export interface SorteoFeaturedProduct {
  id: string;
  slug: string;
  title: string;
  team: string;
  priceUYU: number;
  image: string;
}

interface SorteoViewProps {
  initialCount: number;
  initialClosed: boolean;
  featuredProducts: SorteoFeaturedProduct[];
}

interface RegisteredEntry {
  nombre: string;
  referralCode: string;
  extraChances: number;
  totalChances: number;
  alreadyRegistered: boolean;
}

interface CountdownParts {
  days: number;
  hours: string;
  minutes: string;
  seconds: string;
  urgent: boolean;
  closed: boolean;
}

function computeCountdown(closeMs: number, nowMs: number): CountdownParts {
  const diff = closeMs - nowMs;
  if (!Number.isFinite(closeMs) || diff <= 0) {
    return {
      days: 0,
      hours: '00',
      minutes: '00',
      seconds: '00',
      urgent: false,
      closed: true,
    };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = String(Math.floor((totalSec % 86400) / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const seconds = String(totalSec % 60).padStart(2, '0');
  const urgent = diff < 3 * 24 * 60 * 60 * 1000;
  return { days, hours, minutes, seconds, urgent, closed: false };
}

export function SorteoView({
  initialCount,
  initialClosed,
  featuredProducts,
}: SorteoViewProps) {
  const searchParams = useSearchParams();
  const refParam = searchParams.get('ref')?.trim() || '';
  const utmSource = searchParams.get('utm_source')?.trim() || (refParam ? 'compartido' : '');
  const utmMedium = searchParams.get('utm_medium')?.trim() || '';
  const utmCampaign = searchParams.get('utm_campaign')?.trim() || '';
  const utmContent = searchParams.get('utm_content')?.trim() || '';

  const closeMs = useMemo(
    () => new Date(SORTEO_CONFIG.closeAtIso).getTime(),
    []
  );

  const [countdown, setCountdown] = useState<CountdownParts | null>(null);
  const [participantCount, setParticipantCount] = useState(initialCount);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(computeCountdown(closeMs, Date.now()));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [closeMs]);

  const isClosed = countdown ? countdown.closed : initialClosed;

  // Sticky mobile CTA visibility
  const ofertaRef = useRef<HTMLDivElement | null>(null);
  const formSectionRef = useRef<HTMLDivElement | null>(null);
  const [showStickyCta, setShowStickyCta] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const visibility: Record<string, boolean> = { oferta: true, participar: false };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const key = entry.target.getAttribute('data-obs-key');
        if (key) visibility[key] = entry.isIntersecting;
      }
      setShowStickyCta(!visibility.oferta && !visibility.participar);
    });
    if (ofertaRef.current) observer.observe(ofertaRef.current);
    if (formSectionRef.current) observer.observe(formSectionRef.current);
    return () => observer.disconnect();
  }, []);

  // Form state
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [favorito, setFavorito] = useState('');
  const [consentimiento, setConsentimiento] = useState(false);
  const [mayor18, setMayor18] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formAlert, setFormAlert] = useState<string | null>(null);
  const [emailSuggestion, setEmailSuggestion] = useState<string | null>(null);
  const [emailSuggestionDismissed, setEmailSuggestionDismissed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [registered, setRegistered] = useState<RegisteredEntry | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const referralUrl = registered
    ? `${SORTEO_CONFIG.siteUrl}/sorteo?ref=${encodeURIComponent(registered.referralCode)}`
    : '';

  const validateField = (field: string, value?: string | boolean): string => {
    switch (field) {
      case 'nombre': {
        const v = typeof value === 'string' ? value : nombre;
        return v.trim().length >= 2
          ? ''
          : '¿Cómo te llamás? Lo necesitamos para avisarte si ganás.';
      }
      case 'email': {
        const v = typeof value === 'string' ? value : email;
        return EMAIL_REGEX.test(v.trim())
          ? ''
          : 'Revisá el email: parece que le falta algo (ejemplo: nombre@gmail.com).';
      }
      case 'whatsapp': {
        const v = typeof value === 'string' ? value : whatsapp;
        return normalizeUyWhatsapp(v)
          ? ''
          : 'Ese número no parece un celular uruguayo. Escribilo así: 99 123 456.';
      }
      case 'consentimiento': {
        const v = typeof value === 'boolean' ? value : consentimiento;
        return v
          ? ''
          : 'Marcá esta casilla para participar: así te avisamos si ganás y te mandamos novedades.';
      }
      case 'mayor18': {
        const v = typeof value === 'boolean' ? value : mayor18;
        return v
          ? ''
          : 'Marcá esta casilla para participar: el sorteo es solo para mayores de 18 años.';
      }
      default:
        return '';
    }
  };

  const handleEmailBlur = () => {
    const err = validateField('email');
    if (email.trim()) {
      setFieldErrors((prev) => ({ ...prev, email: err }));
    }
    if (!emailSuggestionDismissed) {
      setEmailSuggestion(suggestEmailTypo(email));
    }
  };

  const submitRegistration = async () => {
    setFormAlert(null);
    const nextErrors: Record<string, string> = {};
    for (const key of ['nombre', 'email', 'whatsapp', 'consentimiento', 'mayor18']) {
      const err = validateField(key);
      if (err) nextErrors[key] = err;
    }
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/sorteo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: nombre.trim(),
          email: email.trim(),
          whatsapp: whatsapp.trim(),
          favorito: favorito.trim() || undefined,
          consentimiento,
          mayor18,
          sitio_web: honeypot,
          ref: refParam || undefined,
          utm_source: utmSource || undefined,
          utm_medium: utmMedium || undefined,
          utm_campaign: utmCampaign || undefined,
          utm_content: utmContent || undefined,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        closed?: boolean;
        alreadyRegistered?: boolean;
        error?: string;
        errors?: Record<string, string>;
        entry?: {
          nombre: string;
          referralCode: string;
          extraChances: number;
          totalChances: number;
        };
      };

      if (!res.ok || !data.ok) {
        if (data.errors) {
          setFieldErrors(data.errors);
        } else {
          setFormAlert(
            data.error ||
              'Uy, algo falló. Tocá el botón de nuevo en un momento; tus datos siguen acá.'
          );
        }
        return;
      }

      if (data.entry) {
        setRegistered({
          ...data.entry,
          alreadyRegistered: Boolean(data.alreadyRegistered),
        });
        if (!data.alreadyRegistered) {
          setParticipantCount((prev) => prev + 1);
        }
      }
    } catch {
      setFormAlert(
        'No pudimos conectarnos. Revisá tu conexión y tocá el botón de nuevo.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailSuggestionDismissed) {
      const suggestion = suggestEmailTypo(email);
      if (suggestion) {
        setEmailSuggestion(suggestion);
        return;
      }
    }
    await submitRegistration();
  };

  const handleCopyReferral = async () => {
    if (!referralUrl) return;
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="min-h-screen bg-background text-text-primary pt-24 sm:pt-28 pb-24 sm:pb-16">
      {/* Countdown Strip */}
      <div
        className={`w-full border-y border-border-subtle/60 ${
          countdown?.urgent
            ? 'bg-sale-badge-strong text-white'
            : 'bg-surface-container text-text-primary'
        }`}
      >
        <div className="max-w-[1160px] mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-5 text-center">
          {isClosed ? (
            <p className="text-sm font-bold uppercase tracking-wider">
              Inscripciones cerradas · Sorteamos el {SORTEO_CONFIG.drawShortLabel} en{' '}
              {SORTEO_CONFIG.instagramHandle}
            </p>
          ) : (
            <>
              <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-widest text-primary-container">
                <Clock className="w-4 h-4" aria-hidden="true" />
                Las inscripciones cierran en
              </span>
              {countdown ? (
                <div
                  className="flex items-center gap-2 font-mono"
                  role="timer"
                  aria-label={`Faltan ${countdown.days} días y ${countdown.hours} horas`}
                >
                  {[
                    { value: String(countdown.days), label: 'días' },
                    { value: countdown.hours, label: 'horas' },
                    { value: countdown.minutes, label: 'min' },
                    { value: countdown.seconds, label: 'seg' },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="min-w-[54px] px-2 py-1 rounded-lg bg-pitch-deep/80 border border-border-subtle/80 text-center"
                    >
                      <span className="block text-lg sm:text-xl font-extrabold leading-none">
                        {unit.value}
                      </span>
                      <span className="block text-[10px] uppercase tracking-wider text-text-secondary">
                        {unit.label}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-sm font-semibold text-text-secondary">
                  Hasta el {SORTEO_CONFIG.closeShortLabel} (hora UY)
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {/* Hero Split */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-8 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Offer & Showcase */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-container/15 border border-primary-container/35 text-primary-container text-xs font-bold uppercase tracking-wider">
                <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                Sorteo oficial Goltex.uy
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold uppercase tracking-tight leading-[1.02] text-text-primary text-balance">
                ¿Querés estrenar camiseta nueva{' '}
                <span className="text-primary-container">gratis</span>?
              </h1>
              <p className="text-base sm:text-lg text-text-secondary leading-relaxed max-w-2xl text-pretty">
                Sorteamos <strong className="text-text-primary">1 camiseta deportiva a elección</strong>{' '}
                de nuestro catálogo (Fútbol, Básquet o Retro) y te la enviamos{' '}
                <strong className="text-text-primary">sin costo</strong> a cualquier punto de Uruguay.
              </p>
            </div>

            {refParam && (
              <div className="rounded-xl bg-primary-container/15 border border-primary-container/40 px-4 py-3 text-sm text-text-primary flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
                <span>
                  Entraste con un link de invitación. Al anotarte, participás gratis y le sumás{' '}
                  <strong>+1 chance</strong> a quien te invitó.
                </span>
              </div>
            )}

            {/* Offer summary + mobile CTA */}
            <div
              ref={ofertaRef}
              data-obs-key="oferta"
              className="rounded-2xl bg-surface-container border border-border-subtle p-4 sm:p-5 space-y-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-pitch-deep border border-border-subtle flex items-center justify-center shrink-0">
                  <GoltexLogo variant="circular" surface="dark" sizes="44px" className="w-11 h-11" />
                </div>
                <div>
                  <p className="font-display text-xl sm:text-2xl font-bold uppercase text-text-primary leading-tight">
                    Camiseta a elección + Envío gratis
                  </p>
                  <p className="text-sm text-text-secondary">
                    Valor estimado:{' '}
                    <strong className="text-text-primary">{SORTEO_CONFIG.prizeValueLabel}</strong> ·
                    Montevideo e Interior
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-subtle/60 text-xs sm:text-sm text-text-secondary">
                <span>Gratis · 30 segundos · Sorteo {SORTEO_CONFIG.drawShortLabel}</span>
                <span>
                  Ya se anotaron{' '}
                  <strong className="text-text-primary font-mono">{participantCount}</strong>{' '}
                  {participantCount === 1 ? 'persona' : 'personas'}
                </span>
              </div>

              {!isClosed && !registered && (
                <a
                  href="#participar"
                  className="lg:hidden w-full min-h-12 rounded-xl bg-primary-container hover:bg-primary text-on-primary-container font-bold text-base flex items-center justify-center transition-colors"
                >
                  Quiero participar gratis
                </a>
              )}
            </div>

            {/* Real Catalog Jerseys Preview */}
            {featuredProducts.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl sm:text-2xl font-bold uppercase text-text-primary">
                    Algunas camisetas que podés elegir
                  </h2>
                  <Link
                    href="/catalogo"
                    className="text-xs sm:text-sm font-semibold text-primary-container hover:underline"
                  >
                    Ver todo el catálogo →
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {featuredProducts.map((product) => (
                    <Link
                      key={product.id}
                      href={`/producto/${product.slug}`}
                      className="group rounded-xl bg-surface-container border border-border-subtle overflow-hidden hover:border-primary-container/60 transition-colors"
                    >
                      <div className="relative aspect-[4/5] bg-pitch-deep overflow-hidden">
                        <JerseyImage
                          src={product.image}
                          alt={product.title}
                          sizes="(min-width: 1024px) 200px, 33vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-2.5">
                        <p className="text-xs font-bold text-text-primary line-clamp-1">
                          {product.team || product.title}
                        </p>
                        <p className="text-[11px] text-text-secondary line-clamp-1">
                          ${product.priceUYU.toLocaleString('es-UY')} UYU
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Registration Form OR Referral Success Card */}
          <div
            id="participar"
            ref={formSectionRef}
            data-obs-key="participar"
            className="lg:col-span-5 scroll-mt-[116px] sm:scroll-mt-[152px]"
          >
            {isClosed ? (
              <div className="rounded-2xl bg-surface-container border border-border-subtle p-6 sm:p-7 text-center space-y-4">
                <h2 className="font-display text-3xl font-bold uppercase text-text-primary">
                  Inscripciones cerradas
                </h2>
                <p className="text-sm text-text-secondary leading-relaxed">
                  Gracias a todos los que se anotaron. Sorteamos el{' '}
                  <strong className="text-text-primary">{SORTEO_CONFIG.drawDateLabel}</strong> y
                  anunciamos al ganador en nuestro Instagram.
                </p>
                <a
                  href={SORTEO_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-12 rounded-xl bg-primary-container hover:bg-primary text-on-primary-container font-bold text-sm flex items-center justify-center transition-colors"
                >
                  Seguir a {SORTEO_CONFIG.instagramHandle}
                </a>
                <Link
                  href="/catalogo"
                  className="block text-sm font-semibold text-primary-container hover:underline"
                >
                  Explorar catálogo de Goltex.uy
                </Link>
              </div>
            ) : registered ? (
              <div className="rounded-2xl bg-surface-container border-2 border-primary-container p-6 sm:p-7 space-y-5">
                <div className="text-center space-y-2">
                  <div className="w-14 h-14 rounded-full bg-status-valid/15 border border-status-valid/40 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8 text-status-valid" aria-hidden="true" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-widest text-primary-container">
                    {registered.alreadyRegistered
                      ? 'Ya estabas inscripto/a'
                      : '¡Inscripción confirmada!'}
                  </p>
                  <h2 className="font-display text-3xl font-bold uppercase text-text-primary leading-none">
                    ¡Mucha suerte, {registered.nombre}!
                  </h2>
                  <p className="text-sm text-text-secondary">
                    Tenés{' '}
                    <strong className="text-text-primary text-base">
                      {registered.totalChances}{' '}
                      {registered.totalChances === 1 ? 'chance' : 'chances'}
                    </strong>{' '}
                    para el sorteo del {SORTEO_CONFIG.drawShortLabel}.
                  </p>
                </div>

                {/* Progress bar for up to 10 extra chances */}
                <div className="rounded-xl bg-pitch-deep border border-border-subtle p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-text-secondary uppercase tracking-wider">
                      Chances extra por compartir
                    </span>
                    <span className="text-primary-container font-mono">
                      {registered.extraChances} / {SORTEO_CONFIG.maxExtraChances}
                    </span>
                  </div>
                  <div className="grid grid-cols-10 gap-1" aria-hidden="true">
                    {Array.from({ length: SORTEO_CONFIG.maxExtraChances }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`h-2.5 rounded-sm ${
                          idx < registered.extraChances
                            ? 'bg-status-valid'
                            : 'bg-surface-container-highest'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Compartí tu link personal: por cada amigo que se anote gratis, sumás{' '}
                    <strong className="text-text-primary">+1 chance extra</strong> (hasta{' '}
                    {SORTEO_CONFIG.maxExtraChances}).
                  </p>
                </div>

                {/* Personal Referral Link */}
                <div className="space-y-2">
                  <label
                    htmlFor="referral-link-input"
                    className="block text-xs font-semibold text-text-secondary"
                  >
                    Tu link personal para sumar chances
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="referral-link-input"
                      type="text"
                      readOnly
                      value={referralUrl}
                      onFocus={(e) => e.currentTarget.select()}
                      className="flex-1 min-w-0 min-h-11 px-3 rounded-xl bg-pitch-deep border border-border-subtle text-xs sm:text-sm text-text-primary font-mono"
                    />
                    <button
                      type="button"
                      onClick={handleCopyReferral}
                      className="min-h-11 px-4 rounded-xl bg-surface-container-high hover:bg-surface-container-highest border border-border-subtle text-xs font-bold text-text-primary inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      {copiedLink ? '¡Copiado!' : 'Copiar'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  <a
                    href={buildSorteoWhatsAppShareUrl(referralUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-12 rounded-xl bg-status-valid hover:opacity-90 text-white font-bold text-sm flex items-center justify-center gap-2 transition-opacity"
                  >
                    <Share2 className="w-4 h-4" aria-hidden="true" />
                    Compartir por WhatsApp y sumar chances
                  </a>
                  <Link
                    href="/catalogo"
                    className="w-full min-h-11 rounded-xl bg-pitch-deep hover:bg-surface-container-high border border-border-subtle text-text-primary font-semibold text-sm flex items-center justify-center transition-colors"
                  >
                    Mientras tanto, mirá el catálogo de Goltex.uy →
                  </Link>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-2xl bg-surface-container border border-border-subtle p-6 sm:p-7 space-y-4 shadow-xl"
              >
                <div className="space-y-1">
                  <h2 className="font-display text-3xl font-bold uppercase text-text-primary leading-none">
                    Anotate gratis
                  </h2>
                  <p className="text-xs sm:text-sm text-text-secondary">
                    Son 3 datos. Después te damos tu link para sumar hasta{' '}
                    {SORTEO_CONFIG.maxExtraChances} chances más.
                  </p>
                </div>

                {formAlert && (
                  <div
                    role="alert"
                    className="rounded-xl border border-sale-badge/60 bg-sale-badge/15 px-3.5 py-2.5 text-xs sm:text-sm text-text-primary"
                  >
                    {formAlert}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="sorteo-nombre"
                    className="block text-xs font-semibold text-text-secondary mb-1"
                  >
                    Nombre *
                  </label>
                  <input
                    id="sorteo-nombre"
                    name="nombre"
                    type="text"
                    autoComplete="name"
                    required
                    value={nombre}
                    onChange={(e) => {
                      setNombre(e.target.value);
                      if (fieldErrors.nombre) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          nombre: validateField('nombre', e.target.value),
                        }));
                      }
                    }}
                    onBlur={() => {
                      if (nombre.trim()) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          nombre: validateField('nombre'),
                        }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.nombre)}
                    placeholder="Ej. Martín"
                    className="w-full min-h-12 px-3.5 rounded-xl bg-pitch-deep border border-border-subtle text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary-container"
                  />
                  {fieldErrors.nombre && (
                    <p className="mt-1 text-xs text-sale-badge">{fieldErrors.nombre}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="sorteo-email"
                    className="block text-xs font-semibold text-text-secondary mb-1"
                  >
                    Email *
                  </label>
                  <input
                    id="sorteo-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setEmailSuggestionDismissed(false);
                      setEmailSuggestion(null);
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          email: validateField('email', e.target.value),
                        }));
                      }
                    }}
                    onBlur={handleEmailBlur}
                    aria-invalid={Boolean(fieldErrors.email)}
                    placeholder="tu@email.com"
                    className="w-full min-h-12 px-3.5 rounded-xl bg-pitch-deep border border-border-subtle text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary-container"
                  />
                  {emailSuggestion && !emailSuggestionDismissed && (
                    <div className="mt-1.5 text-xs text-text-secondary space-y-1">
                      <p>
                        ¿Quisiste decir{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setEmail(emailSuggestion);
                            setEmailSuggestion(null);
                            setEmailSuggestionDismissed(true);
                            setFieldErrors((prev) => ({
                              ...prev,
                              email: validateField('email', emailSuggestion),
                            }));
                          }}
                          className="text-primary-container underline font-semibold cursor-pointer"
                        >
                          {emailSuggestion}
                        </button>
                        ?
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEmailSuggestionDismissed(true);
                          setEmailSuggestion(null);
                        }}
                        className="text-text-muted hover:text-text-secondary underline cursor-pointer"
                      >
                        No, está bien así
                      </button>
                    </div>
                  )}
                  {fieldErrors.email && (
                    <p className="mt-1 text-xs text-sale-badge">{fieldErrors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="sorteo-whatsapp"
                    className="block text-xs font-semibold text-text-secondary mb-1"
                  >
                    WhatsApp <span className="font-normal text-text-muted">(celular uruguayo)</span> *
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 rounded-l-xl bg-surface-container-high border border-r-0 border-border-subtle text-xs sm:text-sm font-semibold text-text-secondary">
                      +598
                    </span>
                    <input
                      id="sorteo-whatsapp"
                      name="whatsapp"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      required
                      value={whatsapp}
                      onChange={(e) => {
                        setWhatsapp(e.target.value);
                        if (fieldErrors.whatsapp) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            whatsapp: validateField('whatsapp', e.target.value),
                          }));
                        }
                      }}
                      onBlur={() => {
                        if (whatsapp.trim()) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            whatsapp: validateField('whatsapp'),
                          }));
                        }
                      }}
                      aria-invalid={Boolean(fieldErrors.whatsapp)}
                      placeholder="99 123 456"
                      className="flex-1 min-w-0 min-h-12 px-3.5 rounded-r-xl bg-pitch-deep border border-border-subtle text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary-container"
                    />
                  </div>
                  {fieldErrors.whatsapp && (
                    <p className="mt-1 text-xs text-sale-badge">{fieldErrors.whatsapp}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="sorteo-favorito"
                    className="block text-xs font-semibold text-text-secondary mb-1"
                  >
                    Equipo o camiseta favorita <span className="font-normal text-text-muted">(opcional)</span>
                  </label>
                  <input
                    id="sorteo-favorito"
                    name="favorito"
                    type="text"
                    maxLength={160}
                    value={favorito}
                    onChange={(e) => setFavorito(e.target.value)}
                    placeholder="Ej. Uruguay, Peñarol, Nacional, Real Madrid, Lakers..."
                    className="w-full min-h-11 px-3.5 rounded-xl bg-pitch-deep border border-border-subtle text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary-container"
                  />
                </div>

                {/* Honeypot anti-bot */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="sorteo-sitio-web">No completar</label>
                  <input
                    id="sorteo-sitio-web"
                    name="sitio_web"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="space-y-2.5 pt-1">
                  <div>
                    <label className="flex items-start gap-2.5 text-xs text-text-secondary cursor-pointer">
                      <input
                        type="checkbox"
                        checked={consentimiento}
                        onChange={(e) => {
                          setConsentimiento(e.target.checked);
                          if (fieldErrors.consentimiento) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              consentimiento: validateField('consentimiento', e.target.checked),
                            }));
                          }
                        }}
                        className="mt-0.5 w-4 h-4 rounded border-border-subtle accent-primary-container shrink-0"
                      />
                      <span>
                        Acepto recibir novedades, ingresos y promociones de Goltex.uy por email y
                        WhatsApp (podés darte de baja cuando quieras).
                      </span>
                    </label>
                    {fieldErrors.consentimiento && (
                      <p className="mt-1 text-xs text-sale-badge">{fieldErrors.consentimiento}</p>
                    )}
                  </div>

                  <div>
                    <label className="flex items-start gap-2.5 text-xs text-text-secondary cursor-pointer">
                      <input
                        type="checkbox"
                        checked={mayor18}
                        onChange={(e) => {
                          setMayor18(e.target.checked);
                          if (fieldErrors.mayor18) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              mayor18: validateField('mayor18', e.target.checked),
                            }));
                          }
                        }}
                        className="mt-0.5 w-4 h-4 rounded border-border-subtle accent-primary-container shrink-0"
                      />
                      <span>
                        Soy mayor de 18 años y acepto las{' '}
                        <Link
                          href="/sorteo/bases"
                          target="_blank"
                          className="text-primary-container underline font-semibold"
                        >
                          bases del sorteo
                        </Link>
                        .
                      </span>
                    </label>
                    {fieldErrors.mayor18 && (
                      <p className="mt-1 text-xs text-sale-badge">{fieldErrors.mayor18}</p>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-12 rounded-xl bg-primary-container hover:bg-primary text-on-primary-container font-bold text-base transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Anotándote...' : 'Quiero participar gratis'}
                </button>
                <p className="text-[11px] text-center text-text-secondary">
                  Participar es 100% gratis y sin obligación de compra.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Prize Details */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-14">
        <h2 className="font-display text-3xl font-bold uppercase text-text-primary mb-5">
          ¿Qué incluye el premio?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-surface-container border border-border-subtle p-5 space-y-2">
            <Gift className="w-6 h-6 text-primary-container" aria-hidden="true" />
            <h3 className="font-display text-xl font-bold uppercase text-text-primary">
              1 Camiseta a elección
            </h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              Elegís el modelo que más te guste de nuestro catálogo: Selecciones, Clubes, Básquetbol
              o Retro (sujeto a stock y talle disponible).
            </p>
          </div>

          <div className="rounded-2xl bg-surface-container border border-border-subtle p-5 space-y-2">
            <Sparkles className="w-6 h-6 text-primary-container" aria-hidden="true" />
            <h3 className="font-display text-xl font-bold uppercase text-text-primary">
              Calidad verificada
            </h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              Versiones Jugador, Fan o Retro con fotos reales, escudos bordados/termosellados y
              talles desde S hasta XXL (o Kids).
            </p>
          </div>

          <div className="rounded-2xl bg-surface-container border border-border-subtle p-5 space-y-2">
            <Truck className="w-6 h-6 text-primary-container" aria-hidden="true" />
            <h3 className="font-display text-xl font-bold uppercase text-text-primary">
              Envío gratis a todo Uruguay
            </h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              Te la enviamos sin costo a los 19 departamentos por DAC, Mirtrans o Correo Uruguayo, o
              coordinamos entrega en Montevideo.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-14">
        <div className="rounded-2xl bg-surface-container border border-border-subtle p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-3xl font-bold uppercase text-text-primary">
            Cómo funciona
          </h2>
          <ul className="space-y-2.5 text-sm sm:text-base text-text-secondary list-disc list-inside">
            <li>
              Te anotás gratis hasta el{' '}
              <strong className="text-text-primary">{SORTEO_CONFIG.closeLabel}</strong> (hora de
              Montevideo).
            </li>
            <li>
              Al anotarte recibís tu link personal: por cada amigo que se sume con él, ganás{' '}
              <strong className="text-text-primary">+1 chance extra</strong> (hasta{' '}
              {SORTEO_CONFIG.maxExtraChances} extra).
            </li>
            <li>
              Sorteamos el{' '}
              <strong className="text-text-primary">{SORTEO_CONFIG.drawDateLabel}</strong> y
              comunicamos el ganador en{' '}
              <a
                href={SORTEO_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-container font-semibold hover:underline"
              >
                {SORTEO_CONFIG.instagramHandle}
              </a>
              .
            </li>
            <li>
              Contactamos al ganador por WhatsApp y email para elegir talle, modelo y coordinar el
              envío sin costo.
            </li>
            <li>
              Participar es gratis y sin obligación de compra.{' '}
              <Link href="/sorteo/bases" className="text-primary-container font-semibold hover:underline">
                Ver las bases completas
              </Link>
              .
            </li>
          </ul>

          <div className="rounded-xl bg-pitch-deep border border-border-subtle p-4 flex items-start gap-3 text-xs sm:text-sm text-text-secondary">
            <ShieldAlert className="w-5 h-5 text-gold-edition shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong className="text-text-primary">Ojo con las cuentas falsas:</strong> solo
              anunciamos al ganador desde{' '}
              <a
                href={SORTEO_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-container hover:underline"
              >
                {SORTEO_CONFIG.instagramHandle}
              </a>{' '}
              y nunca te vamos a pedir pagos, claves ni datos de tarjeta para entregarte el premio.
            </p>
          </div>
        </div>
      </section>

      {/* Sticky Mobile CTA */}
      {showStickyCta && !isClosed && !registered && (
        <div className="lg:hidden fixed bottom-16 left-0 right-0 z-30 px-4 py-2.5 bg-pitch-deep/95 backdrop-blur-md border-t border-border-subtle">
          <a
            href="#participar"
            className="w-full min-h-11 rounded-xl bg-primary-container text-on-primary-container font-bold text-sm flex items-center justify-center shadow-lg"
          >
            Quiero participar gratis
          </a>
        </div>
      )}
    </div>
  );
}
