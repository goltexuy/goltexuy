'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  ChevronDown,
  Clock,
  Copy,
  Home,
  Mail,
  MapPin,
  MessageCircle,
  Truck,
} from 'lucide-react';
import {
  CONTACT_EMAIL,
  CONTACT_SUBJECTS,
  ContactSubject,
  FAQ_ITEMS,
  WHATSAPP_DISPLAY,
  WHATSAPP_PHONE,
  buildMailtoContactUrl,
  buildWhatsAppContactMessage,
  buildWhatsAppContactUrl,
} from '@/lib/commerce';
import { identifyZernioUser, trackZernioEvent } from '@/lib/zernio-client';
import { useStore } from '@/context/StoreContext';

const CONTACT_FAQS = FAQ_ITEMS.map((item, idx) => ({
  id: `faq-${idx}`,
  ...item,
}));

export function ContactView() {
  const { showToast } = useStore();
  const [name, setName] = useState('');
  const [subject, setSubject] = useState<ContactSubject>('Stock y talle');
  const [zone, setZone] = useState<'Montevideo' | 'Interior'>('Montevideo');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; message?: string }>({});
  const [copiedField, setCopiedField] = useState<'whatsapp' | 'email' | 'message' | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string>('faq-0');
  const nameRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const copyText = async (
    text: string,
    field: 'whatsapp' | 'email' | 'message',
    successToast: string
  ) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      showToast(successToast);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 1800);
    } catch {
      showToast('No se pudo copiar automáticamente; seleccionalo manualmente.');
    }
  };

  const validateForm = (): boolean => {
    const nextErrors: { name?: string; message?: string } = {};
    if (!name.trim()) {
      nextErrors.name = 'Ingresá tu nombre para que sepamos cómo llamarte.';
    }
    if (!message.trim()) {
      nextErrors.message = 'Contanos brevemente qué camiseta o consulta tenés.';
    }
    setErrors(nextErrors);
    if (nextErrors.name) {
      nameRef.current?.focus();
    } else if (nextErrors.message) {
      messageRef.current?.focus();
    }
    return Object.keys(nextErrors).length === 0;
  };

  const handleWhatsAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    identifyZernioUser({ name: name.trim() });
    trackZernioEvent('Lead', {
      value: 0,
      currency: 'UYU',
      channel: 'whatsapp_contact',
      subject,
      zone,
    });
    const url = buildWhatsAppContactUrl({ name, subject, zone, message });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleMailtoClick = () => {
    if (!validateForm()) return;
    identifyZernioUser({ name: name.trim() });
    trackZernioEvent('Lead', {
      value: 0,
      currency: 'UYU',
      channel: 'email_contact',
      subject,
      zone,
    });
    const mailUrl = buildMailtoContactUrl({ name, subject, zone, message });
    window.location.href = mailUrl;
  };

  const handleCopyMessage = () => {
    if (!validateForm()) return;
    const formatted = buildWhatsAppContactMessage({ name, subject, zone, message });
    void copyText(formatted, 'message', 'Mensaje copiado para pegar en WhatsApp o correo');
  };

  return (
    <div className="w-full min-h-[100dvh] bg-background">
      {/* Header Banner */}
      <section className="w-full bg-pitch-deep py-8 lg:py-10 border-b border-border-subtle">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 space-y-3">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs font-medium text-text-secondary"
          >
            <Link href="/" className="hover:text-primary-container transition-colors flex items-center gap-1">
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Inicio</span>
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-primary">Contacto</span>
          </nav>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[64px] font-bold text-text-primary leading-[1.02] tracking-tight text-balance break-words min-w-0">
            <span className="ds-hero-line-wrap">
              <span className="ds-hero-line" style={{ '--line-delay': '60ms' } as React.CSSProperties}>
                Hablá directo con Goltex.uy
              </span>
            </span>
          </h1>
          <p className="text-base text-text-secondary max-w-[54ch] leading-relaxed text-pretty">
            Confirmamos stock, fotos reales y talles por WhatsApp antes de que transfieras.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="ds-alt-surface w-full">
        <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-12 lg:py-16 space-y-16 lg:space-y-24">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-12 items-start">
          {/* Left Column: Direct Channels & Logistics Info (Hairline Stack) */}
          <div className="divide-y divide-border-subtle border-y border-border-subtle">
            <div className="py-6 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-text-primary leading-none flex items-center gap-2.5">
                  <MessageCircle className="w-5 h-5 text-primary-container shrink-0" aria-hidden="true" />
                  <span>WhatsApp</span>
                </h2>
                <span className="text-sm text-text-secondary tabular-nums">
                  {WHATSAPP_DISPLAY}
                </span>
              </div>
              <p className="text-sm text-text-secondary leading-relaxed text-pretty">
                Canal principal para confirmar stock y talle, pedir fotos reales, consultar promociones vigentes y coordinar el envío.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href={`https://wa.me/${WHATSAPP_PHONE}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-11 px-4 py-2.5 rounded-xl bg-primary-container hover:bg-surface-tint text-on-primary-container font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Abrir WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    void copyText(WHATSAPP_DISPLAY, 'whatsapp', 'Número de WhatsApp copiado')
                  }
                  className="min-h-11 px-4 py-2.5 rounded-xl bg-surface-container border border-border-subtle hover:bg-surface-container-high text-text-primary text-sm font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedField === 'whatsapp' ? (
                    <>
                      <Check className="w-4 h-4 text-primary-container" aria-hidden="true" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="py-6 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-text-primary leading-none flex items-center gap-2.5">
                  <Mail className="w-5 h-5 text-primary-container shrink-0" aria-hidden="true" />
                  <span>Correo electrónico</span>
                </h2>
                <span className="text-sm text-text-secondary truncate">
                  {CONTACT_EMAIL}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="flex-1 min-h-11 px-4 py-2.5 rounded-xl bg-surface-container border border-border-subtle hover:bg-surface-container-high text-text-primary font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <Mail className="w-4 h-4 text-primary-container" aria-hidden="true" />
                  <span>Escribir correo</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    void copyText(CONTACT_EMAIL, 'email', 'Correo electrónico copiado')
                  }
                  className="min-h-11 px-4 py-2.5 rounded-xl bg-surface-container border border-border-subtle hover:bg-surface-container-high text-text-primary text-sm font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedField === 'email' ? (
                    <>
                      <Check className="w-4 h-4 text-primary-container" aria-hidden="true" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <dl className="py-6 space-y-4 text-sm text-text-secondary">
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-primary-container shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-text-primary">Horario de atención</dt>
                  <dd>Lunes a sábados de 10:00 a 19:30 hs.</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-primary-container shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-text-primary">Montevideo</dt>
                  <dd>Entrega o retiro a coordinar; envíos por cadetería o agencia.</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Truck className="w-4 h-4 text-primary-container shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-text-primary">Interior (19 departamentos)</dt>
                  <dd>DAC, Mirtrans y Correo Uruguayo con código de seguimiento al despachar.</dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Right Column: Interactive Inquiry Builder */}
          <form
            onSubmit={handleWhatsAppSubmit}
            noValidate
            className="p-6 sm:p-8 rounded-2xl bg-pitch-card border border-border-subtle/70 shadow-2xl space-y-5"
          >
            <div>
              <h2 className="font-display text-[30px] font-bold text-text-primary leading-tight text-balance">
                Armá tu consulta
              </h2>
              <p className="text-[14px] text-text-secondary mt-1 text-pretty">
                Completá los datos y abrís el chat de WhatsApp con tu consulta lista (o enviala por correo).
              </p>
            </div>

            <div>
              <span className="block text-[12px] font-semibold text-text-secondary mb-2">
                Motivo de consulta
              </span>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Motivo de consulta">
                {CONTACT_SUBJECTS.map((subj) => {
                  const active = subject === subj;
                  return (
                    <button
                      key={subj}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSubject(subj)}
                      className={`min-h-10 px-3.5 py-2 rounded-xl text-[13px] font-semibold border transition-colors ${
                        active
                          ? 'bg-primary-container text-pitch-deep border-primary-container'
                          : 'bg-surface-container-low text-text-secondary border-border-subtle hover:text-text-primary'
                      }`}
                    >
                      {subj}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="ds-field-group">
                <label
                  htmlFor="contact-name"
                  className="ds-field-label block text-[12px] font-semibold text-text-secondary mb-1.5"
                >
                  Tu nombre *
                </label>
                <input
                  ref={nameRef}
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  autoComplete="given-name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  placeholder="Ej. Martín"
                  className="w-full min-h-11 bg-surface-container-low text-text-primary placeholder:text-text-secondary/75 text-base sm:text-[14px] px-3.5 py-2.5 rounded-xl border border-border-subtle/60"
                />
                {errors.name && (
                  <p id="contact-name-error" role="alert" className="text-[12px] text-favorite-accent mt-1 font-medium">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <span className="block text-[12px] font-semibold text-text-secondary mb-1.5">
                  Zona de entrega
                </span>
                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Zona de entrega">
                  {(['Montevideo', 'Interior'] as const).map((option) => {
                    const active = zone === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setZone(option)}
                        className={`min-h-11 px-3 py-2 rounded-xl text-[13px] font-semibold transition-colors ${
                          active
                            ? 'bg-primary-container text-pitch-deep'
                            : 'bg-surface-container text-text-secondary hover:bg-surface-container-high hover:text-text-primary'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="ds-field-group">
              <label
                htmlFor="contact-message"
                className="ds-field-label block text-[12px] font-semibold text-text-secondary mb-1.5"
              >
                Tu consulta *
              </label>
              <textarea
                ref={messageRef}
                id="contact-message"
                name="message"
                autoComplete="off"
                rows={4}
                required
                minLength={5}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                }}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'contact-message-error' : undefined}
                placeholder="Ej. Busco Uruguay Titular 2024 talle L con Valverde #15 para envío a Maldonado…"
                className="w-full bg-surface-container-low text-text-primary placeholder:text-text-secondary/75 text-base sm:text-[14px] px-3.5 py-2.5 rounded-xl border border-border-subtle/60"
              />
              {errors.message && (
                <p id="contact-message-error" role="alert" className="text-[12px] text-favorite-accent mt-1 font-medium">
                  {errors.message}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="submit"
                className="btn-shop-glow flex-1 min-w-[220px] min-h-12 px-6 py-3 rounded-xl bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-[19px] font-bold flex items-center justify-center gap-2 transition-colors shadow-lg"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <span className="ds-trim-both">Enviar por WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={handleMailtoClick}
                className="min-h-12 px-5 py-3 rounded-xl bg-surface-container hover:bg-surface-container-high text-text-primary font-display text-[17px] font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Mail className="w-4 h-4 text-primary-container" aria-hidden="true" />
                <span>Por correo</span>
              </button>
              <button
                type="button"
                onClick={handleCopyMessage}
                className="min-h-12 px-4 py-3 rounded-xl bg-transparent border border-border-subtle hover:bg-surface-container text-text-secondary hover:text-text-primary text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                {copiedField === 'message' ? (
                  <>
                    <Check className="w-4 h-4 text-primary-container" aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Copiar texto</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* FAQ Accordion (Split Hairline Rows) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start pt-4 border-t border-border-subtle">
          <div className="lg:col-span-4 min-w-0">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[48px] font-bold text-text-primary leading-[1.04] tracking-tight text-balance break-words min-w-0">
              Preguntas frecuentes
            </h2>
            <p className="text-base text-text-secondary mt-3 max-w-[36ch] leading-relaxed text-pretty">
              Respuestas rápidas sobre stock, medios de pago, envíos y cambios.
            </p>
          </div>

          <div className="lg:col-span-8 min-w-0 divide-y divide-border-subtle border-y border-border-subtle">
            {CONTACT_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              const panelId = `${faq.id}-panel`;
              return (
                <div key={faq.id} className="py-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    className="w-full min-h-14 py-4 text-left flex items-center justify-between gap-4 hover:text-primary transition-colors cursor-pointer"
                  >
                    <span className="font-display text-xl sm:text-2xl font-medium text-text-primary leading-snug">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-text-secondary shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={panelId}
                      className="pb-5 pr-8 text-base text-text-secondary max-w-[65ch] leading-relaxed text-pretty"
                    >
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        </section>
      </div>
    </div>
  );
}
