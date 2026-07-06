/**
 * Configuración central de facturación (LemonSqueezy).
 *
 * Todo el modelo de pago funciona SIN backend propio:
 * - El checkout es una página alojada por LemonSqueezy.
 * - Al pagar, LemonSqueezy genera una "license key" y la envía por email.
 * - La app activa/valida esa clave contra la License API pública de LemonSqueezy
 *   (no requiere clave secreta; se puede llamar desde el navegador).
 *
 * Para poner en producción, rellena estas variables en un archivo `.env`
 * (ver `.env.example`). Mientras no las configures, se usan los valores
 * placeholder y el botón de compra avisa de que falta configurar.
 */

const env = import.meta.env;

export const billing = {
  /** Subdominio de tu tienda, p.ej. "invora" para invora.lemonsqueezy.com */
  storeSubdomain: (env.VITE_LS_STORE as string) || '',

  /** ID de la variante del producto Pro (Store → Products → variante → Share). */
  proVariantId: (env.VITE_LS_VARIANT_ID as string) || '',

  /** URL completa de checkout (opcional; si no, se construye con lo anterior). */
  checkoutUrlRaw: (env.VITE_LS_CHECKOUT_URL as string) || '',

  /** Precio mostrado en la UI. */
  price: {
    oneTime: Number(env.VITE_PRO_PRICE ?? 19),
    currency: 'EUR' as const,
  },
} as const;

/** ¿Está configurada la pasarela de pago? */
export const isBillingConfigured = Boolean(
  billing.checkoutUrlRaw || (billing.storeSubdomain && billing.proVariantId),
);

/**
 * Construye la URL de checkout.
 * Añade `embed=1` para poder abrirla como overlay con lemon.js,
 * y una URL de retorno con la que auto-activaremos la licencia.
 */
export function buildCheckoutUrl(opts?: { email?: string }): string {
  const base =
    billing.checkoutUrlRaw ||
    (billing.storeSubdomain && billing.proVariantId
      ? `https://${billing.storeSubdomain}.lemonsqueezy.com/checkout/buy/${billing.proVariantId}`
      : '');

  if (!base) return '';

  const url = new URL(base);
  url.searchParams.set('embed', '1');
  // Tras el pago, LemonSqueezy redirige aquí; leemos la clave para activarla.
  url.searchParams.set(
    'checkout[success_url]',
    `${location.origin}${location.pathname}#/pricing?activated=1`,
  );
  if (opts?.email) url.searchParams.set('checkout[email]', opts.email);
  return url.toString();
}
