// Календарь месяца станции: дни с воспоминаниями, открытые отмечены сердцем.
import { h, pixelButton, spriteSvg, toast } from '../ui.js';
import { SPRITES, PALETTES } from '../pixel/sprites.js';
import { SEASON } from '../pixel/scenes.js';
import { monthGrid, formatDateRu } from '../dates.js';
import { stationCounts, mapStates } from '../progress.js';

const DOW = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];

export function chain(story, progress, here) {
  const states = mapStates(progress, story);
  return h('div', { class: 'chain', 'aria-hidden': 'true' },
    ...story.stations.map((s, k) => h('span', { class: `pf ${states[k]}${k === here ? ' here' : ''}` }, s.name.slice(0, 3))));
}

export function render(el, params, ctx) {
  const { story, progress: p } = ctx;
  const n = story.stations.length;
  const i = Math.max(0, Math.min(n - 1, Number(params.i) || 0));
  const s = story.stations[i];
  const c = stationCounts(p, s);
  ctx.backdrop('calendar', { season: SEASON[s.scene] || 'autumn' });

  const byDate = new Map(s.days.map((d, k) => [d.date, k]));
  const grid = h('div', { class: 'grid' }, ...DOW.map(d => h('div', { class: 'dow' }, d)));
  for (const row of monthGrid(s.month)) {
    for (const day of row) {
      if (!day) {
        grid.append(h('div', { class: 'day e' }));
        continue;
      }
      const iso = `${s.month}-${String(day).padStart(2, '0')}`;
      const k = byDate.get(iso);
      if (k == null) {
        grid.append(h('div', { class: 'day' }, day));
        continue;
      }
      const open = p.opened.includes(iso);
      const b = h('button', { type: 'button', class: 'day has' + (open ? ' open' : ''), 'aria-label': formatDateRu(iso) + (open ? ', уже открыто' : '') },
        String(day), open ? spriteSvg(SPRITES.HEART, PALETTES.HEART_W, 2) : h('i'));
      b.addEventListener('click', () => ctx.router.go('memory', { i, d: k }));
      grid.append(b);
    }
  }

  const next = pixelButton('ДАЛЬШЕ', {
    iconAfter: spriteSvg(SPRITES.ARROW, PALETTES.ARROW, 3),
    onClick: () => {
      if (c.opened === 0) {
        toast(el, 'открой хотя бы один день');
        return;
      }
      if (i < n - 1) ctx.router.go('chapter', { i: i + 1 });
      else ctx.router.go('finale');
    },
  });
  if (c.opened === 0) next.setAttribute('aria-disabled', 'true');

  el.append(
    chain(story, p, i),
    h('div', { class: 'cal card notch' }, h('div', { class: 'in notch' },
      h('div', { class: 'cal-h' }, h('div', { class: 'pf m' }, s.name), h('div', { class: 'y' }, `станция ${i + 1} · ${s.month.slice(0, 4)}`)),
      h('div', { class: 'hand cal-sub' }, s.subtitle),
      grid,
      h('div', { class: 'cal-foot' },
        h('span', null, `открыто ${c.opened} из ${c.total}`),
        h('div', { class: 'prog' }, ...s.days.map(d => h('b', { class: p.opened.includes(d.date) ? 'on' : null })))))),
    h('div', { class: 'bottom two' },
      pixelButton('КАРТА', { variant: 'dim', cls: 'small', onClick: () => ctx.router.go('map') }),
      next),
  );
}
