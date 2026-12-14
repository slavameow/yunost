// Билет: нажатие компостирует его и ведёт к вопросу.
import { h, spriteSvg, prefersReducedMotion } from '../ui.js';
import { SPRITES, PALETTES } from '../pixel/sprites.js';

export const scene = 'ticket';

const row = (label, value) => h('div', { class: 't-row' }, h('span', null, label), h('b', null, value));

export function render(el, params, ctx) {
  const t = ctx.story.ticket;
  const done = !!ctx.progress.punched;
  const tk = h('button', { type: 'button', class: 'ticket card notch' + (done ? ' punched' : ''), 'aria-label': 'Билет. Нажми, чтобы прокомпостировать' },
    h('div', { class: 'in notch' },
      h('div', { class: 'pf t-title' }, 'ПОЕЗД «ЮНОСТЬ»'),
      h('div', { class: 't-no' }, `билет № ${t.number} · в одну сторону`),
      h('div', { class: 't-rows' },
        row('пассажиры', t.passengers),
        row('отправление', t.depart),
        row('прибытие', t.arrive),
        h('div', { class: 't-two' }, row('вагон', t.car), row('места', t.seats))),
      h('div', { class: 't-stub' },
        spriteSvg(SPRITES.PUNCH, PALETTES.PUNCH, 3),
        h('div', null, 'нажми, чтобы', h('br'), 'прокомпостировать'),
        h('i', { class: 't-hole' }))));

  el.append(
    h('div', { class: 'pf t-for center' }, `ДЛЯ ${t.forWhom}`),
    h('div', { class: 'grow' }),
    tk,
    h('div', { class: 'hand t-from center' }, `от ${t.from}`),
    h('div', { class: 'grow' }),
  );

  let gone = false;
  tk.addEventListener('click', () => {
    if (gone) return;
    gone = true;
    tk.classList.add('punched');
    ctx.sound?.punch();
    ctx.setProgress({ ...ctx.progress, punched: true });
    setTimeout(() => ctx.router.go('question'), prefersReducedMotion() ? 120 : 700);
  });
}
