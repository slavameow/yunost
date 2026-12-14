// Карта маршрута: пять станций, поезд стоит на текущей. Закрытые станции только вздрагивают.
import { h, pixelButton, spriteSvg, shake } from '../ui.js';
import { SPRITES, PALETTES } from '../pixel/sprites.js';
import { paintMap, mapAnimator, mapGeometry, trainBox } from '../pixel/scenes.js';
import { placeLabels } from '../maplabels.js';
import { mapStates, stationCounts, currentStation, finaleUnlocked } from '../progress.js';

export function render(el, params, ctx) {
  const { story, progress: p } = ctx;
  const n = story.stations.length;
  const states = mapStates(p, story);
  const visited = story.stations.filter(s => stationCounts(p, s).opened > 0).length;
  const cur = currentStation(p, story);

  const labs = story.stations.map((s, i) => {
    const state = states[i];
    const c = stationCounts(p, s);
    const lab = h('button', {
      type: 'button', class: `lab notch ${state}`, 'data-i': i,
      'aria-label': `${s.name}, ${s.label}${state === 'locked' ? ', пока закрыто' : ''}`,
      'aria-disabled': state === 'locked' ? 'true' : null,
    }, h('div', { class: 'notch' },
      h('div', { class: 'pf m' }, state === 'locked' ? spriteSvg(SPRITES.LOCK, PALETTES.LOCK, 2) : null, s.name),
      h('div', { class: 'd' }, s.label),
      c.opened > 0 ? h('div', { class: 'c' }, `открыто ${c.opened} из ${c.total}`) : null));
    lab.addEventListener('click', () => {
      if (state === 'locked') {
        shake(lab);
        ctx.sound?.blip();
        return;
      }
      ctx.router.go('chapter', { i });
    });
    return lab;
  });

  const btn = finaleUnlocked(p, story)
    ? pixelButton('КОНЕЧНАЯ', { variant: 'gold', icon: spriteSvg(SPRITES.HEART, PALETTES.HEART, 3), onClick: () => ctx.router.go('finale') })
    : pixelButton(`СТАНЦИЯ «${story.stations[cur].name}»`, {
      icon: spriteSvg(SPRITES.ARROW, PALETTES.ARROW, 3), onClick: () => ctx.router.go('chapter', { i: cur }),
    });

  el.append(
    h('div', { class: 'mhead' },
      h('div', { class: 'pf t' }, 'МАРШРУТ «ЮНОСТЬ»'),
      h('div', { class: 's' }, `едем по станциям · ${visited} из ${n}`)),
    ...labs,
    h('div', { class: 'bottom' }, btn),
  );

  // Подписи раскладываются после отрисовки карты и при каждом изменении размера.
  function layout(st) {
    if (!el.isConnected) return;
    const box = el.getBoundingClientRect();
    const top = el.querySelector('.mhead').getBoundingClientRect().bottom - box.top + 6;
    const bottom = el.querySelector('.bottom').getBoundingClientRect().top - box.top - 8;
    const bounds = { x: 8, y: top, w: box.width - 16, h: bottom - top };
    const m = 4 * st.k;
    const pts = mapGeometry(st.H).stations.map(([x, y]) => {
      const c = st.css(x, y);
      return { cx: c.left, cy: c.top };
    });
    const obstacles = pts.map(q => ({ x: q.cx - m, y: q.cy - m, w: 2 * m, h: 2 * m }));
    const tb = trainBox(st.H, states);
    if (tb) {
      const c = st.css(tb.x, tb.y);
      obstacles.push({ x: c.left, y: c.top, w: tb.w * st.k, h: tb.h * st.k });
    }
    const items = labs.map((lab, i) => ({ ...pts[i], w: lab.offsetWidth, h: lab.offsetHeight }));
    placeLabels(items, bounds, obstacles, m).forEach((r, i) => {
      labs[i].style.left = Math.round(r.x) + 'px';
      labs[i].style.top = Math.round(r.y) + 'px';
      labs[i].classList.add('placed');
    });
  }

  ctx.stage.show((g, st) => paintMap(g, st, states), mapAnimator(states), layout);
  document.fonts?.ready.then(() => layout(ctx.stage));
}
