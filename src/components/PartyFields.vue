<script setup lang="ts">
import type { Party } from '@/types';

defineProps<{ title: string }>();
const model = defineModel<Party>({ required: true });
</script>

<template>
  <div class="card p-4">
    <h3 class="mb-3 text-sm font-bold text-slate-700">{{ title }}</h3>
    <div class="space-y-3">
      <div>
        <label class="label">Nombre / Empresa</label>
        <input v-model="model.name" class="input" placeholder="Nombre" />
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="label">NIF / Tax ID</label>
          <input v-model="model.taxId" class="input" placeholder="B-12345678" />
        </div>
        <div>
          <label class="label">Teléfono</label>
          <input
            v-model="model.phone"
            class="input"
            placeholder="+34 600 000 000"
          />
        </div>
      </div>
      <div>
        <label class="label">Dirección</label>
        <textarea
          v-model="model.address"
          class="input"
          rows="2"
          placeholder="Calle, ciudad, país"
        />
      </div>
      <div>
        <label class="label">Email</label>
        <input
          v-model="model.email"
          type="email"
          class="input"
          placeholder="correo@empresa.com"
        />
      </div>
    </div>
  </div>
</template>
