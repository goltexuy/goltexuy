import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

let cachedPlaceholderSvg: Buffer | null = null;

async function getPlaceholderResponse(): Promise<NextResponse> {
  if (!cachedPlaceholderSvg) {
    const filePath = path.join(process.cwd(), 'public', 'images', 'jersey-placeholder.svg');
    cachedPlaceholderSvg = await fs.readFile(filePath);
  }
  return new NextResponse(new Uint8Array(cachedPlaceholderSvg), {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: segments } = await params;
    const requestedUrl = `/db-uploads/${segments.join('/')}`;
    const fileName = segments[segments.length - 1] ?? '';

    const image = await prisma.productImage.findFirst({
      where: {
        OR: [
          { url: requestedUrl },
          ...(fileName ? [{ fileName }] : []),
        ],
      },
      select: {
        data: true,
        mimeType: true,
      },
    });

    if (image?.data) {
      const safeMime =
        image.mimeType && !image.mimeType.toLowerCase().includes('svg')
          ? image.mimeType
          : 'application/octet-stream';
      return new NextResponse(Buffer.from(image.data), {
        headers: {
          'Content-Type': safeMime,
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "default-src 'none'; sandbox",
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    }

    return await getPlaceholderResponse();
  } catch (err) {
    console.error('[db-uploads] Error sirviendo imagen:', err);
    return await getPlaceholderResponse();
  }
}
