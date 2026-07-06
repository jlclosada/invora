import type { InvoiceDocument } from '@/types';
import { formatMoney } from '@/utils/currency';
import { computeTotals } from '@/utils/totals';

/** Build a mailto: URL, encoding subject and body safely. */
function mailto(to: string, subject: string, body: string): string {
  const params = new URLSearchParams({ subject, body });
  // URLSearchParams encodes spaces as "+"; mail clients prefer %20.
  const query = params.toString().replace(/\+/g, '%20');
  return `mailto:${encodeURIComponent(to)}?${query}`;
}

const kindNoun = (doc: InvoiceDocument) =>
  doc.kind === 'invoice' ? 'factura' : 'presupuesto';

/** Email to send a brand-new invoice/quote to the client. */
export function buildInvoiceEmail(
  doc: InvoiceDocument,
  shareUrl: string,
): string {
  const total = formatMoney(computeTotals(doc).totalCents, doc.currency);
  const noun = kindNoun(doc);
  const from = doc.from.name || 'nosotros';

  const subject = `${doc.kind === 'invoice' ? 'Factura' : 'Presupuesto'} ${doc.number} · ${from}`;
  const lines = [
    `Hola ${doc.to.name || ''}`.trim() + ',',
    '',
    `Te enviamos la ${noun} ${doc.number} por un importe de ${total}.`,
    doc.dueDate ? `Fecha de vencimiento: ${doc.dueDate}.` : '',
    '',
    `Puedes verla${doc.paymentUrl ? ' y pagarla' : ''} aquí:`,
    shareUrl,
    '',
    'Gracias,',
    from,
  ].filter((l) => l !== '');

  return mailto(doc.to.email, subject, lines.join('\n'));
}

/** Friendly payment reminder for an overdue invoice. */
export function buildReminderEmail(
  doc: InvoiceDocument,
  shareUrl: string,
): string {
  const total = formatMoney(computeTotals(doc).totalCents, doc.currency);
  const from = doc.from.name || 'nosotros';

  const subject = `Recordatorio de pago · Factura ${doc.number}`;
  const lines = [
    `Hola ${doc.to.name || ''}`.trim() + ',',
    '',
    `Te recordamos que la factura ${doc.number} por ${total} venció el ${doc.dueDate}.`,
    'Si ya realizaste el pago, ignora este mensaje.',
    '',
    `Puedes revisarla${doc.paymentUrl ? ' y pagarla' : ''} aquí:`,
    shareUrl,
    '',
    'Gracias,',
    from,
  ].filter((l) => l !== '');

  return mailto(doc.to.email, subject, lines.join('\n'));
}
