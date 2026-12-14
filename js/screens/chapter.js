// Глава станции: сцена месяца, номер станции, название и подзаголовок.
import { h, pixelButton, spriteSvg } from '../ui.js';
import { SPRITES, PALETTES } from '../pixel/sprites.js';

export function render(el, params, ctx) {
  const n = ctx.story.stations.length;
  const i = Math.max(0, Math.min(n - 1, Number(params.i) || 0));
  const s = ctx.story.stations[i];
  ctx.backdrop(s.scene);
  el.append(
    h('div', { class: 'grow' }),
    h('div', { class: 'chap center' },
      h('span', { class: 'chip pf' }, `СТАНЦИЯ ${i + 1}`),
      h('div', { class: 'pf chap-title' }, s.name),
      h('div', { class: 'hand chap-sub' }, s.subtitle)),
    h('div', { class: 'bottom two' },
      pixelButton('КАРТА', { variant: 'dim', cls: 'small', onClick: () => ctx.router.go('map') }),
      pixelButton('КАЛЕНДАРЬ', {
        variant: 'gold', icon: spriteSvg(SPRITES.ARROW_D, PALETTES.ARROW_D, 3), onClick: () => ctx.router.go('calendar', { i }),
      })),
  );
}
