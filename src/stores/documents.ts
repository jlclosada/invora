import { useProfileStore } from '@/stores/profile';
import type { DocumentKind, InvoiceDocument } from '@/types';
import {
  createDocument,
  emptyLineItem,
  nextDocumentNumber,
  sampleDocument,
} from '@/utils/factory';
import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';

const STORAGE_KEY = 'invora:documents';
const CURRENT_KEY = 'invora:current';
const SEQ_KEY = 'invora:seq';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const useDocumentsStore = defineStore('documents', () => {
  const documents = ref<InvoiceDocument[]>(load(STORAGE_KEY, []));
  const currentId = ref<string | null>(load<string | null>(CURRENT_KEY, null));
  const seq = ref<number>(load(SEQ_KEY, 1));

  // Seed a sample document the very first time the app is opened.
  if (documents.value.length === 0) {
    const sample = sampleDocument();
    documents.value.push(sample);
    currentId.value = sample.id;
    seq.value = 2;
  }

  const current = computed<InvoiceDocument | null>(
    () => documents.value.find((d) => d.id === currentId.value) ?? null,
  );

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(documents.value));
    localStorage.setItem(CURRENT_KEY, JSON.stringify(currentId.value));
    localStorage.setItem(SEQ_KEY, JSON.stringify(seq.value));
  }

  watch([documents, currentId, seq], persist, { deep: true });

  function open(id: string) {
    currentId.value = id;
  }

  function createNew(kind: DocumentKind = 'invoice') {
    const doc = createDocument(kind, seq.value);
    // Pre-fill from the saved business profile so a PYME never retypes its data.
    const { profile, isConfigured } = useProfileStore();
    if (isConfigured()) {
      const p = profile;
      doc.from = { ...p.business };
      doc.logoDataUrl = p.logoDataUrl;
      doc.currency = p.defaultCurrency;
      doc.accentColor = p.accentColor;
      doc.notes = p.defaultNotes;
      doc.items = doc.items.map((it) => ({ ...it, taxRate: p.defaultTaxRate }));
      const prefix = kind === 'invoice' ? p.invoicePrefix : p.quotePrefix;
      doc.number = nextDocumentNumber(kind, seq.value, prefix);
    }
    seq.value += 1;
    documents.value.unshift(doc);
    currentId.value = doc.id;
    return doc;
  }

  function duplicate(id: string) {
    const source = documents.value.find((d) => d.id === id);
    if (!source) return;
    const copy = createDocument(source.kind, seq.value);
    seq.value += 1;
    Object.assign(copy, structuredClone(source), {
      id: copy.id,
      number: copy.number,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    documents.value.unshift(copy);
    currentId.value = copy.id;
  }

  function remove(id: string) {
    const idx = documents.value.findIndex((d) => d.id === id);
    if (idx === -1) return;
    documents.value.splice(idx, 1);
    if (currentId.value === id) {
      currentId.value = documents.value[0]?.id ?? null;
    }
  }

  /**
   * Spawn a fresh invoice from a recurring-rule template snapshot. Used by the
   * recurring engine; does not change the currently open document.
   */
  function createFromTemplate(
    template: InvoiceDocument,
    issueDateISO: string,
  ): InvoiceDocument {
    const copy = createDocument(template.kind, seq.value);
    const issue = new Date(issueDateISO);
    const due = new Date(issue);
    due.setDate(due.getDate() + 30);
    Object.assign(copy, structuredClone(template), {
      id: copy.id,
      number: copy.number,
      issueDate: issueDateISO,
      dueDate: due.toISOString().slice(0, 10),
      status: 'draft',
      paidAt: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    seq.value += 1;
    documents.value.unshift(copy);
    return copy;
  }

  function addItem() {
    current.value?.items.push(emptyLineItem());
  }

  function removeItem(itemId: string) {
    if (!current.value) return;
    current.value.items = current.value.items.filter((i) => i.id !== itemId);
    if (current.value.items.length === 0)
      current.value.items.push(emptyLineItem());
  }

  function touch() {
    if (current.value) current.value.updatedAt = Date.now();
  }

  function setStatus(id: string, status: InvoiceDocument['status']) {
    const doc = documents.value.find((d) => d.id === id);
    if (!doc) return;
    doc.status = status;
    doc.paidAt = status === 'paid' ? Date.now() : null;
    doc.updatedAt = Date.now();
  }

  return {
    documents,
    currentId,
    current,
    open,
    createNew,
    duplicate,
    remove,
    createFromTemplate,
    addItem,
    removeItem,
    touch,
    setStatus,
  };
});
