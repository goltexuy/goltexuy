import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Condiciones del Servicio — Goltex.uy',
  description:
    'Condiciones del Servicio, modalidad de pedidos por WhatsApp, envíos y cambios en Goltex.uy (Uruguay).',
};

export default function TermsOfServicePage() {
  return (
    <article className="max-w-3xl mx-auto pt-28 pb-16 px-4 sm:px-6 space-y-8 text-text-secondary leading-relaxed">
      <header className="space-y-3 border-b border-border-subtle pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-primary-container">
          Documento legal • Goltex.uy
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase text-text-primary leading-none text-balance">
          Condiciones del Servicio
        </h1>
        <p className="text-sm text-text-secondary">
          Última actualización: 4 de diciembre de 2026 • Sitio web:{' '}
          <Link href="/" className="text-primary-container hover:underline">
            https://goltexuy.vercel.app/
          </Link>
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          1. Aceptación de las condiciones
        </h2>
        <p>
          Al navegar, crear una cuenta o iniciar una consulta de pedido en{' '}
          <strong className="text-text-primary">Goltex.uy</strong>, aceptás estas Condiciones del
          Servicio y nuestra{' '}
          <Link href="/privacidad" className="text-primary-container hover:underline">
            Política de Privacidad
          </Link>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          2. Modalidad de compra y confirmación de stock
        </h2>
        <p>
          Los productos comercializados por Goltex.uy no son oficiales ni licenciados por clubes,
          selecciones ni marcas.
        </p>
        <p>
          Todos los precios publicados en el sitio están expresados en pesos uruguayos (UYU). El
          envío de un carrito genera una solicitud de pedido cuyo stock, talle, promociones vigentes
          y medio de pago (transferencia bancaria, Mercado Pago o efectivo según entrega) se
          confirman directamente por WhatsApp (<strong className="text-text-primary">+598 92 864 559</strong>)
          antes de concretar el pago.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          3. Envíos y cobertura en Uruguay
        </h2>
        <p>
          Realizamos envíos a los 19 departamentos de Uruguay mediante cadetería en Montevideo y
          agencias como DAC hacia el interior. Los plazos y costos estimados se informan al momento
          de coordinar el despacho.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          4. Cambios y devoluciones
        </h2>
        <p>
          Los cambios de talle están sujetos a disponibilidad de stock y requieren que la prenda se
          encuentre sin uso, sin lavar y con sus etiquetas originales intactas. Para gestionar un
          cambio, comunicate por WhatsApp con tu código de pedido.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          5. Cuentas de usuario y uso adecuado
        </h2>
        <p>
          Sos responsable de mantener la confidencialidad de tus credenciales de acceso. Nos
          reservamos el derecho de suspender cuentas ante uso fraudulento, automatizado abusivo o
          incumplimiento de estas condiciones.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          6. Contacto
        </h2>
        <p>
          Ante cualquier duda sobre estas condiciones, podés escribirnos desde{' '}
          <Link href="/contacto" className="text-primary-container hover:underline">
            la página de contacto
          </Link>{' '}
          o por WhatsApp al <strong className="text-text-primary">+598 92 864 559</strong>.
        </p>
      </section>

      <footer className="pt-6 border-t border-border-subtle flex flex-wrap items-center justify-between gap-4 text-sm">
        <Link href="/privacidad" className="text-primary-container font-semibold hover:underline">
          Ver Política de Privacidad
        </Link>
        <Link href="/" className="text-text-secondary hover:text-text-primary">
          Volver a la tienda
        </Link>
      </footer>
    </article>
  );
}
