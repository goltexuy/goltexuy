export const META_PIXEL_ID = '1156234380097867';

type FbqCommand = 'init' | 'track' | 'trackCustom';

declare global {
  interface Window {
    fbq?: (
      command: FbqCommand,
      eventName: string,
      params?: Record<string, unknown>,
      options?: { eventID?: string }
    ) => void;
  }
}

function callFbq(
  eventName: string,
  params?: Record<string, unknown>,
  options?: { eventID?: string }
) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') {
    return;
  }
  if (options?.eventID) {
    window.fbq('track', eventName, params ?? {}, { eventID: options.eventID });
    return;
  }
  if (params) {
    window.fbq('track', eventName, params);
    return;
  }
  window.fbq('track', eventName);
}

export function trackMetaPageView() {
  callFbq('PageView');
}

export function trackMetaViewContent(params: {
  id: string;
  name: string;
  priceUyu: number;
}) {
  callFbq('ViewContent', {
    content_ids: [params.id],
    content_name: params.name,
    content_type: 'product',
    value: params.priceUyu,
    currency: 'UYU',
  });
}

export function trackMetaAddToCart(params: {
  id: string;
  name: string;
  priceUyu: number;
  quantity: number;
}) {
  callFbq('AddToCart', {
    content_ids: [params.id],
    content_name: params.name,
    content_type: 'product',
    contents: [
      {
        id: params.id,
        quantity: params.quantity,
        item_price: params.priceUyu,
      },
    ],
    value: params.priceUyu * params.quantity,
    currency: 'UYU',
  });
}

export function trackMetaInitiateCheckout(params: {
  contentIds: string[];
  numItems: number;
  valueUyu: number;
}) {
  callFbq('InitiateCheckout', {
    content_ids: params.contentIds,
    content_type: 'product',
    num_items: params.numItems,
    value: params.valueUyu,
    currency: 'UYU',
  });
}

export function trackMetaLead(params: {
  contentName: string;
  valueUyu?: number;
  eventId?: string;
}) {
  callFbq(
    'Lead',
    {
      content_name: params.contentName,
      value: params.valueUyu ?? 0,
      currency: 'UYU',
    },
    params.eventId ? { eventID: params.eventId } : undefined
  );
}

export function trackMetaPurchase(params: {
  orderCode: string;
  contentIds: string[];
  numItems: number;
  valueUyu: number;
}) {
  callFbq(
    'Purchase',
    {
      content_ids: params.contentIds,
      content_type: 'product',
      num_items: params.numItems,
      value: params.valueUyu,
      currency: 'UYU',
    },
    { eventID: `order_${params.orderCode}` }
  );
}
