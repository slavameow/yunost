// Примитивы пиксель-арта. Логическая ширина сцены — 130 пикселей; функции фона берут ширину из холста.
export const W = 130;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => BAYER[((y & 3) << 2) + (x & 3)] / 16;

export function rnd(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const RGB = new Map();
export function hexToRgb(hex) {
  let c = RGB.get(hex);
  if (!c) {
    const n = parseInt(hex.slice(1), 16);
    c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    RGB.set(hex, c);
  }
  return c;
}

export function shade(hex, f) {
  const [r, g, b] = hexToRgb(hex);
  const k = v => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0');
  return '#' + k(r) + k(g) + k(b);
}

export function rect(g, x, y, w, h, col) {
  g.fillStyle = col;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function px(g, x, y, col) {
  g.fillStyle = col;
  g.fillRect(Math.round(x), Math.round(y), 1, 1);
}

export function sprite(g, x, y, rows, pal, s = 1, flip = false) {
  for (let j = 0; j < rows.length; j++) {
    const r = rows[j];
    for (let i = 0; i < r.length; i++) {
      const col = pal[flip ? r[r.length - 1 - i] : r[i]];
      if (col) rect(g, x + i * s, y + j * s, s, s, col);
    }
  }
}

// Градиент с дизерингом Байера; через ImageData, чтобы быстро.
export function ditherGrad(g, y0, y1, cols) {
  const W = g.canvas.width;
  y0 = Math.round(y0);
  y1 = Math.round(y1);
  const a = Math.max(0, y0);
  const z = Math.min(g.canvas.height, y1);
  if (z <= a) return;
  if (cols.length === 1) return rect(g, 0, a, W, z - a, cols[0]);
  const img = g.getImageData(0, a, W, z - a);
  const d = img.data;
  const rgb = cols.map(hexToRgb);
  const n = cols.length;
  const h = Math.max(1, y1 - y0);
  for (let y = a; y < z; y++) {
    const t = ((y - y0) / h) * (n - 1);
    const i = Math.min(n - 2, Math.floor(t));
    const f = t - i;
    for (let x = 0; x < W; x++) {
      const c = f > bayer(x, y) ? rgb[i + 1] : rgb[i];
      const o = ((y - a) * W + x) * 4;
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, a);
}

// Плавный уход сцены в цвет col между y0 и y1, ниже — сплошной цвет.
export function fadeTo(g, y0, y1, col) {
  const W = g.canvas.width;
  for (let y = y0; y < y1; y++) {
    const t = (y - y0) / (y1 - y0);
    for (let x = 0; x < W; x++) if (bayer(x, y) < t) px(g, x, y, col);
  }
  rect(g, 0, y1, W, g.canvas.height - y1, col);
}

export function stars(g, seed, n, y0, y1) {
  const W = g.canvas.width;
  const r = rnd(seed);
  for (let k = 0; k < n; k++) {
    const x = Math.floor(r() * W);
    const y = Math.floor(y0 + r() * (y1 - y0));
    const v = r();
    px(g, x, y, v > 0.86 ? '#ffffff' : v > 0.5 ? '#c9d3ff' : '#6f78b9');
    if (v > 0.95) {
      px(g, x - 1, y, '#6f78b9'); px(g, x + 1, y, '#6f78b9');
      px(g, x, y - 1, '#6f78b9'); px(g, x, y + 1, '#6f78b9');
    }
  }
}

export function flakes(g, seed, n, y0, y1) {
  const W = g.canvas.width;
  const r = rnd(seed);
  for (let k = 0; k < n; k++) {
    const x = Math.floor(r() * W);
    const y = Math.floor(y0 + r() * (y1 - y0));
    px(g, x, y, r() > 0.4 ? '#ffffff' : '#cfd8ff');
    if (r() > 0.85) px(g, x + 1, y, '#ffffff');
  }
}

export const LEAF_COLORS = ['#f2a541', '#e0693f', '#c8463d', '#ffd36e'];
export function leaves(g, seed, n, y0, y1) {
  const W = g.canvas.width;
  const r = rnd(seed);
  for (let k = 0; k < n; k++) {
    const x = Math.floor(r() * W);
    const y = Math.floor(y0 + r() * (y1 - y0));
    const col = LEAF_COLORS[Math.floor(r() * LEAF_COLORS.length)];
    px(g, x, y, col);
    if (r() > 0.5) px(g, x + 1, y, col);
  }
}

export function disc(g, cx, cy, r, col) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) px(g, cx + x, cy + y, col);
}

export function glow(g, cx, cy, r, col) {
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      const d = Math.sqrt(x * x + y * y) / r;
      if (d <= 1 && bayer(cx + x, cy + y) > d * 1.05) px(g, cx + x, cy + y, col);
    }
  }
}

export function town(g, seed, yb, hmin, hmax, col, win) {
  const W = g.canvas.width;
  const r = rnd(seed);
  let x = -2;
  while (x < W) {
    const w = 5 + Math.floor(r() * 9);
    const h = hmin + Math.floor(r() * (hmax - hmin));
    rect(g, x, yb - h, w, h, col);
    for (let yy = yb - h + 3; yy < yb - 2; yy += 4) for (let xx = x + 1; xx < x + w - 1; xx += 2) if (r() > 0.6) px(g, xx, yy, win);
    x += w + 1;
  }
}

// Силуэт холмов: столбики от base-h до base.
export function hills(g, base, a0, a1, f1, a2, f2, col) {
  const W = g.canvas.width;
  for (let x = 0; x < W; x++) {
    const h = Math.round(a0 + a1 * Math.sin(x / f1) + a2 * Math.sin(x / f2));
    rect(g, x, base - h, 1, h, col);
  }
}

export function railsH(g, x0, x1, y) {
  for (let x = x0; x <= x1; x += 3) rect(g, x, y - 3, 2, 7, '#7d5c3e');
  rect(g, x0, y - 2, x1 - x0 + 1, 1, '#4b4a5e');
  rect(g, x0, y + 2, x1 - x0 + 1, 1, '#4b4a5e');
}

export function railsV(g, x, y0, y1) {
  for (let y = y0; y <= y1; y += 3) rect(g, x - 3, y, 7, 2, '#7d5c3e');
  rect(g, x - 2, y0, 1, y1 - y0 + 1, '#4b4a5e');
  rect(g, x + 2, y0, 1, y1 - y0 + 1, '#4b4a5e');
}
