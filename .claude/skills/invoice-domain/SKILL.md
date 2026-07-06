---
name: invoice-domain
description: Reglas de dominio para facturas y presupuestos en Invora — impuestos, descuentos, redondeo, numeración y moneda. Consultar al implementar o revisar cálculos monetarios.
---

# Dominio: facturación en Invora

## Representación del dinero

- **Todos los importes se guardan en céntimos** (enteros) en el campo `*Cents`.
- Formatear solo en presentación con `formatMoney(cents, currency)` (`utils/currency.ts`).
- Parsear entrada libre del usuario con `parseAmountToCents` (acepta `1.234,56` y `1234.56`).

## Cálculo de una línea (`utils/totals.ts`)

1. Bruto = `quantity * unitPriceCents`.
2. Neto de línea = bruto − (bruto × `discountRate` / 100), redondeado.
3. IVA de línea = neto × `taxRate` / 100, redondeado.

## Totales del documento

1. Subtotal = suma de netos de línea.
2. Descuento global = subtotal × `globalDiscountRate` / 100.
3. Neto tras descuento global = subtotal − descuento global.
4. El IVA se recalcula proporcionalmente al descuento global (factor
   `netoTrasGlobal / subtotal`) para que los números cuadren.
5. Total = neto tras descuento global + IVA.

## Reglas

- Redondear **en cada paso** con `Math.round` para evitar arrastre de decimales.
- Nunca sumar porcentajes; aplícalos siempre sobre bases en céntimos.
- El IVA por defecto es 21 % (España). Es editable por línea.

## Numeración

- Formato `PREFIJO-AÑO-####` (`INV-2026-0007` facturas, `PRE-2026-0007` presupuestos).
- El contador secuencial (`seq`) vive en `stores/documents.ts` y persiste en `localStorage`.

## Monedas soportadas

`EUR, USD, GBP, MXN, COP, ARS` — cada una con su locale en `utils/currency.ts`.
Añadir una moneda = añadir su entrada de locale ahí.
