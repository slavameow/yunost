// «Ссылка неполная» (нет ключа или он не подходит) и «Нет связи».
import { h, card, pixelButton } from '../ui.js';

export const scene = 'broken';

export function render(el, params) {
  const offline = !!params.offline;
  el.append(
    h('div', { class: 'grow' }),
    card(
      h('div', { class: 'pf broken-t' }, offline ? 'НЕТ СВЯЗИ' : 'ССЫЛКА НЕПОЛНАЯ'),
      h('p', { class: 'broken-p' }, offline
        ? 'Поезд не смог загрузиться. Проверь интернет и попробуй ещё раз.'
        : 'Открой ссылку из сообщения целиком, вместе со всем, что идёт после знака #.'),
    ),
    h('div', { class: 'grow' }),
  );
  if (offline && typeof params.retry === 'function') {
    el.append(h('div', { class: 'bottom' }, pixelButton('ЕЩЁ РАЗ', { onClick: () => params.retry() })));
  }
}
