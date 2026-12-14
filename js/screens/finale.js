// Конечная: сцена с табличкой, итог поездки и конверт с письмом.
import { h, pixelButton, spriteSvg } from '../ui.js';
import { SPRITES, PALETTES } from '../pixel/sprites.js';
import { paintScene, sceneAmbient } from '../pixel/scenes.js';

export function render(el, params, ctx) {
  const f = ctx.story.finale;
  const date = f.chip.includes('·') ? f.chip.split('·').pop().trim() : '';
  const sign = h('div', { class: 'sign pf', 'aria-hidden': 'true' }, date);
  el.append(
    h('div', { class: 'fin center' },
      h('span', { class: 'chip pf' }, f.chip),
      h('div', { class: 'pf big' }, f.big),
      h('div', { class: 'hand sub' }, f.sub),
      f.stats?.length ? h('div', { class: 'stats' }, ...f.stats.map(s => h('div', null, `${s.label} — `, h('b', null, s.value)))) : null),
    sign,
    h('div', { class: 'bottom' },
      pixelButton('ПИСЬМО ДЛЯ ТЕБЯ', { icon: spriteSvg(SPRITES.ENV, PALETTES.ENV, 2), onClick: () => ctx.router.go('letter') })),
  );
  // Табличка нарисована на сцене (логические 11…45 × 151…163), надпись ставится поверх неё.
  const place = st => {
    const a = st.css(11, 151 + st.b);
    Object.assign(sign.style, { left: a.left + 'px', top: a.top + 'px', width: 34 * st.k + 'px', height: 12 * st.k + 'px', lineHeight: 12 * st.k + 'px' });
  };
  ctx.stage.show((g, st) => paintScene('final', g, st, { looks: ctx.story.looks }), sceneAmbient('final'), place);
  if (!params.quiet) ctx.sound?.whistle();
}
