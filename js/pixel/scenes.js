// Сцены. Координаты — как в набросках (130×282); всё, что стоит на земле,
// привязано к низу экрана: y + b, где b = H − 282. Небо растягивается.
import { W, rnd, bayer, rect, px, sprite, ditherGrad, fadeTo, stars, flakes, leaves, disc, glow, town, hills, railsH, railsV, LEAF_COLORS } from './draw.js';
import { SPRITES as SP, PALETTES as PAL, characters } from './sprites.js';

export const BASE_H = 282;
export const SEASON = { aug: 'summer', sep: 'autumn', oct: 'autumn', nov: 'winter', dec: 'winter' };
const NIGHT = '#141633';

// Небесные объекты сдвигаются вверх вместе со сценой, но не выше доли исходной высоты.
const skyY = (y, b, keep = 0.45) => Math.max(Math.round(y * keep), y + b);

function couple(g, x, y, season, looks, gap = 20, heartY = y - 10) {
  const c = characters(season, looks);
  sprite(g, x, y, c.him, c.himPal, 2);
  sprite(g, x + gap, y, c.her, c.herPal, 2, true);
  if (heartY != null) sprite(g, x + gap - 4, heartY, SP.HEART, PAL.HEART, 1);
}

function path(g, H, b, c1, c2) {
  for (let y = 150 + b; y < H; y++) {
    const w = 8 + Math.floor((y - 150 - b) * 0.35);
    rect(g, 65 - w / 2, y, w, 1, y & 1 ? c1 : c2);
  }
}

function eclipse(g, cx, cy, r) {
  for (let y = -r - 9; y <= r + 9; y++) {
    for (let x = -r - 9; x <= r + 9; x++) {
      const d = Math.sqrt(x * x + y * y);
      let col = null;
      if (d <= r - 0.5) col = '#08080f';
      else if (d <= r + 1.3) col = '#fff6d8';
      else if (d <= r + 3.4) col = bayer(cx + x, cy + y) < 0.62 ? '#ffd36e' : null;
      else if (d <= r + 9) {
        const a = Math.atan2(y, x);
        if (Math.abs(Math.sin(a * 6)) > 0.93 && d <= r + 8) col = '#ffd36e';
        else if (bayer(cx + x, cy + y) < 0.13 && d < r + 6) col = '#c99b3c';
      }
      if (col) px(g, cx + x, cy + y, col);
    }
  }
}

function ticket(g, H, b) {
  ditherGrad(g, 0, H, ['#0d0f2b', '#161946', '#221e5a', '#30276a']);
  stars(g, 3, 120 + Math.max(0, b), 0, 250 + b);
  hills(g, H, 14, 5, 11, 3, 4.7, '#0b0a22');
  town(g, 7, H - 9, 4, 12, '#0b0a22', '#ffd36e');
}

function question(g, H, b) {
  ditherGrad(g, 0, H, ['#0d0f2b', '#1a1c4d', '#2b2462', '#3b2b6c']);
  stars(g, 8, 130, 0, 150 + b);
  eclipse(g, 65, 74 + Math.round(Math.min(0, b) * 0.4), 16);
  hills(g, H, 16, 5, 13, 3, 5, '#0b0a22');
}

function title(g, H, b, o) {
  ditherGrad(g, 0, 182 + b, ['#0d0f2b', '#1d1d52', '#352a68', '#573773']);
  stars(g, 21, 80, 0, 118 + b);
  town(g, 9, 182 + b, 8, 30, '#1a1838', '#ffd36e');
  ditherGrad(g, 180 + b, H, ['#b6c3e8', '#dce4f6', '#f3f6ff']);
  sprite(g, 92, 160 + b, SP.SNOWHOUSE, PAL.HOUSE, 2);
  railsH(g, 0, W - 1, 192 + b);
  sprite(g, -6, 176 + b, SP.TRAIN, PAL.TRAIN, 3);
  glow(g, 13, 209 + b, 9, '#fff0b0');
  sprite(g, 8, 206 + b, SP.LAMP, PAL.LAMP, 2);
  glow(g, 117, 209 + b, 9, '#fff0b0');
  sprite(g, 112, 206 + b, SP.LAMP, PAL.LAMP, 2);
  for (let k = 0; k < 9; k++) px(g, 24 + k * 3, 236 + b + (k & 1), '#aeb9db');
  couple(g, 48, 210 + b, 'winter', o.looks, 18, 201 + b);
  flakes(g, 5, 90, 0, 246 + b);
}

