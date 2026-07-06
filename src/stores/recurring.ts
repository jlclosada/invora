import { useDocumentsStore } from '@/stores/documents';
import type { Frequency, InvoiceDocument, RecurringRule } from '@/types';
import { uid } from '@/utils/factory';
import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';

const STORAGE = 'invora:recurring';

function load(): RecurringRule[] {
  try {
    const raw = localStorage.getItem(STORAGE);
    if (raw) return JSON.parse(raw) as RecurringRule[];
  } catch {
    /* ignore */
  }
  return [];
}

const FREQUENCY_LABEL: Record<Frequency, string> = {
  weekly: 'Semanal',
  monthly: 'Mensual',
  quarterly: 'Trimestral',
  yearly: 'Anual',
};

/** Advance an ISO date by one period of the given frequency. */
function advance(iso: string, freq: Frequency): string {
  const d = new Date(iso);
  if (freq === 'weekly') d.setDate(d.getDate() + 7);
  else if (freq === 'monthly') d.setMonth(d.getMonth() + 1);
  else if (freq === 'quarterly') d.setMonth(d.getMonth() + 3);
  else d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Recurring invoices (retainers/subscriptions). Because there is no backend,
 * the engine runs on app load: any rule whose `nextRunISO` is due generates a
 * new draft invoice locally and advances to the next date.
 */
export const useRecurringStore = defineStore('recurring', () => {
  const rules = ref<RecurringRule[]>(load());

  watch(
    rules,
    () => localStorage.setItem(STORAGE, JSON.stringify(rules.value)),
    { deep: true },
  );

  const sorted = computed(() =>
    [...rules.value].sort((a, b) => a.nextRunISO.localeCompare(b.nextRunISO)),
  );

  function label(freq: Frequency) {
    return FREQUENCY_LABEL[freq];
  }

  /** Create a recurring rule from an existing document. */
  function addFromDoc(
    doc: InvoiceDocument,
    frequency: Frequency,
    startISO: string,
  ): RecurringRule {
    const rule: RecurringRule = {
      id: uid(),
      template: structuredClone({ ...doc, status: 'draft', paidAt: null }),
      frequency,
      nextRunISO: startISO,
      active: true,
      createdAt: Date.now(),
      lastRunISO: null,
    };
    rules.value.unshift(rule);
    return rule;
  }

  function toggle(id: string) {
    const rule = rules.value.find((r) => r.id === id);
    if (rule) rule.active = !rule.active;
  }

  function remove(id: string) {
    const idx = rules.value.findIndex((r) => r.id === id);
    if (idx !== -1) rules.value.splice(idx, 1);
  }

  /**
   * Generate any invoices that are due. Returns how many were created so the
   * UI can notify the user. Safe to call repeatedly (idempotent per day).
   */
  function processDue(): number {
    const docs = useDocumentsStore();
    const today = new Date().toISOString().slice(0, 10);
    let created = 0;

    for (const rule of rules.value) {
      if (!rule.active) continue;
      // Cap the catch-up loop so a long-dormant rule can't spawn hundreds.
      let guard = 0;
      while (rule.nextRunISO <= today && guard < 24) {
        docs.createFromTemplate(rule.template, rule.nextRunISO);
        rule.lastRunISO = rule.nextRunISO;
        rule.nextRunISO = advance(rule.nextRunISO, rule.frequency);
        created += 1;
        guard += 1;
      }
    }
    return created;
  }

  return { rules, sorted, label, addFromDoc, toggle, remove, processDue };
});
