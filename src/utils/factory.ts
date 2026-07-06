import type { DocumentKind, InvoiceDocument, LineItem } from '@/types';

export function uid(): string {
  return (
    Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
  );
}

export function emptyLineItem(): LineItem {
  return {
    id: uid(),
    description: '',
    quantity: 1,
    unitPriceCents: 0,
    taxRate: 21,
    discountRate: 0,
  };
}

function todayISO(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

/** Generate a sequential-looking document number, e.g. INV-2026-0007. */
export function nextDocumentNumber(
  kind: DocumentKind,
  seq: number,
  prefixOverride?: string,
): string {
  const year = new Date().getFullYear();
  const prefix = prefixOverride ?? (kind === 'invoice' ? 'INV' : 'PRE');
  return `${prefix}-${year}-${String(seq).padStart(4, '0')}`;
}

export function createDocument(
  kind: DocumentKind = 'invoice',
  seq = 1,
): InvoiceDocument {
  const now = Date.now();
  return {
    id: uid(),
    kind,
    number: nextDocumentNumber(kind, seq),
    issueDate: todayISO(),
    dueDate: todayISO(30),
    currency: 'EUR',
    from: { name: '', taxId: '', address: '', email: '', phone: '' },
    to: { name: '', taxId: '', address: '', email: '', phone: '' },
    items: [emptyLineItem()],
    notes: '',
    globalDiscountRate: 0,
    template: 'modern',
    accentColor: '#3366ff',
    logoDataUrl: null,
    status: 'draft',
    paidAt: null,
    paymentUrl: '',
    createdAt: now,
    updatedAt: now,
  };
}

/** A pre-filled sample used on first load so the preview is never empty. */
export function sampleDocument(): InvoiceDocument {
  const doc = createDocument('invoice', 1);
  doc.from = {
    name: 'Estudio Nova S.L.',
    taxId: 'B-12345678',
    address: 'Calle Mayor 10, 28013 Madrid, España',
    email: 'hola@estudionova.com',
    phone: '+34 600 123 456',
  };
  doc.to = {
    name: 'Cliente Ejemplo S.A.',
    taxId: 'A-87654321',
    address: 'Av. Diagonal 200, 08018 Barcelona, España',
    email: 'compras@cliente.com',
    phone: '+34 933 000 000',
  };
  doc.items = [
    {
      id: uid(),
      description: 'Diseño de identidad de marca',
      quantity: 1,
      unitPriceCents: 120000,
      taxRate: 21,
      discountRate: 0,
    },
    {
      id: uid(),
      description: 'Diseño web (5 páginas)',
      quantity: 1,
      unitPriceCents: 180000,
      taxRate: 21,
      discountRate: 10,
    },
    {
      id: uid(),
      description: 'Sesión de fotografía',
      quantity: 3,
      unitPriceCents: 25000,
      taxRate: 21,
      discountRate: 0,
    },
  ];
  doc.notes =
    'Pago mediante transferencia a ES00 0000 0000 0000 0000. Gracias por confiar en nosotros.';
  return doc;
}
