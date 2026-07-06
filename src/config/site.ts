/**
 * Datos del titular / operador del servicio (Invora).
 *
 * ⚠️ IMPORTANTE: rellena estos campos con tus datos reales antes de publicar.
 * Se usan en las páginas legales (Aviso legal, Privacidad, Términos).
 * Puedes sobreescribirlos por variables de entorno (ver `.env.example`).
 *
 * Estas plantillas legales son un punto de partida y NO constituyen
 * asesoramiento jurídico. Revísalas con un profesional antes de operar.
 */

const env = import.meta.env;

export const site = {
  /** Nombre comercial del servicio. */
  brand: 'Invora',

  /** Nombre y apellidos o razón social del titular. */
  ownerName: (env.VITE_LEGAL_OWNER as string) || '[TU NOMBRE O RAZÓN SOCIAL]',

  /** NIF / CIF del titular. */
  ownerTaxId: (env.VITE_LEGAL_TAXID as string) || '[TU NIF/CIF]',

  /** Domicilio fiscal. */
  ownerAddress: (env.VITE_LEGAL_ADDRESS as string) || '[TU DIRECCIÓN COMPLETA]',

  /** Email de contacto para asuntos legales y de privacidad. */
  contactEmail: (env.VITE_LEGAL_EMAIL as string) || '[TU-EMAIL@dominio.com]',

  /** Dominio público donde se aloja la app. */
  domain: (env.VITE_SITE_DOMAIN as string) || 'https://invora.app',

  /** Proveedor de pago (Merchant of Record). */
  paymentProcessor: 'Lemon Squeezy LLC',

  /** Fecha de última actualización de los textos legales. */
  legalUpdatedAt: '6 de julio de 2026',
} as const;
