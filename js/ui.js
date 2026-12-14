// DOM-помощники. Текст из истории вставляется только как текст, без innerHTML.
const SVG_NS = 'http://www.w3.org/2000/svg';

export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else el.setAttribute(k, v === true ? '' : String(v));
    }
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

// Пиксельный спрайт как SVG: rows — строки символов, pal — цвет на символ.
export function spriteSvg(rows, pal, scale = 3, flip = false) {
  const w = rows[0].length;
  const hgt = rows.length;
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', String(w * scale));
  svg.setAttribute('height', String(hgt * scale));
  svg.setAttribute('viewBox', `0 0 ${w} ${hgt}`);
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('sprite');
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) {
      const col = pal[flip ? r[r.length - 1 - i] : r[i]];
      if (!col) continue;
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', String(i));
      rect.setAttribute('y', String(j));
      rect.setAttribute('width', '1.02');
      rect.setAttribute('height', '1.02');
      rect.setAttribute('fill', col);
      svg.append(rect);
    }
  });
  return svg;
}

export function pixelButton(label, { variant = 'coral', icon = null, iconAfter = null, onClick, cls = '' } = {}) {
  const btn = h('button', { type: 'button', class: `pbtn notch ${variant} ${cls}`.trim() },
    h('span', { class: 'pf notch' }, icon, h('b', null, label), iconAfter));
  btn.addEventListener('click', e => {
    if (btn.getAttribute('aria-disabled') === 'true') {
      btn.classList.remove('nope');
      void btn.offsetWidth;
      btn.classList.add('nope');
    }
    if (onClick) onClick(e);
  });
  return btn;
}

export function card(...children) {
  return h('div', { class: 'card notch' }, h('div', { class: 'in notch' }, ...children));
}

export function shake(el) {
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

export const prefersReducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

// Короткое сообщение внизу экрана; новое заменяет старое.
export function toast(root, text, ms = 2200) {
  root.querySelector('.toast')?.remove();
  const t = h('div', { class: 'toast notch', role: 'status' }, text);
  root.append(t);
  setTimeout(() => t.remove(), ms);
  return t;
}
