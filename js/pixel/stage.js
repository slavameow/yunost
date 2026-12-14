// Сцена на canvas 130×H, растянутая на ширину экрана и прижатая к низу.
// H подстраивается под пропорции экрана (220…320).
import { W } from './draw.js';
import { BASE_H } from './scenes.js';

export function createStage(canvas, container = canvas.parentElement) {
  const g = canvas.getContext('2d');
  const buf = document.createElement('canvas');
  const bg = buf.getContext('2d', { willReadFrequently: true });
  let draw = null;
  let animate = null;
  let layout = null;
  let raf = 0;
  let last = 0;
  let t0 = 0;
  let pending = 0;
  const reduced = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  const stage = {
    W, H: BASE_H, k: 3, b: 0, top: 0, canvas, g,
    resize() {
      const cw = container.clientWidth || 390;
      const ch = container.clientHeight || 844;
      const H = Math.max(220, Math.min(320, Math.round((W * ch) / cw)));
      stage.H = H;
      stage.k = cw / W;
      stage.b = H - BASE_H;
      stage.top = ch - H * stage.k;
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W; canvas.height = H;
        buf.width = W; buf.height = H;
      }
      canvas.style.height = H * stage.k + 'px';
      g.imageSmoothingEnabled = false;
      bg.imageSmoothingEnabled = false;
    },
    // Логические координаты → CSS-пиксели внутри контейнера.
    css(x, y) {
      return { left: x * stage.k, top: stage.top + y * stage.k };
    },
    show(drawFn, animateFn = null, layoutFn = null) {
      stage.stop();
      draw = drawFn;
      animate = animateFn;
      layout = layoutFn;
      stage.repaint();
      if (animate && !reduced()) {
        t0 = performance.now();
        raf = requestAnimationFrame(tick);
      }
    },
    repaint() {
      stage.resize();
      bg.clearRect(0, 0, W, stage.H);
      if (draw) draw(bg, stage);
      frame(0);
      if (layout) layout(stage);
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
      animate = null;
      layout = null;
    },
  };

  function frame(t) {
    g.clearRect(0, 0, W, stage.H);
    g.drawImage(buf, 0, 0);
    if (animate) animate(g, t, stage);
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (now - last < 66 || document.hidden) return;
    last = now;
    frame((now - t0) / 1000);
  }

  addEventListener('resize', () => {
    if (pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      if (draw) stage.repaint();
    });
  });
  stage.resize();
  return stage;
}
