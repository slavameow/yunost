// Расшифровка в браузере (WebCrypto). Работает и в Node 24 для тестов.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const LOOKUP = new Map([...ALPHABET].map((c, i) => [c, i]));

export function base64urlDecode(s) {
  const out = [];
  let buf = 0;
  let bits = 0;
  for (const ch of s) {
    const v = LOOKUP.get(ch);
    if (v === undefined) return null;
    buf = ((buf << 6) | v) & 0xffffff;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out.push((buf >> bits) & 255);
    }
  }
  return new Uint8Array(out);
}

// Ключ лежит в хвосте ссылки: #k=<43 символа base64url>.
export function parseKeyFromHash(hash) {
  if (typeof hash !== 'string') return null;
  for (const part of hash.replace(/^#/, '').split('&')) {
    if (!part.startsWith('k=')) continue;
    const v = part.slice(2);
    if (!/^[A-Za-z0-9_-]{43}$/.test(v)) return null;
    const bytes = base64urlDecode(v);
    return bytes && bytes.length === 32 ? bytes : null;
  }
  return null;
}

export function importKey(raw) {
  return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['decrypt']);
}

export async function decryptBytes(key, payload) {
  const bytes = payload instanceof Uint8Array ? payload : new Uint8Array(payload);
  if (bytes.length < 28) throw new Error('повреждённые данные');
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.subarray(0, 12) }, key, bytes.subarray(12));
}

export async function decryptJSON(key, payload) {
  return JSON.parse(new TextDecoder().decode(await decryptBytes(key, payload)));
}

export async function siteIdFromKey(raw) {
  const prefix = new TextEncoder().encode('yunost/site/');
  const buf = new Uint8Array(prefix.length + raw.length);
  buf.set(prefix);
  buf.set(raw, prefix.length);
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
  return [...hash.subarray(0, 4)].map(b => b.toString(16).padStart(2, '0')).join('');
}
