const ZERNIO_EVENTS_ENDPOINT = "https://zernio.com/api/v1/events";

export interface SendZernioServerEventInput {
  eventName: string;
  eventId: string;
  value?: number;
  currency?: string;
  orderId?: string;
  visitorId?: string | null;
  email?: string | null;
  phone?: string | null;
  externalId?: string | null;
}

export async function sendZernioServerEvent(
  input: SendZernioServerEventInput,
): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.ZERNIO_API_KEY?.trim();
  if (!apiKey) {
    console.warn(
      "[zernio] ZERNIO_API_KEY no configurada; se omite envío server-side para",
      input.eventName,
      input.eventId,
    );
    return { sent: false, reason: "missing_api_key" };
  }

  const user: Record<string, string> = {};
  if (input.visitorId?.trim()) user.visitorId = input.visitorId.trim();
  if (input.email?.trim()) user.email = input.email.trim();
  if (input.phone?.trim()) user.phone = input.phone.trim();
  if (input.externalId?.trim()) user.externalId = input.externalId.trim();

  const eventPayload: Record<string, unknown> = {
    eventName: input.eventName,
    eventTime: Math.floor(Date.now() / 1000),
    eventId: input.eventId,
    user,
  };

  if (typeof input.value === "number" && Number.isFinite(input.value)) {
    eventPayload.value = input.value;
    eventPayload.currency = input.currency ?? "UYU";
  }

  if (input.orderId) {
    eventPayload.orderId = input.orderId;
  }

  const body: Record<string, unknown> = {
    events: [eventPayload],
  };

  const profileId = process.env.ZERNIO_PROFILE_ID?.trim();
  if (profileId) {
    body.profileId = profileId;
  }

  try {
    const res = await fetch(ZERNIO_EVENTS_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(4000),
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => "");
      console.error(
        `[zernio] Error ${res.status} enviando ${input.eventName} (${input.eventId}):`,
        errorText.slice(0, 300),
      );
      return { sent: false, reason: `http_${res.status}` };
    }

    return { sent: true };
  } catch (err) {
    console.error(
      `[zernio] Error de red enviando ${input.eventName} (${input.eventId}):`,
      err instanceof Error ? err.message : err,
    );
    return { sent: false, reason: "network_error" };
  }
}
