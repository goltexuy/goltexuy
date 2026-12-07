'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { GoltexLogo } from '@/components/GoltexLogo';
import { trackMetaLead } from '@/lib/meta-pixel';

export function NuevaClubGoltexSection() {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [favorito, setFavorito] = useState('');
  const [consentimiento, setConsentimiento] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldError, setFieldError] = useState<{
    field: 'nombre' | 'email' | 'consentimiento';
    message: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedOk, setSavedOk] = useState(false);
  const nombreRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);
    setErrorMsg(null);
    setSavedOk(false);

    if (!nombre.trim() || nombre.trim().length < 2) {
      setFieldError({ field: 'nombre', message: 'Ingresá tu nombre.' });
      nombreRef.current?.focus();
      return;
    }
    if (!email.trim()) {
      setFieldError({ field: 'email', message: 'Ingresá tu email.' });
      emailRef.current?.focus();
      return;
    }
    if (!consentimiento) {
      setFieldError({
        field: 'consentimiento',
        message: 'Tenés que aceptar recibir novedades de Goltex.uy y la Política de Privacidad.',
      });
      consentRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/subscribers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: nombre.trim(),
          email: email.trim(),
          whatsapp: whatsapp.trim() || undefined,
          favorito: favorito.trim() || undefined,
          consentimiento,
          origen: 'club-goltex-home',
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error ?? 'No pudimos guardar tu suscripción.');
        return;
      }
      setSavedOk(true);
      trackMetaLead({ contentName: 'club-goltex-home' });
      setNombre('');
      setEmail('');
      setWhatsapp('');
      setFavorito('');
      setConsentimiento(false);
    } catch {
      setErrorMsg('Error de conexión. Intentá nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="club-goltex"
      className="w-full bg-background py-14 border-t border-border-subtle/40 scroll-mt-[116px] sm:scroll-mt-[152px]"
    >
      <div className="max-w-[1360px] mx-auto px-5">
        <div className="p-7 sm:p-12 rounded-[28px] bg-surface-container border border-border-subtle/70 text-center flex flex-col items-center">
          <GoltexLogo
            variant="circular"
            surface="dark"
            sizes="56px"
            className="w-14 h-14 mb-4 ring-2 ring-primary-container/30 shadow-lg"
          />
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-text-primary leading-none mb-3 text-balance">
            Sumate al Club Goltex
          </h2>
          <p className="text-[15px] sm:text-[16px] text-text-secondary max-w-xl mb-7 leading-relaxed text-pretty">
            Registrate y te avisamos primero de ingresos, retros y descuentos para socios.
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="w-full max-w-2xl space-y-3.5 text-left"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="club-nombre" className="block text-xs font-semibold text-text-secondary mb-1">
                  Nombre *
                </label>
                <input
                  ref={nombreRef}
                  id="club-nombre"
                  name="nombre"
                  type="text"
                  autoComplete="name"
                  required
                  aria-invalid={fieldError?.field === 'nombre'}
                  aria-describedby={fieldError?.field === 'nombre' ? 'club-nombre-error' : undefined}
                  value={nombre}
                  onChange={(e) => {
                    setNombre(e.target.value);
                    if (fieldError?.field === 'nombre') setFieldError(null);
                  }}
                  placeholder="Tu nombre…"
                  className="w-full min-h-11 bg-surface-container-lowest text-text-primary placeholder:text-text-secondary/75 text-base sm:text-[14px] px-4 py-2.5 rounded-xl border border-border-subtle/60"
                />
                {fieldError?.field === 'nombre' && (
                  <p id="club-nombre-error" role="alert" className="text-xs font-medium text-favorite-accent mt-1">
                    {fieldError.message}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="club-email" className="block text-xs font-semibold text-text-secondary mb-1">
                  Email *
                </label>
                <input
                  ref={emailRef}
                  id="club-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  spellCheck={false}
                  required
                  aria-invalid={fieldError?.field === 'email'}
                  aria-describedby={fieldError?.field === 'email' ? 'club-email-error' : undefined}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldError?.field === 'email') setFieldError(null);
                  }}
                  placeholder="tu@email.com…"
                  className="w-full min-h-11 bg-surface-container-lowest text-text-primary placeholder:text-text-secondary/75 text-base sm:text-[14px] px-4 py-2.5 rounded-xl border border-border-subtle/60"
                />
                {fieldError?.field === 'email' && (
                  <p id="club-email-error" role="alert" className="text-xs font-medium text-favorite-accent mt-1">
                    {fieldError.message}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="club-whatsapp" className="block text-xs font-semibold text-text-secondary mb-1">
                  WhatsApp (opcional)
                </label>
                <input
                  id="club-whatsapp"
                  name="whatsapp"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="Ej. 099 123 456…"
                  className="w-full min-h-11 bg-surface-container-lowest text-text-primary placeholder:text-text-secondary/75 text-base sm:text-[14px] px-4 py-2.5 rounded-xl border border-border-subtle/60"
                />
              </div>
              <div>
                <label htmlFor="club-favorito" className="block text-xs font-semibold text-text-secondary mb-1">
                  Equipo o deporte favorito
                </label>
                <input
                  id="club-favorito"
                  name="favorito"
                  type="text"
                  autoComplete="off"
                  value={favorito}
                  onChange={(e) => setFavorito(e.target.value)}
                  placeholder="Ej. Peñarol, La Celeste, Básquet…"
                  className="w-full min-h-11 bg-surface-container-lowest text-text-primary placeholder:text-text-secondary/75 text-base sm:text-[14px] px-4 py-2.5 rounded-xl border border-border-subtle/60"
                />
              </div>
            </div>

            <div>
              <label className="min-h-10 flex items-center gap-2.5 py-1.5 cursor-pointer select-none text-xs sm:text-[13px] text-text-secondary">
                <input
                  ref={consentRef}
                  name="consentimiento"
                  type="checkbox"
                  checked={consentimiento}
                  aria-invalid={fieldError?.field === 'consentimiento'}
                  aria-describedby={
                    fieldError?.field === 'consentimiento' ? 'club-consentimiento-error' : undefined
                  }
                  onChange={(e) => {
                    setConsentimiento(e.target.checked);
                    if (fieldError?.field === 'consentimiento') setFieldError(null);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  className="h-5 w-5 rounded border-border-subtle accent-primary-container shrink-0"
                />
                <span>
                  Acepto recibir novedades de Goltex.uy y la{' '}
                  <Link
                    href="/privacidad"
                    className="text-primary-container underline hover:text-surface-tint"
                  >
                    Política de Privacidad
                  </Link>
                  .
                </span>
              </label>
              {fieldError?.field === 'consentimiento' && (
                <p
                  id="club-consentimiento-error"
                  role="alert"
                  className="text-xs font-medium text-favorite-accent mt-1.5"
                >
                  {fieldError.message}
                </p>
              )}
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-medium text-favorite-accent">
                {errorMsg}
              </p>
            )}

            <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="min-h-12 px-7 py-3 bg-primary-container text-pitch-deep font-display text-sm font-bold rounded-xl hover:bg-surface-tint transition-colors disabled:opacity-60"
              >
                {submitting ? 'Guardando…' : 'Quiero sumarme'}
              </button>
              <span className="text-xs text-text-secondary">
                Podés darte de baja cuando quieras.
              </span>
            </div>
          </form>

          {savedOk && (
            <div
              role="status"
              aria-live="polite"
              className="text-primary text-[13px] font-semibold mt-5 bg-primary-container/10 border border-primary-container/30 px-4 py-2.5 rounded-xl"
            >
              ¡Listo! Ya sos parte del Club Goltex. Te vamos a avisar primero de ingresos y descuentos para socios.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
