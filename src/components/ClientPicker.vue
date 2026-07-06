<script setup lang="ts">
import { useClientsStore } from '@/stores/clients';
import type { Party } from '@/types';
import { ChevronDown, UserPlus, Users, X } from 'lucide-vue-next';
import { ref } from 'vue';
import { toast } from 'vue-sonner';

const store = useClientsStore();
const model = defineModel<Party>({ required: true });
const open = ref(false);

function pick(id: string) {
  const client = store.clients.find((c) => c.id === id);
  if (client) model.value = store.toParty(client);
  open.value = false;
}

function saveCurrent() {
  const saved = store.saveFromParty(model.value);
  if (saved) toast.success(`Cliente "${saved.name}" guardado`);
  else toast.error('Escribe al menos el nombre del cliente');
}

function removeClient(id: string, e: Event) {
  e.stopPropagation();
  store.remove(id);
}
</script>

<template>
  <div class="flex items-center gap-2">
    <div class="relative">
      <button
        type="button"
        class="btn-outline !py-1.5 text-xs"
        @click="open = !open"
      >
        <Users :size="14" /> Clientes
        <ChevronDown
          :size="13"
          :class="open ? 'rotate-180' : ''"
          class="transition"
        />
      </button>

      <Transition name="pop">
        <div
          v-if="open"
          class="absolute left-0 top-full z-20 mt-2 w-64 rounded-2xl border border-ink-100 bg-white p-2 shadow-float"
        >
          <p
            v-if="store.sorted.length === 0"
            class="px-2 py-3 text-center text-xs text-ink-400"
          >
            Aún no has guardado clientes.
          </p>
          <ul v-else class="max-h-56 space-y-0.5 overflow-y-auto">
            <li v-for="c in store.sorted" :key="c.id">
              <button
                type="button"
                class="group flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition hover:bg-ink-50"
                @click="pick(c.id)"
              >
                <span class="min-w-0">
                  <span class="block truncate font-medium text-ink-800">{{
                    c.name
                  }}</span>
                  <span
                    v-if="c.taxId"
                    class="block truncate text-xs text-ink-400"
                    >{{ c.taxId }}</span
                  >
                </span>
                <span
                  class="ml-2 hidden rounded-md p-1 text-ink-300 hover:bg-rose-50 hover:text-rose-500 group-hover:block"
                  @click="removeClient(c.id, $event)"
                >
                  <X :size="14" />
                </span>
              </button>
            </li>
          </ul>
        </div>
      </Transition>
    </div>

    <button
      type="button"
      class="btn-ghost !py-1.5 text-xs text-brand-600"
      @click="saveCurrent"
    >
      <UserPlus :size="14" /> Guardar
    </button>
  </div>
</template>

<style scoped>
.pop-enter-active,
.pop-leave-active {
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.98);
}
</style>
