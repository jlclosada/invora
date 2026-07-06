/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_LS_STORE?: string;
  readonly VITE_LS_VARIANT_ID?: string;
  readonly VITE_LS_CHECKOUT_URL?: string;
  readonly VITE_PRO_PRICE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

declare module 'html2pdf.js' {
  const html2pdf: any;
  export default html2pdf;
}
