import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Política de Privacidad — Goltex.uy',
  description:
    'Política de Privacidad y tratamiento de datos personales de Goltex.uy, incluyendo inicio de sesión con Google y pedidos en Uruguay.',
};

export default function PrivacyPolicyPage() {
  return (
    <article className="max-w-3xl mx-auto pt-28 pb-16 px-4 sm:px-6 space-y-8 text-text-secondary leading-relaxed">
      <header className="space-y-3 border-b border-border-subtle pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-primary-container">
          Documento legal • Goltex.uy
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase text-text-primary leading-none text-balance">
          Política de Privacidad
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
          1. Responsable y alcance
        </h2>
        <p>
          En <strong className="text-text-primary">Goltex.uy</strong> respetamos tu privacidad y
          protegemos tus datos personales conforme a la legislación vigente en la República Oriental
          del Uruguay (Ley N.º 18.331 de Protección de Datos Personales y su decreto reglamentario).
          Esta política aplica al uso de nuestro sitio web y a las consultas o compras coordinadas a
          través de nuestros canales de atención.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          2. Datos que recopilamos
        </h2>
        <ul className="list-disc list-inside space-y-2">
          <li>
            <strong className="text-text-primary">Registro e inicio de sesión con correo:</strong>{' '}
            nombre completo, correo electrónico y contraseña almacenada de forma cifrada mediante
            hash seguro (nunca en texto plano).
          </li>
          <li>
            <strong className="text-text-primary">Inicio de sesión con Google (OAuth 2.0):</strong>{' '}
            cuando elegís ingresar con tu cuenta de Google, recibimos únicamente tu nombre,
            dirección de correo electrónico y foto de perfil pública para crear o vincular tu cuenta
            en Goltex.uy. No accedemos a tus contactos, correos ni archivos de Drive.
          </li>
          <li>
            <strong className="text-text-primary">Datos de envío y pedidos:</strong> teléfono /
            WhatsApp, departamento, localidad, dirección de entrega y cédula de identidad (cuando es
            requerida por agencias de envío como DAC dentro de Uruguay).
          </li>
          <li>
            <strong className="text-text-primary">Preferencias locales y cookies:</strong>{' '}
            utilizamos cookies de sesión seguras (<code translate="no" className="text-text-primary">HttpOnly</code>)
            para mantener tu sesión iniciada y almacenamiento local del navegador para conservar tu
            carrito y favoritos.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          3. Finalidad del uso de los datos
        </h2>
        <p>Usamos tu información exclusivamente para:</p>
        <ul className="list-disc list-inside space-y-1.5">
          <li>Autenticar tu acceso a tu cuenta e historial de pedidos.</li>
          <li>Confirmar stock, talle y coordinar envíos y pagos por WhatsApp.</li>
          <li>Facilitar el autocompletado de tus datos de envío en futuras compras.</li>
          <li>Responder consultas enviadas desde nuestro formulario de contacto.</li>
        </ul>
        <p>
          No vendemos, alquilamos ni cedemos tus datos personales a terceros con fines comerciales.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          4. Club Goltex (suscriptores)
        </h2>
        <p>
          Si te registrás voluntariamente en el <strong className="text-text-primary">Club Goltex</strong>,
          guardamos tu nombre, correo electrónico, número de WhatsApp (si lo ingresás), equipo o deporte
          favorito, la fecha y hora de tu consentimiento expreso y el origen de la suscripción.
        </p>
        <p>
          Usamos estos datos únicamente para avisarte primero de nuevos ingresos, lanzamientos retro y
          descuentos para socios, en cumplimiento de la{' '}
          <strong className="text-text-primary">Ley N.º 18.331</strong> de Protección de Datos Personales.
          Podés darte de baja o solicitar la eliminación de tus datos en cualquier momento escribiéndonos
          por WhatsApp al <strong className="text-text-primary">+598 92 864 559</strong> o mediante{' '}
          <Link href="/contacto" className="text-primary-container hover:underline">
            nuestro formulario de contacto
          </Link>.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl uppercase font-bold text-text-primary">
          5. Conservación, seguridad y tus derechos
        </h2>
        <p>
          Podés actualizar tus datos de envío en cualquier momento desde{' '}
          <Link href="/cuenta" className="text-primary-container hover:underline">
            Mi Cuenta
          </Link>{' '}
          o solicitar el acceso, rectificación o eliminación de tu cuenta y datos personales
          escribiéndonos por{' '}
          <Link href="/contacto" className="text-primary-container hover:underline">
            nuestro formulario de contacto
          </Link>{' '}
          o vía WhatsApp al <strong className="text-text-primary">+598 92 864 559</strong>.
        </p>
      </section>

      <footer className="pt-6 border-t border-border-subtle flex flex-wrap items-center justify-between gap-4 text-sm">
        <Link href="/condiciones" className="text-primary-container font-semibold hover:underline">
          Ver Condiciones del Servicio
        </Link>
        <Link href="/" className="text-text-secondary hover:text-text-primary">
          Volver a la tienda
        </Link>
      </footer>
    </article>
  );
}
