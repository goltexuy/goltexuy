'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { Loader2 } from 'lucide-react';
import { GoogleSignInButton } from './GoogleSignInButton';
import { PasswordField } from './PasswordField';
import { useAccessibleFormValidation } from './useAccessibleFormValidation';

interface LoginFormProps {
  googleEnabled: boolean;
  callbackUrl?: string;
  initialError?: string | null;
}

export function LoginForm({
  googleEnabled,
  callbackUrl = '/cuenta',
  initialError = null,
}: LoginFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement | null>(null);
  useAccessibleFormValidation(formRef);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(initialError);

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
      const result = await signIn('credentials', {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (result?.error) {
        setFormError('Correo o contraseña incorrectos. Verificá tus datos e intentá de nuevo.');
        setIsSubmitting(false);
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setFormError('No pudimos iniciar sesión en este momento. Intentá nuevamente.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {googleEnabled && (
        <>
          <GoogleSignInButton callbackUrl={callbackUrl} label="Iniciar sesión con Google" />
          <div className="relative flex items-center py-1" aria-hidden="true">
            <div className="flex-grow border-t border-border-subtle" />
            <span className="shrink-0 px-3 text-xs font-semibold uppercase tracking-widest text-text-secondary">
              o con tu correo
            </span>
            <div className="flex-grow border-t border-border-subtle" />
          </div>
        </>
      )}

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
        aria-label="Formulario de inicio de sesión"
      >
        <div className="ds-field-group flex flex-col gap-1.5">
          <label
            htmlFor="login-email"
            className="ds-field-label text-xs font-bold uppercase tracking-wider text-text-secondary"
          >
            Correo electrónico <span aria-hidden="true" className="text-primary-container">*</span>
          </label>
          <span id="login-email-hint" className="text-xs text-text-secondary">
            Formato: vos@ejemplo.com
          </span>
          <input
            id="login-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vos@ejemplo.com…"
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="next"
            required
            aria-describedby="login-email-hint"
            data-error="login-email-error"
            className="w-full min-h-12 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-border-subtle text-text-primary text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container transition-colors"
          />
          <p
            id="login-email-error"
            className="ds-field-error items-center gap-1.5 text-xs text-sale-badge font-medium mt-0.5"
          >
            <span role="img" aria-label="Error">❌</span>
            <span>Ingresá un correo electrónico válido (ej. vos@ejemplo.com).</span>
          </p>
        </div>

        <PasswordField
          id="login-password"
          name="password"
          label="Contraseña"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          enterKeyHint="done"
          errorMessage="Ingresá tu contraseña para continuar."
        />

        <div className="flex justify-end">
          <Link
            href="/recuperar-contrasena"
            className="min-h-10 inline-flex items-center px-1 text-xs font-semibold text-primary-container hover:underline focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none rounded"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-12 px-5 py-3 rounded-xl bg-primary-container text-pitch-deep font-display text-xl uppercase font-bold tracking-wide hover:bg-surface-tint transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer inline-flex items-center justify-center gap-2 focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
        >
          {isSubmitting && (
            <Loader2 className="w-5 h-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          )}
          <span>{isSubmitting ? 'Ingresando…' : 'Iniciar sesión'}</span>
        </button>
      </form>
    </div>
  );
}
