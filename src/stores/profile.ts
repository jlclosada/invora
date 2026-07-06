import type { Currency, Party } from '@/types';
import { defineStore } from 'pinia';
import { ref, watch } from 'vue';

const STORAGE = 'invora:profile';

export interface BusinessProfile {
  /** Company / issuer details reused as the "From" party on new documents. */
  business: Party;
  logoDataUrl: string | null;
  /** Defaults applied to every new document. */
  defaultCurrency: Currency;
  defaultTaxRate: number;
  defaultNotes: string;
  accentColor: string;
  /** Numbering prefixes for invoices and quotes. */
  invoicePrefix: string;
  quotePrefix: string;
}

function emptyProfile(): BusinessProfile {
  return {
    business: { name: '', taxId: '', address: '', email: '', phone: '' },
    logoDataUrl: null,
    defaultCurrency: 'EUR',
    defaultTaxRate: 21,
    defaultNotes: '',
    accentColor: '#6366f1',
    invoicePrefix: 'INV',
    quotePrefix: 'PRE',
  };
}

function load(): BusinessProfile {
  try {
    const raw = localStorage.getItem(STORAGE);
    if (raw)
      return { ...emptyProfile(), ...JSON.parse(raw) } as BusinessProfile;
  } catch {
    /* ignore */
  }
  return emptyProfile();
}

/**
 * Persistent business profile so a PYME sets its data once and every new
 * invoice/quote is pre-filled with the company, logo, currency and tax rate.
 */
export const useProfileStore = defineStore('profile', () => {
  const profile = ref<BusinessProfile>(load());

  watch(
    profile,
    () => localStorage.setItem(STORAGE, JSON.stringify(profile.value)),
    { deep: true },
  );

  /** True once the user has entered at least their company name. */
  function isConfigured() {
    return profile.value.business.name.trim().length > 0;
  }

  function reset() {
    profile.value = emptyProfile();
  }

  return { profile, isConfigured, reset };
});
