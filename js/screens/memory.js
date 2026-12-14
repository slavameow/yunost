// Воспоминание: полароид с фото/видео/кружком (листаются свайпом и стрелками), подпись, дата, голосовое.
import { h, pixelButton, spriteSvg, prefersReducedMotion } from '../ui.js';
import { SPRITES, PALETTES } from '../pixel/sprites.js';
import { rnd } from '../pixel/draw.js';
import { formatDateRu } from '../dates.js';
import { markOpened } from '../progress.js';
import { chain } from './calendar.js';

const FAIL = 'Не загрузилось. Нажми, чтобы попробовать ещё раз';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mmss = s => {
  const t = Math.max(0, Math.round(s || 0));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

function loader(text = 'загружаю') {
  return h('div', { class: 'ld' }, h('span', { class: 'pf' }, text), h('i'), h('i'), h('i'));
}

export function render(el, params, ctx) {
  const { story } = ctx;
  const n = story.stations.length;
  const i = clamp(Number(params.i) || 0, 0, n - 1);
  const s = story.stations[i];
  const d = clamp(Number(params.d) || 0, 0, s.days.length - 1);
  const day = s.days[d];
  const stops = [];
  ctx.backdrop('memory');
  ctx.setProgress(markOpened(ctx.progress, day.date));

  // --- слайды ---
  const first = day.media[0];
  const ar = first.type === 'round' ? 1 : clamp(first.w && first.h ? first.w / first.h : 1, 0.75, 1.34);
  const slides = h('div', { class: 'slides' });
  const frame = h('div', { class: 'frame' }, slides);

  function mediaEl(ref, url) {
    if (ref.type === 'photo') {
      const img = h('img', { class: 'media', alt: day.caption, decoding: 'async', draggable: 'false' });
      img.src = url;
      return img;
    }
    if (ref.type === 'video') {
      const v = h('video', { class: 'media', playsinline: true, 'webkit-playsinline': true, controls: true, preload: 'metadata' });
      v.src = url;
      stops.push(() => v.pause());
      return v;
    }
    const v = h('video', { class: 'media round', playsinline: true, 'webkit-playsinline': true, loop: true, muted: true, autoplay: true, preload: 'auto' });
    v.muted = true;
    v.src = url;
    const icon = h('span', { class: 'rsnd' }, spriteSvg(SPRITES.MUTED, PALETTES.ICON, 2));
    const btn = h('button', { type: 'button', class: 'roundw', 'aria-label': 'Включить звук кружка' }, v, icon);
    btn.addEventListener('click', () => {
      v.muted = !v.muted;
      if (v.paused) v.play().catch(() => {});
      icon.replaceChildren(spriteSvg(v.muted ? SPRITES.MUTED : SPRITES.SPEAKER, PALETTES.ICON, 2));
      btn.setAttribute('aria-label', v.muted ? 'Включить звук кружка' : 'Выключить звук кружка');
    });
    v.play().catch(() => {});
    stops.push(() => v.pause());
    return btn;
  }

  function fill(slide, ref) {
    const ld = loader();
    slide.replaceChildren(ld);
    ctx.media.url(ref, (got, total) => {
      if (total) ld.firstChild.textContent = `загружаю ${Math.min(99, Math.round((got / total) * 100))}%`;
    }).then(url => {
      if (slide.isConnected) slide.replaceChildren(mediaEl(ref, url));
    }, () => {
      const retry = h('button', { type: 'button', class: 'retry' }, FAIL);
      retry.addEventListener('click', () => fill(slide, ref));
      slide.replaceChildren(retry);
    });
  }

  const slideEls = day.media.map(ref => {
    const slide = h('div', { class: 'slide' });
    slides.append(slide);
    return [slide, ref];
  });
  slideEls.forEach(([slide, ref]) => fill(slide, ref));

  let cur = 0;
  const dots = h('div', { class: 'dots' }, ...day.media.map(() => h('b')));
  const prev = h('button', { type: 'button', class: 'nav prev', 'aria-label': 'Предыдущее' }, spriteSvg(SPRITES.ARROW, PALETTES.ARROW, 2, true));
  const nxt = h('button', { type: 'button', class: 'nav next', 'aria-label': 'Следующее' }, spriteSvg(SPRITES.ARROW, PALETTES.ARROW, 2));
  const showCur = () => {
    [...dots.children].forEach((b, k) => b.classList.toggle('on', k === cur));
    prev.hidden = cur === 0;
    nxt.hidden = cur === day.media.length - 1;
  };
  const goTo = k => {
    cur = clamp(k, 0, day.media.length - 1);
    slides.scrollTo({ left: cur * slides.clientWidth, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    showCur();
  };
  slides.addEventListener('scroll', () => {
    const k = Math.round(slides.scrollLeft / Math.max(1, slides.clientWidth));
    if (k !== cur) {
      cur = clamp(k, 0, day.media.length - 1);
      showCur();
    }
  }, { passive: true });
  prev.addEventListener('click', () => goTo(cur - 1));
  nxt.addEventListener('click', () => goTo(cur + 1));
  if (day.media.length > 1) frame.append(prev, nxt, dots);
  showCur();

  const capBlock = h('div', { class: 'capb' },
    h('div', { class: 'hand cap' }, day.caption),
    h('div', { class: 'hand date' }, formatDateRu(day.date)));
  const pol = h('div', { class: 'pol' }, h('i', { class: 'tape' }), frame, capBlock);
  const wrap = h('div', { class: 'pol-wrap' }, pol);

  // --- голосовое ---
  let voice = null;
  if (day.voice) {
    const ref = day.voice;
    const audio = h('audio', { preload: 'auto' });
    const icon = h('span', { class: 'pi' }, spriteSvg(SPRITES.PLAY, PALETTES.PLAY, 3));
    const play = h('button', { type: 'button', class: 'play', 'aria-label': 'Слушать голосовое' }, icon);
    const r = rnd(parseInt(ref.id.slice(0, 8), 16) || 7);
    const bars = Array.from({ length: 26 }, () => h('b', { style: { height: 6 + Math.round(r() * 22) + 'px' } }));
    const wave = h('div', { class: 'wave' }, ...bars);
    const time = h('span', { class: 'vt pf' }, mmss(ref.dur));
    voice = h('div', { class: 'voice notch' }, h('div', { class: 'notch' }, play, wave, time, audio));
    let ready = false;
    let want = false;
    const load = () => ctx.media.url(ref).then(u => {
      audio.src = u;
      ready = true;
      time.textContent = mmss(ref.dur);
      if (want) audio.play().catch(() => {});
    }, () => {
      time.textContent = 'ошибка';
      want = false;
    });
    load();
    play.addEventListener('click', () => {
      if (!ready) {
        want = true;
        time.textContent = '…';
        load();
        return;
      }
      if (audio.paused) audio.play().catch(() => {});
      else audio.pause();
    });
    const paint = () => {
      icon.replaceChildren(spriteSvg(audio.paused ? SPRITES.PLAY : SPRITES.PAUSE, PALETTES.PLAY, 3));
      play.setAttribute('aria-label', audio.paused ? 'Слушать голосовое' : 'Пауза');
      const dur = audio.duration || ref.dur || 1;
      const k = Math.round((audio.currentTime / dur) * bars.length);
      bars.forEach((b, j) => b.classList.toggle('on', j < k));
      if (!audio.paused) time.textContent = mmss(dur - audio.currentTime);
    };
    for (const e of ['play', 'pause', 'timeupdate']) audio.addEventListener(e, paint);
    audio.addEventListener('ended', () => {
      audio.currentTime = 0;
      time.textContent = mmss(ref.dur);
      paint();
    });
    stops.push(() => audio.pause());
  }

  el.append(
    h('div', { class: 'mtop' }, chain(story, ctx.progress, i), h('div', { class: 'pf mday' }, `${s.name} · ${d + 1} из ${s.days.length}`)),
    wrap,
    voice,
    h('div', { class: 'bottom two' },
      pixelButton('НАЗАД', { variant: 'dim', cls: 'small', onClick: () => ctx.router.go('calendar', { i }) }),
      pixelButton('ДАЛЬШЕ', {
        iconAfter: spriteSvg(SPRITES.ARROW, PALETTES.ARROW, 3),
        onClick: () => (d + 1 < s.days.length ? ctx.router.go('memory', { i, d: d + 1 }) : ctx.router.go('calendar', { i })),
      })),
  );

  // Полароид подстраивается под место между верхом и кнопками, сохраняя пропорции кадра.
  function fit() {
    if (!el.isConnected) return;
    const box = wrap.getBoundingClientRect();
    const padX = 28;
    const padY = 30;
    const maxW = Math.min(box.width - 22, 420) - padX;
    for (let pass = 0; pass < 2; pass++) {
      const w0 = Number.parseFloat(frame.style.width) || maxW;
      pol.style.width = w0 + padX + 'px';
      const maxH = box.height - 30 - padY - capBlock.offsetHeight;
      let w = maxW;
      let hh = w / ar;
      if (hh > maxH) {
        hh = Math.max(110, maxH);
        w = Math.min(maxW, hh * ar);
      }
      frame.style.width = Math.round(w) + 'px';
      frame.style.height = Math.round(hh) + 'px';
      pol.style.width = Math.round(w) + padX + 'px';
    }
    slides.scrollLeft = cur * slides.clientWidth;
  }
  fit();
  const onResize = () => requestAnimationFrame(fit);
  addEventListener('resize', onResize);
  document.fonts?.ready.then(fit);

  return () => {
    removeEventListener('resize', onResize);
    for (const f of stops) f();
  };
}
