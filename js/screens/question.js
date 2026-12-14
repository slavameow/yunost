// Вопрос перед отправлением. Пустой ответ ошибкой не считается.
import { h, card, pixelButton, spriteSvg, shake, prefersReducedMotion } from '../ui.js';
import { SPRITES, PALETTES } from '../pixel/sprites.js';
import { normalizeAnswer, isCorrectAnswer, hintFor } from '../answer.js';

export const scene = 'question';

export function render(el, params, ctx) {
  const q = ctx.story.question;
  let wrong = 0;
  let solved = false;
  const input = h('input', {
    class: 'q-input', type: 'text', name: 'answer', autocapitalize: 'none', autocomplete: 'off', autocorrect: 'off',
    spellcheck: 'false', enterkeyhint: 'go', maxlength: '80', 'aria-label': 'Ответ',
  });
  const field = h('div', { class: 'q-field' }, input);
  const hint = h('div', { class: 'hint', 'aria-live': 'polite' });
  const btn = pixelButton('ОТВЕТИТЬ', { iconAfter: spriteSvg(SPRITES.ARROW, PALETTES.ARROW, 3), cls: 'q-btn', onClick: check });
  const form = h('form', { class: 'q-form', novalidate: true }, field, btn);
  form.addEventListener('submit', e => {
    e.preventDefault();
    check();
  });

  function check() {
    if (solved) return;
    const v = input.value;
    if (!normalizeAnswer(v)) {
      input.focus();
      return;
    }
    if (isCorrectAnswer(v, q.accept)) {
      solved = true;
      input.blur();
      field.classList.add('ok');
      hint.textContent = 'Верно! Поезд трогается.';
      hint.classList.add('ok');
      ctx.sound?.whistle();
      ctx.setProgress({ ...ctx.progress, answered: true });
      setTimeout(() => ctx.router.go('title'), prefersReducedMotion() ? 200 : 1100);
      return;
    }
    wrong++;
    ctx.sound?.blip();
    shake(field);
    const tip = hintFor(wrong, q.hints);
    hint.textContent = tip ? 'Подсказка: ' + tip : 'Не то. Попробуй ещё.';
  }

  el.append(
    h('div', { class: 'pf q-top center' }, 'ПЕРЕД ОТПРАВЛЕНИЕМ'),
    h('div', { class: 'grow' }),
    card(
      h('div', { class: 'q-lead' }, 'чтобы поезд тронулся, ответь'),
      h('div', { class: 'q' }, q.text),
      form,
      hint,
    ),
  );
}
