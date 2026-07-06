import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

const STORAGE = 'invora:license';

/** Free plan limits — tuned to be useful but nudge toward Pro. */
export const FREE_LIMITS = {
  maxDocuments: 3,
  watermark: true,
  premiumTemplates: false,
};

export type LicenseStatus = 'free' | 'active' | 'invalid' | 'expired';

interface PersistedLicense {
  key: string;
  /** Instance id returned by LemonSqueezy on activation (needed to validate/deactivate). */
  instanceId: string;
  status: LicenseStatus;
  customerEmail: string;
  productName: string;
  activatedAt: number | null;
}

const LS_API = 'https://api.lemonsqueezy.com/v1/licenses';

function load(): PersistedLicense {
  try {
    const raw = localStorage.getItem(STORAGE);
    if (raw) return JSON.parse(raw) as PersistedLicense;
  } catch {
    /* ignore */
  }
  return {
    key: '',
    instanceId: '',
    status: 'free',
    customerEmail: '',
    productName: '',
    activatedAt: null,
  };
}

/**
 * Client-side license gate powered by the public LemonSqueezy License API.
 *
 * The whole payment flow is backend-free:
 *  1. The user buys on LemonSqueezy's hosted checkout.
 *  2. LemonSqueezy emails them a license key.
 *  3. They paste it here; we call `activate` (returns an instance id).
 *  4. On every app load we `validate` to keep the Pro status honest.
 *
 * Identity = the license key + instance stored in this browser. There are no
 * accounts: the key IS the credential. Activation limits (how many devices a
 * key works on) are configured in the LemonSqueezy product.
 *
 * https://docs.lemonsqueezy.com/help/licensing/license-api
 */
export const useLicenseStore = defineStore('license', () => {
  const data = ref<PersistedLicense>(load());
  const loading = ref(false);
  const error = ref<string | null>(null);

  const key = computed(() => data.value.key);
  const status = computed(() => data.value.status);
  const customerEmail = computed(() => data.value.customerEmail);
  const productName = computed(() => data.value.productName);
  const isPro = computed(() => data.value.status === 'active');

  function persist() {
    localStorage.setItem(STORAGE, JSON.stringify(data.value));
  }

  function reset() {
    data.value = {
      key: '',
      instanceId: '',
      status: 'free',
      customerEmail: '',
      productName: '',
      activatedAt: null,
    };
    persist();
  }

  async function post(path: string, body: Record<string, string>) {
    const res = await fetch(`${LS_API}/${path}`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    return res.json();
  }

  /** Activate a freshly purchased license key on this browser. */
  async function activate(licenseKey: string): Promise<boolean> {
    const clean = licenseKey.trim();
    if (!clean) return false;
    error.value = null;
    loading.value = true;
    try {
      const json = await post('activate', {
        license_key: clean,
        instance_name: `invora-${crypto.randomUUID().slice(0, 8)}`,
      });

      if (json?.activated) {
        data.value = {
          key: clean,
          instanceId: json.instance?.id ?? '',
          status: 'active',
          customerEmail: json.meta?.customer_email ?? '',
          productName: json.meta?.product_name ?? 'Invora Pro',
          activatedAt: Date.now(),
        };
        persist();
        return true;
      }

      // Common failure: activation limit reached, or invalid/disabled key.
      const licenseStatus = json?.license_key?.status;
      data.value.status = licenseStatus === 'expired' ? 'expired' : 'invalid';
      error.value =
        json?.error ??
        (licenseStatus === 'expired'
          ? 'Tu licencia ha expirado.'
          : 'La licencia no es válida o alcanzó su límite de activaciones.');
      persist();
      return false;
    } catch {
      error.value = 'No se pudo verificar la licencia. Revisa tu conexión.';
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Re-check the stored license against LemonSqueezy.
   * Runs silently on app load; downgrades to free if revoked/refunded.
   */
  async function validate(): Promise<void> {
    if (!data.value.key) return;
    try {
      const json = await post('validate', {
        license_key: data.value.key,
        instance_id: data.value.instanceId,
      });
      if (json?.valid) {
        data.value.status = 'active';
        if (json.meta?.customer_email)
          data.value.customerEmail = json.meta.customer_email;
        if (json.meta?.product_name)
          data.value.productName = json.meta.product_name;
      } else {
        const s = json?.license_key?.status;
        data.value.status = s === 'expired' ? 'expired' : 'invalid';
      }
      persist();
    } catch {
      // Offline: keep the last known status so Pro users aren't locked out.
    }
  }

  /** Release this device's activation so the key can be used elsewhere. */
  async function deactivate(): Promise<void> {
    error.value = null;
    loading.value = true;
    try {
      if (data.value.key && data.value.instanceId) {
        await post('deactivate', {
          license_key: data.value.key,
          instance_id: data.value.instanceId,
        });
      }
    } catch {
      /* best-effort */
    } finally {
      reset();
      loading.value = false;
    }
  }

  return {
    key,
    status,
    customerEmail,
    productName,
    loading,
    error,
    isPro,
    activate,
    validate,
    deactivate,
  };
});
