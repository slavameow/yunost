// Загрузка зашифрованных медиа: data/m/<id>.bin → расшифровка → blob: URL.
// Таймаут считается от последнего полученного куска: медленная, но живая сеть не обрывается.
import { decryptBytes } from './crypto.js';

export function createMediaLoader(key, opts = {}) {
  const {
    fetchFn = (...a) => fetch(...a),
    urls = URL,
    base = 'data/m/',
    timeoutMs = 20000,
  } = opts;
  const cache = new Map();
  const made = new Set();

  async function download(ref, onProgress) {
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    let timer = 0;
    let fail;
    const stalled = new Promise((_, reject) => { fail = reject; });
    const kick = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        ctrl?.abort();
        fail(new Error('таймаут'));
      }, timeoutMs);
    };
    const work = (async () => {
      kick();
      const res = await fetchFn(base + ref.id + '.bin', { signal: ctrl?.signal, cache: 'force-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const reader = res.body?.getReader?.();
      if (!reader) return new Uint8Array(await res.arrayBuffer());
      const total = Number(res.headers?.get?.('content-length')) || 0;
      const chunks = [];
      let loaded = 0;
      for (;;) {
        kick();
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        loaded += value.length;
        onProgress?.(loaded, total);
      }
      const out = new Uint8Array(loaded);
      let at = 0;
      for (const c of chunks) {
        out.set(c, at);
        at += c.length;
      }
      return out;
    })();
    try {
      return await Promise.race([work, stalled]);
    } finally {
      clearTimeout(timer);
    }
  }

  async function load(ref, onProgress) {
    const bytes = await download(ref, onProgress);
    const plain = await decryptBytes(key, bytes);
    const u = urls.createObjectURL(new Blob([plain], { type: ref.mime }));
    made.add(u);
    return u;
  }

  return {
    url(ref, onProgress) {
      let p = cache.get(ref.id);
      if (!p) {
        p = load(ref, onProgress);
        cache.set(ref.id, p);
        p.catch(() => {
          if (cache.get(ref.id) === p) cache.delete(ref.id);
        });
      }
      return p;
    },
    revokeAll() {
      for (const u of made) urls.revokeObjectURL(u);
      made.clear();
      cache.clear();
    },
  };
}
