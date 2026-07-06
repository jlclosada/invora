import type { InvoiceDocument } from '@/types';

/**
 * Share links are fully client-side: the whole invoice is compressed into a
 * URL-safe base64 string in the hash. No backend or database required — anyone
 * with the link can view (but not edit) the document.
 *
 * Note: the logo (a data URL) is stripped from the share payload to keep links
 * short enough to be usable.
 */

function toBase64Url(str: string): string {
  // Handle Unicode safely before base64 encoding.
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** Encode a document into a shareable token. */
export function encodeDocument(doc: InvoiceDocument): string {
  const slim = { ...doc, logoDataUrl: null };
  return toBase64Url(JSON.stringify(slim));
}

/** Decode a share token back into a document, or null if invalid. */
export function decodeDocument(token: string): InvoiceDocument | null {
  try {
    const parsed = JSON.parse(fromBase64Url(token)) as InvoiceDocument;
    if (!parsed || !Array.isArray(parsed.items)) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** Build the absolute public URL for a document. */
export function buildShareUrl(doc: InvoiceDocument): string {
  const token = encodeDocument(doc);
  return `${location.origin}${location.pathname}#/i/${token}`;
}
