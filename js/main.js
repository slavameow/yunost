// Запуск: ключ из ссылки → история → экран.
import { parseKeyFromHash, importKey, decryptJSON, siteIdFromKey } from './crypto.js';
import { createRouter } from './router.js';
import { createStore } from './progress.js';
import { h, spriteSvg } from './ui.js';
import { createStage } from './pixel/stage.js';
import { paintScene, sceneAmbient } from './pixel/scenes.js';
import { SPRITES, PALETTES } from './pixel/sprites.js';
import { createSound } from './sound.js';
import * as broken from './screens/broken.js';
import * as ticket from './screens/ticket.js';
import * as question from './screens/question.js';
import * as title from './screens/title.js';
import * as map from './screens/map.js';
import * as chapter from './screens/chapter.js';
import * as calendar from './screens/calendar.js';
import * as memory from './screens/memory.js';
import * as finale from './screens/finale.js';
import * as letter from './screens/letter.js';
import { createMediaLoader } from './media.js';

const SCREENS = { broken, ticket, question, title, map, chapter, calendar, memory, finale, letter };
const NO_MUTE = new Set(['boot', 'broken', 'ticket']);
const layer = document.getElementById('layer');

// Общий контекст: до загрузки истории в нём только сцена, потом добавляется всё остальное.
const ctx = { story: null, key: null, store: null, progress: null, router: null, media: null, sound: null };
ctx.stage = createStage(document.getElementById('stage'), document.getElementById('app'));
ctx.backdrop = (name, opts = {}) => ctx.stage.show(
  (g, st) => paintScene(name, g, st, { looks: ctx.story?.looks, ...opts }),
  sceneAmbient(name, opts),
  opts.layout || null,
);

let leave = null;
function mount(name, params) {
  if (typeof leave === 'function') {
    try { leave(); } catch { /* экран уже убран */ }
  }
  leave = null;
  const screen = SCREENS[name] || { render: e => { e.append(h('div', { class: 'boot pf' }, '…')); } };
  const el = h('section', { class: `screen screen-${name}`, 'data-screen': name });
  layer.replaceChildren(el);
  layer.scrollTop = 0;
  if (screen.scene) ctx.backdrop(screen.scene);
  if (ctx.sound && !NO_MUTE.has(name)) el.append(muteButton());
  leave = screen.render(el, params || {}, ctx);
}

// Кнопка звука в углу: есть на всех экранах после билета.
function muteButton() {
  const b = h('button', { type: 'button', class: 'mute notch' });
  const paint = () => {
    const m = ctx.sound.muted;
    b.replaceChildren(spriteSvg(m ? SPRITES.MUTED : SPRITES.SPEAKER, PALETTES.ICON, 3));
    b.setAttribute('aria-label', m ? 'Включить звук' : 'Выключить звук');
    b.setAttribute('aria-pressed', String(m));
  };
  b.addEventListener('click', () => {
    ctx.sound.setMuted(!ctx.sound.muted);
    paint();
    ctx.sound.blip();
  });
  paint();
  return b;
}

async function fetchStory() {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch('data/story.bin', { signal: ctrl.signal, cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.arrayBuffer();
  } finally {
    clearTimeout(timer);
  }
}

async function boot() {
  const raw = parseKeyFromHash(location.hash);
  if (!raw) return mount('broken', {});
  let key;
  let buf;
  let story;
  try {
    key = await importKey(raw);
  } catch {
    return mount('broken', {});
  }
  try {
    buf = await fetchStory();
  } catch {
    return mount('broken', { offline: true, retry: () => { mount('boot'); boot(); } });
  }
  try {
    story = await decryptJSON(key, buf);
  } catch {
    return mount('broken', {});
  }

  let storage = null;
  try { storage = window.localStorage; } catch { /* недоступно */ }
  const store = createStore(storage, await siteIdFromKey(raw));
  Object.assign(ctx, { story, key, store, progress: store.load(), media: createMediaLoader(key) });
  ctx.setProgress = p => { ctx.progress = p; store.save(p); };
  ctx.sound = createSound({ muted: ctx.progress.muted, onMute: m => ctx.setProgress({ ...ctx.progress, muted: m }) });
  const unlock = () => ctx.sound.unlock();
  addEventListener('pointerdown', unlock, { capture: true, passive: true });
  addEventListener('keydown', unlock, { capture: true });
  ctx.router = createRouter({ render: (name, params) => mount(name, params), history: window.history });
  window.addEventListener('popstate', e => ctx.router.onPop(e.state));
  window.__yunost = ctx;

  const p = ctx.progress;
  ctx.router.start(p.answered ? 'title' : p.punched ? 'question' : 'ticket');
}

SCREENS.boot = { scene: 'ticket', render: el => { el.append(h('div', { class: 'boot pf' }, 'ПОЕЗД ПОДАЁТСЯ')); } };
ctx.backdrop('ticket');
boot();
