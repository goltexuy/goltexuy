'use client';

import React, { useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAccessibleFormValidation } from './useAccessibleFormValidation';

export function ForgotPasswordForm() {
  const formRef = useRef<HTMLFormElement | null>(null);
  useAccessibleFormValidation(formRef);

  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      form.querySelector<HTMLElement>(':invalid')?.focus();
      return;
    }

    setIsSubmitting(true);
    setFormError(null);
    setStatusMessage(null);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setFormError(data.error || 'No pudimos procesar la solicitud.');
        setIsSubmitting(false);
        return;
      }

      setStatusMessage(
        data.message ||
          'Si existe una cuenta asociada a ese correo, te enviamos las instrucciones para restablecer tu contraseña.',
      );
      setIsSubmitting(false);
    } catch {
      setFormError('Ocurrió un error de conexión. Intentá nuevamente.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-sale-badge/40 bg-sale-badge/10 px-4 py-3 text-sm text-text-primary flex items-start gap-2"
        >
          <span role="img" aria-label="Error">❌</span>
          <span>{formError}</span>
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-primary-container/40 bg-primary-container/10 px-4 py-3 text-sm text-text-primary"
        >
          {statusMessage}
        </div>
      )}

      <form
        ref={formRef}
        method="POST"
        onSubmit={handleSubmit}
        className="space-y-4"
        aria-label="Formulario para recuperar contraseña"
      >
        <div className="ds-field-group flex flex-col gap-1.5">
          <label
            htmlFor="forgot-email"
            className="ds-field-label text-xs font-bold uppercase tracking-wider text-text-secondary"
          >
            Correo electrónico <span aria-hidden="true" className="text-primary-container">*</span>
          </label>
          <span id="forgot-email-hint" className="text-xs text-text-secondary">
            Formato: vos@ejemplo.com
          </span>
          <input
            id="forgot-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vos@ejemplo.com…"
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="done"
            required
            aria-describedby="forgot-email-hint"
            data-error="forgot-email-error"
            className="w-full min-h-12 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-border-subtle text-text-primary text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container transition-colors"
          />
          <p
            id="forgot-email-error"
            className="ds-field-error items-center gap-1.5 text-xs text-sale-badge font-medium mt-0.5"
          >
            <span role="img" aria-label="Error">❌</span>
            <span>Ingresá un correo con el formato vos@ejemplo.com.</span>
          </p>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-12 px-5 py-3 rounded-xl bg-primary-container text-pitch-deep font-display text-xl uppercase font-bold tracking-wide hover:bg-surface-tint transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer inline-flex items-center justify-center gap-2 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
        >
          {isSubmitting && (
            <Loader2 className="w-5 h-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          )}
          <span>{isSubmitting ? 'Enviando enlace…' : 'Enviar enlace de recuperación'}</span>
        </button>
      </form>
    </div>
  );
}