// --- главы станций ---

function aug(g, H, b, o) {
  ditherGrad(g, 0, 150 + b, ['#2d2f6e', '#57468c', '#a85f8c', '#e8876c', '#f8c07c']);
  stars(g, 52, 16, 0, skyY(56, b));
  const cy = skyY(30, b);
  sprite(g, 4, cy, SP.CLOUD, PAL.CLOUD, 2);
  sprite(g, 34, cy + 9, SP.CLOUD, PAL.CLOUD, 1);
  const r = rnd(9);
  for (let k = 0; k < 26; k++) {
    const x = 6 + Math.floor(r() * 28);
    const y = cy + 11 + Math.floor(r() * 24);
    px(g, x, y, '#8fa0d8');
    px(g, x - 1, y + 1, '#6f7fb8');
  }
  glow(g, 96, 140 + b, 22, '#ffd29a');
  disc(g, 96, 140 + b, 10, '#ffe7a8');
  hills(g, 150 + b, 9, 4, 10, 2, 4.1, '#4d3a6e');
  ditherGrad(g, 150 + b, H, ['#5e8f4a', '#4a7a3e', '#3a6232']);
  const r2 = rnd(23);
  for (let x = -6; x < W; x += 15) sprite(g, x + Math.floor(r2() * 4), 128 + b + Math.floor(r2() * 5), SP.TREE, PAL.SUMMER, 2);
  path(g, H, b, '#d8b47c', '#c9a26b');
  const r3 = rnd(31);
  for (let k = 0; k < 70; k++) {
    const y = 152 + b + Math.floor(r3() * 34);
    const x = Math.floor(r3() * W);
    if (Math.abs(x - 65) < 5 + (y - 150 - b) * 0.2) continue;
    px(g, x, y, ['#ff6b5a', '#ffd36e', '#ffffff', '#ff9ac0'][k % 4]);
  }
  sprite(g, -6, 150 + b, SP.TREE, PAL.SUMMER, 3);
  glow(g, 111, 151 + b, 10, '#fff0b0');
  sprite(g, 106, 148 + b, SP.LAMP, PAL.LAMP, 2);
  couple(g, 46, 150 + b, 'summer', o.looks);
  fadeTo(g, 186 + b, 196 + b, NIGHT);
}

function sep(g, H, b, o) {
  ditherGrad(g, 0, 150 + b, ['#2a2463', '#4f3a7e', '#9c557e', '#e5865f', '#f7b469']);
  glow(g, 65, 138 + b, 22, '#ffc36b');
  disc(g, 65, 138 + b, 11, '#ffd36e');
  hills(g, 150 + b, 10, 4, 9, 2, 3.7, '#6a3557');
  ditherGrad(g, 150 + b, H, ['#7a3f2a', '#8e4a2e', '#6d3826']);
  const r = rnd(77);
  for (let x = -6; x < W; x += 14) {
    const pal = r() > 0.5 ? PAL.ORANGE : PAL.RED;
    sprite(g, x + Math.floor(r() * 4), 126 + b + Math.floor(r() * 6), SP.TREE, pal, 2);
  }
  path(g, H, b, '#c98a5a', '#b97b4e');
  sprite(g, -6, 150 + b, SP.TREE, PAL.ORANGE, 3);
  sprite(g, 106, 146 + b, SP.TREE, PAL.RED, 3);
  couple(g, 46, 150 + b, 'suit', o.looks);
  leaves(g, 12, 40, 100 + b, 186 + b);
  fadeTo(g, 186 + b, 196 + b, NIGHT);
}

