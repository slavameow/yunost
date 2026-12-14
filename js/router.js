// Экраны и история браузера. Хвост ссылки занят ключом, поэтому URL не меняем:
// pushState с тем же адресом, а экран хранится в state.
const GUARD_MS = 350;

export function createRouter({ render, history, now = () => Date.now(), href = () => globalThis.location?.href ?? '' }) {
  let cleanup = null;
  let last = -Infinity;
  let current = null;

  function show(name, params) {
    if (typeof cleanup === 'function') {
      try { cleanup(); } catch (e) { console.error(e); }
    }
    current = { name, params };
    cleanup = render(name, params) || null;
  }

  return {
    start(name, params = {}) {
      history.replaceState({ name, params }, '', href());
      show(name, params);
    },
    // Возвращает false, если нажатие пришло слишком быстро после прошлого перехода.
    go(name, params = {}) {
      const t = now();
      if (t - last < GUARD_MS) return false;
      last = t;
      history.pushState({ name, params }, '', href());
      show(name, params);
      return true;
    },
    onPop(state) {
      if (!state || typeof state.name !== 'string') return;
      last = now();
      show(state.name, state.params || {});
    },
    get current() {
      return current;
    },
  };
}
