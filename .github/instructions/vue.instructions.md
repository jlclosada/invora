---
description: Convenciones para componentes y stores de Vue 3 en Invora.
applyTo: 'src/**/*.{vue,ts}'
---

# Vue 3 + TypeScript — Invora

## Componentes

- Siempre `<script setup lang="ts">`.
- `v-model` mediante `defineModel<T>()`; props con `defineProps<{...}>()`; eventos con
  `defineEmits<{ evento: [payload] }>()`.
- No calcular totales ni parsear dinero en el componente: importar de `@/utils`.
- Usar `computed` para valores derivados; nada de mutar props directamente.
- Estilos con utilidades Tailwind y las clases compartidas (`.btn`, `.input`, `.card`,
  `.label`). CSS `scoped` solo para variaciones de plantilla del PDF.

## Stores (Pinia)

- Definición con `defineStore('nombre', () => { ... })` (setup stores).
- Persistir en `localStorage` con un `watch` profundo, como en `documents.ts`.
- Exponer acciones con nombres verbales (`createNew`, `addItem`, `remove`).

## Dinero

- Guardar en céntimos (`Cents` en el nombre). Formatear con `formatMoney(cents, currency)`.
- Parsear entrada de usuario con `parseAmountToCents`.

## Monetización

- Toda feature premium comprueba `useLicenseStore().isPro`.
- Si es Free, abre `UpgradeModal` con un `reason` claro en español.
