'use client';

export interface ZernioTrackProperties {
  eventId?: string;
  value?: number;
  currency?: string;
  [key: string]: unknown;
}

export interface ZernioIdentifyFields {
  email?: string;
  phone?: string;
  name?: string;
  externalId?: string;
  [key: string]: unknown;
}

type ZernioFn = {
  (command: 'track', eventName: string, properties?: ZernioTrackProperties): string | undefined;
  (command: 'identify', fields: ZernioIdentifyFields): void;
};

declare global {
  interface Window {
    zernio?: ZernioFn;
  }
}

export function createZernioEventId(prefix = 'evt'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function trackZernioEvent(
  eventName: string,
  properties: ZernioTrackProperties = {},
): string {
  const eventId = properties.eventId ?? createZernioEventId(eventName.toLowerCase());
  try {
    if (typeof window !== 'undefined' && typeof window.zernio === 'function') {
      window.zernio('track', eventName, {
        ...properties,
        eventId,
      });
    }
  } catch {
    // No interrumpir flujos de usuario si el script de tracking fue bloqueado.
  }
  return eventId;
}

export function identifyZernioUser(fields: ZernioIdentifyFields): void {
  try {
    if (typeof window !== 'undefined' && typeof window.zernio === 'function') {
      window.zernio('identify', fields);
    }
  } catch {
    // No interrumpir flujos de usuario si el script de tracking fue bloqueado.
  }
}
