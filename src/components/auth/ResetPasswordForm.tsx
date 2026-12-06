'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { PASSWORD_PATTERN } from '@/lib/auth-validation';
import { PasswordField } from './PasswordField';
import { useAccessibleFormValidation } from './useAccessibleFormValidation';

interface ResetPasswordFormProps {
  token: string;
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const formRef = useRef<HTMLFormElement | null>(null);
  useAccessibleFormValidation(formRef);

  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!token) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-sale-badge/40 bg-sale-badge/10 px-4 py-4 text-sm text-text-primary space-y-3"
      >
        <p>El enlace de recuperación es inválido o está incompleto.</p>
        <Link
          href="/recuperar-contrasena"
          className="inline-block font-semibold text-primary-container hover:underline rounded focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
        >
          Solicitar un nuevo enlace
        </Link>
      </div>
    );
  }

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

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setFormError(data.error || 'No pudimos actualizar tu contraseña.');
        setIsSubmitting(false);
        return;
      }

      setDone(true);
      setIsSubmitting(false);
    } catch {
      setFormError('Ocurrió un error de conexión. Intentá nuevamente.');
      setIsSubmitting(false);
    }
  };

  if (done) {
    return (
      <div role="status" className="space-y-4 text-center">
        <p className="rounded-xl border border-primary-container/40 bg-primary-container/10 px-4 py-3 text-sm text-text-primary">
          Tu contraseña se actualizó correctamente. Ya podés iniciar sesión.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center justify-center w-full min-h-12 px-5 py-3 rounded-xl bg-primary-container text-pitch-deep font-display text-xl uppercase font-bold tracking-wide hover:bg-surface-tint transition-colors focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
        >
          Ir a iniciar sesión
        </Link>
      </div>
    );
  }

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

      <form
        ref={formRef}
        method="POST"
        onSubmit={handleSubmit}
        className="space-y-4"
        aria-label="Formulario para restablecer contraseña"
      >
        <PasswordField
          id="reset-password"
          name="password"
          label="Nueva contraseña"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          enterKeyHint="done"
          minLength={8}
          pattern={PASSWORD_PATTERN}
          hintAboveId="reset-password-rules"
          hintAbove={
            <ul
              id="reset-password-rules"
              className="ds-password-rules text-xs text-text-secondary space-y-0.5 list-disc list-inside"
            >
              <li>Al menos 8 caracteres</li>
              <li>Una mayúscula, una minúscula, un número y un símbolo</li>
            </ul>
          }
          errorMessage="La contraseña no cumple con todos los requisitos indicados arriba."
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-12 px-5 py-3 rounded-xl bg-primary-container text-pitch-deep font-display text-xl uppercase font-bold tracking-wide hover:bg-surface-tint transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer inline-flex items-center justify-center gap-2 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
        >
          {isSubmitting && (
            <Loader2 className="w-5 h-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          )}
          <span>{isSubmitting ? 'Guardando…' : 'Guardar nueva contraseña'}</span>
        </button>
      </form>
    </div>
  );
}
