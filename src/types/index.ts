export type DocumentKind = 'invoice' | 'quote';

export type Currency = 'EUR' | 'USD' | 'GBP' | 'MXN' | 'COP' | 'ARS';

/** Lifecycle of a document — drives the payment tracking dashboard. */
export type DocumentStatus = 'draft' | 'sent' | 'paid' | 'overdue';

export interface Party {
  name: string;
  taxId: string;
  address: string;
  email: string;
  phone: string;
}

/** A saved client in the lightweight CRM. */
export interface Client extends Party {
  id: string;
  createdAt: number;
}

/** A reusable product/service for the catalog. */
export interface CatalogItem {
  id: string;
  description: string;
  unitPriceCents: number;
  taxRate: number;
  createdAt: number;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  /** Unit price in minor units (cents) to avoid float errors. */
  unitPriceCents: number;
  /** Tax rate as a percentage, e.g. 21 for 21%. */
  taxRate: number;
  /** Discount as a percentage applied to this line. */
  discountRate: number;
}

export interface InvoiceDocument {
  id: string;
  kind: DocumentKind;
  number: string;
  issueDate: string;
  dueDate: string;
  currency: Currency;
  from: Party;
  to: Party;
  items: LineItem[];
  notes: string;
  /** Global discount percentage applied after line totals. */
  globalDiscountRate: number;
  template: TemplateId;
  accentColor: string;
  logoDataUrl: string | null;
  /** Payment lifecycle status. */
  status: DocumentStatus;
  /** Epoch ms when the document was marked paid, if any. */
  paidAt: number | null;
  /** Optional payment link (Stripe/PayPal/bank) shown on the public page. */
  paymentUrl: string;
  createdAt: number;
  updatedAt: number;
}

export type TemplateId = 'classic' | 'modern' | 'minimal' | 'bold';

/** How often a recurring invoice repeats. */
export type Frequency = 'weekly' | 'monthly' | 'quarterly' | 'yearly';

/** A rule that automatically spawns invoices from a saved template. */
export interface RecurringRule {
  id: string;
  /** Snapshot used to generate each new invoice. */
  template: InvoiceDocument;
  frequency: Frequency;
  /** ISO date of the next invoice to generate. */
  nextRunISO: string;
  active: boolean;
  createdAt: number;
  lastRunISO: string | null;
}

export interface DocumentTotals {
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  totalCents: number;
}