function oct(g, H, b, o) {
  ditherGrad(g, 0, 150 + b, ['#1b1f4a', '#30306a', '#5f4382', '#b25f7e', '#ee9a6c']);
  stars(g, 61, 26, 0, skyY(64, b));
  town(g, 31, 150 + b, 16, 54, '#2c2753', '#ffcf7a');
  town(g, 37, 150 + b, 6, 26, '#1f1a40', '#ffb86b');
  ditherGrad(g, 150 + b, H, ['#4b4060', '#3e3553', '#2f2843']);
  for (let y = 154 + b; y < 186 + b; y += 5) for (let x = (y * 3) & 7; x < W; x += 9) rect(g, x, y, 5, 1, '#564a6c');
  leaves(g, 44, 46, 152 + b, 186 + b);
  sprite(g, -8, 140 + b, SP.TREE, PAL.ORANGE, 3);
  sprite(g, 103, 138 + b, SP.TREE, PAL.RED, 3);
  glow(g, 33, 147 + b, 11, '#fff0b0');
  sprite(g, 28, 144 + b, SP.LAMP, PAL.LAMP, 2);
  glow(g, 97, 147 + b, 11, '#fff0b0');
  sprite(g, 92, 144 + b, SP.LAMP, PAL.LAMP, 2);
  couple(g, 46, 150 + b, 'autumn', o.looks, 20, null);
  sprite(g, 58, 129 + b, SP.HEART, PAL.HEART, 2);
  fadeTo(g, 186 + b, 196 + b, NIGHT);
}

function nov(g, H, b, o) {
  ditherGrad(g, 0, 150 + b, ['#151b40', '#25306a', '#3f5394', '#7f95cc', '#b8c6ea']);
  hills(g, 150 + b, 12, 4, 13, 3, 5.3, '#3a4778');
  for (const [x, y] of [[2, 139], [28, 141], [88, 140], [113, 142]]) sprite(g, x, y + b, SP.SNOWHOUSE, PAL.HOUSE, 1);
  ditherGrad(g, 150 + b, H, ['#dfe6f7', '#c3cde8', '#a3afd2']);
  const r = rnd(71);
  for (let k = 0; k < 110; k++) px(g, Math.floor(r() * W), 151 + b + Math.floor(r() * 34), k % 3 ? '#8a93b5' : '#6b7396');
  sprite(g, -4, 128 + b, SP.PINE, PAL.SNOWPINE, 2);
  sprite(g, 108, 130 + b, SP.BARE, PAL.BARE, 2);
  couple(g, 46, 150 + b, 'winter', o.looks);
  flakes(g, 29, 70, 0, 186 + b);
  fadeTo(g, 186 + b, 196 + b, NIGHT);
}

function dec(g, H, b, o) {
  ditherGrad(g, 0, 150 + b, ['#060820', '#0e1234', '#1a1d4e', '#2a2862']);
  stars(g, 41, 110, 0, skyY(118, b));
  const my = skyY(26, b);
  glow(g, 98, my, 15, '#3f3a7a');
  disc(g, 98, my, 8, '#fff3c4');
  px(g, 95, my - 2, '#efdca6');
  px(g, 100, my + 3, '#efdca6');
  town(g, 53, 146 + b, 5, 22, '#14173a', '#ffd36e');
  ditherGrad(g, 146 + b, H, ['#26305e', '#34407a', '#4d5b93']);
  const r = rnd(17);
  for (let k = 0; k < 40; k++) px(g, Math.floor(r() * W), 150 + b + Math.floor(r() * 36), r() > 0.5 ? '#8ea0d8' : '#c9d3ff');
  const dy = 134 + b;
  for (const x of [0, 43, 86, 129]) rect(g, x - 2, dy + 3, 5, 150 + b - dy, '#252a52');
  rect(g, 0, dy, W, 3, '#3e4270');
  rect(g, 0, dy + 3, W, 1, '#22264a');
  for (const x of [8, 40, 72]) sprite(g, x, dy - 12, SP.TRAIN, PAL.TRAIN, 2);
  // двое в окне среднего вагона
  const c = characters('winter', o.looks);
  const wx = 40 + 10;
  const wy = dy - 10;
  rect(g, wx, wy + 1, 2, 1, c.himPal.h);
  rect(g, wx, wy + 2, 2, 2, c.himPal.s);
  rect(g, wx + 2, wy + 1, 2, 1, c.herPal.H);
  rect(g, wx + 2, wy + 2, 2, 2, c.herPal.s);
  px(g, wx + 3, wy + 2, c.herPal.H);
  // фермы моста поверх поезда
  for (let s0 = 0; s0 < W; s0 += 43) {
    for (let x = s0; x <= s0 + 43 && x < W; x++) {
      const ay = dy - 1 - Math.round(15 * Math.sin((Math.PI * (x - s0)) / 43));
      px(g, x, ay, '#8a93c8');
      const k = x - s0;
      if (k > 0 && k < 43 && k % 6 === 0) rect(g, x, ay, 1, dy - ay, '#5d6499');
    }
  }
  flakes(g, 43, 50, 0, 186 + b);
  fadeTo(g, 186 + b, 196 + b, NIGHT);
}

