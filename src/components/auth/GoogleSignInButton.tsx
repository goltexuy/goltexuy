'use client';

import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { Loader2 } from 'lucide-react';

interface GoogleSignInButtonProps {
  callbackUrl?: string;
  label?: string;
  disabled?: boolean;
}

export function GoogleSignInButton({
  callbackUrl = '/cuenta',
  label = 'Continuar con Google',
  disabled = false,
}: GoogleSignInButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    if (disabled || isLoading) return;
    setIsLoading(true);
    try {
      await signIn('google', { callbackUrl });
    } catch {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleGoogleSignIn}
      disabled={disabled || isLoading}
      className="w-full min-h-12 px-4 py-3 rounded-xl bg-surface-container border border-border-subtle text-text-primary font-semibold text-sm flex items-center justify-center gap-3 hover:bg-surface-container-high hover:border-primary-container/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
    >
      {isLoading ? (
        <Loader2 className="w-5 h-5 shrink-0 animate-spin motion-reduce:animate-none" aria-hidden="true" />
      ) : (
        <svg aria-hidden="true" className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.14H1.02v3.14C3.03 21.17 7.19 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.03 14.03A7.2 7.2 0 0 1 4.65 12c0-.7.13-1.38.38-2.03V6.83H1.02A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.02 5.17l4.01-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.29 0 12 0 7.19 0 3.03 2.83 1.02 6.83l4.01 3.14c.98-2.95 3.73-5.22 6.97-5.22Z"
          />
        </svg>
      )}
      <span>{isLoading ? 'Conectando con Google…' : label}</span>
    </button>
  );
}
