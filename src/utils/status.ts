import type { DocumentStatus, InvoiceDocument } from '@/types';
import { computeTotals } from '@/utils/totals';

/**
 * Effective status of a document. An unpaid invoice past its due date is
 * reported as `overdue` even if it was only ever marked `sent`.
 */
export function effectiveStatus(doc: InvoiceDocument): DocumentStatus {
  if (doc.status === 'paid') return 'paid';
  if (doc.kind === 'invoice' && doc.status !== 'draft') {
    const due = new Date(doc.dueDate).getTime();
    if (Number.isFinite(due) && due < Date.now()) return 'overdue';
  }
  return doc.status;
}

export const STATUS_META: Record<
  DocumentStatus,
  { label: string; dot: string; chip: string }
> = {
  draft: {
    label: 'Borrador',
    dot: 'bg-ink-400',
    chip: 'bg-ink-100 text-ink-600',
  },
  sent: {
    label: 'Enviada',
    dot: 'bg-brand-500',
    chip: 'bg-brand-50 text-brand-700',
  },
  paid: {
    label: 'Cobrada',
    dot: 'bg-emerald-500',
    chip: 'bg-emerald-50 text-emerald-700',
  },
  overdue: {
    label: 'Vencida',
    dot: 'bg-rose-500',
    chip: 'bg-rose-50 text-rose-700',
  },
};

export interface RevenueKpis {
  invoicedCents: number;
  collectedCents: number;
  pendingCents: number;
  overdueCents: number;
  paidCount: number;
  overdueCount: number;
  documentCount: number;
}

/** Aggregate revenue KPIs across all invoices (quotes are excluded). */
export function computeKpis(docs: InvoiceDocument[]): RevenueKpis {
  const kpis: RevenueKpis = {
    invoicedCents: 0,
    collectedCents: 0,
    pendingCents: 0,
    overdueCents: 0,
    paidCount: 0,
    overdueCount: 0,
    documentCount: docs.length,
  };

  for (const doc of docs) {
    if (doc.kind !== 'invoice') continue;
    const total = computeTotals(doc).totalCents;
    kpis.invoicedCents += total;
    const status = effectiveStatus(doc);
    if (status === 'paid') {
      kpis.collectedCents += total;
      kpis.paidCount += 1;
    } else if (status === 'overdue') {
      kpis.overdueCents += total;
      kpis.pendingCents += total;
      kpis.overdueCount += 1;
    } else if (status === 'sent') {
      kpis.pendingCents += total;
    }
  }
  return kpis;
}

export interface MonthBucket {
  label: string;
  key: string;
  invoicedCents: number;
  collectedCents: number;
}

/** Group invoice totals into the last `months` months for the revenue chart. */
export function monthlyRevenue(
  docs: InvoiceDocument[],
  months = 6,
): MonthBucket[] {
  const buckets: MonthBucket[] = [];
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('es-ES', { month: 'short' });

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      label: fmt.format(d),
      key: `${d.getFullYear()}-${d.getMonth()}`,
      invoicedCents: 0,
      collectedCents: 0,
    });
  }

  const index = new Map(buckets.map((b) => [b.key, b]));
  for (const doc of docs) {
    if (doc.kind !== 'invoice') continue;
    const d = new Date(doc.issueDate);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const bucket = index.get(key);
    if (!bucket) continue;
    const total = computeTotals(doc).totalCents;
    bucket.invoicedCents += total;
    if (effectiveStatus(doc) === 'paid') bucket.collectedCents += total;
  }
  return buckets;
}
