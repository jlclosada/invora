---
mode: agent
description: Añade una nueva feature a Invora respetando arquitectura y gate freemium.
---

# Nueva feature en Invora

Implementa la feature descrita por el usuario siguiendo estos pasos:

1. **Ubica la lógica.** Si toca cálculo/dinero, va en `src/utils/`. Si es estado,
   en el store correspondiente (`documents.ts` o `license.ts`). La UI en
   `src/components/` o `src/views/`.
2. **Modelo de datos.** Si añade campos al documento, actualiza `src/types/index.ts`
   y `src/utils/factory.ts` (valores por defecto y datos de ejemplo).
3. **Dinero en céntimos.** Cualquier importe nuevo se guarda como entero y se
   formatea con `formatMoney`.
4. **Gate freemium.** Si la feature es premium, comprueba `license.isPro` y muestra
   `UpgradeModal` para usuarios Free.
5. **Preview + PDF.** Si afecta al documento visible, refleja el cambio en
   `InvoicePreview.vue` para que aparezca en el PDF exportado.
6. **Verifica.** Ejecuta `npm run typecheck` y corrige errores antes de terminar.

Responde con un resumen breve de los archivos tocados.
