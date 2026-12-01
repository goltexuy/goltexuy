import React from 'react';
import Link from 'next/link';
import { AuthCard } from '@/components/auth/AuthCard';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';

export const metadata = {
  title: 'Restablecer contraseña — Goltex.uy',
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  const token = typeof params.token === 'string' ? params.token : '';

  return (
    <AuthCard
      title="Nueva contraseña"
      subtitle="Elegí una contraseña segura para tu cuenta de Goltex.uy."
      footer={
        <Link href="/login" className="font-semibold text-primary-container hover:underline">
          Volver a iniciar sesión
        </Link>
      }
    >
      <ResetPasswordForm token={token} />
    </AuthCard>
  );
}