// --- фоны экранов ---

function calendar(g, H, b, o) {
  const s = o.season || 'autumn';
  const cols = s === 'winter' ? ['#141a3a', '#1c2250', '#252b5c'] : s === 'summer' ? ['#1b1a3e', '#22224c', '#2c2a58'] : ['#1d1838', '#281f47', '#33254e'];
  ditherGrad(g, 0, H, cols);
  if (s === 'autumn') leaves(g, 19, 60, 0, H);
  else if (s === 'winter') flakes(g, 19, 70, 0, H);
  else stars(g, 19, 60, 0, H);
}

function memory(g, H) {
  ditherGrad(g, 0, H, ['#1a1730', '#211c3a', '#2a2246']);
  for (let y = 4; y < H; y += 8) for (let x = ((y >> 3) & 1) * 4 + 2; x < W; x += 8) px(g, x, y, '#342b55');
}

function letter(g, H) {
  ditherGrad(g, 0, H, ['#0d0f2b', '#171a45', '#22225a']);
  stars(g, 77, 70, 0, H);
}

function final(g, H, b, o) {
  ditherGrad(g, 0, 190 + b, ['#0d0f2b', '#1a1c4d', '#2a2462', '#3d2f6e']);
  stars(g, 31, 90, 0, 140 + b);
  const my = skyY(28, b, 0.5);
  // Луна левее правого края: там кнопка звука.
  const mx = 98;
  glow(g, mx, my, 17, '#3f3a7a');
  disc(g, mx, my, 9, '#fff3c4');
  px(g, mx - 3, my - 3, '#efdca6');
  px(g, mx + 2, my + 3, '#efdca6');
  px(g, mx - 2, my + 2, '#efdca6');
  rect(g, mx + 3, my - 4, 2, 2, '#efdca6');
  town(g, 13, 188 + b, 8, 28, '#1a1838', '#ffd36e');
  ditherGrad(g, 186 + b, H, ['#b6c3e8', '#dce4f6', '#f3f6ff']);
  railsH(g, 0, W - 1, 200 + b);
  sprite(g, 66, 184 + b, SP.TRAIN, PAL.TRAIN, 3);
  rect(g, 14, 163 + b, 2, 28, '#3a3156');
  rect(g, 40, 163 + b, 2, 28, '#3a3156');
  rect(g, 10, 150 + b, 36, 14, '#241d3a');
  rect(g, 11, 151 + b, 34, 12, '#fbf3e2');
  const cols = ['#ff6b5a', '#ffd36e', '#7dd3c0', '#9fb4ff'];
  for (let x = 8; x < 50; x += 3) px(g, x, 146 + b + Math.round(2 * Math.sin(x / 4)), cols[((x / 3) | 0) % 4]);
  glow(g, 121, 209 + b, 9, '#fff0b0');
  sprite(g, 116, 206 + b, SP.LAMP, PAL.LAMP, 2);
  couple(g, 40, 214 + b, 'winter', o.looks, 18, 205 + b);
  flakes(g, 17, 90, 0, 246 + b);
}

const SCENES = { ticket, broken: ticket, question, title, aug, sep, oct, nov, dec, calendar, memory, letter, final };
export const SCENE_NAMES = Object.keys(SCENES);

export function paintScene(name, g, stage, opts = {}) {
  (SCENES[name] || ticket)(g, stage.H, stage.H - BASE_H, opts);
}

// --- карта маршрута ---

const ROUTE = [[24, 46], [106, 46], [106, 112], [24, 112], [24, 160], [106, 160], [106, 206], [65, 206], [65, 232]];
const ST = [[24, 46], [106, 92], [24, 138], [106, 184], [65, 232]];
const TRAIN_V = SP.TRAIN[0].split('').map((_, i) => SP.TRAIN.map(r => r[i]).reverse().join(''));

export function mapGeometry(H) {
  const s = (H - 62) / 220;
  const Y = y => Math.round(26 + (y - 26) * s);
  return { s, Y, route: ROUTE.map(([x, y]) => [x, Y(y)]), stations: ST.map(([x, y]) => [x, Y(y)]), bottom: Y(246) };
}

