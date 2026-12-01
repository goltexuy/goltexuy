'use client';

import React, { useState } from 'react';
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
  WHATSAPP_DISPLAY,
  WHATSAPP_PHONE,
  buildMailtoContactUrl,
  buildWhatsAppContactMessage,
  buildWhatsAppContactUrl,
} from '@/lib/commerce';
import { identifyZernioUser, trackZernioEvent } from '@/lib/zernio-client';
import { useStore } from '@/context/StoreContext';

const CONTACT_FAQS = [
  {
    id: 'faq-stock',
    question: '¿Cómo confirmo stock, talle y promociones vigentes?',
    answer:
      'Antes de pagar, siempre confirmamos stock real, talle disponible y promociones vigentes por WhatsApp. Si tenés dudas entre dos talles, te pasamos medidas exactas en centímetros y fotos reales.',
  },
  {
    id: 'faq-pagos',
    question: '¿Cuáles son los medios de pago aceptados?',
    answer:
      'Aceptamos Transferencia bancaria, Mercado Pago y Efectivo (a coordinar según modalidad de entrega). Te compartimos los datos o link recién cuando confirmamos tu camiseta.',
  },
  {
    id: 'faq-envios',
    question: '¿Cómo funcionan los envíos en Montevideo y al Interior?',
    answer:
      'En Montevideo coordinamos entrega, retiro o cadetería/agencia. Al Interior (19 departamentos) despachamos por DAC, Mirtrans o Correo Uruguayo y compartimos el número de seguimiento y comprobante apenas sale el paquete.',
  },
  {
    id: 'faq-cambios',
    question: '¿Puedo cambiar de talle si me queda chica o grande?',
    answer:
      'Sí. Tenés hasta 30 días para gestionar el cambio con la prenda sin uso y con etiqueta. Si hubo una falla o error de nuestra parte, el envío del cambio corre por cuenta nuestra.',
  },
] as const;

export function ContactView() {
  const { showToast } = useStore();
  const [name, setName] = useState('');
  const [subject, setSubject] = useState<ContactSubject>('Stock y talle');
  const [zone, setZone] = useState<'Montevideo' | 'Interior'>('Montevideo');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; message?: string }>({});
  const [copiedField, setCopiedField] = useState<'whatsapp' | 'email' | 'message' | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string>('faq-stock');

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
    <div className="w-full min-h-screen bg-background">
      {/* Header Banner */}
      <section className="w-full bg-pitch-deep py-8 px-5 border-b border-border-subtle/40">
        <div className="max-w-[1360px] mx-auto space-y-3">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[12px] font-semibold text-text-secondary"
          >
            <Link href="/" className="hover:text-primary-container transition-colors flex items-center gap-1">
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Inicio</span>
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-primary-container">Contacto</span>
          </nav>

          <h1 className="font-display text-[42px] sm:text-[54px] font-extrabold text-text-primary leading-[0.96] tracking-tight text-balance">
            Hablá directo con Goltex.uy
          </h1>
          <p className="text-[15px] sm:text-[16px] text-text-secondary max-w-2xl leading-relaxed text-pretty">
            Confirmamos stock, medidas reales, estampados y promociones vigentes por WhatsApp antes de que coordines el pago.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="w-full max-w-[1360px] mx-auto px-5 py-12 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 items-start">
          {/* Left Column: Direct Channels & Logistics Info */}
          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-pitch-card border border-border-subtle/60 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-primary-container text-pitch-deep flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-[24px] font-bold text-text-primary leading-none">
                    WhatsApp Oficial
                  </h2>
                  <p className="text-[13px] text-text-secondary mt-1 tabular-nums">
                    {WHATSAPP_DISPLAY}
                  </p>
                </div>
              </div>
              <p className="text-[13px] text-text-secondary leading-relaxed text-pretty">
                Canal principal para confirmar stock y talle, pedir fotos reales, consultar promociones vigentes y coordinar el envío.
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`https://wa.me/${WHATSAPP_PHONE}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-11 px-4 py-2.5 rounded-xl bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-[17px] font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Abrir WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    void copyText(WHATSAPP_DISPLAY, 'whatsapp', 'Número de WhatsApp copiado')
                  }
                  className="min-h-11 px-4 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-text-primary text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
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

            <div className="p-6 rounded-2xl bg-pitch-card border border-border-subtle/60 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-surface-container text-primary-container flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-[24px] font-bold text-text-primary leading-none">
                    Correo Electrónico
                  </h2>
                  <p className="text-[13px] text-text-secondary mt-1 truncate">
                    {CONTACT_EMAIL}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="flex-1 min-h-11 px-4 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-text-primary font-display text-[17px] font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <Mail className="w-4 h-4 text-primary-container" aria-hidden="true" />
                  <span>Escribir correo</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    void copyText(CONTACT_EMAIL, 'email', 'Correo electrónico copiado')
                  }
                  className="min-h-11 px-4 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-text-primary text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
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

            <div className="p-6 rounded-2xl bg-surface-container-low border border-border-subtle/50 space-y-3 text-[13px] text-text-secondary">
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-primary-container shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-text-primary">Horario de atención</p>
                  <p>Lunes a Sábados de 10:00 a 19:30 hs.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-primary-container shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-text-primary">Montevideo</p>
                  <p>Entrega o retiro a coordinar; envíos por cadetería o agencia.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Truck className="w-4 h-4 text-primary-container shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-text-primary">Interior (19 departamentos)</p>
                  <p>DAC, Mirtrans y Correo Uruguayo con código de seguimiento al despachar.</p>
                </div>
              </div>
            </div>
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
                  id="contact-name"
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
                  className="w-full min-h-11 bg-surface-container-low text-text-primary placeholder:text-text-secondary/75 text-[14px] px-3.5 py-2.5 rounded-xl border border-border-subtle/60"
                />
                {errors.name && (
                  <p id="contact-name-error" role="alert" className="text-[12px] text-[#ff4d6d] mt-1 font-medium">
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
                id="contact-message"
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
                placeholder="Ej. Busco Uruguay Titular 2024 talle L con Valverde #15 para envío a Maldonado..."
                className="w-full bg-surface-container-low text-text-primary placeholder:text-text-secondary/75 text-[14px] px-3.5 py-2.5 rounded-xl border border-border-subtle/60"
              />
              {errors.message && (
                <p id="contact-message-error" role="alert" className="text-[12px] text-[#ff4d6d] mt-1 font-medium">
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

        {/* FAQ Accordion */}
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-[34px] sm:text-[42px] font-bold text-text-primary leading-none text-balance">
              Preguntas frecuentes
            </h2>
            <p className="text-[14px] text-text-secondary mt-2 text-pretty">
              Respuestas rápidas sobre stock, medios de pago, envíos y cambios.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CONTACT_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              const panelId = `${faq.id}-panel`;
              return (
                <div
                  key={faq.id}
                  className="rounded-2xl bg-pitch-card border border-border-subtle/60 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    className="w-full min-h-14 p-5 text-left flex items-center justify-between gap-4 hover:bg-pitch-card-hover transition-colors"
                  >
                    <span className="font-display text-[20px] font-bold text-text-primary leading-snug">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-primary-container shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={panelId}
                      className="px-5 pb-5 text-[14px] text-text-secondary leading-relaxed border-t border-border-subtle/40 pt-3 text-pretty"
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
  );
}
