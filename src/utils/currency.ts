import type { Currency } from '@/types';

const CURRENCY_LOCALES: Record<Currency, string> = {
  EUR: 'es-ES',
  USD: 'en-US',
  GBP: 'en-GB',
  MXN: 'es-MX',
  COP: 'es-CO',
  ARS: 'es-AR',
};

/** Format an amount in minor units (cents) as a currency string. */
export function formatMoney(cents: number, currency: Currency): string {
  const locale = CURRENCY_LOCALES[currency] ?? 'es-ES';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(cents / 100);
}

/** Parse a user-typed amount (e.g. "1.234,56" or "1234.56") into cents. */
export function parseAmountToCents(input: string | number): number {
  if (typeof input === 'number') return Math.round(input * 100);
  const normalized = input
    .replace(/\s/g, '')
    .replace(/[^\d.,-]/g, '')
    // If both separators exist, assume last one is the decimal separator.
    .replace(/[.,](?=\d{3}\b)/g, '')
    .replace(',', '.');
  const value = Number.parseFloat(normalized);
  return Number.isFinite(value) ? Math.round(value * 100) : 0;
}

/** Convert cents to a decimal number for editable inputs. */
export function centsToDecimal(cents: number): number {
  return Math.round(cents) / 100;
}