// Где стоит поезд на карте (логические пиксели): справа от первой станции, над последней, иначе под текущей.
export function trainBox(H, states) {
  const cur = states.indexOf('current');
  if (cur < 0) return null;
  const [sx, sy] = mapGeometry(H).stations[cur];
  if (cur === 0) return { x: sx + 6, y: sy - 3, w: 15, h: 6 };
  if (cur === states.length - 1) return { x: sx - 3, y: sy - 21, w: 6, h: 15 };
  return { x: sx - 3, y: sy + 5, w: 6, h: 15 };
}

function distSeg(px0, py0, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const l = dx * dx + dy * dy;
  let t = l ? ((px0 - ax) * dx + (py0 - ay) * dy) / l : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px0 - (ax + t * dx), py0 - (ay + t * dy));
}

export function paintMap(g, stage, states) {
  const geo = mapGeometry(stage.H);
  const { Y, route, stations } = geo;
  const near = (x, y, d) => {
    for (let i = 0; i < route.length - 1; i++) if (distSeg(x, y, ...route[i], ...route[i + 1]) < d) return true;
    return false;
  };
  rect(g, 0, 0, W, stage.H, NIGHT);
  ditherGrad(g, Y(26), Y(246), ['#5f9e48', '#74b357', '#8aa94a', '#a6b452', '#b58a45', '#c79a52', '#8d8676', '#a29c8e', '#dfe6f5', '#f2f5ff']);
  const r = rnd(41);
  const dots = (n, y0, h, d, colors) => {
    for (let k = 0; k < n; k++) {
      const x = Math.floor(r() * W);
      const y = Y(y0 + Math.floor(r() * h));
      if (!near(x, y, d)) px(g, x, y, colors[k % colors.length]);
    }
  };
  dots(80, 30, 48, 5, ['#ff6b5a', '#ffd36e', '#ffffff']);
  dots(70, 120, 48, 5, ['#e0693f', '#f2a541', '#9e3a2c']);
  dots(110, 168, 44, 4, ['#eef2fb']);
  for (let i = 0; i < route.length - 1; i++) {
    const [ax, ay] = route[i];
    const [bx, by] = route[i + 1];
    if (ay === by) railsH(g, Math.min(ax, bx) - 2, Math.max(ax, bx) + 2, ay);
    else railsV(g, ax, Math.min(ay, by) - 2, Math.max(ay, by) + 2);
  }
  const trees = [];
  for (let k = 0; k < 160; k++) {
    const x = 4 + Math.floor(r() * (W - 8));
    const y0 = 34 + Math.floor(r() * 206);
    const y = Y(y0);
    if (near(x, y, 8)) continue;
    if (stations.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < 15)) continue;
    if (trees.some(([tx, ty]) => Math.abs(tx - x) < 8 && Math.abs(ty - y) < 7)) continue;
    trees.push([x, y, y0]);
  }
  trees.sort((a, b) => a[1] - b[1]);
  for (const [x, y, y0] of trees) {
    let sp = SP.TREE;
    let pal;
    if (y0 < 76) pal = PAL.SUMMER;
    else if (y0 < 122) pal = (x + y0) % 3 ? PAL.SUMMER : PAL.YELLOW;
    else if (y0 < 168) pal = (x * 7 + y0) % 2 ? PAL.ORANGE : PAL.RED;
    else if (y0 < 212) {
      if ((x + y0) % 3) { sp = SP.BARE; pal = PAL.BARE; } else { sp = SP.PINE; pal = PAL.PINE; }
    } else { sp = SP.PINE; pal = PAL.SNOWPINE; }
    sprite(g, x - 4, y - sp.length + 1, sp, pal, 1);
  }
  stations.forEach(([sx, sy], i) => {
    const left = sx < 60;
    const hx = i === 4 ? sx - 18 : left ? sx - 20 : sx + 6;
    sprite(g, hx, sy - 10, i >= 3 ? SP.SNOWHOUSE : SP.HOUSE, PAL.HOUSE, 1);
  });
  stations.forEach(([sx, sy], i) => {
    rect(g, sx - 3, sy - 3, 7, 7, '#241d3a');
    rect(g, sx - 2, sy - 2, 5, 5, states[i] === 'current' ? '#ffd36e' : states[i] === 'visited' ? '#fbf3e2' : '#5b5578');
  });
  sprite(g, stations[4][0] - 15, stations[4][1] - 21, SP.HEART, PAL.HEART, 1);
  const tb = trainBox(stage.H, states);
  if (tb) sprite(g, tb.x, tb.y, tb.w > tb.h ? SP.TRAIN : TRAIN_V, PAL.TRAIN, 1);
  rect(g, 0, 0, W, Y(26), NIGHT);
  fadeTo(g, Y(240), Y(248), NIGHT);
  return { stations: stations.map(([x, y]) => ({ x, y })) };
}

