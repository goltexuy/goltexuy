'use client';

import React from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';

const SENSITIVE_PREFIXES = [
  '/admin',
  '/login',
  '/registro',
  '/recuperar-contrasena',
  '/restablecer-contrasena',
  '/cuenta',
];

export function ZernioTracker() {
  const pathname = usePathname();
  if (pathname && SENSITIVE_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  return (
    <Script
      id="zernio-tracker"
      strategy="afterInteractive"
      src="https://edge.zernio-edge.com/z.js?s=zs_fk1lYX8gPpgGjyoOCCK73Cc7"
    />
  );
}
