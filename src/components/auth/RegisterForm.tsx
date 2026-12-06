'use client';

import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { Loader2 } from 'lucide-react';
import { PASSWORD_PATTERN } from '@/lib/auth-validation';
import { GoogleSignInButton } from './GoogleSignInButton';
import { PasswordField } from './PasswordField';
import { useAccessibleFormValidation } from './useAccessibleFormValidation';

interface RegisterFormProps {
  googleEnabled: boolean;
  callbackUrl?: string;
}

export function RegisterForm({
  googleEnabled,
  callbackUrl = '/cuenta',
}: RegisterFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement | null>(null);
  useAccessibleFormValidation(formRef);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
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

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setFormError(data.error || 'No pudimos crear tu cuenta. Verificá los datos.');
        setIsSubmitting(false);
        return;
      }

      const signInResult = await signIn('credentials', {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (signInResult?.error) {
        router.push('/login');
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setFormError('Ocurrió un error de conexión. Intentá nuevamente.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {googleEnabled && (
        <>
          <GoogleSignInButton callbackUrl={callbackUrl} label="Registrarme con Google" />
          <div className="relative flex items-center py-1" aria-hidden="true">
            <div className="flex-grow border-t border-border-subtle" />
            <span className="shrink-0 px-3 text-xs font-semibold uppercase tracking-widest text-text-secondary">
              o creá tu cuenta con correo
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
        aria-label="Formulario de registro"
      >
        <div className="ds-field-group flex flex-col gap-1.5">
          <label
            htmlFor="register-name"
            className="ds-field-label text-xs font-bold uppercase tracking-wider text-text-secondary"
          >
            Nombre completo <span aria-hidden="true" className="text-primary-container">*</span>
          </label>
          <input
            id="register-name"
            name="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tu nombre completo…"
            autoComplete="name"
            enterKeyHint="next"
            minLength={2}
            maxLength={160}
            required
            data-error="register-name-error"
            className="w-full min-h-12 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-border-subtle text-text-primary text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container transition-colors"
          />
          <p
            id="register-name-error"
            className="ds-field-error items-center gap-1.5 text-xs text-sale-badge font-medium mt-0.5"
          >
            <span role="img" aria-label="Error">❌</span>
            <span>Ingresá tu nombre completo (al menos 2 caracteres).</span>
          </p>
        </div>

        <div className="ds-field-group flex flex-col gap-1.5">
          <label
            htmlFor="register-email"
            className="ds-field-label text-xs font-bold uppercase tracking-wider text-text-secondary"
          >
            Correo electrónico <span aria-hidden="true" className="text-primary-container">*</span>
          </label>
          <span id="register-email-hint" className="text-xs text-text-secondary">
            Formato: vos@ejemplo.com
          </span>
          <input
            id="register-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vos@ejemplo.com…"
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="next"
            required
            aria-describedby="register-email-hint"
            data-error="register-email-error"
            className="w-full min-h-12 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-border-subtle text-text-primary text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container transition-colors"
          />
          <p
            id="register-email-error"
            className="ds-field-error items-center gap-1.5 text-xs text-sale-badge font-medium mt-0.5"
          >
            <span role="img" aria-label="Error">❌</span>
            <span>Ingresá un correo con el formato vos@ejemplo.com.</span>
          </p>
        </div>

        <PasswordField
          id="register-password"
          name="password"
          label="Contraseña"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          enterKeyHint="done"
          minLength={8}
          pattern={PASSWORD_PATTERN}
          hintAboveId="register-password-rules"
          hintAbove={
            <ul
              id="register-password-rules"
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
          <span>{isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}</span>
        </button>
      </form>
    </div>
  );
}
