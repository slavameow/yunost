// Раскладка подписей станций на карте: сначала сбоку (к середине экрана), потом снизу, сверху,
// с другой стороны; у каждого варианта — небольшие сдвиги по вертикали. Подпись не должна
// закрывать станции, поезд и другие подписи и обязана целиком помещаться в bounds.
const area = (a, b) => {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
};

const NUDGES = [0, -8, 8, -16, 16, -24, 24, -32, 32];

export function placeLabels(items, bounds, obstacles = [], m = 10, gap = 6) {
  const placed = [];
  const mid = bounds.x + bounds.w / 2;
  const clampX = (x, w) => Math.max(bounds.x, Math.min(bounds.x + bounds.w - w, x));
  const clampY = (y, h) => Math.max(bounds.y, Math.min(bounds.y + bounds.h - h, y));
  return items.map(({ cx, cy, w, h }) => {
    const right = { x: cx + m + gap, y: cy - h / 2 };
    const left = { x: cx - m - gap - w, y: cy - h / 2 };
    const below = { x: cx - w / 2, y: cy + m + gap };
    const above = { x: cx - w / 2, y: cy - m - gap - h };
    const sides = cx <= mid ? [right, left] : [left, right];
    let best = null;
    let bestScore = Infinity;
    for (const c of [sides[0], below, above, sides[1]]) {
      for (const dy of NUDGES) {
        const r = { x: clampX(c.x, w), y: clampY(c.y + dy, h), w, h };
        let score = 0;
        for (const o of obstacles) score += area(r, o);
        for (const o of placed) score += area(r, o);
        if (score < bestScore) {
          best = r;
          bestScore = score;
        }
        if (score === 0) break;
      }
      if (bestScore === 0) break;
    }
    placed.push(best);
    return { x: best.x, y: best.y };
  });
}
