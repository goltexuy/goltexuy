import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth, isGoogleAuthConfigured } from '@/auth';
import { sanitizeCallbackUrl } from '@/lib/auth-validation';
import { AuthCard } from '@/components/auth/AuthCard';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata = {
  title: 'Iniciar sesión — Goltex.uy',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const [session, params] = await Promise.all([auth(), searchParams]);
  const callbackUrl = sanitizeCallbackUrl(params.callbackUrl);

  if (session?.user) {
    redirect(callbackUrl);
  }

  const initialError =
    params.error === 'OAuthAccountNotLinked'
      ? 'Ese correo ya está registrado con otro método de ingreso.'
      : params.error
        ? 'No pudimos completar el inicio de sesión. Intentá nuevamente.'
        : null;

  return (
    <AuthCard
      title="Iniciar sesión"
      subtitle="Ingresá a tu cuenta de Goltex.uy para seguir tus pedidos y envíos."
      footer={
        <>
          ¿Todavía no tenés cuenta?{' '}
          <Link href="/registro" className="font-semibold text-primary-container hover:underline">
            Creá tu cuenta gratis
          </Link>
        </>
      }
    >
      <LoginForm
        googleEnabled={isGoogleAuthConfigured}
        callbackUrl={callbackUrl}
        initialError={initialError}
      />
    </AuthCard>
  );
}
