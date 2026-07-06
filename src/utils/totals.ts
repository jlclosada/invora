import type { DocumentTotals, InvoiceDocument, LineItem } from '@/types';

/** Line net (after per-line discount), in cents. */
export function lineNetCents(item: LineItem): number {
  const gross = item.quantity * item.unitPriceCents;
  const discount = gross * (item.discountRate / 100);
  return Math.round(gross - discount);
}

/** Tax amount for a single line, in cents. */
export function lineTaxCents(item: LineItem): number {
  return Math.round(lineNetCents(item) * (item.taxRate / 100));
}

/** Compute all document totals from its line items and global discount. */
export function computeTotals(doc: InvoiceDocument): DocumentTotals {
  const lineSubtotal = doc.items.reduce((acc, it) => acc + lineNetCents(it), 0);
  const globalDiscount = Math.round(
    lineSubtotal * (doc.globalDiscountRate / 100),
  );
  const netAfterGlobal = lineSubtotal - globalDiscount;

  // Recompute tax proportionally after the global discount so numbers stay honest.
  const factor = lineSubtotal > 0 ? netAfterGlobal / lineSubtotal : 0;
  const tax = doc.items.reduce(
    (acc, it) => acc + Math.round(lineTaxCents(it) * factor),
    0,
  );

  return {
    subtotalCents: lineSubtotal,
    discountCents: globalDiscount,
    taxCents: tax,
    totalCents: netAfterGlobal + tax,
  };
}
