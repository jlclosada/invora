import type { Client, Party } from '@/types';
import { uid } from '@/utils/factory';
import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';

const STORAGE = 'invora:clients';

function load(): Client[] {
  try {
    const raw = localStorage.getItem(STORAGE);
    if (raw) return JSON.parse(raw) as Client[];
  } catch {
    /* ignore */
  }
  return [];
}

/**
 * Lightweight CRM. Saving a client once lets a PYME fill the "Bill to" section
 * of any future document with a single click.
 */
export const useClientsStore = defineStore('clients', () => {
  const clients = ref<Client[]>(load());

  watch(
    clients,
    () => localStorage.setItem(STORAGE, JSON.stringify(clients.value)),
    { deep: true },
  );

  const sorted = computed(() =>
    [...clients.value].sort((a, b) => a.name.localeCompare(b.name)),
  );

  /** Upsert a client from a party. Matches by (case-insensitive) name + taxId. */
  function saveFromParty(party: Party): Client | null {
    if (!party.name.trim()) return null;
    const match = clients.value.find(
      (c) =>
        c.name.trim().toLowerCase() === party.name.trim().toLowerCase() &&
        c.taxId.trim() === party.taxId.trim(),
    );
    if (match) {
      Object.assign(match, party);
      return match;
    }
    const client: Client = { ...party, id: uid(), createdAt: Date.now() };
    clients.value.unshift(client);
    return client;
  }

  function remove(id: string) {
    const idx = clients.value.findIndex((c) => c.id === id);
    if (idx !== -1) clients.value.splice(idx, 1);
  }

  function toParty(client: Client): Party {
    return {
      name: client.name,
      taxId: client.taxId,
      address: client.address,
      email: client.email,
      phone: client.phone,
    };
  }

  return { clients, sorted, saveFromParty, remove, toParty };
});
