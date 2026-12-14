// Заставка: два имени, сердце и «ПОЕХАЛИ».
import { h, pixelButton, spriteSvg } from '../ui.js';
import { SPRITES, PALETTES } from '../pixel/sprites.js';

export const scene = 'title';

export function render(el, params, ctx) {
  const t = ctx.story.title;
  el.append(
    h('div', { class: 'ti center' },
      h('div', { class: 'pf name' }, t.names[0]),
      h('div', { class: 'ti-heart' }, spriteSvg(SPRITES.HEART, PALETTES.HEART, 5)),
      h('div', { class: 'pf name' }, t.names[1]),
      h('div', { class: 'hand ti-sub' }, t.subtitle),
      t.meta ? h('div', { class: 'ti-meta' }, t.meta) : null),
    h('div', { class: 'bottom' },
      pixelButton('ПОЕХАЛИ', { icon: spriteSvg(SPRITES.ARROW, PALETTES.ARROW, 3), onClick: () => ctx.router.go('map') })),
  );
}
