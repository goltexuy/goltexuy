import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth, isGoogleAuthConfigured } from '@/auth';
import { sanitizeCallbackUrl } from '@/lib/auth-validation';
import { AuthCard } from '@/components/auth/AuthCard';
import { RegisterForm } from '@/components/auth/RegisterForm';

export const metadata = {
  title: 'Crear cuenta — Goltex.uy',
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const [session, params] = await Promise.all([auth(), searchParams]);
  const callbackUrl = sanitizeCallbackUrl(params.callbackUrl);

  if (session?.user) {
    redirect(callbackUrl);
  }

  return (
    <AuthCard
      title="Crear cuenta"
      subtitle="Registrate en Goltex.uy para guardar tus datos de envío y ver tus pedidos."
      footer={
        <>
          ¿Ya tenés cuenta?{' '}
          <Link href="/login" className="font-semibold text-primary-container hover:underline">
            Iniciá sesión
          </Link>
        </>
      }
    >
      <RegisterForm googleEnabled={isGoogleAuthConfigured} callbackUrl={callbackUrl} />
    </AuthCard>
  );
}
