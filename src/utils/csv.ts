import type { InvoiceDocument } from '@/types';
import { centsToDecimal } from '@/utils/currency';
import { effectiveStatus, STATUS_META } from '@/utils/status';
import { computeTotals } from '@/utils/totals';

/** Escape a value for safe inclusion in a CSV cell. */
function csvCell(value: string | number): string {
  const s = String(value);
  if (/[",\n;]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/**
 * Build a spreadsheet-friendly CSV of all documents with their totals and
 * payment status. Amounts are exported as decimal numbers (not cents).
 */
export function documentsToCsv(docs: InvoiceDocument[]): string {
  const headers = [
    'Número',
    'Tipo',
    'Estado',
    'Fecha emisión',
    'Vencimiento',
    'Cliente',
    'Moneda',
    'Subtotal',
    'Descuento',
    'Impuestos',
    'Total',
  ];

  const rows = docs.map((d) => {
    const t = computeTotals(d);
    return [
      d.number,
      d.kind === 'invoice' ? 'Factura' : 'Presupuesto',
      STATUS_META[effectiveStatus(d)].label,
      d.issueDate,
      d.dueDate,
      d.to.name || '',
      d.currency,
      centsToDecimal(t.subtotalCents),
      centsToDecimal(t.discountCents),
      centsToDecimal(t.taxCents),
      centsToDecimal(t.totalCents),
    ]
      .map(csvCell)
      .join(',');
  });

  return [headers.map(csvCell).join(','), ...rows].join('\n');
}

/** Trigger a browser download of the given text as a file. */
export function downloadTextFile(
  filename: string,
  text: string,
  mime = 'text/csv;charset=utf-8',
): void {
  // Prepend a BOM so Excel opens UTF-8 accents correctly.
  const blob = new Blob(['\uFEFF' + text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
