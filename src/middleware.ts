import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Generates a cryptographically secure nonce for CSP.
 * Nonce is generated per-request and injected into response headers.
 * Client-side scripts must include this nonce to execute.
 */
function generateNonce(): string {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

export function middleware(request: NextRequest) {
  const nonce = generateNonce();
  const response = NextResponse.next();

  // Set nonce in a custom header for client-side access
  response.headers.set('x-csp-nonce', nonce);

  // Build CSP with nonce
  const isDev = process.env.NODE_ENV === 'development';
  const scriptSrc = isDev
    ? `'self' 'nonce-${nonce}' 'unsafe-eval' https://edge.zernio-edge.com https://connect.facebook.net`
    : `'self' 'nonce-${nonce}' https://edge.zernio-edge.com https://connect.facebook.net`;

  const csp = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://picsum.photos https://lh3.googleusercontent.com https://*.public.blob.vercel-storage.com https://www.facebook.com",
    "font-src 'self' data:",
    "connect-src 'self' https://edge.zernio-edge.com https://zernio.com https://www.facebook.com https://connect.facebook.net",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join('; ');

  response.headers.set('Content-Security-Policy', csp);

  // Security headers
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt
     * - logos, images, iconos, nuevas (static asset folders)
     */
    '/((?!api/|_next/static|_next/image|favicon.ico|sitemap\\.xml|robots\\.txt|logos|images|iconos|nuevas).*)',
  ],
};