// Мигает маркер текущей станции.
export function mapAnimator(states) {
  const cur = states.indexOf('current');
  return (g, t, stage) => {
    if (cur < 0 || Math.floor(t * 2) % 2 === 0) return;
    const [sx, sy] = mapGeometry(stage.H).stations[cur];
    rect(g, sx - 2, sy - 2, 5, 5, '#fff6e0');
  };
}

// --- движение: снег, листья, светлячки, мерцание звёзд ---

export function ambient(kind, { band = null, n, seed = 11 } = {}) {
  const r = rnd(seed);
  const range = st => (band ? [band[0] + st.b, band[1] + st.b] : [0, st.H]);
  if (kind === 'snow') {
    const P = Array.from({ length: n ?? 40 }, () => [r() * W, r() * 400, 5 + r() * 9, r() * 6.3, r() > 0.6]);
    return (g, t, st) => {
      const [lo, hi] = range(st);
      for (const [x0, y0, v, a, white] of P) {
        const y = lo + ((y0 + v * t) % (hi - lo));
        const x = (x0 + Math.sin(t * 1.1 + a) * 2.5 + W) % W;
        px(g, x, y, white ? '#ffffff' : '#cfd8ff');
      }
    };
  }
  if (kind === 'leaves') {
    const P = Array.from({ length: n ?? 18 }, () => [r() * W, r() * 400, 6 + r() * 8, r() * 6.3, LEAF_COLORS[Math.floor(r() * 4)]]);
    return (g, t, st) => {
      const [lo, hi] = range(st);
      for (const [x0, y0, v, a, col] of P) {
        const y = lo + ((y0 + v * t) % (hi - lo));
        const x = (x0 + Math.sin(t * 1.7 + a) * 4 + W) % W;
        px(g, x, y, col);
        if (Math.sin(t * 5 + a) > 0) px(g, x + 1, y, col);
      }
    };
  }
  if (kind === 'fireflies') {
    const P = Array.from({ length: n ?? 14 }, () => [r() * W, r(), r() * 6.3, 0.6 + r()]);
    return (g, t, st) => {
      const [lo, hi] = band ? range(st) : [110 + st.b, 184 + st.b];
      for (const [x0, f, a, sp] of P) {
        if (Math.sin(t * 2 * sp + a) < 0.1) continue;
        px(g, x0 + Math.sin(t * 0.7 * sp + a) * 5, lo + f * (hi - lo) + Math.cos(t * 0.9 * sp + a) * 3, '#ffe58a');
      }
    };
  }
  if (kind === 'stars') {
    const P = Array.from({ length: n ?? 12 }, () => [Math.floor(r() * W), r(), r() * 6.3, 0.8 + r()]);
    return (g, t, st) => {
      const [lo, hi] = band ? range(st) : [0, st.H * 0.6];
      for (const [x, f, a, sp] of P) {
        if (Math.sin(t * sp + a) < 0.55) continue;
        const y = Math.floor(lo + f * (hi - lo));
        px(g, x, y, '#ffffff');
        px(g, x - 1, y, '#8f97d0');
        px(g, x + 1, y, '#8f97d0');
      }
    };
  }
  return null;
}

export function sceneAmbient(name, opts = {}) {
  switch (name) {
    case 'ticket': case 'broken': case 'question': return ambient('stars');
    case 'title': case 'final': return ambient('snow', { band: [0, 246] });
    case 'aug': return ambient('fireflies');
    case 'sep': return ambient('leaves', { band: [100, 186] });
    case 'oct': return ambient('leaves', { band: [60, 186], n: 22 });
    case 'nov': case 'dec': return ambient('snow', { band: [0, 186] });
    case 'letter': return ambient('snow', { n: 30 });
    case 'calendar':
      return opts.season === 'winter' ? ambient('snow', { n: 30 }) : opts.season === 'summer' ? ambient('stars', { band: [0, 282] }) : ambient('leaves', { n: 14 });
    default: return null;
  }
}
