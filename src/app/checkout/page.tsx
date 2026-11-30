import type { Metadata } from 'next';
import { CheckoutView } from '@/src/components/CheckoutView';

export const metadata: Metadata = {
  title: 'Carrito de Compras y Checkout | Goltex.uy',
  description:
    'Revisá tus camisetas oficiales, calculá tu envío DAC a los 19 departamentos y pagá en hasta 12 cuotas sin interés con Mercado Pago, OCA, VISA y Mastercard.',
};

export default function CheckoutPage() {
  return <CheckoutView />;
}
