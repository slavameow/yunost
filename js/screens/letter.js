// Письмо: печатается по буквам, нажатие показывает всё сразу; без анимаций — сразу целиком.
import { h, pixelButton, spriteSvg, prefersReducedMotion } from '../ui.js';
import { SPRITES, PALETTES } from '../pixel/sprites.js';

export const scene = 'letter';

export function render(el, params, ctx) {
  const f = ctx.story.finale;
  const paras = f.letter.replace(/\r/g, '').trim().split(/\n\s*\n/);
  const nodes = paras.map(() => document.createTextNode(''));
  const typed = h('div', { class: 'typed hand', 'aria-hidden': 'true' }, ...nodes.map(t => h('p', null, t)));
  const full = h('div', { class: 'sr' }, ...paras.map(p => h('p', null, p)));
  const sheet = h('div', { class: 'sheet notch', role: 'document', 'aria-label': 'Письмо' }, typed, full);

  let pi = 0;
  let ci = 0;
  let timer = 0;
  let done = false;
  const finish = () => {
    clearTimeout(timer);
    done = true;
    nodes.forEach((t, k) => { t.data = paras[k]; });
    sheet.classList.add('done');
  };
  const step = () => {
    if (done || !el.isConnected) return;
    const p = paras[pi];
    ci++;
    nodes[pi].data = p.slice(0, ci);
    const ch = p[ci - 1];
    const stick = sheet.scrollTop + sheet.clientHeight >= sheet.scrollHeight - 40;
    if (stick) sheet.scrollTop = sheet.scrollHeight;
    if (ci >= p.length) {
      pi++;
      ci = 0;
      if (pi >= paras.length) return finish();
      timer = setTimeout(step, 420);
      return;
    }
    timer = setTimeout(step, /[.!?…]/.test(ch) ? 260 : /[,;:—]/.test(ch) ? 140 : ch === '\n' ? 200 : 34);
  };
  sheet.addEventListener('click', () => { if (!done) finish(); });

  const buttons = [pixelButton('НА КАРТУ', { variant: 'dim', cls: 'small', onClick: () => ctx.router.go('map') })];
  if (f.replyUrl) {
    const a = h('a', { class: 'pbtn gold notch', href: f.replyUrl, target: '_blank', rel: 'noopener noreferrer' },
      h('span', { class: 'pf notch' }, spriteSvg(SPRITES.HEART, PALETTES.HEART, 3), h('b', null, 'ОТВЕТИТЬ')));
    buttons.push(a);
  }
  el.append(
    h('div', { class: 'pf lt center' }, 'ПИСЬМО'),
    sheet,
    h('div', { class: 'bottom' + (buttons.length > 1 ? ' two' : '') }, ...buttons),
  );
  if (prefersReducedMotion()) finish();
  else timer = setTimeout(step, 500);
  return () => clearTimeout(timer);
}
