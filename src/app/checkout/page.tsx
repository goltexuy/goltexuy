import type { Metadata } from 'next';
import { CheckoutView } from '@/components/CheckoutView';

export const metadata: Metadata = {
  title: 'Carrito de Compras y Checkout | Goltex.uy',
  description:
    'Revisá tus camisetas oficiales, coordiná stock y talle por WhatsApp y elegí entre Transferencia bancaria, Mercado Pago o Efectivo con envíos a los 19 departamentos.',
};

export default function CheckoutPage() {
  return <CheckoutView />;
}
